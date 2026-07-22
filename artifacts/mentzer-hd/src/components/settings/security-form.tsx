"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Lock, AlertTriangle, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

export function SecurityForm() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!form.currentPassword) errs.currentPassword = "Required";
    if (form.newPassword.length < 8)
      errs.newPassword = "At least 8 characters";
    else if (!/[A-Z]/.test(form.newPassword))
      errs.newPassword = "Must include an uppercase letter";
    else if (!/[0-9]/.test(form.newPassword))
      errs.newPassword = "Must include a number";
    if (form.newPassword !== form.confirmPassword)
      errs.confirmPassword = "Passwords do not match";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const res = await fetch("/api/user/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: form.currentPassword,
          newPassword: form.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      toast.success("Password updated successfully");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      id="security"
      className="rounded-xl border border-border bg-card p-6"
      aria-labelledby="security-heading"
    >
      <div className="mb-1 flex items-center gap-2">
        <Lock className="h-4 w-4 text-muted-foreground" />
        <h3
          id="security-heading"
          className="font-semibold text-foreground"
        >
          Security
        </h3>
      </div>
      <p className="mb-6 text-sm text-muted-foreground">
        Update your password.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* Current password */}
        <div className="space-y-1.5">
          <Label htmlFor="current-password">Current password</Label>
          <div className="relative">
            <Input
              id="current-password"
              type={showCurrent ? "text" : "password"}
              value={form.currentPassword}
              onChange={(e) =>
                setForm((f) => ({ ...f, currentPassword: e.target.value }))
              }
              placeholder="Your current password"
              autoComplete="current-password"
              aria-invalid={!!errors.currentPassword}
              aria-describedby={
                errors.currentPassword ? "current-pwd-error" : undefined
              }
              className="pr-10"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={() => setShowCurrent((v) => !v)}
              aria-label={showCurrent ? "Hide password" : "Show password"}
            >
              {showCurrent ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.currentPassword && (
            <p
              id="current-pwd-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {errors.currentPassword}
            </p>
          )}
        </div>

        {/* New password */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="new-password">New password</Label>
            <div className="relative">
              <Input
                id="new-password"
                type={showNew ? "text" : "password"}
                value={form.newPassword}
                onChange={(e) =>
                  setForm((f) => ({ ...f, newPassword: e.target.value }))
                }
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                aria-invalid={!!errors.newPassword}
                aria-describedby={
                  errors.newPassword ? "new-pwd-error" : "pwd-hint"
                }
                className="pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? "Hide password" : "Show password"}
              >
                {showNew ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.newPassword ? (
              <p
                id="new-pwd-error"
                role="alert"
                className="text-xs text-destructive"
              >
                {errors.newPassword}
              </p>
            ) : (
              <p id="pwd-hint" className="text-xs text-muted-foreground">
                Uppercase, lowercase, and a number required.
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <Input
              id="confirm-password"
              type="password"
              value={form.confirmPassword}
              onChange={(e) =>
                setForm((f) => ({ ...f, confirmPassword: e.target.value }))
              }
              placeholder="Repeat new password"
              autoComplete="new-password"
              aria-invalid={!!errors.confirmPassword}
              aria-describedby={
                errors.confirmPassword ? "confirm-pwd-error" : undefined
              }
            />
            {errors.confirmPassword && (
              <p
                id="confirm-pwd-error"
                role="alert"
                className="text-xs text-destructive"
              >
                {errors.confirmPassword}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            size="sm"
            variant="outline"
            disabled={saving}
            aria-label="Update password"
          >
            {saving ? (
              <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
            ) : (
              <Lock className="mr-2 h-3.5 w-3.5" />
            )}
            {saving ? "Updating…" : "Update password"}
          </Button>
        </div>
      </form>

      <Separator className="my-6" aria-hidden />

      {/* Danger zone */}
      <div>
        <div className="mb-1 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-destructive" />
          <h4 className="text-sm font-medium text-destructive">Danger zone</h4>
        </div>
        <p className="mb-3 text-xs text-muted-foreground">
          Permanently deletes your account and all associated training data.
          This cannot be undone.
        </p>
        <Button
          variant="destructive"
          size="sm"
          onClick={() =>
            toast.error("Account deletion — contact support to proceed.")
          }
          aria-label="Delete account"
        >
          Delete account
        </Button>
      </div>
    </section>
  );
}
