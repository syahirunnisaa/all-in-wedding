import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "Create your planner", robots: { index: false } };

export default function RegisterPage() {
  return (
    <div className="container-page grid items-center gap-12 py-14 md:grid-cols-2">
      <Photo alt="" tone="sage" className="hidden h-[560px] rounded-t-full rounded-b-[28px] md:block" />
      <div className="mx-auto w-full max-w-md">
        <h1 className="text-[clamp(32px,4.5vw,46px)] leading-[1.1]">Start planning together</h1>
        <p className="mb-8 mt-2 text-taupe">Free checklist, budget tracker, guest list and saved vendors.</p>
        <RegisterForm />
      </div>
    </div>
  );
}
