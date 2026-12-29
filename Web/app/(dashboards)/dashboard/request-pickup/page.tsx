"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ImagePlus,
  Loader2,
  MapPin,
  Package,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import {
  fetchActiveCategories,
  type WasteCategory,
} from "@/lib/categories-api";
import { formatCurrency } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface ServiceArea {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
}

interface SelectedItemInput {
  category: WasteCategory;
  estimatedWeightKg: string;
  description: string;
  wasteImage: string;
  uploading: boolean;
}

const TIME_SLOTS = [
  "08:00 AM - 11:00 AM",
  "11:00 AM - 02:00 PM",
  "02:00 PM - 05:00 PM",
  "05:00 PM - 08:00 PM",
];

const STEP_LABELS = [
  "Select Categories",
  "Waste Quantities",
  "Pickup Info",
  "Review Request",
  "Confirmed",
];

export default function RequestPickupPage() {
  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [error, setError] = useState("");

  const [selectedItems, setSelectedItems] = useState<
    Record<string, SelectedItemInput>
  >({});

  const [areaId, setAreaId] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTimeSlot, setPreferredTimeSlot] = useState(TIME_SLOTS[0]);
  const [instructions, setInstructions] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [createdRequest, setCreatedRequest] = useState<{
    _id: string;
    requestNumber: string;
    estimatedFee: number;
    status: string;
    paymentStatus: string;
  } | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoadingInit(true);
      setError("");
      try {
        const [cats, areasRes] = await Promise.all([
          fetchActiveCategories(),
          apiFetch<{ areas: ServiceArea[] }>("/areas", { requireAuth: false }),
        ]);
        setCategories(cats);
        const activeAreas = (areasRes.areas || []).filter((a) => a.isActive);
        setAreas(activeAreas);
        if (activeAreas.length > 0) {
          setAreaId(activeAreas[0]._id);
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load categories and service areas."
        );
      } finally {
        setLoadingInit(false);
      }
    };

    void loadData();
  }, []);

  const selectedList = useMemo(
    () => Object.values(selectedItems),
    [selectedItems]
  );

  const estimatedFee = useMemo(() => {
    return selectedList.reduce((sum, item) => {
      const weight = Number(item.estimatedWeightKg) || 0;
      return sum + weight * item.category.pricePerKg;
    }, 0);
  }, [selectedList]);

  const toggleCategory = (category: WasteCategory) => {
    setError("");
    setSelectedItems((prev) => {
      const next = { ...prev };
      if (next[category._id]) {
        delete next[category._id];
      } else {
        next[category._id] = {
          category,
          estimatedWeightKg: "5",
          description: "",
          wasteImage: "",
          uploading: false,
        };
      }
      return next;
    });
  };

  const updateItemField = (
    categoryId: string,
    field: "estimatedWeightKg" | "description" | "wasteImage",
    value: string
  ) => {
    setSelectedItems((prev) => ({
      ...prev,
      [categoryId]: {
        ...prev[categoryId],
        [field]: value,
      },
    }));
  };

  const handleImageUpload = async (categoryId: string, file: File) => {
    setError("");
    setSelectedItems((prev) => ({
      ...prev,
      [categoryId]: { ...prev[categoryId], uploading: true },
    }));

    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("folder", "waste-items");

      const res = await apiFetch<{ url: string }>("/upload/image", {
        method: "POST",
        body: formData,
      });

      setSelectedItems((prev) => ({
        ...prev,
        [categoryId]: {
          ...prev[categoryId],
          wasteImage: res.url,
          uploading: false,
        },
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
      setSelectedItems((prev) => ({
        ...prev,
        [categoryId]: { ...prev[categoryId], uploading: false },
      }));
    }
  };

  const handleNext = () => {
    setError("");
    if (step === 1 && selectedList.length === 0) {
      setError("Please select at least one waste category to continue.");
      return;
    }
    if (step === 2) {
      for (const item of selectedList) {
        if (item.uploading) {
          setError("Please wait for image uploads to finish.");
          return;
        }
        const weight = Number(item.estimatedWeightKg);
        if (!Number.isFinite(weight) || weight <= 0) {
          setError(
            `Please enter a valid estimated weight (kg) for ${item.category.name}.`
          );
          return;
        }
      }
    }
    if (step === 3) {
      if (!areaId) {
        setError("Please select an active service area.");
        return;
      }
      if (!pickupAddress.trim()) {
        setError("Please enter your pickup address.");
        return;
      }
      if (!preferredDate) {
        setError("Please select a preferred pickup date.");
        return;
      }
    }
    setStep((prev) => Math.min(4, prev + 1));
  };

  const handleSubmitRequest = async () => {
    setError("");
    setSubmitting(true);
    try {
      const res = await apiFetch<{
        request: {
          _id: string;
          requestNumber: string;
          estimatedFee: number;
          status: string;
          paymentStatus: string;
        };
      }>("/requests", {
        method: "POST",
        body: JSON.stringify({
          areaId,
          pickupAddress: pickupAddress.trim(),
          preferredDate,
          preferredTimeSlot,
          instructions: instructions.trim(),
          items: selectedList.map((item) => ({
            categoryId: item.category._id,
            estimatedWeightKg: Number(item.estimatedWeightKg),
            description: item.description.trim(),
            wasteImage: item.wasteImage || null,
          })),
        }),
      });

      setCreatedRequest(res.request);
      setStep(5);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to submit collection request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedArea = areas.find((a) => a._id === areaId);
  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Request Waste Collection
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Complete the steps below to schedule a doorstep waste pickup.
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 overflow-x-auto rounded-2xl border border-border bg-card p-4">
        {STEP_LABELS.map((label, idx) => {
          const stepNumber = idx + 1;
          const isCompleted = step > stepNumber;
          const isCurrent = step === stepNumber;

          return (
            <div
              key={label}
              className="flex shrink-0 items-center gap-2 text-xs font-medium"
            >
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors",
                  isCompleted
                    ? "bg-emerald-600 text-white"
                    : isCurrent
                      ? "bg-emerald-500/15 text-emerald-700 ring-2 ring-emerald-600 dark:text-emerald-300"
                      : "bg-muted text-muted-foreground"
                )}
              >
                {isCompleted ? <Check className="h-3.5 w-3.5" /> : stepNumber}
              </span>
              <span
                className={cn(
                  "hidden sm:inline",
                  isCurrent ? "font-semibold text-foreground" : "text-muted-foreground"
                )}
              >
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loadingInit ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-36 animate-pulse rounded-2xl border border-border bg-muted"
            />
          ))}
        </div>
      ) : (
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Step 1: Select Waste Categories
                </h2>
                <p className="text-xs text-muted-foreground">
                  Choose one or more active waste categories for this pickup.
                </p>
              </div>

              {categories.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No active waste categories available.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {categories.map((cat) => {
                    const isSelected = Boolean(selectedItems[cat._id]);
                    return (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => toggleCategory(cat)}
                        className={cn(
                          "flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-all",
                          isSelected
                            ? "border-emerald-600 bg-emerald-500/10 ring-1 ring-emerald-600"
                            : "border-border bg-background hover:border-emerald-500/40"
                        )}
                      >
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate font-semibold text-foreground">
                              {cat.name}
                            </p>
                            <span className="font-mono text-xs font-bold text-emerald-700 dark:text-emerald-300">
                              ${Number(cat.pricePerKg).toFixed(2)}/kg
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {cat.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Step 2: Enter Estimated Waste Quantity
                </h2>
                <p className="text-xs text-muted-foreground">
                  Estimated weights are used for initial pricing. Final weight
                  is recorded by the Operator upon collection.
                </p>
              </div>

              <div className="space-y-4">
                {selectedList.map((item) => (
                  <div
                    key={item.category._id}
                    className="space-y-4 rounded-2xl border border-border bg-background p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Package className="h-5 w-5 text-emerald-600" />
                        <div>
                          <p className="font-semibold text-foreground">
                            {item.category.name}
                          </p>
                          <p className="font-mono text-xs text-muted-foreground">
                            Unit Price: $
                            {Number(item.category.pricePerKg).toFixed(2)}/kg
                          </p>
                        </div>
                      </div>

                      {selectedList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => toggleCategory(item.category)}
                          className="rounded-lg p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-foreground">
                          Estimated Weight (kg) *
                        </label>
                        <input
                          type="number"
                          min="0.5"
                          step="0.5"
                          required
                          value={item.estimatedWeightKg}
                          onChange={(e) =>
                            updateItemField(
                              item.category._id,
                              "estimatedWeightKg",
                              e.target.value
                            )
                          }
                          className="h-10 w-full rounded-xl border border-input bg-card px-3 text-sm outline-none focus:border-emerald-600"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-foreground">
                          Optional Waste Image
                        </label>
                        <div className="flex items-center gap-2">
                          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-input bg-card px-3 text-xs font-medium text-foreground hover:bg-accent">
                            {item.uploading ? (
                              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                            ) : (
                              <ImagePlus className="h-4 w-4 text-emerald-600" />
                            )}
                            <span>
                              {item.uploading
                                ? "Uploading..."
                                : item.wasteImage
                                  ? "Replace Image"
                                  : "Upload Image"}
                            </span>
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  void handleImageUpload(
                                    item.category._id,
                                    file
                                  );
                                }
                              }}
                            />
                          </label>
                          {item.wasteImage && (
                            <img
                              src={item.wasteImage}
                              alt="Waste preview"
                              className="h-10 w-10 rounded-lg border border-border object-cover"
                            />
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">
                        Optional Description
                      </label>
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) =>
                          updateItemField(
                            item.category._id,
                            "description",
                            e.target.value
                          )
                        }
                        placeholder="e.g., 2 bags of rinsed PET bottles"
                        className="h-10 w-full rounded-xl border border-input bg-card px-3 text-sm outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Step 3: Pickup Information
                </h2>
                <p className="text-xs text-muted-foreground">
                  Provide your address and preferred pickup schedule.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <MapPin className="h-3.5 w-3.5 text-emerald-600" />
                    Service Area *
                  </label>
                  <select
                    value={areaId}
                    onChange={(e) => setAreaId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                  >
                    {areas.length === 0 ? (
                      <option value="">No active service areas</option>
                    ) : (
                      areas.map((area) => (
                        <option key={area._id} value={area._id}>
                          {area.name} ({area.city})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <Calendar className="h-3.5 w-3.5 text-emerald-600" />
                    Preferred Pickup Date *
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                  <Clock className="h-3.5 w-3.5 text-emerald-600" />
                  Preferred Time Slot *
                </label>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setPreferredTimeSlot(slot)}
                      className={cn(
                        "rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors",
                        preferredTimeSlot === slot
                          ? "border-emerald-600 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "border-border bg-background hover:bg-accent"
                      )}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Pickup Address *
                </label>
                <input
                  type="text"
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  placeholder="House #, Road #, Floor / Apartment"
                  className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Additional Instructions (Optional)
                </label>
                <textarea
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Gate code, contact note, or parking directions..."
                  className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-emerald-600"
                />
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.2 }}
              className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  Step 4: Review Request
                </h2>
                <p className="text-xs text-muted-foreground">
                  Verify your selected categories, estimated quantities, and
                  pickup details before submitting.
                </p>
              </div>

              <div className="divide-y divide-border rounded-xl border border-border bg-background">
                {selectedList.map((item) => {
                  const qty = Number(item.estimatedWeightKg) || 0;
                  const subtotal = qty * item.category.pricePerKg;
                  return (
                    <div
                      key={item.category._id}
                      className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-foreground">
                          {item.category.name}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {qty} kg × ${Number(item.category.pricePerKg).toFixed(2)}
                          /kg
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-foreground">
                        {formatCurrency(subtotal)}
                      </span>
                    </div>
                  );
                })}
                <div className="flex items-center justify-between bg-emerald-500/5 px-4 py-3.5">
                  <span className="text-sm font-bold text-foreground">
                    Estimated Collection Fee
                  </span>
                  <span className="font-mono text-lg font-bold text-emerald-700 dark:text-emerald-300">
                    {formatCurrency(estimatedFee)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-border bg-muted/30 p-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Service Area</p>
                  <p className="font-medium text-foreground">
                    {selectedArea
                      ? `${selectedArea.name}, ${selectedArea.city}`
                      : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Pickup Address</p>
                  <p className="font-medium text-foreground">{pickupAddress}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Preferred Date</p>
                  <p className="font-medium text-foreground">{preferredDate}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Time Slot</p>
                  <p className="font-medium text-foreground">
                    {preferredTimeSlot}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {step === 5 && createdRequest && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="rounded-2xl border border-emerald-500/30 bg-card p-8 text-center shadow-xs"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600">
                <CheckCircle2 className="h-9 w-9" />
              </div>
              <h2 className="mt-4 text-2xl font-bold text-foreground">
                Collection Request Submitted!
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Your request has been sent to our Admin team for approval and
                operator assignment.
              </p>

              <div className="mx-auto mt-6 grid max-w-md grid-cols-2 gap-3 rounded-xl border border-border bg-muted/30 p-4 text-left text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Request Number</p>
                  <p className="font-mono font-bold text-foreground">
                    {createdRequest.requestNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Estimated Fee</p>
                  <p className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                    {formatCurrency(createdRequest.estimatedFee)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Request Status</p>
                  <p className="font-semibold text-amber-600">
                    {createdRequest.status}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Payment Status</p>
                  <p className="font-semibold text-amber-600">
                    {createdRequest.paymentStatus}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Button
                  variant="outline"
                  render={<Link href="/dashboard/requests" />}
                >
                  My Requests
                </Button>
                <Button
                  className="bg-emerald-600 text-white hover:bg-emerald-700"
                  render={
                    <Link href={`/dashboard/requests/${createdRequest._id}`} />
                  }
                >
                  View Request Details
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {!loadingInit && step < 5 && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            disabled={step === 1 || submitting}
            onClick={() => setStep((prev) => Math.max(1, prev - 1))}
          >
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Back
          </Button>

          {step < 4 ? (
            <Button
              className="bg-emerald-600 text-white hover:bg-emerald-700"
              onClick={handleNext}
            >
              Continue
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </Button>
          ) : (
            <Button
              className="bg-emerald-600 text-white hover:bg-emerald-700"
              disabled={submitting}
              onClick={() => void handleSubmitRequest()}
            >
              {submitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Collection Request"
              )}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
