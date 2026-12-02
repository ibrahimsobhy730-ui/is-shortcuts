/* Pluggable password-reset email sender (2026-12-01).
   - When GMAIL_USER and GMAIL_APP_PASSWORD are BOTH set, the code
     goes out through Gmail SMTP (smtp.gmail.com:465, implicit TLS)
     via the minimal raw SMTP client below — node:tls only, no SDK
     dependency, nothing new to install. A Gmail failure returns
     sent:false (provider "gmail") and never throws into the reset
     action; the caller answers ok:true either way.
   - Otherwise, when RESEND_API_KEY is set, the code goes out
     through Resend (a raw HTTPS POST — no SDK dependency).
     RESEND_FROM overrides the sender; it defaults to Resend's
     onboarding address, which works without a verified domain.
   - Otherwise the code is written to the server log and the send is
     reported as dev-log — the preview/dev channel only. Production
     MUST set one of the two senders; without either, no real email
     ever leaves the server, and the code is only visible in the
     server log.
   The caller never learns which path ran: the reset action answers
   the same ok:true either way, so no one can probe for accounts.
   Neither the app password nor the code is ever logged. */

import tls from "node:tls";

export type ResetEmailResult = {
  sent: boolean;
  provider: "resend" | "dev-log" | "gmail";
  error?: string;
};

/* The one reset-code message, shared by the Gmail and Resend
   paths so both send exactly the same words. */
function resetEmailContent(code: string): {
  subject: string;
  text: string;
  html: string;
} {
  return {
    subject: "كود إعادة تعيين كلمة المرور — IS",
    text:
      `كود إعادة تعيين كلمة المرور بتاعك في IS هو: ${code}\n\n` +
      `الكود صالح لمدة 15 دقيقة. لو مطلبتش إعادة تعيين كلمة المرور، تجاهل الرسالة دي — حسابك زي ما هو.\n\n` +
      `Your IS password-reset code is: ${code}\n\n` +
      `The code is valid for 15 minutes. If you didn't ask for a reset, ignore this email — your account is unchanged.`,
    html: `<div dir="rtl" style="font-family:system-ui,sans-serif;line-height:1.8;color:#111"><p>كود إعادة تعيين كلمة المرور بتاعك في IS هو:</p><p style="font-size:32px;font-weight:800;letter-spacing:8px" dir="ltr">${code}</p><p style="color:#555">الكود صالح لمدة 15 دقيقة. لو مطلبتش إعادة تعيين كلمة المرور، تجاهل الرسالة دي — حسابك زي ما هو.</p></div>`,
  };
}

/* ================= Gmail SMTP (raw, no dependency) =================
   Minimal SMTP client over implicit TLS: EHLO → AUTH LOGIN →
   MAIL FROM → RCPT TO → DATA → QUIT. Replies are read line by
   line; a multi-line reply (EHLO's 250-… lines) is consumed until
   the line whose 4th character is a space. */

class SmtpConnection {
  private buf = "";
  private queued: string[] = [];
  private waiters: Array<(line: string) => void> = [];

  constructor(private readonly socket: tls.TLSSocket) {
    socket.setEncoding("utf8");
    socket.on("data", (chunk: string) => {
      this.buf += chunk;
      let idx: number;
      while ((idx = this.buf.indexOf("\r\n")) >= 0) {
        const line = this.buf.slice(0, idx);
        this.buf = this.buf.slice(idx + 2);
        const waiter = this.waiters.shift();
        if (waiter) waiter(line);
        else this.queued.push(line);
      }
    });
  }

  private readLine(): Promise<string> {
    const line = this.queued.shift();
    if (line !== undefined) return Promise.resolve(line);
    return new Promise((resolve) => this.waiters.push(resolve));
  }

  /* Reads one full reply (all its continuation lines) and returns
     its last line. Public so the DATA step can check its own 250. */
  async readReply(): Promise<string> {
    let line = "";
    for (;;) {
      line = await this.readLine();
      /* A continuation line looks like "250-…"; the final line
         looks like "250 …" (code, space, text). */
      if (/^\d{3} /.test(line)) return line;
      if (!/^\d{3}-/.test(line)) return line;
    }
  }

  async command(command: string, expectCode: number): Promise<void> {
    this.socket.write(`${command}\r\n`);
    const line = await this.readReply();
    if (!line.startsWith(String(expectCode))) {
      throw new Error(`SMTP ${command.split(" ")[0]} failed: ${line.slice(0, 80)}`);
    }
  }

  async greet(): Promise<void> {
    const line = await this.readReply();
    if (!line.startsWith("220")) {
      throw new Error(`SMTP greeting failed: ${line.slice(0, 80)}`);
    }
  }

  writeRaw(data: string): void {
    this.socket.write(data);
  }

  end(): void {
    this.socket.end();
  }
}

/* RFC 2047 encoded-word for a non-ASCII header (the Arabic
   subject). ASCII text passes through unchanged. */
function encodeHeader(value: string): string {
  if (/^[\x20-\x7e]*$/.test(value)) return value;
  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

async function sendViaGmailSmtp(
  email: string,
  code: string,
): Promise<{ sent: boolean; error?: string }> {
  const user = process.env.GMAIL_USER ?? "";
  const pass = process.env.GMAIL_APP_PASSWORD ?? "";
  const { subject, text, html } = resetEmailContent(code);
  const boundary = `is-reset-${Date.now().toString(36)}`;
  /* Dot-stuffing: a body line starting with "." would end DATA
     early, so it gets a second dot (the receiver strips it). */
  const dotStuff = (s: string) =>
    s
      .split("\n")
      .map((line) => (line.startsWith(".") ? `.${line}` : line))
      .join("\r\n");
  const message = [
    `From: ${user}`,
    `To: ${email}`,
    `Subject: ${encodeHeader(subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
    "",
    dotStuff(text),
    `--${boundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: 8bit",
    "",
    dotStuff(html),
    `--${boundary}--`,
    "",
  ].join("\r\n");

  return await new Promise<{ sent: boolean; error?: string }>((resolve) => {
    let done = false;
    let socket: tls.TLSSocket;
    const finish = (result: { sent: boolean; error?: string }) => {
      if (done) return;
      done = true;
      try {
        socket.destroy();
      } catch {
        /* ignore */
      }
      resolve(result);
    };
    socket = tls.connect({
      host: "smtp.gmail.com",
      port: 465,
      servername: "smtp.gmail.com",
    });
    const timer = setTimeout(() => {
      console.error("[password-reset] Gmail SMTP timed out");
      finish({ sent: false, error: "gmail-timeout" });
    }, 20000);
    socket.on("error", (e) => {
      clearTimeout(timer);
      console.error("[password-reset] Gmail SMTP failed:", (e as Error).message);
      finish({ sent: false, error: "gmail-error" });
    });
    socket.on("connect", () => {
      void (async () => {
        try {
          const conn = new SmtpConnection(socket);
          await conn.greet();
          await conn.command("EHLO is-shortcuts", 250);
          await conn.command("AUTH LOGIN", 334);
          await conn.command(Buffer.from(user, "utf8").toString("base64"), 334);
          await conn.command(Buffer.from(pass, "utf8").toString("base64"), 235);
          await conn.command(`MAIL FROM:<${user}>`, 250);
          await conn.command(`RCPT TO:<${email}>`, 250);
          await conn.command("DATA", 354);
          conn.writeRaw(`${message}\r\n.\r\n`);
          const dataLine = await conn.readReply();
          if (!dataLine.startsWith("250")) {
            throw new Error(`SMTP DATA failed: ${dataLine.slice(0, 80)}`);
          }
          await conn.command("QUIT", 221);
          clearTimeout(timer);
          conn.end();
          finish({ sent: true });
        } catch (e) {
          clearTimeout(timer);
          console.error(
            "[password-reset] Gmail SMTP failed:",
            (e as Error).message,
          );
          finish({ sent: false, error: "gmail-error" });
        }
      })();
    });
  });
}

export async function sendPasswordResetCode(
  email: string,
  code: string,
): Promise<ResetEmailResult> {
  /* Gmail first when both credentials are set; Resend stays the
     path whenever they are not. */
  if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
    const result = await sendViaGmailSmtp(email, code);
    if (result.sent) return { sent: true, provider: "gmail" };
    return { sent: false, provider: "gmail", error: result.error ?? "gmail-error" };
  }
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(
      `[password-reset] DEV ONLY — no RESEND_API_KEY configured, no email sent. Code for ${email}: ${code} (valid 15 minutes)`,
    );
    return { sent: false, provider: "dev-log" };
  }
  const from =
    process.env.RESEND_FROM ?? "IS — اختصارات <onboarding@resend.dev>";
  const { subject, text, html } = resetEmailContent(code);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject,
        text,
        html,
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(
        `[password-reset] Resend failed (${res.status}): ${body.slice(0, 200)}`,
      );
      return { sent: false, provider: "resend", error: `resend-${res.status}` };
    }
    return { sent: true, provider: "resend" };
  } catch (e) {
    console.error("[password-reset] Resend request failed:", e);
    return { sent: false, provider: "resend", error: "network" };
  }
}
