"use client";
import { useEffect, useRef } from "react";
import { drawMonogram, loadFonts, resolveFonts, type MonogramInput } from "@/lib/monogram";

/** Square canvas preview of a monogram, sharp on high-DPI screens. */
export function MonogramCanvas({ input, size, label, className }: { input: MonogramInput; size: number; label: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify(input);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let cancelled = false;
    const fonts = resolveFonts(canvas);
    loadFonts(fonts).then(() => {
      if (cancelled) return;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      canvas.width = canvas.height = Math.round(size * dpr);
      const ctx = canvas.getContext("2d")!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawMonogram(ctx, canvas.width, JSON.parse(key) as MonogramInput, fonts);
    });
    return () => {
      cancelled = true;
    };
  }, [key, size]);
  return <canvas ref={ref} role={label ? "img" : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : true} style={{ width: size, height: size, maxWidth: "100%" }} className={className} />;
}
