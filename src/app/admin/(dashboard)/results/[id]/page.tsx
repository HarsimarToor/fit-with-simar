import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PageHeader } from "@/components/admin/page-header";
import { ResultForm } from "@/components/admin/result-form";
import { publicPhotoUrl } from "@/lib/storage";
import { bookingIdSchema } from "@/server/validation/booking";
import { getTestimonial } from "@/server/services/testimonial.service";
import { deleteResultAction } from "../../actions";

export const metadata: Metadata = { title: "Edit result" };

export default async function EditResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!bookingIdSchema.safeParse(id).success) notFound(); // same UUID check
  const result = await getTestimonial(id);
  if (!result) notFound();

  return (
    <>
      <Link href="/admin/results" className="mb-4 inline-block text-sm font-semibold text-muted hover:text-ink">
        ← Client results
      </Link>
      <PageHeader title={`${result.firstName}'s result`} />
      <ResultForm
        initial={{
          id: result.id,
          firstName: result.firstName,
          months: result.months,
          quote: result.quote,
          visible: result.visible,
          sortOrder: result.sortOrder,
          before: { path: result.beforePath, url: publicPhotoUrl(result.beforePath) },
          after: { path: result.afterPath, url: publicPhotoUrl(result.afterPath) },
        }}
      />
      <form action={deleteResultAction} className="mt-6">
        <input type="hidden" name="id" value={result.id} />
        <ConfirmButton variant="danger" question={`Delete ${result.firstName}'s result and photos? This can't be undone.`}>
          Delete result
        </ConfirmButton>
      </form>
    </>
  );
}
