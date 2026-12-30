"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ServiceArea {
  _id: string;
  name: string;
  city: string;
  description: string;
  isActive: boolean;
}

export default function AdminAreasPage() {
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceArea | null>(null);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceArea | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAreas = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch<{ areas: ServiceArea[] }>("/areas/admin/all");
      setAreas(res.areas || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load service areas."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAreas();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setName("");
    setCity("");
    setDescription("");
    setIsActive(true);
    setModalOpen(true);
  };

  const openEditModal = (area: ServiceArea) => {
    setEditing(area);
    setName(area.name);
    setCity(area.city);
    setDescription(area.description || "");
    setIsActive(area.isActive);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        city: city.trim(),
        description: description.trim(),
        isActive,
      };
      if (editing) {
        await apiFetch(`/areas/${editing._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setSuccess("Service area updated.");
      } else {
        await apiFetch("/areas", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Service area created.");
      }
      setModalOpen(false);
      await loadAreas();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save service area."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteOrDeactivate = async () => {
    if (!deleteTarget) return;
    setError("");
    setSuccess("");
    setDeleting(true);
    try {
      const res = await apiFetch<{ message: string }>(
        `/areas/${deleteTarget._id}`,
        { method: "DELETE" }
      );
      setSuccess(res.message || "Area updated.");
      setDeleteTarget(null);
      await loadAreas();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete area.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Manage Collection Areas
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Only active service areas appear in Customer pickup request forms.
          </p>
        </div>

        <Button
          onClick={openCreateModal}
          className="w-fit bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Service Area
        </Button>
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-40 animate-pulse rounded-2xl border border-border bg-muted"
            />
          ))
        ) : areas.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            No service areas created yet.
          </div>
        ) : (
          areas.map((area) => (
            <div
              key={area._id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-emerald-600" />
                    <h2 className="font-bold text-foreground">{area.name}</h2>
                  </div>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      area.isActive
                        ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-slate-500/25 bg-slate-500/10 text-slate-600"
                    )}
                  >
                    {area.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  {area.city}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {area.description || "No description provided."}
                </p>
              </div>

              <div className="mt-4 flex justify-end gap-2 border-t border-border/60 pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditModal(area)}
                >
                  <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDeleteTarget(area)}
                  className="border-destructive/40 text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                  Delete
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-lg font-bold text-foreground">
                  {editing ? "Edit Service Area" : "Create Service Area"}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-accent"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">
                    Area Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Gulshan & Banani"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">
                    City / District *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Dhaka"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">
                    Short Description
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">
                    Status
                  </label>
                  <select
                    value={isActive ? "ACTIVE" : "INACTIVE"}
                    onChange={(e) => setIsActive(e.target.value === "ACTIVE")}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={saving}
                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    {saving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    {editing ? "Save Changes" : "Create Area"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete or Deactivate Service Area"
        description={`Are you sure you want to delete "${deleteTarget?.name || ""}"? Areas used in collection requests will be deactivated instead of deleted.`}
        confirmLabel="Delete / Deactivate"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDeleteOrDeactivate()}
      />
    </div>
  );
}
