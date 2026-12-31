"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  DollarSign,
  ImagePlus,
  Loader2,
  MapPin,
  Scale,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import {
  REQUEST_STATUS_STYLES,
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
  description: string;
}

interface OperatorRequestDetail {
  _id: string;
  requestNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  areaName: string;
  pickupAddress: string;
  preferredDate: string;
  preferredTimeSlot: string;
  scheduledDate: string;
  scheduledTimeSlot: string;
  instructions: string;
  estimatedFee: number;
  finalFee: number;
  status: string;
  paymentStatus: string;
  collectionProofImage: string | null;
  collectionNotes: string;
  collectedAt: string | null;
  items: RequestItem[];
}

const TIME_SLOTS = [
  "08:00 AM - 11:00 AM",
  "11:00 AM - 02:00 PM",
  "02:00 PM - 05:00 PM",
  "05:00 PM - 08:00 PM",
];

export default function OperatorRequestManagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [request, setRequest] = useState<OperatorRequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTimeSlot, setScheduledTimeSlot] = useState(TIME_SLOTS[0]);
  const [savingSchedule, setSavingSchedule] = useState(false);

  const [actualWeights, setActualWeights] = useState<Record<string, string>>(
    {}
  );
  const [collectionProofImage, setCollectionProofImage] = useState<
    string | null
  >(null);
  const [collectionNotes, setCollectionNotes] = useState("");
  const [collectedDate, setCollectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [uploadingProof, setUploadingProof] = useState(false);
  const [savingCollection, setSavingCollection] = useState(false);
  const [confirmingFee, setConfirmingFee] = useState(false);

  useEffect(() => {
    const loadRequest = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiFetch<{ request: OperatorRequestDetail }>(
          `/operator/requests/${id}`
        );
        const req = res.request;
        setRequest(req);
        setScheduledDate(req.scheduledDate || req.preferredDate);
        setScheduledTimeSlot(req.scheduledTimeSlot || req.preferredTimeSlot);
        setCollectionProofImage(req.collectionProofImage || null);
        setCollectionNotes(req.collectionNotes || "");

        const initialWeights: Record<string, string> = {};
        for (const item of req.items) {
          initialWeights[item._id] = String(
            item.actualWeightKg > 0
              ? item.actualWeightKg
              : item.estimatedWeightKg
          );
        }
        setActualWeights(initialWeights);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load assigned request."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadRequest();
  }, [id]);

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request) return;
    setError("");
    setSuccess("");
    setSavingSchedule(true);
    try {
      const res = await apiFetch<{ request: OperatorRequestDetail }>(
        `/operator/requests/${request._id}/schedule`,
        {
          method: "PATCH",
          body: JSON.stringify({ scheduledDate, scheduledTimeSlot }),
        }
      );
      setRequest(res.request);
      setSuccess("Pickup schedule confirmed. Status updated to SCHEDULED.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save pickup schedule."
      );
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleProofUpload = async (file: File) => {
    setError("");
    setUploadingProof(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("folder", "collection-proofs");
      const res = await apiFetch<{ url: string }>("/upload/image", {
        method: "POST",
        body: formData,
      });
      setCollectionProofImage(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Proof upload failed.");
    } finally {
      setUploadingProof(false);
    }
  };

  const handleCollectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!request) return;
    setError("");
    setSuccess("");

    const payloadItems = request.items.map((item) => ({
      itemId: item._id,
      actualWeightKg: Number(actualWeights[item._id] || 0),
    }));

    for (const entry of payloadItems) {
      if (!Number.isFinite(entry.actualWeightKg) || entry.actualWeightKg <= 0) {
        setError("All actual weights must be greater than 0 kg.");
        return;
      }
    }

    setSavingCollection(true);
    try {
      const res = await apiFetch<{ request: OperatorRequestDetail }>(
        `/operator/requests/${request._id}/collect`,
        {
          method: "PATCH",
          body: JSON.stringify({
            items: payloadItems,
            collectionProofImage,
            collectionNotes,
            collectedAt: collectedDate,
          }),
        }
      );
      setRequest(res.request);
      setSuccess("Waste collection recorded. Status updated to COLLECTED.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to record collection."
      );
    } finally {
      setSavingCollection(false);
    }
  };

  const handleConfirmFinalFee = async () => {
    if (!request) return;
    setError("");
    setSuccess("");
    setConfirmingFee(true);
    try {
      const res = await apiFetch<{ request: OperatorRequestDetail }>(
        `/operator/requests/${request._id}/confirm-fee`,
        { method: "PATCH" }
      );
      setRequest(res.request);
      setSuccess(
        "Final fee calculated and confirmed. Status updated to AWAITING_PAYMENT."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to confirm final fee."
      );
    } finally {
      setConfirmingFee(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-muted" />
        <div className="h-44 animate-pulse rounded-2xl bg-muted" />
        <div className="h-64 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (error && !request) {
    return (
      <div className="space-y-4">
        <Button variant="outline" render={<Link href="/operator/requests" />}>
          <ArrowLeft className="mr-1.5 h-4 w-4" />
          Back to Assigned Requests
        </Button>
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-sm text-destructive">
          {error}
        </div>
      </div>
    );
  }

  if (!request) return null;

  const statusBadge = REQUEST_STATUS_STYLES[request.status] || {
    label: request.status,
    className: "bg-muted text-foreground border-border",
  };

  const computedPreviewFee = request.items.reduce((sum, item) => {
    const draftWeight = actualWeights[item._id];
    const w =
      draftWeight !== undefined && draftWeight !== ""
        ? Number(draftWeight) || 0
        : item.actualWeightKg || 0;
    return sum + w * item.unitPrice;
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            render={<Link href="/operator/requests" />}
          >
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="font-mono text-2xl font-bold text-foreground">
              {request.requestNumber}
            </h1>
            <p className="text-xs text-muted-foreground">
              Manage scheduling, collection weights, and final billing
            </p>
          </div>
        </div>

        <span
          className={cn(
            "rounded-full border px-3 py-1 text-xs font-semibold",
            statusBadge.className
          )}
        >
          {statusBadge.label}
        </span>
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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-xs">
          <h2 className="flex items-center gap-2 text-sm font-bold tracking-wider text-muted-foreground uppercase">
            <User className="h-4 w-4 text-emerald-600" />
            Step 1: Customer &amp; Pickup Information
          </h2>
          <div className="space-y-1.5 text-sm">
            <p className="font-semibold text-foreground">
              {request.customerName}
            </p>
            <p className="text-xs text-muted-foreground">
              {request.customerEmail}
              {request.customerPhone ? ` • ${request.customerPhone}` : ""}
            </p>
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-muted/35 p-3 text-xs">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold text-foreground">
                {request.pickupAddress}
              </p>
              <p className="text-muted-foreground">{request.areaName}</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Preferred: {formatDate(request.preferredDate)} •{" "}
            {request.preferredTimeSlot}
          </p>
          {request.instructions && (
            <p className="rounded-xl border border-border bg-background p-3 text-xs text-foreground">
              Instructions: {request.instructions}
            </p>
          )}
        </div>

        <form
          onSubmit={handleScheduleSubmit}
          className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-xs"
        >
          <h2 className="flex items-center gap-2 text-sm font-bold tracking-wider text-muted-foreground uppercase">
            <Calendar className="h-4 w-4 text-emerald-600" />
            Step 2: Confirm Pickup Schedule
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                Confirmed Pickup Date
              </label>
              <input
                type="date"
                required
                disabled={!["APPROVED", "SCHEDULED"].includes(request.status)}
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600 disabled:opacity-60"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-foreground">
                Pickup Time Slot
              </label>
              <select
                disabled={!["APPROVED", "SCHEDULED"].includes(request.status)}
                value={scheduledTimeSlot}
                onChange={(e) => setScheduledTimeSlot(e.target.value)}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600 disabled:opacity-60"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Button
            type="submit"
            disabled={
              savingSchedule ||
              !["APPROVED", "SCHEDULED"].includes(request.status)
            }
            className="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            {savingSchedule ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : null}
            Save &amp; Confirm Schedule
          </Button>
        </form>
      </div>

      <form
        onSubmit={handleCollectionSubmit}
        className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-xs"
      >
        <h2 className="flex items-center gap-2 text-sm font-bold tracking-wider text-muted-foreground uppercase">
          <Scale className="h-4 w-4 text-emerald-600" />
          Step 3: Record Waste Collection (Actual Weights)
        </h2>

        <div className="divide-y divide-border rounded-xl border border-border bg-background">
          {request.items.map((item) => (
            <div
              key={item._id}
              className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-12 sm:items-center"
            >
              <div className="sm:col-span-5">
                <p className="font-semibold text-foreground">
                  {item.categoryName}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  Est: {item.estimatedWeightKg} kg • Saved Rate: $
                  {Number(item.unitPrice).toFixed(2)}/kg
                </p>
              </div>
              <div className="sm:col-span-7">
                <label className="text-xs font-medium text-foreground">
                  Actual Collected Weight (kg) *
                </label>
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  required
                  disabled={!["SCHEDULED", "COLLECTED"].includes(request.status)}
                  value={actualWeights[item._id] || ""}
                  onChange={(e) =>
                    setActualWeights((prev) => ({
                      ...prev,
                      [item._id]: e.target.value,
                    }))
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-input bg-card px-3 font-mono text-sm outline-none focus:border-emerald-600 disabled:opacity-60"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Collection Date
            </label>
            <input
              type="date"
              disabled={!["SCHEDULED", "COLLECTED"].includes(request.status)}
              value={collectedDate}
              onChange={(e) => setCollectedDate(e.target.value)}
              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600 disabled:opacity-60"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground">
              Collection Proof Image (Optional)
            </label>
            <div className="flex items-center gap-3">
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-input bg-background px-3.5 text-xs font-medium hover:bg-accent">
                {uploadingProof ? (
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                ) : (
                  <ImagePlus className="h-4 w-4 text-emerald-600" />
                )}
                <span>
                  {uploadingProof ? "Uploading..." : "Upload Proof Photo"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={!["SCHEDULED", "COLLECTED"].includes(request.status)}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleProofUpload(file);
                  }}
                />
              </label>
              {collectionProofImage && (
                <img
                  src={collectionProofImage}
                  alt="Collection proof"
                  className="h-10 w-10 rounded-lg border border-border object-cover"
                />
              )}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground">
            Collection Notes (Optional)
          </label>
          <textarea
            rows={2}
            disabled={!["SCHEDULED", "COLLECTED"].includes(request.status)}
            value={collectionNotes}
            onChange={(e) => setCollectionNotes(e.target.value)}
            placeholder="Notes about waste condition or pickup..."
            className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-emerald-600 disabled:opacity-60"
          />
        </div>

        <Button
          type="submit"
          disabled={
            savingCollection ||
            uploadingProof ||
            !["SCHEDULED", "COLLECTED"].includes(request.status)
          }
          className="bg-emerald-600 text-white hover:bg-emerald-700"
        >
          {savingCollection ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          Save Actual Collection Weights
        </Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-6">
        <div className="space-y-1">
          <h2 className="flex items-center gap-2 text-base font-bold text-foreground">
            <DollarSign className="h-4 w-4 text-emerald-600" />
            Step 4: Final Fee Calculation (Backend Verified)
          </h2>
          <p className="text-xs text-muted-foreground">
            Calculated automatically on the backend using Sum(Actual Weight ×
            Saved Unit Price).
          </p>
          <p className="font-mono text-xl font-bold text-emerald-700 dark:text-emerald-300">
            {request.finalFee > 0
              ? formatCurrency(request.finalFee)
              : formatCurrency(computedPreviewFee)}
          </p>
        </div>

        <Button
          disabled={confirmingFee || request.status !== "COLLECTED"}
          onClick={() => void handleConfirmFinalFee()}
          className="bg-emerald-600 text-white hover:bg-emerald-700"
        >
          {confirmingFee ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
          Confirm Final Amount &amp; Request Payment
        </Button>
      </div>
    </div>
  );
}
