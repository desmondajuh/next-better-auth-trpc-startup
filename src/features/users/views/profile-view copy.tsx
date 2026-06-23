"use client";

import { useState, useRef } from "react";
import { authClient } from "@/lib/auth-client";
import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow, format } from "date-fns";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/form/form-field";
import { Button } from "@/components/form/form-button";

// ─── Types ────────────────────────────────────────────────────────────────────

type Tab = "overview" | "activity" | "security";

type ActivityType =
  | "login"
  | "logout"
  | "password_change"
  | "profile_update"
  | "email_change"
  | "two_factor_enabled"
  | "two_factor_disabled"
  | "session_revoked"
  | "account_deleted";

interface ActivityItem {
  id: string;
  type: ActivityType;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: Date;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ACTIVITY_META: Record<
  ActivityType,
  { label: string; icon: string; color: string }
> = {
  login: { label: "Signed in", icon: "ti-login", color: "text-green-600 dark:text-green-400" },
  logout: { label: "Signed out", icon: "ti-logout", color: "text-slate-500" },
  password_change: { label: "Password changed", icon: "ti-lock", color: "text-amber-600 dark:text-amber-400" },
  profile_update: { label: "Profile updated", icon: "ti-user-edit", color: "text-blue-600 dark:text-blue-400" },
  email_change: { label: "Email changed", icon: "ti-mail", color: "text-purple-600 dark:text-purple-400" },
  two_factor_enabled: { label: "2FA enabled", icon: "ti-shield-check", color: "text-green-600 dark:text-green-400" },
  two_factor_disabled: { label: "2FA disabled", icon: "ti-shield-off", color: "text-red-500" },
  session_revoked: { label: "Session revoked", icon: "ti-device-laptop-off", color: "text-red-500" },
  account_deleted: { label: "Account deleted", icon: "ti-trash", color: "text-red-500" },
};

function getInitials(name?: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function parseUserAgent(ua?: string | null): string {
  if (!ua) return "Unknown device";
  if (ua.includes("iPhone") || ua.includes("iPad")) return "iPhone / iPad";
  if (ua.includes("Android")) return "Android device";
  if (ua.includes("Mac")) return "macOS";
  if (ua.includes("Windows")) return "Windows";
  if (ua.includes("Linux")) return "Linux";
  return "Unknown device";
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Avatar({
  src,
  name,
  size = "md",
}: {
  src?: string | null;
  name?: string | null;
  size?: "sm" | "md" | "lg";
}) {
  const dims = { sm: "w-8 h-8 text-xs", md: "w-12 h-12 text-sm", lg: "w-20 h-20 text-xl" }[size];

  if (src) {
    return (
      <img
        src={src}
        alt={name ?? "Avatar"}
        className={`${dims} rounded-full object-cover ring-2 ring-white dark:ring-slate-800`}
      />
    );
  }

  return (
    <div
      className={`${dims} rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-medium ring-2 ring-white dark:ring-slate-800`}
    >
      {getInitials(name)}
    </div>
  );
}

function StatusDot({ online }: { online: boolean }) {
  return (
    <span
      className={`inline-block w-2.5 h-2.5 rounded-full ${
        online ? "bg-green-500" : "bg-slate-300 dark:bg-slate-600"
      }`}
    />
  );
}

function SectionCard({
  title,
  children,
  action,
}: {
  title?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {title && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-medium text-slate-900 dark:text-slate-100">{title}</h2>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}







function Toast({
  message,
  type,
}: {
  message: string;
  type: "success" | "error";
}) {
  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium shadow-lg animate-in slide-in-from-bottom-4 ${
        type === "success"
          ? "bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800"
          : "bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800"
      }`}
    >
      <i className={`ti ${type === "success" ? "ti-circle-check" : "ti-circle-x"} text-base`} />
      {message}
    </div>
  );
}

// ─── Tab: Overview ────────────────────────────────────────────────────────────

function OverviewTab({
  session,
  lastOnlineMeta,
  onToast,
}: {
  session: ReturnType<typeof authClient.useSession>["data"];
  lastOnlineMeta: { lastOnline?: Date | null; lastLoginIp?: string | null } | null;
  onToast: (msg: string, type: "success" | "error") => void;
}) {
  const user = session?.user;
  const [name, setName] = useState(user?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleNameSave = async () => {
    if (!name.trim() || name === user?.name) return;
    setSaving(true);
    try {
      await authClient.updateUser({ name });
      onToast("Name updated", "success");
    } catch {
      onToast("Failed to update name", "error");
    } finally {
      setSaving(false);
    }
  };

  // Replace this with your actual image upload logic (e.g. upload to S3/Cloudinary, get URL)
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      // Example: upload to your API route and get back a URL
      // const formData = new FormData();
      // formData.append("file", file);
      // const res = await fetch("/api/upload", { method: "POST", body: formData });
      // const { url } = await res.json();
      // await authClient.updateUser({ image: url });

      // Placeholder — swap with real upload:
      const reader = new FileReader();
      reader.onload = async () => {
        // In production: upload and get URL, then call authClient.updateUser({ image: url })
        onToast("Upload logic: replace with your storage provider", "success");
        setUploadingImage(false);
      };
      reader.readAsDataURL(file);
    } catch {
      onToast("Failed to upload image", "error");
      setUploadingImage(false);
    }
  };

  const isOnline =
    lastOnlineMeta?.lastOnline
      ? new Date().getTime() - new Date(lastOnlineMeta.lastOnline).getTime() < 5 * 60 * 1000
      : false;

  return (
    <div className="space-y-4">
      {/* Profile header */}
      <SectionCard>
        <div className="flex items-start gap-5">
          <div className="relative group">
            <Avatar src={user?.image} name={user?.name} size="lg" />
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploadingImage}
              className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition cursor-pointer"
            >
              <i className="ti ti-camera text-white text-lg" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
            {uploadingImage && (
              <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                <svg className="animate-spin w-5 h-5 text-white" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z" />
                </svg>
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100 truncate">
                {user?.name ?? "Unnamed user"}
              </h1>
              <StatusDot online={isOnline} />
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>

            {lastOnlineMeta?.lastOnline && (
              <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                {isOnline
                  ? "Active now"
                  : `Last seen ${formatDistanceToNow(new Date(lastOnlineMeta.lastOnline), { addSuffix: true })}`}
                {lastOnlineMeta.lastLoginIp && (
                  <span className="ml-2 font-mono text-slate-300 dark:text-slate-600">
                    · {lastOnlineMeta.lastLoginIp}
                  </span>
                )}
              </p>
            )}
          </div>
        </div>
      </SectionCard>

      {/* Edit name */}
      <SectionCard title="Display name">
        <div className="flex gap-3">
          <div className="flex-1">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              onKeyDown={(e) => e.key === "Enter" && handleNameSave()}
            />
          </div>
          <Button
            onClick={handleNameSave}
            loading={saving}
            disabled={!name.trim() || name === user?.name}
          >
            Save
          </Button>
        </div>
      </SectionCard>

      {/* Account info */}
      <SectionCard title="Account details">
        <dl className="divide-y divide-slate-100 dark:divide-slate-800">
          {[
            { label: "Email", value: user?.email, icon: "ti-mail" },
            {
              label: "Member since",
              value: user?.createdAt ? format(new Date(user.createdAt), "d MMM yyyy") : "—",
              icon: "ti-calendar",
            },
            {
              label: "Email verified",
              value: user?.emailVerified ? "Verified" : "Not verified",
              icon: "ti-circle-check",
              highlight: user?.emailVerified ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400",
            },
          ].map(({ label, value, icon, highlight }) => (
            <div key={label} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
                <i className={`ti ${icon} text-base`} aria-hidden />
                {label}
              </div>
              <span className={`text-sm font-medium ${highlight ?? "text-slate-900 dark:text-slate-100"}`}>
                {value}
              </span>
            </div>
          ))}
        </dl>
      </SectionCard>
    </div>
  );
}

// ─── Tab: Activity ────────────────────────────────────────────────────────────

function ActivityTab() {
  const trpc = useTRPC();
  const { data: activity, isLoading } = useQuery(trpc.activity.getMyActivity.queryOptions({ limit: 30 }));

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!activity?.length) {
    return (
      <SectionCard>
        <div className="py-12 text-center">
          <i className="ti ti-history text-3xl text-slate-300 dark:text-slate-600 mb-3 block" />
          <p className="text-sm text-slate-500">No activity yet</p>
        </div>
      </SectionCard>
    );
  }

  // Group by date
  const grouped = activity.reduce<Record<string, ActivityItem[]>>((acc, item) => {
    const date = format(new Date(item.createdAt), "d MMM yyyy");
    if (!acc[date]) acc[date] = [];
    acc[date].push(item as ActivityItem);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([date, items]) => (
        <div key={date}>
          <p className="text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 px-1">
            {date}
          </p>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {items.map((item) => {
              const meta = ACTIVITY_META[item.type];
              return (
                <div key={item.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className={`text-lg ${meta.color}`}>
                    <i className={`ti ${meta.icon}`} aria-hidden />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{meta.label}</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                      {parseUserAgent(item.userAgent)}
                      {item.ipAddress && (
                        <span className="font-mono ml-2">{item.ipAddress}</span>
                      )}
                    </p>
                  </div>
                  <time className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
                    {format(new Date(item.createdAt), "HH:mm")}
                  </time>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Tab: Security ────────────────────────────────────────────────────────────

function SecurityTab({
  onToast,
}: {
  onToast: (msg: string, type: "success" | "error") => void;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savingPwd, setSavingPwd] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const { data: session } = authClient.useSession();

  const handleChangePassword = async () => {
    const errs: Record<string, string> = {};
    if (!currentPassword) errs.currentPassword = "Required";
    if (newPassword.length < 8) errs.newPassword = "At least 8 characters";
    if (newPassword !== confirmPassword) errs.confirmPassword = "Passwords don't match";
    if (Object.keys(errs).length) return setErrors(errs);
    setErrors({});
    setSavingPwd(true);
    try {
      await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      onToast("Password updated", "success");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to update password";
      onToast(msg, "error");
    } finally {
      setSavingPwd(false);
    }
  };

  const handleResetPassword = async () => {
    if (!session?.user.email) return;
    setResetLoading(true);
    try {
      await authClient.requestPasswordReset({ email: session.user.email, redirectTo: "/reset-password" });
      onToast("Reset link sent to your email", "success");
    } catch {
      onToast("Failed to send reset link", "error");
    } finally {
      setResetLoading(false);
    }
  };

  const handleSignOutAll = async () => {
    try {
      await authClient.revokeOtherSessions();
      onToast("All other sessions signed out", "success");
    } catch {
      onToast("Failed to revoke sessions", "error");
    }
  };

  return (
    <div className="space-y-4">
      {/* Change password */}
      <SectionCard title="Change password">
        <div className="space-y-3">
          <FormField label="Current password" error={errors.currentPassword}>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="••••••••"
            />
          </FormField>
          <FormField label="New password" error={errors.newPassword}>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="••••••••"
            />
          </FormField>
          <FormField label="Confirm new password" error={errors.confirmPassword}>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="••••••••"
            />
          </FormField>
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-slate-400">Other sessions will be signed out</p>
            <Button onClick={handleChangePassword} loading={savingPwd}>
              Update password
            </Button>
          </div>
        </div>
      </SectionCard>

      {/* Reset via email */}
      <SectionCard title="Forgot your password?">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            We&apos;ll send a reset link to <strong className="text-slate-700 dark:text-slate-200">{session?.user.email}</strong>
          </p>
          <Button variant="secondary" onClick={handleResetPassword} loading={resetLoading}>
            Send reset link
          </Button>
        </div>
      </SectionCard>

      {/* Sessions */}
      <SectionCard title="Active sessions">
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Sign out of all other devices and browsers
          </p>
          <Button variant="danger" onClick={handleSignOutAll}>
            Sign out elsewhere
          </Button>
        </div>
      </SectionCard>
    </div>
  );
}

// ─── Root component ───────────────────────────────────────────────────────────

export default function ProfilePage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const trpc = useTRPC();
  const { data: session, isPending } = authClient.useSession();
  const { data: lastOnlineMeta } = useQuery(trpc.activity.getMyMeta.queryOptions());

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "overview", label: "Profile", icon: "ti-user" },
    { id: "activity", label: "Activity", icon: "ti-history" },
    { id: "security", label: "Security", icon: "ti-lock" },
  ];

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <svg className="animate-spin w-6 h-6 text-indigo-500" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.37 0 0 5.37 0 12h4z" />
        </svg>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Page title */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Account</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Manage your profile and security settings
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 p-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
          {tabs.map(({ id, label, icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition ${
                tab === id
                  ? "bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              <i className={`ti ${icon} text-base`} aria-hidden />
              {label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === "overview" && (
          <OverviewTab
            session={session}
            lastOnlineMeta={lastOnlineMeta ?? null}
            onToast={showToast}
          />
        )}
        {tab === "activity" && <ActivityTab />}
        {tab === "security" && <SecurityTab onToast={showToast} />}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}