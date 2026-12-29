"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Mail,
  Phone,
  Save,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  image: string | null;
  role: string;
}

export default function CustomerProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiFetch<{ user: UserProfile }>("/users/profile");
        setProfile(res.user);
        setName(res.user.name || "");
        setPhone(res.user.phone || "");
        setImage(res.user.image || null);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load profile."
        );
      } finally {
        setLoading(false);
      }
    };

    void loadProfile();
  }, []);

  const handleAvatarUpload = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("folder", "profiles");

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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const res = await apiFetch<{ user: UserProfile }>("/users/profile", {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          image,
        }),
      });
      setProfile(res.user);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View and update your personal contact information.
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

      <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
        {loading ? (
          <div className="space-y-4">
            <div className="h-16 w-16 animate-pulse rounded-full bg-muted" />
            <div className="h-10 animate-pulse rounded-xl bg-muted" />
            <div className="h-10 animate-pulse rounded-xl bg-muted" />
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-5">
            <div className="flex items-center gap-4">
              {image ? (
                <img
                  src={image}
                  alt={name}
                  className="h-16 w-16 rounded-full border border-border object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-lg font-bold text-emerald-700">
                  {name.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-input bg-background px-3.5 py-2 text-xs font-medium text-foreground hover:bg-accent">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                  ) : (
                    <ImagePlus className="h-4 w-4 text-emerald-600" />
                  )}
                  <span>{uploading ? "Uploading..." : "Change Photo"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void handleAvatarUpload(file);
                    }}
                  />
                </label>
                <p className="mt-1 text-xs text-muted-foreground">
                  Role: {profile?.role}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <User className="h-3.5 w-3.5 text-emerald-600" />
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                Email Address (Read-only)
              </label>
              <input
                type="email"
                disabled
                value={profile?.email || ""}
                className="h-11 w-full cursor-not-allowed rounded-xl border border-input bg-muted/50 px-3.5 text-sm text-muted-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                <Phone className="h-3.5 w-3.5 text-emerald-600" />
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+880 1700-000000"
                className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none focus:border-emerald-600"
              />
            </div>

            <Button
              type="submit"
              disabled={saving || uploading}
              className="bg-emerald-600 text-white hover:bg-emerald-700"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
