"use client";

/* «تحميل الاكستنشن» — GOLD THEATRE «المسرح الذهبي» (owner
   pick 2026-12-04 18:17 EET, refined v2 18:23, approved to
   apply «طبق» 18:42, accent rule 18:48: the colours follow
   the user's chosen accent — all gold is accent-derived
   via color-mix, zero fixed gold hexes).
   The video IS the hero inside a fine double gold frame;
   below it a LIVE gold progress bar (chapter ticks + glowing
   handle, click/keyboard seeks — the concept's bar made
   real). Chapters are a grid of cards with gold numbers
   (click seeks + plays). The download climax is ONE centred
   gold slab → live ZIP. The 6-step guide is an accordion of
   6 rows with gold medallion numbers and a connector line.
   The extension itself is untouched — we only host the ZIP
   + guide. Same content, same links, same behaviour. */

import { useRef, useState } from "react";
import { ChevronDown, Download, FolderDown, Play, Puzzle } from "lucide-react";
import { STEPS } from "./ExtensionInstallGuide";

const CHAPTERS = [
  { key: "s1", start: 9.5, thumb: "/guide/chapter-step1.jpg", pos: "", ar: "حمّل ملف الإضافة", en: "Download the extension file" },
  { key: "s2", start: 19, thumb: "/guide/chapter-step2.jpg", pos: "", ar: "فك الضغط عن الملف", en: "Extract the file" },
  { key: "s3", start: 28, thumb: "/guide/step-menu.png", pos: "", ar: "افتح إدارة الإضافات", en: "Open Manage extensions" },
  { key: "s4", start: 36.5, thumb: "/guide/step-dev-mode.png", pos: "", ar: "فعّل وضع المطوّرين", en: "Turn on Developer mode" },
  { key: "s5", start: 44.5, thumb: "/guide/step-load-unpacked.png", pos: "object-left", ar: "تحميل إضافة غير مضغوطة", en: "Load unpacked" },
  { key: "s6", start: 52.5, thumb: "/guide/step-select-folder.png", pos: "", ar: "اختار المجلد المفكوك", en: "Pick the extracted folder" },
];

function fmtTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function ExtensionShowcase({ lang }: { lang: "ar" | "en" }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const guideRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(70);
  const [openStep, setOpenStep] = useState<number>(0);
  const en = lang === "en";

  const activeIdx = CHAPTERS.reduce(
    (acc, c, i) => (current >= c.start - 0.4 ? i : acc),
    -1,
  );

  const seek = (t: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = t;
    void v.play();
    v.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  /* The live progress bar: click seeks (inline-start is the
     origin — right in RTL, left in LTR). */
  const seekByClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    const bar = progressRef.current;
    if (!v || !bar || !duration) return;
    const rect = bar.getBoundingClientRect();
    const rtl = getComputedStyle(bar).direction === "rtl";
    const frac = rtl ? (rect.right - e.clientX) / rect.width : (e.clientX - rect.left) / rect.width;
    const t = Math.min(Math.max(frac, 0), 1) * duration;
    v.currentTime = t;
    setCurrent(t);
    void v.play();
  };
  const seekByKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const dir = e.key === "ArrowRight" ? (rtl ? -1 : 1) : (rtl ? 1 : -1);
    const t = Math.min(Math.max(current + dir * 5, 0), duration);
    v.currentTime = t;
    setCurrent(t);
  };

  const pct = duration ? Math.min(Math.max((current / duration) * 100, 0), 100) : 0;

  return (
    <section className="legend-extension animate-fade mx-auto max-w-4xl" aria-label={en ? "Download the extension" : "تحميل الاكستنشن"}>
      {/* GOLD THEATRE header — eyebrow + title (existing
          strings, same as the home section). */}
      <p className="gt-eyebrow">{en ? "Download the Extension" : "تحميل الاكستنشن"}</p>
      <h1 className="mt-3 text-center text-[24px] font-bold leading-[1.55] sm:text-[32px]">
        {en
          ? "Use your shortcuts from any page in Chrome — installed in under a minute."
          : "استخدم اختصاراتك من أي صفحة في كروم — التثبيت في أقل من دقيقة."}
      </h1>

      {/* VIDEO — the hero, inside the gold theatre stage. The glass
          download chip sits in the player's black strip BELOW the video
          (never over the frame): download · version · free · Chrome. */}
      <div className="gt-stage mt-10">
        <div className="gt-player relative overflow-hidden bg-black">
          <video
            ref={videoRef}
            controls
            preload="metadata"
            poster="/extension-guide-poster-v4.jpg"
            src="/extension-guide-gold-theatre-2026-12-17-r3.mp4"
            onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 70)}
            className="aspect-video w-full bg-black"
            aria-label={en ? "Extension install video — 70 seconds" : "فيديو تثبيت الإضافة — ٧٠ ثانية"}
          />
          <a
            href="/is-shortcuts-extension.zip"
            download
            className="legend-ext-chip"
          >
            <Download size={15} aria-hidden="true" />
            <span>{en ? "Download the extension" : "تحميل الاكستنشن"}</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr">v3.6.0</span>
            <span aria-hidden="true">·</span>
            <span>{en ? "Free" : "مجاني"}</span>
            <span aria-hidden="true">·</span>
            <span>Chrome</span>
          </a>
        </div>
      </div>
      {/* LIVE progress bar — the concept's bar, made real:
          gold fill, one tick per chapter, glowing handle. */}
      <div
        ref={progressRef}
        className="gt-progress"
        role="slider"
        tabIndex={0}
        aria-label={en ? "Video progress — click to seek" : "تقدّم الفيديو — دوس للانتقال"}
        aria-valuemin={0}
        aria-valuemax={Math.round(duration)}
        aria-valuenow={Math.round(current)}
        aria-valuetext={`${fmtTime(current)} / ${fmtTime(duration)}`}
        onClick={seekByClick}
        onKeyDown={seekByKey}
      >
        <div className="gt-progress-fill" style={{ width: `${pct}%` }} />
        {CHAPTERS.map((c) => (
          <span
            key={c.key}
            className="gt-tick"
            style={{ insetInlineStart: `${((c.start / (duration || 70)) * 100).toFixed(2)}%` }}
            aria-hidden="true"
          />
        ))}
        <span className="gt-knob" style={{ insetInlineStart: `${pct}%` }} aria-hidden="true" />
      </div>
      <div className="gt-progress-meta">
        <span dir="ltr">{fmtTime(current)} / {fmtTime(duration)}</span>
        <span>70s</span>
      </div>
      <p className="mt-3 text-center text-[13px] font-bold text-[var(--dim)]">
        {en ? "70 seconds — Arabic voiceover with captions" : "٧٠ ثانية — تعليق صوتي عربي مع ترجمة مكتوبة"}
      </p>

      {/* CHAPTERS — grid of cards with gold numbers, click
          seeks + plays. */}
      <div className="mt-6">
        <p className="gt-sec-label">
          {en ? "Chapters — tap one and the video jumps to it" : "الفصول — دوس على أي فصل والفيديو يروح له"}
        </p>
        <div className="gt-chapters">
          {CHAPTERS.map((c, i) => {
            const active = i === activeIdx;
            return (
              <button
                key={c.key}
                type="button"
                onClick={() => seek(c.start)}
                aria-label={`${en ? "Step" : "الخطوة"} ${i + 1} — ${en ? c.en : c.ar} — ${fmtTime(c.start)}`}
                aria-current={active || undefined}
                className={`lux-btn gt-chapter group ${active ? "active" : ""}`}
              >
                <span className="gt-ch-thumb">
                  <img src={c.thumb} alt="" loading="lazy" className={c.pos} />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-[var(--shadow-2)]">
                      <Play size={18} aria-hidden="true" />
                    </span>
                  </span>
                  <span className="gt-ch-time" dir="ltr">
                    {fmtTime(c.start)}
                  </span>
                </span>
                <span className="gt-ch-body">
                  <span className="gt-ch-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="gt-ch-title">{en ? c.en : c.ar}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DOWNLOAD — one centred gold slab → live ZIP. */}
      <div className="gt-slab mt-8">
        <span className="gt-slab-pz">
          <Puzzle size={26} strokeWidth={1.75} aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1 text-center">
          <span className="block text-[17px] font-extrabold leading-snug text-white" dir="ltr">
            IS - Extension · v3.6.0
          </span>
          <span className="mt-0.5 block text-[13px] leading-relaxed text-white/70">
            {en
              ? "Compressed file · 61 KB · free — install it in under a minute with the video above."
              : "ملف مضغوط · ٦١ كيلوبايت · مجاني — ثبّته في أقل من دقيقة مع الفيديو اللي فوق."}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-center gap-2">
          <a
            href="/is-shortcuts-extension.zip"
            download
            className="gt-dl flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-bold"
          >
            <Download size={18} aria-hidden="true" />
            {en ? "Download now" : "حمّل دلوقتي"}
          </a>
          <button
            type="button"
            onClick={() => guideRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="gt-guide-link"
          >
            {en ? "Step-by-step guide" : "شرح التثبيت خطوة بخطوة"}
          </button>
        </span>
      </div>

      {/* FULL GUIDE — accordion of 6 rows with gold medallion
          numbers and a connector line. */}
      <div ref={guideRef} className="mt-10 scroll-mt-4">
        <div className="gt-h2-wrap">
          <h2 className="shrink-0 text-[20px] font-extrabold leading-snug">
            {en ? "Step-by-step install guide" : "شرح التثبيت خطوة بخطوة"}
          </h2>
          <span className="gt-h2-rule" aria-hidden="true" />
        </div>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
          {en
            ? "Six steps with pictures — the same steps as the video, one by one."
            : "٦ خطوات بالصور — نفس خطوات الفيديو، خطوة خطوة."}
        </p>
        <div className="legend-guide-accordion gt-guide mt-4">
          {STEPS.map((s, i) => {
            const open = openStep === i;
            return (
              <div key={s.id} className="legend-guide-row">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenStep(open ? -1 : i)}
                  className="lux-btn legend-guide-head"
                >
                  <span className="gt-medal" aria-hidden="true">{i + 1}</span>
                  <span className="min-w-0 flex-1 text-start">
                    <span className="block truncate text-[15px] font-extrabold leading-snug">{en ? s.titleEn : s.titleAr}</span>
                    <span className="block text-[12px] font-semibold text-[var(--faint)]">{en ? s.badgeEn : s.badgeAr}</span>
                  </span>
                  <ChevronDown size={17} aria-hidden="true" className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <div className="legend-guide-body">
                    {s.visualType === "image" && s.imageSrc ? (
                      <span className="legend-guide-imgwrap">
                        <img src={s.imageSrc} alt="" loading="lazy" className="w-full rounded-[14px] border border-[var(--border)]" />
                        {s.hotspot && (
                          <span
                            className="legend-guide-hotspot"
                            style={{ top: s.hotspot.top, left: s.hotspot.left }}
                          >
                            {en ? s.hotspot.labelEn : s.hotspot.labelAr}
                          </span>
                        )}
                      </span>
                    ) : (
                      <span className="legend-guide-tile" aria-hidden="true">
                        {s.visualType === "download" ? <Download size={26} /> : <FolderDown size={26} />}
                      </span>
                    )}
                    <p className="text-[14px] leading-relaxed">{en ? s.descEn : s.descAr}</p>
                    <p className="legend-guide-tip">{en ? s.tipEn : s.tipAr}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
