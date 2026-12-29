export const REQUEST_STATUS_STYLES: Record<
  string,
  { label: string; className: string }
> = {
  REQUESTED: {
    label: "Requested",
    className:
      "bg-amber-500/10 text-amber-700 border-amber-500/25 dark:text-amber-300",
  },
  APPROVED: {
    label: "Approved",
    className: "bg-sky-500/10 text-sky-700 border-sky-500/25 dark:text-sky-300",
  },
  SCHEDULED: {
    label: "Scheduled",
    className:
      "bg-blue-500/10 text-blue-700 border-blue-500/25 dark:text-blue-300",
  },
  COLLECTED: {
    label: "Collected",
    className:
      "bg-indigo-500/10 text-indigo-700 border-indigo-500/25 dark:text-indigo-300",
  },
  AWAITING_PAYMENT: {
    label: "Awaiting Payment",
    className:
      "bg-orange-500/10 text-orange-700 border-orange-500/25 dark:text-orange-300",
  },
  PAID: {
    label: "Paid",
    className:
      "bg-teal-500/10 text-teal-700 border-teal-500/25 dark:text-teal-300",
  },
  COMPLETED: {
    label: "Completed",
    className:
      "bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:text-emerald-300",
  },
  REJECTED: {
    label: "Rejected",
    className:
      "bg-rose-500/10 text-rose-700 border-rose-500/25 dark:text-rose-300",
  },
  CANCELLED: {
    label: "Cancelled",
    className:
      "bg-slate-500/10 text-slate-700 border-slate-500/25 dark:text-slate-300",
  },
};

export const PAYMENT_STATUS_STYLES: Record<
  string,
  { label: string; className: string }
> = {
  UNPAID: {
    label: "Unpaid",
    className:
      "bg-amber-500/10 text-amber-700 border-amber-500/25 dark:text-amber-300",
  },
  PENDING: {
    label: "Pending",
    className: "bg-sky-500/10 text-sky-700 border-sky-500/25 dark:text-sky-300",
  },
  PAID: {
    label: "Paid",
    className:
      "bg-emerald-500/10 text-emerald-700 border-emerald-500/25 dark:text-emerald-300",
  },
  FAILED: {
    label: "Failed",
    className:
      "bg-rose-500/10 text-rose-700 border-rose-500/25 dark:text-rose-300",
  },
};

export const WORKFLOW_TIMELINE = [
  { key: "REQUESTED", label: "Requested" },
  { key: "APPROVED", label: "Approved" },
  { key: "SCHEDULED", label: "Scheduled" },
  { key: "COLLECTED", label: "Collected" },
  { key: "AWAITING_PAYMENT", label: "Awaiting Payment" },
  { key: "PAID", label: "Paid" },
  { key: "COMPLETED", label: "Completed" },
] as const;

export function formatCurrency(amount: number): string {
  return `$${Number(amount || 0).toFixed(2)}`;
}

export function formatDate(dateString?: string | null): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
