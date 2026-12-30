"use client";

import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Recycle,
  UserCheck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import {
  PAYMENT_STATUS_STYLES,
  REQUEST_STATUS_STYLES,
  WORKFLOW_TIMELINE,
  formatCurrency,
  formatDate,
} from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface RequestItem {
  _id: string;
  categoryName: string;
  unitPrice: number;
  estimatedWeightKg: number;
  actualWeightKg: number;
  recyclableWeightKg: number;
  nonRecyclableWeightKg: number;
  recyclingCenterName: string;
  processingNotes: string;
  processingStatus: string;
  description: string;
  wasteImage: string | null;
}

interface CollectionRequestDetail {
  _id: string;
  requestNumber: string;
  areaName: string;
  pickupAddress: string;
  preferredDate: string;
  preferredTimeSlot: string;
  scheduledDate: string;
  scheduledTimeSlot: string;
  instructions: string;
  operatorName: string;
  operatorEmail: string;
  operatorPhone: string;
  estimatedFee: number;
  finalFee: number;
  status: string;
  paymentStatus: string;
  rejectionReason: string;
  collectionNotes: string;
  collectionProofImage: string | null;
  items: RequestItem[];
  createdAt: string;
}

export default function CustomerRequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [request, setRequest] = useState<CollectionRequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [paying, setPaying] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const verifiedSessionRef = useRef<string | null>(null);

  useEffect(() => {
    const loadRequest = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiFetch<{ request: CollectionRequestDetail }>(
          `/requests/my/${id}`
        );
        setRequest(res.request);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load request details."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadRequest();
  }, [id]);

  useEffect(() => {
    const paymentResult = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");

    if (paymentResult === "success" && sessionId) {
      if (verifiedSessionRef.current === sessionId) return;
      verifiedSessionRef.current = sessionId;

      const verify = async () => {
        setVerifyingPayment(true);
        setError("");
        try {
          const res = await apiFetch<{ request: CollectionRequestDetail }>(
            "/payments/verify-session",
            {
              method: "POST",
              body: JSON.stringify({ sessionId, requestId: id }),
            }
          );
          setRequest(res.request);
          setSuccess("Payment verified successfully! Your request is now PAID.");
          router.replace(`/dashboard/requests/${id}`);
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Payment verification failed. Please contact support."
          );
        } finally {
          setVerifyingPayment(false);
        }
      };
      void verify();
    } else if (paymentResult === "cancelled") {
      const markCancelled = async () => {
        try {
          const res = await apiFetch<{ request: CollectionRequestDetail }>(
            "/payments/mark-cancelled",
            {
              method: "POST",
              body: JSON.stringify({ requestId: id }),
            }
          );
          setRequest(res.request);
          setError("Payment was cancelled. You can retry payment anytime.");
          router.replace(`/dashboard/requests/${id}`);
        } catch {
          setError("Payment was cancelled. You can retry payment anytime.");
        }
      };
      void markCancelled();
    }
  }, [searchParams, id, router]);

  const handlePayNow = async () => {
    if (!request) return;
    setPaying(true);
    setError("");
    try {
      const res = await apiFetch<{ url: string }>(
        "/payments/create-checkout-session",
        {
          method: "POST",
          body: JSON.stringify({ requestId: request._id }),
        }
      );
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to initiate payment."
      );
      setPaying(false);
    }
  };

  const handleCancel = async () => {
    if (!request) return;
    setCancelling(true);
    setError("");
    setSuccess("");
    try {
      const res = await apiFetch<{ request: CollectionRequestDetail }>(
        `/requests/my/${request._id}/cancel`,
        { method: "PATCH" }
      );
      setRequest(res.request);
      setConfirmCancel(false);
      setSuccess("Collection request cancelled successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to cancel request."
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-muted" />
        <div className="h-40 animate-pulse rounded-2xl bg-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (error && !request) {
    return (
      <div className="space-y-4">
        <Button variant="outline" render={<Link href="/dashboard/requests" />}>
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Back to Requests
        </Button>
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">
          {error}
        </div>
      </div>
    );
  }

  if (!request) return null;

  const canCancel = ["REQUESTED", "APPROVED", "SCHEDULED"].includes(
    request.status
  );
  const currentStepIdx = WORKFLOW_TIMELINE.findIndex(
    (s) => s.key === request.status
  );

  const statusStyle = REQUEST_STATUS_STYLES[request.status] || {
    label: request.status,
    className: "bg-muted text-foreground border-border",
  };
  const paymentStyle = PAYMENT_STATUS_STYLES[request.paymentStatus] || {
    label: request.paymentStatus,
    className: "bg-muted text-foreground border-border",
  };

  const totalEstimatedKg = request.items.reduce(
    (sum, i) => sum + (i.estimatedWeightKg || 0),
    0
  );
  const totalActualKg = request.items.reduce(
    (sum, i) => sum + (i.actualWeightKg || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/dashboard/requests" />}
          >
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="font-mono text-2xl font-bold text-foreground">
              {request.requestNumber}
            </h1>
            <p className="text-xs text-muted-foreground">
              Submitted on {formatDate(request.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold",
              statusStyle.className
            )}
          >
            {statusStyle.label}
          </span>
          <span
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-semibold",
              paymentStyle.className
            )}
          >
            Payment: {paymentStyle.label}
          </span>

          {canCancel && !confirmCancel && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmCancel(true)}
              className="border-destructive/40 text-destructive hover:bg-destructive/10"
            >
              <XCircle className="mr-1.5 h-4 w-4" />
              Cancel Request
            </Button>
          )}
        </div>
      </div>

      {confirmCancel && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-destructive/30 bg-destructive/10 p-4">
          <p className="text-sm font-medium text-destructive">
            Are you sure you want to cancel this collection request?
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmCancel(false)}
            >
              Keep Request
            </Button>
            <Button
              size="sm"
              disabled={cancelling}
              onClick={() => void handleCancel()}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {cancelling ? (
                <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
              ) : null}
              Confirm Cancel
            </Button>
          </div>
        </div>
      )}

      {verifyingPayment && (
        <div className="flex items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-700 dark:text-sky-300">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Verifying your payment with Stripe...</span>
        </div>
      )}

      {request.status === "AWAITING_PAYMENT" &&
        request.paymentStatus !== "PAID" && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5">
            <div>
              <p className="text-sm font-bold text-foreground">
                Final Collection Fee Ready
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Please complete payment of{" "}
                <span className="font-mono font-bold text-foreground">
                  {formatCurrency(request.finalFee)}
                </span>{" "}
                so our team can proceed with sorting and recycling.
              </p>
            </div>

            <Button
              disabled={paying}
              onClick={() => void handlePayNow()}
              className="bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {paying ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="mr-2 h-4 w-4" />
              )}
              {paying ? "Redirecting..." : "Pay Now"}
            </Button>
          </div>
        )}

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

      {request.status !== "REJECTED" && request.status !== "CANCELLED" ? (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
          <h2 className="text-sm font-bold tracking-wider text-muted-foreground uppercase">
            Collection Status Timeline
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {WORKFLOW_TIMELINE.map((stage, idx) => {
              const isCompleted = currentStepIdx >= idx;
              const isCurrent = currentStepIdx === idx;
              return (
                <div
                  key={stage.key}
                  className={cn(
                    "rounded-xl border p-3 text-center transition-colors",
                    isCurrent
                      ? "border-emerald-600 bg-emerald-500/10 ring-1 ring-emerald-600"
                      : isCompleted
                        ? "border-emerald-500/30 bg-emerald-500/5"
                        : "border-border bg-muted/20 opacity-65"
                  )}
                >
                  <p className="font-mono text-[10px] font-bold text-emerald-600">
                    0{idx + 1}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-foreground">
                    {stage.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-700 dark:text-rose-300">
          <p className="font-semibold">
            This request was {request.status.toLowerCase()}.
          </p>
          {request.rejectionReason && (
            <p className="mt-1">Reason: {request.rejectionReason}</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-2 rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            <MapPin className="h-3.5 w-3.5 text-emerald-600" />
            Pickup Details
          </p>
          <p className="text-sm font-semibold text-foreground">
            {request.pickupAddress}
          </p>
          <p className="text-xs text-muted-foreground">{request.areaName}</p>
          <p className="pt-2 text-xs text-muted-foreground">
            Preferred: {formatDate(request.preferredDate)} •{" "}
            {request.preferredTimeSlot}
          </p>
          {request.scheduledDate && (
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Scheduled: {formatDate(request.scheduledDate)} •{" "}
              {request.scheduledTimeSlot}
            </p>
          )}
        </div>

        <div className="space-y-2 rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
            Assigned Operator
          </p>
          {request.operatorName ? (
            <>
              <p className="text-sm font-semibold text-foreground">
                {request.operatorName}
              </p>
              <p className="text-xs text-muted-foreground">
                {request.operatorEmail}
              </p>
              {request.operatorPhone && (
                <p className="text-xs text-muted-foreground">
                  {request.operatorPhone}
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Pending Admin assignment
            </p>
          )}
        </div>

        <div className="space-y-2 rounded-2xl border border-border bg-card p-5 shadow-xs">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Weight &amp; Fee Summary
          </p>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Estimated Weight</span>
            <span className="font-mono font-semibold">
              {totalEstimatedKg} kg
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Actual Collected</span>
            <span className="font-mono font-semibold">
              {totalActualKg > 0 ? `${totalActualKg} kg` : "Pending"}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Estimated Fee</span>
            <span className="font-mono font-semibold">
              {formatCurrency(request.estimatedFee)}
            </span>
          </div>
          <div className="flex justify-between border-t border-border pt-2 text-sm">
            <span className="font-semibold text-foreground">Final Fee</span>
            <span className="font-mono text-base font-bold text-emerald-700 dark:text-emerald-300">
              {request.finalFee > 0
                ? formatCurrency(request.finalFee)
                : "Pending"}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
          <Recycle className="h-5 w-5 text-emerald-600" />
          Waste Categories &amp; Recycling Summary
        </h2>

        <div className="mt-4 divide-y divide-border">
          {request.items.map((item) => (
            <div
              key={item._id}
              className="grid grid-cols-1 gap-4 py-4 md:grid-cols-12 md:items-center"
            >
              <div className="md:col-span-4">
                <p className="font-semibold text-foreground">
                  {item.categoryName}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  Saved Rate: ${Number(item.unitPrice).toFixed(2)}/kg
                </p>
                {item.description && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="font-mono text-xs md:col-span-3">
                <p>Est: {item.estimatedWeightKg} kg</p>
                <p>
                  Actual:{" "}
                  {item.actualWeightKg > 0
                    ? `${item.actualWeightKg} kg`
                    : "Pending"}
                </p>
              </div>

              <div className="text-xs md:col-span-5">
                {item.processingStatus === "PROCESSED" ? (
                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3">
                    <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                      Sorted &amp; Processed
                    </p>
                    <p className="mt-1 font-mono text-foreground">
                      Recyclable: {item.recyclableWeightKg} kg • Non-Recyclable:{" "}
                      {item.nonRecyclableWeightKg} kg
                    </p>
                    {item.recyclingCenterName && (
                      <p className="mt-0.5 text-muted-foreground">
                        Center: {item.recyclingCenterName}
                      </p>
                    )}
                  </div>
                ) : (
                  <span className="text-muted-foreground">
                    Recycling sorting pending
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {request.collectionNotes && (
          <div className="mt-4 rounded-xl border border-border bg-muted/30 p-4 text-sm">
            <p className="text-xs font-semibold text-muted-foreground uppercase">
              Collection Notes
            </p>
            <p className="mt-1 text-foreground">{request.collectionNotes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
