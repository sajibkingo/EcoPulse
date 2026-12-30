"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Eye,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { REQUEST_STATUS_STYLES, formatDate } from "@/lib/formatters";
import { cn } from "@/lib/utils";

interface OperatorRow {
  _id: string;
  name: string;
  email: string;
  phone: string;
  isActive: boolean;
  totalAssigned: number;
  completedCount: number;
  createdAt: string;
}

interface AssignedReqPreview {
  _id: string;
  requestNumber: string;
  customerName: string;
  status: string;
  preferredDate: string;
}

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState<OperatorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<OperatorRow | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [selectedOp, setSelectedOp] = useState<OperatorRow | null>(null);
  const [assignedReqs, setAssignedReqs] = useState<AssignedReqPreview[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<OperatorRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadOperators = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch<{ operators: OperatorRow[] }>(
        "/admin/operators"
      );
      setOperators(res.operators || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load operators."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadOperators();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setName("");
    setEmail("");
    setPhone("");
    setPassword("");
    setIsActive(true);
    setFormOpen(true);
  };

  const openEditModal = (op: OperatorRow) => {
    setEditing(op);
    setName(op.name);
    setEmail(op.email);
    setPhone(op.phone);
    setPassword("");
    setIsActive(op.isActive);
    setFormOpen(true);
  };

  const openDetailsModal = async (op: OperatorRow) => {
    setSelectedOp(op);
    setDetailsOpen(true);
    setLoadingDetails(true);
    try {
      const res = await apiFetch<{ assignedRequests: AssignedReqPreview[] }>(
        `/admin/operators/${op._id}`
      );
      setAssignedReqs(res.assignedRequests || []);
    } catch {
      setAssignedReqs([]);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!editing && (password.length < 6 || !/[A-Z]/.test(password))) {
      setError(
        "Temporary password must be at least 6 characters and include at least 1 capital letter."
      );
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await apiFetch(`/admin/operators/${editing._id}`, {
          method: "PATCH",
          body: JSON.stringify({
            name: name.trim(),
            phone: phone.trim(),
            isActive,
          }),
        });
        setSuccess("Operator account updated.");
      } else {
        await apiFetch("/admin/operators", {
          method: "POST",
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            phone: phone.trim(),
            password,
          }),
        });
        setSuccess("Operator account created.");
      }
      setFormOpen(false);
      await loadOperators();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save operator."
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
        `/admin/operators/${deleteTarget._id}`,
        { method: "DELETE" }
      );
      setSuccess(res.message || "Operator updated.");
      setDeleteTarget(null);
      await loadOperators();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete operator."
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
            Manage Operators
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create Operator accounts, monitor assigned requests, and manage
            account status.
          </p>
        </div>

        <Button
          onClick={openCreateModal}
          className="w-fit bg-emerald-600 text-white hover:bg-emerald-700"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Operator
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

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs font-semibold text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3.5">Operator</th>
                <th className="px-4 py-3.5">Phone</th>
                <th className="px-4 py-3.5">Assigned</th>
                <th className="px-4 py-3.5">Completed</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={6} className="px-4 py-4">
                      <div className="h-6 animate-pulse rounded bg-muted" />
                    </td>
                  </tr>
                ))
              ) : operators.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    No operators created yet.
                  </td>
                </tr>
              ) : (
                operators.map((op) => (
                  <tr
                    key={op._id}
                    className="transition-colors hover:bg-muted/25"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-foreground">{op.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {op.email}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {op.phone || "—"}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold">
                      {op.totalAssigned}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-emerald-600">
                      {op.completedCount}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={cn(
                          "inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                          op.isActive
                            ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "border-slate-500/25 bg-slate-500/10 text-slate-600"
                        )}
                      >
                        {op.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void openDetailsModal(op)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(op)}
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteTarget(op)}
                          className="border-destructive/40 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {formOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFormOpen(false)}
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
                  {editing ? "Update Operator" : "Create Operator Account"}
                </h2>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-accent"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    disabled={Boolean(editing)}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600 disabled:opacity-60"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-foreground">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                  />
                </div>

                {!editing ? (
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-foreground">
                      Temporary Password *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 chars, 1 capital"
                      className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-emerald-600"
                    />
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-foreground">
                      Account Status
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
                )}

                <div className="flex justify-end gap-2 border-t border-border pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setFormOpen(false)}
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
                    {editing ? "Save Changes" : "Create Operator"}
                  </Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {detailsOpen && selectedOp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDetailsOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl"
            >
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <h2 className="text-lg font-bold text-foreground">
                    {selectedOp.name}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    {selectedOp.email} • {selectedOp.phone}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailsOpen(false)}
                  className="rounded-lg p-1 text-muted-foreground hover:bg-accent"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-muted/40 p-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Total Assigned</p>
                  <p className="font-mono font-bold">
                    {selectedOp.totalAssigned}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Completed</p>
                  <p className="font-mono font-bold text-emerald-600">
                    {selectedOp.completedCount}
                  </p>
                </div>
              </div>

              <h3 className="mt-5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
                Assigned Collection Requests
              </h3>

              {loadingDetails ? (
                <div className="mt-3 space-y-2">
                  <div className="h-10 animate-pulse rounded-lg bg-muted" />
                  <div className="h-10 animate-pulse rounded-lg bg-muted" />
                </div>
              ) : assignedReqs.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  No requests assigned to this operator yet.
                </p>
              ) : (
                <div className="mt-3 divide-y divide-border rounded-xl border border-border">
                  {assignedReqs.map((req) => {
                    const badge = REQUEST_STATUS_STYLES[req.status] || {
                      label: req.status,
                      className: "bg-muted text-foreground border-border",
                    };
                    return (
                      <div
                        key={req._id}
                        className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-mono font-semibold text-foreground">
                            {req.requestNumber}
                          </p>
                          <p className="text-muted-foreground">
                            {req.customerName} • {formatDate(req.preferredDate)}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                            badge.className
                          )}
                        >
                          {badge.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete or Deactivate Operator"
        description={`Are you sure you want to remove "${deleteTarget?.name || ""}"? Operators with existing collection records will be deactivated instead of deleted.`}
        confirmLabel="Delete / Deactivate"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDeleteOrDeactivate()}
      />
    </div>
  );
}
