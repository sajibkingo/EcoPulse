"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Search,
  UserCheck,
  X,
  XCircle,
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

interface AdminRequestRow {
  _id: string;
  requestNumber: string;
  customerName: string;
  customerEmail: string;
  areaName: string;
  pickupAddress: string;
  preferredDate: string;
  preferredTimeSlot: string;
  operatorId: string | null;
  operatorName: string;
  estimatedFee: number;
  finalFee: number;
  status: string;
  paymentStatus: string;
  rejectionReason: string;
  items: {
    categoryName: string;
    estimatedWeightKg: number;
    actualWeightKg: number;
    unitPrice: number;
  }[];
  createdAt: string;
}

interface ActiveOperator {
  _id: string;
  name: string;
  email: string;
  isActive: boolean;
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

const PAYMENT_OPTIONS = ["ALL", "UNPAID", "PENDING", "PAID", "FAILED"];

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState<AdminRequestRow[]>([]);
  const [operators, setOperators] = useState<ActiveOperator[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedReq, setSelectedReq] = useState<AdminRequestRow | null>(null);
  const [assignOperatorId, setAssignOperatorId] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        search,
        status,
        paymentStatus,
        sort,
        page: String(page),
        limit: "10",
      });
      const res = await apiFetch<{
        requests: AdminRequestRow[];
        pagination: { totalPages: number };
      }>(`/requests/admin/all?${params.toString()}`);
      setRequests(res.requests || []);
      setTotalPages(Math.max(1, res.pagination?.totalPages || 1));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load collection requests."
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus, sort, page]);

  useEffect(() => {
    const loadOperators = async () => {
      try {
        const res = await apiFetch<{ operators: ActiveOperator[] }>(
          "/admin/operators"
        );
        setOperators((res.operators || []).filter((op) => op.isActive));
      } catch {
        setOperators([]);
      }
    };
    void loadOperators();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadRequests();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadRequests]);

  const openManageModal = (req: AdminRequestRow) => {
    setSelectedReq(req);
    setAssignOperatorId(req.operatorId || operators[0]?._id || "");
    setRejectionReason(req.rejectionReason || "");
  };

  const handleApproveOrReassign = async () => {
    if (!selectedReq || !assignOperatorId) return;
    setError("");
    setSuccess("");
    setActionLoading(true);
    try {
      const endpoint =
        selectedReq.status === "REQUESTED"
          ? `/requests/admin/${selectedReq._id}/approve-assign`
          : `/requests/admin/${selectedReq._id}/reassign`;

      await apiFetch(endpoint, {
        method: "PATCH",
        body: JSON.stringify({ operatorId: assignOperatorId }),
      });
      setSuccess(
        selectedReq.status === "REQUESTED"
          ? "Request approved and Operator assigned."
          : "Operator reassigned successfully."
      );
      setSelectedReq(null);
      await loadRequests();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to assign operator."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedReq) return;
    if (!rejectionReason.trim()) {
      setError("Please enter a rejection reason.");
      return;
    }
    setError("");
    setSuccess("");
    setActionLoading(true);
    try {
      await apiFetch(`/requests/admin/${selectedReq._id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ rejectionReason: rejectionReason.trim() }),
      });
      setSuccess("Collection request rejected.");
      setSelectedReq(null);
      await loadRequests();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to reject request."
      );
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Collection Requests
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review requests, approve and assign active Operators, reassign before
          collection, or reject with a reason.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-12">
        <div className="relative md:col-span-4">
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

        <div className="md:col-span-3">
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
          <select
            value={paymentStatus}
            onChange={(e) => {
              setPage(1);
              setPaymentStatus(e.target.value);
            }}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
          >
            {PAYMENT_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "ALL" ? "All Payments" : `Payment: ${opt}`}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={sort}
            onChange={(e) => {
              setPage(1);
              setSort(e.target.value);
            }}
            className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="fee_high">Highest Fee</option>
            <option value="fee_low">Lowest Fee</option>
          </select>
        </div>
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

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3.5">Request #</th>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Operator</th>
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
                  const sBadge = REQUEST_STATUS_STYLES[req.status] || {
                    label: req.status,
                    className: "bg-muted text-foreground border-border",
                  };
                  const pBadge = PAYMENT_STATUS_STYLES[req.paymentStatus] || {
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
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-foreground">
                          {req.customerName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {req.areaName}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-foreground">
                        {req.operatorName || "Unassigned"}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold">
                        {formatCurrency(
                          req.finalFee > 0 ? req.finalFee : req.estimatedFee
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                            sBadge.className
                          )}
                        >
                          {sBadge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                            pBadge.className
                          )}
                        >
                          {pBadge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openManageModal(req)}
                        >
                          <Eye className="mr-1.5 h-3.5 w-3.5" />
                          Review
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

      <AnimatePresence>
        {selectedReq && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedReq(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <h2 className="font-mono text-lg font-bold text-foreground">
                    {selectedReq.requestNumber}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Customer: {selectedReq.customerName} (
                    {selectedReq.customerEmail})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedReq(null)}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-accent"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-4 text-sm">
                <div className="rounded-xl bg-muted/35 p-3.5 text-xs">
                  <p className="font-semibold text-foreground">
                    {selectedReq.pickupAddress} ({selectedReq.areaName})
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    Preferred: {formatDate(selectedReq.preferredDate)} •{" "}
                    {selectedReq.preferredTimeSlot}
                  </p>
                </div>

                <div className="divide-y divide-border rounded-xl border border-border">
                  {selectedReq.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                    >
                      <span className="font-semibold">{item.categoryName}</span>
                      <span className="font-mono">
                        Est: {item.estimatedWeightKg} kg
                        {item.actualWeightKg > 0
                          ? ` • Actual: ${item.actualWeightKg} kg`
                          : ""}
                      </span>
                    </div>
                  ))}
                </div>

                {["REQUESTED", "APPROVED", "SCHEDULED"].includes(
                  selectedReq.status
                ) && (
                  <div className="space-y-4 border-t border-border pt-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-foreground">
                        {selectedReq.status === "REQUESTED"
                          ? "Assign Active Operator & Approve"
                          : "Reassign Active Operator"}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={assignOperatorId}
                          onChange={(e) => setAssignOperatorId(e.target.value)}
                          className="h-10 flex-1 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                        >
                          <option value="">Select active operator...</option>
                          {operators.map((op) => (
                            <option key={op._id} value={op._id}>
                              {op.name} ({op.email})
                            </option>
                          ))}
                        </select>
                        <Button
                          disabled={actionLoading || !assignOperatorId}
                          onClick={() => void handleApproveOrReassign()}
                          className="bg-emerald-600 text-white hover:bg-emerald-700"
                        >
                          {actionLoading ? (
                            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                          ) : (
                            <UserCheck className="mr-1.5 h-4 w-4" />
                          )}
                          {selectedReq.status === "REQUESTED"
                            ? "Approve & Assign"
                            : "Reassign"}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-border pt-4">
                      <label className="text-xs font-semibold text-destructive">
                        Reject Request (Before Collection)
                      </label>
                      <textarea
                        rows={2}
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Enter reason for rejection..."
                        className="w-full rounded-xl border border-input bg-background p-2.5 text-xs outline-none focus:border-destructive"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={actionLoading}
                        onClick={() => void handleReject()}
                        className="border-destructive/40 text-destructive hover:bg-destructive/10"
                      >
                        <XCircle className="mr-1.5 h-4 w-4" />
                        Reject Request
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
