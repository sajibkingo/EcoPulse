"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  PlusCircle,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import {
  PAYMENT_STATUS_STYLES,
  REQUEST_STATUS_STYLES,
  formatCurrency,
  formatDate,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface CollectionRequestRow {
  _id: string;
  requestNumber: string;
  areaName: string;
  preferredDate: string;
  estimatedFee: number;
  finalFee: number;
  status: string;
  paymentStatus: string;
  items: { categoryName: string; estimatedWeightKg: number }[];
  createdAt: string;
}

const STATUS_OPTIONS = [
  "ALL",
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

export default function CustomerRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequestRow[]>([]);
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
        limit: "8",
      });
      const res = await apiFetch<{
        requests: CollectionRequestRow[];
        pagination: { totalPages: number };
      }>(`/requests/my?${params.toString()}`);
      setRequests(res.requests || []);
      setTotalPages(Math.max(1, res.pagination?.totalPages || 1));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load collection requests."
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Collection Requests
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Search, filter, and track every waste collection request you have
            submitted.
          </p>
        </div>

        <Button
          className="w-fit bg-emerald-600 text-white hover:bg-emerald-700"
          render={<Link href="/dashboard/request-pickup" />}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          New Request
        </Button>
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
            placeholder="Search by request number (e.g. ECO-2026-...)"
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
                {opt === "ALL" ? "All Statuses" : opt.replaceAll("_", " ")}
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
                <th className="px-4 py-3.5">Categories</th>
                <th className="px-4 py-3.5">Pickup Date</th>
                <th className="px-4 py-3.5">Fee</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={7} className="px-4 py-4">
                      <div className="h-6 animate-pulse rounded bg-muted" />
                    </td>
                  </tr>
                ))
              ) : requests.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    No collection requests found.
                  </td>
                </tr>
              ) : (
                requests.map((req) => {
                  const statusStyle = REQUEST_STATUS_STYLES[req.status] || {
                    label: req.status,
                    className: "bg-muted text-foreground border-border",
                  };
                  const paymentStyle = PAYMENT_STATUS_STYLES[
                    req.paymentStatus
                  ] || {
                    label: req.paymentStatus,
                    className: "bg-muted text-foreground border-border",
                  };

                  return (
                    <tr
                      key={req._id}
                      className="transition-colors hover:bg-muted/25"
                    >
                      <td className="px-4 py-3.5">
                        <p className="font-mono font-semibold text-foreground">
                          {req.requestNumber}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(req.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-foreground">
                        {req.items.map((i) => i.categoryName).join(", ")}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {formatDate(req.preferredDate)}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-foreground">
                        {formatCurrency(
                          req.finalFee > 0 ? req.finalFee : req.estimatedFee
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                            statusStyle.className
                          )}
                        >
                          {statusStyle.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                            paymentStyle.className
                          )}
                        >
                          {paymentStyle.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          render={<Link href={`/dashboard/requests/${req._id}`} />}
                        >
                          <Eye className="mr-1.5 h-3.5 w-3.5" />
                          Details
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
