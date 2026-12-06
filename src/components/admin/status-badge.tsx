import { cn } from "@/lib/utils";

const styles: Record<string, { label: string; className: string }> = {
  pending_payment: { label: "Awaiting payment", className: "bg-amber-100 text-amber-900" },
  confirmed: { label: "Confirmed", className: "bg-volt text-volt-ink" },
  completed: { label: "Completed", className: "bg-mist text-ink" },
  expired: { label: "Hold expired", className: "bg-mist text-muted" },
  cancelled: { label: "Cancelled", className: "bg-red-50 text-red-700" },
  no_show: { label: "No-show", className: "bg-red-50 text-red-700" },
};

export function StatusBadge({ status }: { status: string }) {
  const style = styles[status] ?? { label: status, className: "bg-mist" };
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", style.className)}>
      {style.label}
    </span>
  );
}
