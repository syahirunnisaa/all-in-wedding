import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Photo } from "@/components/Photo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="container-page grid items-center gap-12 py-14 md:grid-cols-2">
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-[clamp(32px,4.5vw,46px)] leading-[1.1]">Welcome back</h1>
        <p className="mb-8 mt-2 text-taupe">Sign in to your planner, vendor dashboard or admin panel.</p>
        <Suspense>
          <LoginForm />
        </Suspense>
        <p className="mt-6 text-sm text-taupe">
          New here? <Link href="/register" className="font-medium text-gold underline">Create a couple account</Link> or{" "}
          <Link href="/vendor/register" className="font-medium text-gold underline">list your business</Link>.
        </p>
      </div>
      <Photo alt="" tone="blush" className="hidden h-[560px] rounded-t-full rounded-b-[28px] md:block" />
    </div>
  );
}
