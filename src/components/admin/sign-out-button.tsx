"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton({ className }: { className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await authClient.signOut();
        router.replace("/admin/sign-in");
      }}
      className={className ?? "min-h-11 rounded-xl text-left text-sm font-semibold text-muted hover:text-ink"}
    >
      Sign out
    </button>
  );
}
