"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { WasteCategory } from "@/lib/categories-api";
import { cn } from "@/lib/utils";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<WasteCategory | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [pricePerKg, setPricePerKg] = useState("");
  const [examplesText, setExamplesText] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<WasteCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch<{ categories: WasteCategory[] }>(
        "/categories/admin/all"
      );
      setCategories(res.categories || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCategories();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setImage("");
    setPricePerKg("");
    setExamplesText("");
    setIsActive(true);
    setModalOpen(true);
  };

  const openEditModal = (cat: WasteCategory) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description);
    setImage(cat.image);
    setPricePerKg(String(cat.pricePerKg));
    setExamplesText((cat.examples || []).join(", "));
    setIsActive(cat.isActive);
    setModalOpen(true);
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("folder", "categories");
      const res = await apiFetch<{ url: string }>("/upload/image", {
        method: "POST",
        body: formData,
      });
      setImage(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    const payload = {
      name: name.trim(),
      description: description.trim(),
      image: image.trim(),
      pricePerKg: Number(pricePerKg),
      examples: examplesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      isActive,
    };

    try {
      if (editing) {
        await apiFetch(`/categories/${editing._id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setSuccess("Waste category updated successfully.");
      } else {
        await apiFetch("/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setSuccess("Waste category created successfully.");
      }
      setModalOpen(false);
      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save waste category."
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
        `/categories/${deleteTarget._id}`,
        { method: "DELETE" }
      );
      setSuccess(res.message || "Category updated.");
      setDeleteTarget(null);
      await loadCategories();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete category."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Manage Waste Categories
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, update, and toggle active waste categories and per-kg
            collection pricing.
          </p>
        </div>

        <Button
          onClick={openCreateModal}
          className="w-fit bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Category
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

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-2xl border border-border bg-muted"
            />
          ))
        ) : categories.length === 0 ? (
          <div className="col-span-full rounded-2xl border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            No waste categories created yet.
          </div>
        ) : (
          categories.map((cat) => (
            <div
              key={cat._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
            >
              <div className="relative h-40 w-full bg-muted">
                <img
                  src={cat.image}
                  alt={cat.name}
                  className="h-full w-full object-cover"
                />
                <span
                  className={cn(
                    "absolute top-3 left-3 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm",
                    cat.isActive
                      ? "border-emerald-500/30 bg-emerald-500/90 text-white"
                      : "border-slate-500/30 bg-slate-800/85 text-white"
                  )}
                >
                  {cat.isActive ? "Active" : "Inactive"}
                </span>
                <span className="absolute top-3 right-3 rounded-full bg-background/90 px-2.5 py-0.5 font-mono text-xs font-bold text-foreground">
                  ${Number(cat.pricePerKg).toFixed(2)}/kg
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    {cat.name}
                  </h2>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-end gap-2 border-t border-border/60 pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditModal(cat)}
                  >
                    <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteTarget(cat)}
                    className="border-destructive/40 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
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
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="text-lg font-bold text-foreground">
                  {editing ? "Edit Waste Category" : "Create Waste Category"}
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
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Plastic & Polymers"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-foreground">
                      Price per kg ($) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.05"
                      required
                      value={pricePerKg}
                      onChange={(e) => setPricePerKg(e.target.value)}
                      className="h-10 w-full rounded-xl border border-input bg-background px-3 font-mono text-sm outline-none focus:border-emerald-600"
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
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">
                    Category Image (Upload or URL) *
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      placeholder="/images/categories/plastic.svg or https://..."
                      className="h-10 flex-1 rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-emerald-600"
                    />
                    <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-input bg-background px-3 text-xs font-medium hover:bg-accent">
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                      ) : (
                        <ImagePlus className="h-4 w-4 text-emerald-600" />
                      )}
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void handleImageUpload(file);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">
                    Accepted Examples (comma separated)
                  </label>
                  <input
                    type="text"
                    value={examplesText}
                    onChange={(e) => setExamplesText(e.target.value)}
                    placeholder="PET Bottles, HDPE Containers, Film"
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                  />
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
                    disabled={saving || uploading}
                    className="bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    {saving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : null}
                    {editing ? "Update Category" : "Create Category"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete or Deactivate Category"
        description={`Are you sure you want to delete "${deleteTarget?.name || ""}"? Categories already used in collection records will be deactivated instead of deleted.`}
        confirmLabel="Delete / Deactivate"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDeleteOrDeactivate()}
      />
    </div>
  );
}
