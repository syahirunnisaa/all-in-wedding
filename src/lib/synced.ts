"use client";
/**
 * Supabase-backed client state with the same [value, setValue] API as the demo store.
 * - One shared cache per key, so every component sees the same data and it loads once.
 * - setValue updates the screen at once, then saves; on failure it rolls back and shows a toast.
 * - Saves for a key run one after another, so quick edits never race.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useSyncExternalStore } from "react";
import { getBrowserSupabase } from "./supabase/client";

export type Ctx = { sb: SupabaseClient; userId: string | null };
export type Remote<T> = {
  load: (ctx: Ctx) => Promise<T>;
  save: (ctx: Ctx, prev: T, next: T) => Promise<void>;
};

type Entry = { value: unknown; status: "idle" | "loading" | "ready"; listeners: Set<() => void>; chain: Promise<void> };
const entries = new Map<string, Entry>();
let ctxPromise: Promise<Ctx> | null = null;

function getCtx(): Promise<Ctx> {
  const sb = getBrowserSupabase()!;
  if (!ctxPromise) ctxPromise = sb.auth.getUser().then(({ data }) => ({ sb, userId: data.user?.id ?? null }));
  return ctxPromise;
}

/** Call after sign-in or sign-out so cached data is reloaded for the new user. */
export function resetSynced() {
  ctxPromise = null;
  for (const [, e] of entries) e.status = "idle";
  entries.forEach((e) => e.listeners.forEach((l) => l()));
}

export function toast(message: string) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("aiw:toast", { detail: message }));
}

function errText(e: unknown) {
  if (e && typeof e === "object" && "message" in e) return String((e as { message: unknown }).message);
  return "Something went wrong. Please try again.";
}

function entry(key: string, initial: unknown): Entry {
  let e = entries.get(key);
  if (!e) {
    e = { value: initial, status: "idle", listeners: new Set(), chain: Promise.resolve() };
    entries.set(key, e);
  }
  return e;
}

function emit(e: Entry) {
  e.listeners.forEach((l) => l());
}

export function useSynced<T>(key: string, initial: T, remote: Remote<T>): [T, (next: T | ((prev: T) => T)) => void] {
  const subscribe = useCallback(
    (cb: () => void) => {
      const e = entry(key, initial);
      e.listeners.add(cb);
      if (e.status === "idle") {
        e.status = "loading";
        getCtx()
          .then((ctx) => remote.load(ctx))
          .then((v) => {
            e.value = v;
            e.status = "ready";
            emit(e);
          })
          .catch((err) => {
            e.status = "ready";
            toast(errText(err));
            emit(e);
          });
      }
      return () => e.listeners.delete(cb);
    },
    // remote and initial are module constants in demo-stores
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  const value = useSyncExternalStore(
    subscribe,
    () => entry(key, initial).value as T,
    () => initial,
  );
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const e = entry(key, initial);
      const prev = e.value as T;
      const resolved = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
      e.value = resolved;
      emit(e);
      e.chain = e.chain.then(async () => {
        try {
          const ctx = await getCtx();
          await remote.save(ctx, prev, resolved);
        } catch (err) {
          if (e.value === resolved) {
            e.value = prev;
            emit(e);
          }
          toast(errText(err));
        }
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key],
  );
  return [value, set];
}

/** Throws when nobody is signed in. */
export function requireUser(ctx: Ctx): string {
  if (!ctx.userId) throw new Error("Please sign in first.");
  return ctx.userId;
}

/** Upserts added/changed rows and deletes removed ones, comparing by id. */
export async function syncList<T extends { id: string }>(
  ctx: Ctx,
  table: string,
  prev: T[],
  next: T[],
  toRow: (item: T, index: number) => Record<string, unknown>,
) {
  const before = new Map(prev.map((p, i) => [p.id, JSON.stringify(toRow(p, i))]));
  const changed = next
    .map((n, i) => ({ id: n.id, row: toRow(n, i) }))
    .filter(({ id, row }) => before.get(id) !== JSON.stringify(row))
    .map(({ id, row }) => ({ id, ...row }));
  const removed = prev.filter((p) => !next.some((n) => n.id === p.id)).map((p) => p.id);
  if (changed.length) {
    const { error } = await ctx.sb.from(table).upsert(changed);
    if (error) throw error;
  }
  if (removed.length) {
    const { error } = await ctx.sb.from(table).delete().in("id", removed);
    if (error) throw error;
  }
}
