"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
  Settings2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { REQUEST_STATUS_STYLES, formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface AssignedRequestRow {
  _id: string;
  requestNumber: string;
  customerName: string;
  pickupAddress: string;
  preferredDate: string;
  status: string;
  items: { categoryName: string; estimatedWeightKg: number }[];
}

const STATUS_OPTIONS = [
  "ALL",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

export default function OperatorRequestsPage() {
  const [requests, setRequests] = useState<AssignedRequestRow[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        search,
        status,
        sort,
        page: String(page),
        limit: "10",
      });
      const res = await apiFetch<{
        requests: AssignedRequestRow[];
        pagination: { totalPages: number };
      }>(`/operator/requests?${params.toString()}`);
      setRequests(res.requests || []);
      setTotalPages(Math.max(1, res.pagination?.totalPages || 1));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load assigned requests."
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, sort, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRequests();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadRequests]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Assigned Requests
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Confirm pickup schedules, record collected weights, and confirm final
          fees.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search by request number or customer name..."
            className="h-10 w-full rounded-xl border border-input bg-background pr-3 pl-10 text-sm outline-none focus:border-emerald-600"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "ALL" ? "All Assigned Statuses" : opt.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <button
            type="button"
            onClick={() => {
              setPage(1);
              setSort((prev) => (prev === "newest" ? "oldest" : "newest"));
            }}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-input bg-background px-3 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            <ArrowUpDown className="h-4 w-4 text-emerald-600" />
            <span>{sort === "newest" ? "Newest First" : "Oldest First"}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3.5">Request #</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Pickup Address</th>
                <th className="px-4 py-3.5">Preferred Date</th>
                <th className="px-4 py-3.5">Categories</th>
                <th className="px-4 py-3.5">Est. Weight</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={8} className="px-4 py-4">
                      <div className="h-6 animate-pulse rounded bg-muted" />
                    </td>
                  </tr>
                ))
              ) : requests.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    No assigned requests found.
                  </td>
                </tr>
              ) : (
                requests.map((req) => {
                  const estWeight = req.items.reduce(
                    (sum, i) => sum + (i.estimatedWeightKg || 0),
                    0
                  );
                  const badge = REQUEST_STATUS_STYLES[req.status] || {
                    label: req.status,
                    className: "bg-muted text-foreground border-border",
                  };

                  return (
                    <tr
                      key={req._id}
                      className="transition-colors hover:bg-muted/25"
                    >
                      <td className="px-4 py-3.5 font-mono font-semibold text-foreground">
                        {req.requestNumber}
                      </td>
                      <td className="px-4 py-3.5 text-foreground">
                        {req.customerName}
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3.5 text-xs text-muted-foreground">
                        {req.pickupAddress}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {formatDate(req.preferredDate)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-foreground">
                        {req.items.map((i) => i.categoryName).join(", ")}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold">
                        {estWeight} kg
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                            badge.className
                          )}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          size="sm"
                          className="bg-emerald-600 text-white hover:bg-emerald-700"
                          render={<Link href={`/operator/requests/${req._id}`} />}
                        >
                          <Settings2 className="mr-1.5 h-3.5 w-3.5" />
                          Manage
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs text-muted-foreground">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
