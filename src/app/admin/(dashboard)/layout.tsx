import type { Metadata } from "next";
import { MobileNav } from "@/components/admin/mobile-nav";
import { Sidebar } from "@/components/admin/sidebar";
import { requireAdmin } from "@/lib/require-admin";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

// Admin pages always show live data.
export const dynamic = "force-dynamic";

/** Every page under /admin (except sign-in) goes through this check first. */
export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireAdmin();
  return (
    <div className="flex min-h-dvh bg-mist">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-8 md:pb-10">
        <div className="mx-auto max-w-4xl">{children}</div>
      </main>
      <MobileNav />
    </div>
  );
}
