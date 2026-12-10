"use client";
import { useEffect, useState } from "react";

/** Shows messages sent with toast() from lib/synced, such as a failed save. */
export function Toaster() {
  const [items, setItems] = useState<{ id: number; text: string }[]>([]);
  useEffect(() => {
    const on = (e: Event) => {
      const id = Date.now() + Math.random();
      setItems((p) => [...p.slice(-2), { id, text: String((e as CustomEvent).detail) }]);
      setTimeout(() => setItems((p) => p.filter((x) => x.id !== id)), 6000);
    };
    window.addEventListener("aiw:toast", on);
    return () => window.removeEventListener("aiw:toast", on);
  }, []);
  return (
    <div aria-live="assertive" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
      {items.map((t) => (
        <p key={t.id} role="alert" className="pointer-events-auto max-w-md rounded-2xl bg-ink px-5 py-3 text-sm text-ivory shadow-[var(--shadow-lift)]">
          {t.text}
        </p>
      ))}
    </div>
  );
}
