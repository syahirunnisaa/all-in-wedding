"use client";
/**
 * Monogram drawing on <canvas>, shared by the preview cards, the PNG download and the wedding card.
 * Fonts come from CSS variables set by next/font (see lib/fonts.ts and app/layout.tsx).
 */

export type MonogramStyle = { id: string; en: string; ms: string };
export const MONOGRAM_STYLES: MonogramStyle[] = [
  { id: "classic", en: "Classic serif", ms: "Serif klasik" },
  { id: "script", en: "Romantic script", ms: "Tulisan romantik" },
  { id: "stacked", en: "Stacked diagonal", ms: "Bertingkat" },
  { id: "circle", en: "Circle seal", ms: "Cop bulat" },
  { id: "arch", en: "Arch frame", ms: "Bingkai gerbang" },
  { id: "modern", en: "Modern minimal", ms: "Moden ringkas" },
  { id: "crest", en: "Laurel crest", ms: "Lambang daun" },
];

export const MONOGRAM_COLORS = [
  { id: "#8A6D3B", en: "Champagne gold", ms: "Emas" },
  { id: "#2B2624", en: "Ink", ms: "Hitam" },
  { id: "#3F5137", en: "Sage", ms: "Hijau sage" },
  { id: "#A8605A", en: "Dusty rose", ms: "Merah jambu pudar" },
  { id: "#1F3A5F", en: "Navy", ms: "Biru tua" },
];

export type MonogramInput = { first: string; second: string; date?: string; style: string; color: string; fullNames?: boolean };

export const initial = (name: string) => (name.trim().match(/\p{L}/u)?.[0] ?? "?").toUpperCase();

/** Resolves a next/font CSS variable to a canvas-ready family list. */
export function fontFamily(el: Element, cssVar: string, fallback: string) {
  const v = getComputedStyle(el).getPropertyValue(cssVar).trim();
  return v || fallback;
}

export type Fonts = { serif: string; script: string; caps: string; garamond: string; sans: string };

export function resolveFonts(el: Element): Fonts {
  return {
    serif: fontFamily(el, "--font-playfair", "Georgia, serif"),
    script: fontFamily(el, "--font-script", "cursive"),
    caps: fontFamily(el, "--font-cinzel", "Georgia, serif"),
    garamond: fontFamily(el, "--font-cormorant", "Georgia, serif"),
    sans: fontFamily(el, "--font-inter", "system-ui, sans-serif"),
  };
}

export async function loadFonts(f: Fonts) {
  if (!("fonts" in document)) return;
  await Promise.all(
    [`64px ${f.serif}`, `italic 64px ${f.serif}`, `64px ${f.script}`, `64px ${f.caps}`, `italic 64px ${f.garamond}`, `500 64px ${f.sans}`].map((s) =>
      document.fonts.load(s).catch(() => undefined),
    ),
  );
}

function fmtDate(iso?: string) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return d && m && y ? `${d} . ${m} . ${y}` : "";
}

/** Draws a monogram centred in a square of `size` px (in canvas units). */
export function drawMonogram(ctx: CanvasRenderingContext2D, size: number, input: MonogramInput, f: Fonts) {
  const A = initial(input.first);
  const B = initial(input.second);
  const date = fmtDate(input.date);
  const c = size / 2;
  const u = size / 100; // 1 unit = 1% of the box
  ctx.save();
  ctx.fillStyle = input.color;
  ctx.strokeStyle = input.color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const text = (s: string, x: number, y: number, font: string, spacing = 0) => {
    ctx.font = font;
    if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${spacing}px`;
    ctx.fillText(s, x, y);
    if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0px";
  };
  const names = `${input.first.trim()} & ${input.second.trim()}`.toUpperCase();

  switch (input.style) {
    case "script": {
      text(A, c - 14 * u, c - 2 * u, `${40 * u}px ${f.script}`);
      text(B, c + 16 * u, c + 4 * u, `${40 * u}px ${f.script}`);
      text("&", c + 1 * u, c + 4 * u, `${18 * u}px ${f.script}`);
      if (date) text(date, c, c + 34 * u, `500 ${4.6 * u}px ${f.sans}`, 1.2 * u);
      break;
    }
    case "stacked": {
      text(A, c - 15 * u, c - 14 * u, `${34 * u}px ${f.caps}`);
      text(B, c + 15 * u, c + 16 * u, `${34 * u}px ${f.caps}`);
      ctx.lineWidth = 0.6 * u;
      ctx.beginPath();
      ctx.moveTo(c - 22 * u, c + 26 * u);
      ctx.lineTo(c + 22 * u, c - 26 * u);
      ctx.stroke();
      if (date) text(date, c, c + 40 * u, `500 ${4.4 * u}px ${f.sans}`, 1.2 * u);
      break;
    }
    case "circle": {
      ctx.lineWidth = 0.7 * u;
      ctx.beginPath();
      ctx.arc(c, c, 40 * u, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 0.35 * u;
      ctx.beginPath();
      ctx.arc(c, c, 36.5 * u, 0, Math.PI * 2);
      ctx.stroke();
      text(A, c - 11 * u, c - 3 * u, `italic ${30 * u}px ${f.garamond}`);
      text(B, c + 11 * u, c - 3 * u, `italic ${30 * u}px ${f.garamond}`);
      text("&", c, c - 1 * u, `italic ${9 * u}px ${f.garamond}`);
      text(date || "·", c, c + 21 * u, `500 ${3.8 * u}px ${f.sans}`, 1 * u);
      break;
    }
    case "arch": {
      ctx.lineWidth = 0.6 * u;
      const w = 30 * u;
      const top = c - 40 * u;
      const bottom = c + 34 * u;
      ctx.beginPath();
      ctx.moveTo(c - w, bottom);
      ctx.lineTo(c - w, top + w);
      ctx.arc(c, top + w, w, Math.PI, 0);
      ctx.lineTo(c + w, bottom);
      ctx.stroke();
      text(`${A} · ${B}`, c, c - 2 * u, `${21 * u}px ${f.caps}`);
      text(names.length > 22 ? `${A} & ${B}` : names, c, c + 16 * u, `500 ${3.6 * u}px ${f.sans}`, 0.8 * u);
      if (date) text(date, c, c + 24 * u, `500 ${3.4 * u}px ${f.sans}`, 0.8 * u);
      break;
    }
    case "modern": {
      text(A, c - 15 * u, c - 6 * u, `500 ${26 * u}px ${f.sans}`);
      text(B, c + 15 * u, c - 6 * u, `500 ${26 * u}px ${f.sans}`);
      ctx.lineWidth = 0.6 * u;
      ctx.beginPath();
      ctx.moveTo(c, c - 20 * u);
      ctx.lineTo(c, c + 8 * u);
      ctx.stroke();
      text(names.length > 26 ? `${A} & ${B}` : names, c, c + 20 * u, `500 ${3.8 * u}px ${f.sans}`, 1 * u);
      if (date) text(date, c, c + 28 * u, `${3.4 * u}px ${f.sans}`, 1 * u);
      break;
    }
    case "crest": {
      // Two laurel branches curving up around the initials.
      ctx.lineWidth = 0.5 * u;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(c, c + 2 * u, 34 * u, side < 0 ? Math.PI * 0.62 : Math.PI * 0.38, side < 0 ? Math.PI * 1.22 : -Math.PI * 0.22, side > 0);
        ctx.stroke();
        for (let i = 0; i < 7; i++) {
          const a = side < 0 ? Math.PI * (0.66 + i * 0.08) : Math.PI * (0.34 - i * 0.08);
          const x = c + Math.cos(a) * 34 * u;
          const y = c + 2 * u + Math.sin(a) * 34 * u;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(a + (side < 0 ? -Math.PI / 2 - 0.5 : Math.PI / 2 + 0.5));
          ctx.beginPath();
          ctx.ellipse(0, -3.2 * u, 1.4 * u, 3.4 * u, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      text(`${A}${B}`, c, c - 1 * u, `${28 * u}px ${f.serif}`, 1 * u);
      if (date) text(date, c, c + 22 * u, `500 ${3.6 * u}px ${f.sans}`, 1 * u);
      break;
    }
    default: {
      // classic
      text(`${A} & ${B}`, c, c - 4 * u, `${28 * u}px ${f.serif}`);
      ctx.lineWidth = 0.4 * u;
      ctx.beginPath();
      ctx.moveTo(c - 18 * u, c + 15 * u);
      ctx.lineTo(c + 18 * u, c + 15 * u);
      ctx.stroke();
      if (date) text(date, c, c + 23 * u, `500 ${4.2 * u}px ${f.sans}`, 1.2 * u);
    }
  }
  ctx.restore();
}

/** Renders a monogram to a PNG data URL. */
export function monogramPng(input: MonogramInput, f: Fonts, size = 1200, background?: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, size, size);
  }
  drawMonogram(ctx, size, input, f);
  return canvas.toDataURL("image/png");
}
