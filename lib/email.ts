/* Pluggable password-reset email sender (2026-12-01).
   - When RESEND_API_KEY is set, the code goes out through Resend
     (a raw HTTPS POST — no SDK dependency, nothing new to install).
     RESEND_FROM overrides the sender; it defaults to Resend's
     onboarding address, which works without a verified domain.
   - Otherwise the code is written to the server log and the send is
     reported as dev-log — the preview/dev channel only. Production
     MUST set RESEND_API_KEY; without it no real email ever leaves
     the server, and the code is only visible in the server log.
   The caller never learns which path ran: the reset action answers
   the same ok:true either way, so no one can probe for accounts. */

export type ResetEmailResult = {
  sent: boolean;
  provider: "resend" | "dev-log";
  error?: string;
};

export async function sendPasswordResetCode(
  email: string,
  code: string,
): Promise<ResetEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(
      `[password-reset] DEV ONLY — no RESEND_API_KEY configured, no email sent. Code for ${email}: ${code} (valid 15 minutes)`,
    );
    return { sent: false, provider: "dev-log" };
  }
  const from =
    process.env.RESEND_FROM ?? "IS — اختصارات <onboarding@resend.dev>";
  const text =
    `كود إعادة تعيين كلمة المرور بتاعك في IS هو: ${code}\n\n` +
    `الكود صالح لمدة 15 دقيقة. لو مطلبتش إعادة تعيين كلمة المرور، تجاهل الرسالة دي — حسابك زي ما هو.\n\n` +
    `Your IS password-reset code is: ${code}\n\n` +
    `The code is valid for 15 minutes. If you didn't ask for a reset, ignore this email — your account is unchanged.`;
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
        subject: "كود إعادة تعيين كلمة المرور — IS",
        text,
        html: `<div dir="rtl" style="font-family:system-ui,sans-serif;line-height:1.8;color:#111"><p>كود إعادة تعيين كلمة المرور بتاعك في IS هو:</p><p style="font-size:32px;font-weight:800;letter-spacing:8px" dir="ltr">${code}</p><p style="color:#555">الكود صالح لمدة 15 دقيقة. لو مطلبتش إعادة تعيين كلمة المرور، تجاهل الرسالة دي — حسابك زي ما هو.</p></div>`,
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
