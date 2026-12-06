import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { ResultForm } from "@/components/admin/result-form";

export const metadata: Metadata = { title: "Add a result" };

export default function NewResultPage() {
  return (
    <>
      <Link href="/admin/results" className="mb-4 inline-block text-sm font-semibold text-muted hover:text-ink">
        ← Client results
      </Link>
      <PageHeader title="Add a result" />
      <ResultForm />
    </>
  );
}
