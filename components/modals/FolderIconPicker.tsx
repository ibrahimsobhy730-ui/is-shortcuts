"use client";

/* Folder icon picker — extracted from components/App.tsx (2026-11-26
   lightness split). The catalogue is 490 icons: the original 127
   (App.tsx FOLDER_ICON_OPTIONS — keys and labels untouched, their
   categories live in folder-icon-catalog.ts) + 365 new ones that
   live ONLY in the lazy folder-icon-catalog module, so first-load
   JS never grows. The picker itself loads via next/dynamic.
   Shared leaf items come from "../App". */

import { useMemo, useState } from "react";
import { Pipette, Search, Sparkles } from "lucide-react";
import {
  FOLDER_COLOR_OPTIONS,
  FOLDER_ICON_OPTIONS,
  I,
  Icon,
  isCustomColor,
} from "../App";
import {
  EXTRA_FOLDER_ICONS,
  FOLDER_ICON_CATEGORIES,
  FOLDER_ICON_CATEGORY_BY_KEY,
  type FolderIconCategoryKey,
  type FolderIconOption,
} from "./folder-icon-catalog";
import type { Lang } from "../App";

/* ---------- folder icon picker ----------
   One grid used by both the create sheet and the folder settings:
   «تلقائية» (null) first — the icon follows the folder's name —
   then every catalogue icon as a labelled tile. The selected tile
   wears the royal-lux gradient (accent-following, same language
   as the gold buttons); the rest stay quiet hairline tiles that
   lift along a curve on hover. Tiles enter along an arc
   (translate + tilt, transform/opacity only, staggered) when the
   picker opens or the category changes; reduced motion gets no
   animation at all. */

export function FolderIconPicker({
  value,
  onChange,
  lang,
  compact = false,
  colorValue,
  onColorChange,
}: {
  value: string | null;
  onChange: (key: string | null) => void;
  lang: Lang;
  /* Compact = a shorter grid, used in the folder-create sheet so
     the sheet's other sections (above all: moving replies in) stay
     in view without a long scroll. */
  compact?: boolean;
  /* The folder's chosen icon colour (v73): when onColorChange is
     given, a colour row renders under the icon grid — «تلقائي»
     (null, the colour follows the folder's name) plus the fixed
     palette. The colour tints the folder's icon and tile
     everywhere they appear. */
  colorValue?: string | null;
  onColorChange?: (key: string | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<FolderIconCategoryKey | "all">("all");
  const tile =
    "icon-tile icon-tile-arc flex flex-col items-center justify-center gap-1 rounded-[10px] border px-1 py-2 text-center";
  /* The colour wheel's state, derived once here: the folder's
     custom hex when it wears one, and the wheel's resting value
     (the named colour's swatch, so the wheel opens on the colour
     already in use). */
  const customColor = isCustomColor(colorValue) ? colorValue : null;
  const wheelValue =
    customColor ??
    FOLDER_COLOR_OPTIONS.find((o) => o.key === colorValue)?.swatch ??
    "#1668C4";
  /* The full catalogue: original 127 (category from the map) +
     the 365 lazy extras. Built once — the module is already in
     the picker's chunk, so this costs nothing on first load. */
  const all: FolderIconOption[] = useMemo(
    () => [
      ...FOLDER_ICON_OPTIONS.map((o) => ({
        ...o,
        cat: FOLDER_ICON_CATEGORY_BY_KEY[o.key] ?? "general",
      })),
      ...EXTRA_FOLDER_ICONS,
    ],
    [],
  );
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const o of all) m.set(o.cat, (m.get(o.cat) ?? 0) + 1);
    return m;
  }, [all]);
  const q = query.trim().toLowerCase();
  const visible = useMemo(() => {
    if (q) {
      return all.filter(
        (o) =>
          o.ar.includes(query.trim()) ||
          o.en.toLowerCase().includes(q) ||
          o.key.includes(q),
      );
    }
    if (cat === "all") return all;
    return all.filter((o) => o.cat === cat);
  }, [all, q, cat, query]);
  /* Arc tilt per tile: the column's distance from the grid centre
     (7 columns on sm+, 4 on mobile — the 7-based sweep still
     reads as a gentle curve on 4). The entrance animation
     consumes --arc and --i (stagger, capped at 24). */
  const arcStyle = (idx: number) =>
    ({
      "--i": idx,
      "--arc": `${((idx % 7) - 3) * 1.5}deg`,
    }) as React.CSSProperties;
  return (
    <div>
      <div className="relative mb-2">
        <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-[var(--faint)]">
          <Icon d={Search} size={15} />
        </span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={lang === "en" ? `Search ${all.length} icons…` : `ابحث في ${all.length} أيقونة…`}
          aria-label={lang === "en" ? "Search icons" : "بحث في الأيقونات"}
          className="w-full rounded-[10px] border border-[var(--border)] bg-[var(--surface)] py-2 pe-3 ps-9 text-sm text-[var(--text)] placeholder:text-[var(--faint)] focus:border-[var(--border-strong)] focus:outline-none"
        />
      </div>
      {!q && (
        <div className="mb-2 flex gap-1.5 overflow-x-auto overscroll-contain pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label={lang === "en" ? "Icon categories" : "تصنيفات الأيقونات"}>
          <button
            type="button"
            role="tab"
            aria-selected={cat === "all"}
            onClick={() => setCat("all")}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${cat === "all" ? "bg-[var(--accent)] text-[var(--accent-ink)]" : "bg-[var(--surface-alt)] text-[var(--dim)] hover:text-[var(--text)]"}`}
          >
            {lang === "en" ? `All · ${all.length}` : `الكل · ${all.length}`}
          </button>
          {FOLDER_ICON_CATEGORIES.map((c) => {
            const active = cat === c.key;
            return (
              <button
                key={c.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCat(c.key)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-bold ${active ? "bg-[var(--accent)] text-[var(--accent-ink)]" : "bg-[var(--surface-alt)] text-[var(--dim)] hover:text-[var(--text)]"}`}
              >
                {lang === "en" ? `${c.en} · ${counts.get(c.key) ?? 0}` : `${c.ar} · ${counts.get(c.key) ?? 0}`}
              </button>
            );
          })}
        </div>
      )}
    <div key={cat} className={`grid ${compact ? "max-h-40" : "max-h-64"} grid-cols-4 gap-1.5 overflow-y-auto overscroll-contain pe-0.5 sm:grid-cols-7`} role="radiogroup" aria-label={lang === "en" ? "Folder icon" : "أيقونة المجلد"}>
      {!q && cat === "all" && (
      <button
        type="button"
        role="radio"
        aria-checked={value === null}
        aria-label={lang === "en" ? "Automatic icon" : "أيقونة تلقائية"}
        data-tip={lang === "en" ? "Automatic — the icon follows the folder's name" : "تلقائية — الأيقونة بتتبع اسم المجلد وموضوعه"}
        onClick={() => onChange(null)}
        style={arcStyle(0)}
        className={`${tile} ${value === null ? "icon-tile-lux" : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"}`}
      >
        <Icon d={Sparkles} size={19} />
        <span className="text-[10.5px] font-bold leading-none">{lang === "en" ? "Auto" : "تلقائية"}</span>
      </button>
      )}
      {visible.map((o, idx) => {
        const active = value === o.key;
        return (
          <button
            key={o.key}
            type="button"
            role="radio"
            aria-checked={active}
            data-cat={o.cat}
            aria-label={lang === "en" ? `Icon: ${o.en}` : `أيقونة: ${o.ar}`}
            data-tip={lang === "en" ? o.en : o.ar}
            onClick={() => onChange(o.key)}
            style={arcStyle(idx + 1)}
            className={`${tile} ${active ? "icon-tile-lux" : "border-[var(--border)] bg-[var(--surface)] text-[var(--dim)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"}`}
          >
            <Icon d={o.icon} size={19} />
            <span className="w-full truncate text-[10.5px] font-bold leading-none">{lang === "en" ? o.en : o.ar}</span>
          </button>
        );
      })}
      {q && visible.length === 0 && (
        <p className="col-span-full py-4 text-center text-sm text-[var(--faint)]">
          {lang === "en" ? "No icon matches your search." : "لا توجد أيقونة تطابق بحثك."}
        </p>
      )}
    </div>
    {onColorChange && (
      <div className="mt-3 border-t border-[var(--border)] pt-3">
        <span className="mb-1.5 block text-sm font-bold">{lang === "en" ? "Icon colour" : "لون الأيقونة"}</span>
        <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label={lang === "en" ? "Icon colour" : "لون الأيقونة"}>
          <button
            type="button"
            role="radio"
            aria-checked={!colorValue}
            aria-label={lang === "en" ? "Automatic colour" : "لون تلقائي"}
            data-tip={lang === "en" ? "Automatic — the colour follows the folder's name" : "تلقائي — اللون بيتبع اسم المجلد"}
            onClick={() => onColorChange(null)}
            className={`lux-btn rounded-full px-3 py-1.5 text-xs font-bold ${!colorValue ? "bg-[var(--accent)] text-[var(--accent-ink)]" : "bg-[var(--surface-alt)] text-[var(--dim)] hover:text-[var(--text)]"}`}
          >
            {lang === "en" ? "Auto" : "تلقائي"}
          </button>
          {FOLDER_COLOR_OPTIONS.map((c) => {
            const active = colorValue === c.key;
            return (
              <button
                key={c.key}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={lang === "en" ? `Icon colour: ${c.en}` : `لون الأيقونة: ${c.ar}`}
                data-tip={lang === "en" ? c.en : c.ar}
                onClick={() => onColorChange(c.key)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white transition-transform hover:scale-110"
                style={{ background: c.swatch, boxShadow: active ? `0 0 0 2px var(--surface), 0 0 0 4px ${c.swatch}` : undefined }}
              >
                {active && <Icon d={I.check} size={14} />}
              </button>
            );
          })}
          <label
            className="relative flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-white transition-transform hover:scale-110"
            style={{
              background: customColor ?? "conic-gradient(#ef4444, #f59e0b, #84cc16, #06b6d4, #6366f1, #d946ef, #ef4444)",
              boxShadow: customColor ? `0 0 0 2px var(--surface), 0 0 0 4px ${customColor}` : undefined,
            }}
            data-tip={lang === "en" ? "Any colour…" : "أي لون…"}
          >
            {customColor ? <Icon d={I.check} size={14} /> : <Pipette size={13} aria-hidden="true" />}
            <input
              type="color"
              aria-label={lang === "en" ? "Pick any icon colour" : "اختيار أي لون للأيقونة"}
              value={wheelValue}
              onChange={(e) => onColorChange(e.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </label>
        </div>
        <span className="mt-1.5 block text-xs leading-relaxed text-[var(--dim)]">
          {lang === "en"
            ? "This folder's own colour — it tints its icon and tile in the sidebar, its header and its cards. The colour wheel picks literally any colour. Auto keeps the colour that follows the folder's name."
            : "لون خاص بالمجلد ده — بيتلوّن بيه أيقونته وبلاطته في القائمة الجانبية ورأسه وكروته. عجلة الألوان بتختار أي لون حرفياً. «تلقائي» بيسيب اللون اللي بيتبع اسم المجلد."}
        </span>
      </div>
    )}
    </div>
  );
}
