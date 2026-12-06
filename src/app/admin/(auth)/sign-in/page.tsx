import type { Metadata } from "next";
import { SignInForm } from "@/components/admin/sign-in-form";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false } };

export default function SignInPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6">
      <p className="font-display text-lg font-extrabold">
        Fit with <span className="rounded bg-volt px-1.5 text-volt-ink">Simar</span>
      </p>
      <h1 className="font-display mt-6 mb-6 text-3xl font-extrabold">Admin</h1>
      <SignInForm />
    </main>
  );
}
