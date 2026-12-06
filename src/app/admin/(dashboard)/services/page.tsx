import type { Metadata } from "next";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { Notice, PageHeader } from "@/components/admin/page-header";
import { listServices } from "@/server/services/catalog.service";
import { addPlanAction, deletePlanAction, saveServiceAction } from "../actions";

export const metadata: Metadata = { title: "Services & prices" };

const field = "min-h-11 w-full rounded-xl border-2 border-line bg-white px-3 text-base outline-none focus:border-ink";

type ServiceRow = Awaited<ReturnType<typeof listServices>>[number];

/** The fields shared by "edit" and "add": name, description, price, order, shown. */
function ServiceFields({ service, isCall }: { service?: ServiceRow; isCall: boolean }) {
  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_10rem]">
      <label className="flex flex-col text-sm font-semibold">
        Name
        <input name="name" defaultValue={service?.name} required maxLength={80} className={field} />
      </label>
      <label className="flex flex-col text-sm font-semibold">
        Price (₱)
        <input
          name="pricePhp"
          type="number"
          inputMode="numeric"
          min={1}
          defaultValue={service?.pricePhp ?? ""}
          required={isCall}
          placeholder={isCall ? undefined : "After call"}
          className={field}
        />
      </label>
      <label className="flex flex-col text-sm font-semibold sm:col-span-2">
        Description
        <textarea
          name="description"
          defaultValue={service?.description}
          rows={2}
          maxLength={400}
          className={`${field} py-2`}
        />
      </label>
      <label className="flex flex-col text-sm font-semibold">
        Order on the page
        <input
          name="sortOrder"
          type="number"
          inputMode="numeric"
          min={0}
          defaultValue={service?.sortOrder ?? 10}
          className={field}
        />
      </label>
      {isCall ? (
        <input type="hidden" name="visible" value="on" />
      ) : (
        <label className="flex items-center gap-2 self-end pb-3 text-sm font-semibold">
          <input type="checkbox" name="visible" defaultChecked={service?.visible ?? true} className="size-5" />
          Show on website
        </label>
      )}
    </div>
  );
}

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  const all = await listServices();
  const call = all.find((s) => s.kind === "call");
  const plans = all.filter((s) => s.kind === "plan");

  return (
    <>
      <PageHeader title="Services & prices" />
      <Notice code={notice} />

      {call && (
        <section className="mb-6 rounded-2xl bg-white p-4">
          <h2 className="font-bold">The Assessment Call</h2>
          <p className="mb-3 text-sm text-muted">
            What clients book and pay for. A new price applies to new bookings; booked calls keep the price they
            paid. The call length is in Hours → Booking rules.
          </p>
          <form action={saveServiceAction} className="space-y-3">
            <input type="hidden" name="id" value={call.id} />
            <ServiceFields service={call} isCall />
            <ConfirmButton question="Save the call? New bookings will pay this price.">Save call</ConfirmButton>
          </form>
        </section>
      )}

      <h2 className="mb-1 font-bold">Plans</h2>
      <p className="mb-3 text-sm text-muted">
        Shown under &quot;After your call&quot;. Leave the price empty to show &quot;Price shared after your
        call&quot;.
      </p>
      {plans.map((plan) => (
        <section key={plan.id} className="mb-4 rounded-2xl bg-white p-4">
          <form action={saveServiceAction} className="space-y-3">
            <input type="hidden" name="id" value={plan.id} />
            <ServiceFields service={plan} isCall={false} />
            <div className="flex flex-wrap gap-2">
              <ConfirmButton>Save</ConfirmButton>
              <ConfirmButton
                variant="danger"
                formAction={deletePlanAction}
                question={`Delete "${plan.name}"? It disappears from the website.`}
              >
                Delete
              </ConfirmButton>
            </div>
          </form>
        </section>
      ))}

      <section className="rounded-2xl border-2 border-dashed border-line p-4">
        <h2 className="mb-3 font-bold">Add a plan</h2>
        <form action={addPlanAction} className="space-y-3">
          <ServiceFields isCall={false} />
          <ConfirmButton>Add plan</ConfirmButton>
        </form>
      </section>
    </>
  );
}
