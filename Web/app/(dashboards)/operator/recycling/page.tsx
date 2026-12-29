"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Recycle,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { REQUEST_STATUS_STYLES } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface RecyclingCenter {
  _id: string;
  name: string;
  address: string;
}

interface RecyclingItem {
  _id: string;
  categoryName: string;
  actualWeightKg: number;
  recyclableWeightKg: number;
  nonRecyclableWeightKg: number;
  recyclingCenterId: string | null;
  recyclingCenterName: string;
  processingNotes: string;
  processingStatus: "PENDING" | "PROCESSED";
}

interface PaidRequest {
  _id: string;
  requestNumber: string;
  customerName: string;
  status: string;
  paymentStatus: string;
  items: RecyclingItem[];
}

interface ItemDraft {
  recyclable: string;
  nonRecyclable: string;
  centerId: string;
  notes: string;
}

export default function OperatorRecyclingPage() {
  const [requests, setRequests] = useState<PaidRequest[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [drafts, setDrafts] = useState<Record<string, ItemDraft>>({});
  const [loading, setLoading] = useState(true);
  const [savingItemId, setSavingItemId] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError("");
      try {
        const [reqRes, centerRes] = await Promise.all([
          apiFetch<{ requests: PaidRequest[] }>("/recycling/my-paid"),
          apiFetch<{ centers: RecyclingCenter[] }>("/recycling/centers"),
        ]);

        const reqs = reqRes.requests || [];
        setRequests(reqs);
        setCenters(centerRes.centers || []);

        const initialDrafts: Record<string, ItemDraft> = {};
        for (const req of reqs) {
          for (const item of req.items) {
            initialDrafts[item._id] = {
              recyclable: String(item.recyclableWeightKg || 0),
              nonRecyclable: String(
                item.nonRecyclableWeightKg || item.actualWeightKg || 0
              ),
              centerId: item.recyclingCenterId || "",
              notes: item.processingNotes || "",
            };
          }
        }
        setDrafts(initialDrafts);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load paid requests for recycling."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadData();
  }, []);

  const updateDraft = (
    itemId: string,
    field: keyof ItemDraft,
    value: string
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        [field]: value,
      },
    }));
  };

  const handleSaveItem = async (requestId: string, item: RecyclingItem) => {
    setError("");
    setSuccess("");
    const draft = drafts[item._id];
    const recyclable = Number(draft?.recyclable || 0);
    const nonRecyclable = Number(draft?.nonRecyclable || 0);

    if (
      Math.abs(recyclable + nonRecyclable - item.actualWeightKg) > 0.01
    ) {
      setError(
        `For ${item.categoryName}, Recyclable (${recyclable} kg) + Non-Recyclable (${nonRecyclable} kg) must equal ${item.actualWeightKg} kg.`
      );
      return;
    }

    setSavingItemId(item._id);
    try {
      const res = await apiFetch<{ request: PaidRequest }>(
        `/recycling/${requestId}/items/${item._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            recyclableWeightKg: recyclable,
            nonRecyclableWeightKg: nonRecyclable,
            recyclingCenterId: draft?.centerId || null,
            processingNotes: draft?.notes || "",
          }),
        }
      );

      setRequests((prev) =>
        prev.map((r) => (r._id === requestId ? res.request : r))
      );
      setSuccess(`Saved sorting record for ${item.categoryName}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save recycling record."
      );
    } finally {
      setSavingItemId(null);
    }
  };

  const handleCompleteRequest = async (requestId: string) => {
    setError("");
    setSuccess("");
    setCompletingId(requestId);
    try {
      const res = await apiFetch<{ request: PaidRequest }>(
        `/recycling/${requestId}/complete`,
        { method: "PATCH" }
      );
      setRequests((prev) =>
        prev.map((r) => (r._id === requestId ? res.request : r))
      );
      setSuccess("Collection request marked as COMPLETED.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to complete request."
      );
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Waste Sorting &amp; Recycling
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Record recyclable and non-recyclable quantities for paid requests.
          Recyclable + Non-Recyclable must equal Actual Collected Weight.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-48 animate-pulse rounded-2xl border border-border bg-muted"
            />
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-sm text-muted-foreground">
          <Recycle className="mx-auto mb-2 h-7 w-7 opacity-50" />
          No paid requests waiting for waste sorting right now.
        </div>
      ) : (
        <div className="space-y-6">
          {requests.map((req) => {
            const allProcessed = req.items.every(
              (item) => item.processingStatus === "PROCESSED"
            );
            const isCompleted = req.status === "COMPLETED";
            const badge = REQUEST_STATUS_STYLES[req.status] || {
              label: req.status,
              className: "bg-muted text-foreground border-border",
            };

            return (
              <div
                key={req._id}
                className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-muted/30 px-6 py-4">
                  <div>
                    <p className="font-mono text-base font-bold text-foreground">
                      {req.requestNumber}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Customer: {req.customerName}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                        badge.className
                      )}
                    >
                      {badge.label}
                    </span>

                    {!isCompleted && (
                      <Button
                        size="sm"
                        disabled={!allProcessed || completingId === req._id}
                        onClick={() => void handleCompleteRequest(req._id)}
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        {completingId === req._id ? (
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                        )}
                        Mark as COMPLETED
                      </Button>
                    )}
                  </div>
                </div>

                <div className="divide-y divide-border p-6">
                  {req.items.map((item) => {
                    const draft = drafts[item._id] || {
                      recyclable: "0",
                      nonRecyclable: String(item.actualWeightKg),
                      centerId: "",
                      notes: "",
                    };
                    const recVal = Number(draft.recyclable) || 0;
                    const nonRecVal = Number(draft.nonRecyclable) || 0;
                    const isMatch =
                      Math.abs(recVal + nonRecVal - item.actualWeightKg) <=
                      0.01;
                    const recPct =
                      item.actualWeightKg > 0
                        ? Math.min(
                            100,
                            Math.round((recVal / item.actualWeightKg) * 100)
                          )
                        : 0;

                    return (
                      <div key={item._id} className="space-y-4 py-4 first:pt-0 last:pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-foreground">
                              {item.categoryName}
                            </p>
                            <p className="font-mono text-xs text-muted-foreground">
                              Actual Collected Weight: {item.actualWeightKg} kg
                            </p>
                          </div>
                          <span
                            className={cn(
                              "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                              item.processingStatus === "PROCESSED"
                                ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                                : "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                            )}
                          >
                            {item.processingStatus}
                          </span>
                        </div>

                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          <div
                            className="h-full bg-emerald-500 transition-all"
                            style={{ width: `${recPct}%` }}
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          <div className="space-y-1">
                            <label className="text-xs font-medium text-foreground">
                              Recyclable (kg)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              disabled={isCompleted}
                              value={draft.recyclable}
                              onChange={(e) =>
                                updateDraft(
                                  item._id,
                                  "recyclable",
                                  e.target.value
                                )
                              }
                              className="h-9 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-none focus:border-emerald-600 disabled:opacity-60"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-medium text-foreground">
                              Non-Recyclable (kg)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="0.1"
                              disabled={isCompleted}
                              value={draft.nonRecyclable}
                              onChange={(e) =>
                                updateDraft(
                                  item._id,
                                  "nonRecyclable",
                                  e.target.value
                                )
                              }
                              className="h-9 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-none focus:border-emerald-600 disabled:opacity-60"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-medium text-foreground">
                              Recycling Center (Optional)
                            </label>
                            <select
                              disabled={isCompleted}
                              value={draft.centerId}
                              onChange={(e) =>
                                updateDraft(
                                  item._id,
                                  "centerId",
                                  e.target.value
                                )
                              }
                              className="h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs outline-none focus:border-emerald-600 disabled:opacity-60"
                            >
                              <option value="">Select center...</option>
                              {centers.map((c) => (
                                <option key={c._id} value={c._id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-medium text-foreground">
                              Processing Notes
                            </label>
                            <input
                              type="text"
                              disabled={isCompleted}
                              value={draft.notes}
                              onChange={(e) =>
                                updateDraft(item._id, "notes", e.target.value)
                              }
                              placeholder="Sorting notes..."
                              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-emerald-600 disabled:opacity-60"
                            />
                          </div>
                        </div>

                        {!isCompleted && (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={cn(
                                "font-mono text-xs",
                                isMatch
                                  ? "text-emerald-600"
                                  : "text-destructive"
                              )}
                            >
                              Sum: {(recVal + nonRecVal).toFixed(2)} kg /{" "}
                              {item.actualWeightKg} kg
                            </span>

                            <Button
                              size="sm"
                              variant="outline"
                              disabled={!isMatch || savingItemId === item._id}
                              onClick={() => void handleSaveItem(req._id, item)}
                            >
                              {savingItemId === item._id ? (
                                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Save className="mr-1.5 h-3.5 w-3.5" />
                              )}
                              Save Sorting
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
