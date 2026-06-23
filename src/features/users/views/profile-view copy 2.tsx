"use client";

import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow, format } from "date-fns";
import { Loader2, Camera, LogIn, LogOut, Lock, UserPen, Mail, ShieldCheck, ShieldOff, MonitorOff, Trash2, Calendar, CircleCheck } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { useTRPC } from "@/trpc/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";
import { OverviewTab } from "../components/overview-tab";

// ─── Types ────────────────────────────────────────────────────────────────────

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
  { label: string; icon: React.ElementType; color: string }
> = {
  login:              { label: "Signed in",       icon: LogIn,      color: "text-green-600 dark:text-green-400" },
  logout:             { label: "Signed out",      icon: LogOut,     color: "text-muted-foreground" },
  password_change:    { label: "Password changed",icon: Lock,       color: "text-amber-600 dark:text-amber-400" },
  profile_update:     { label: "Profile updated", icon: UserPen,    color: "text-blue-600 dark:text-blue-400" },
  email_change:       { label: "Email changed",   icon: Mail,       color: "text-purple-600 dark:text-purple-400" },
  two_factor_enabled: { label: "2FA enabled",     icon: ShieldCheck,color: "text-green-600 dark:text-green-400" },
  two_factor_disabled:{ label: "2FA disabled",    icon: ShieldOff,  color: "text-destructive" },
  session_revoked:    { label: "Session revoked", icon: MonitorOff, color: "text-destructive" },
  account_deleted:    { label: "Account deleted", icon: Trash2,     color: "text-destructive" },
};


function parseUserAgent(ua?: string | null): string {
  if (!ua) return "Unknown device";
  if (ua.includes("iPhone") || ua.includes("iPad")) return "iPhone / iPad";
  if (ua.includes("Android")) return "Android device";
  if (ua.includes("Mac")) return "macOS";
  if (ua.includes("Windows")) return "Windows";
  if (ua.includes("Linux")) return "Linux";
  return "Unknown device";
}

// ─── Tab: Overview ────────────────────────────────────────────────────────────


// ─── Tab: Activity ────────────────────────────────────────────────────────────

function ActivityTab() {
  const trpc = useTRPC();
  const { data: activity, isLoading } = useQuery(
    trpc.activity.getMyActivity.queryOptions({ limit: 30 })
  );

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  if (!activity?.length) {
    return (
      <Card>
        <CardContent className="py-16 text-center">
          <p className="text-sm text-muted-foreground">No activity yet</p>
        </CardContent>
      </Card>
    );
  }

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
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-3 px-1">
            {date}
          </p>
          <Card className="overflow-hidden p-0">
            <CardContent className="p-0">
              {items.map((item, i) => {
                const meta = ACTIVITY_META[item.type];
                const Icon = meta.icon;
                return (
                  <div key={item.id}>
                    <div className="flex items-center gap-4 px-5 py-3.5">
                      <Icon className={cn("w-4 h-4 shrink-0", meta.color)} aria-hidden />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{meta.label}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {parseUserAgent(item.userAgent)}
                          {item.ipAddress && (
                            <span className="font-mono ml-2">{item.ipAddress}</span>
                          )}
                        </p>
                      </div>
                      <time className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(new Date(item.createdAt), "HH:mm")}
                      </time>
                    </div>
                    {i < items.length - 1 && <Separator />}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  );
}

// ─── Tab: Security ────────────────────────────────────────────────────────────

function SecurityTab() {
  const { toast } = useToast();
  const { data: session } = authClient.useSession();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword]         = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors]   = useState<Record<string, string>>({});
  const [savingPwd, setSavingPwd]     = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [signOutLoading, setSignOutLoading] = useState(false);

  const handleChangePassword = async () => {
    const errs: Record<string, string> = {};
    if (!currentPassword) errs.currentPassword = "Required";
    if (newPassword.length < 8) errs.newPassword = "At least 8 characters";
    if (newPassword !== confirmPassword) errs.confirmPassword = "Passwords don't match";
    if (Object.keys(errs).length) return setErrors(errs);
    setErrors({});
    setSavingPwd(true);
    try {
      await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
      toast({ title: "Password updated" });
    } catch (e: unknown) {
      toast({ title: e instanceof Error ? e.message : "Failed to update password", variant: "destructive" });
    } finally {
      setSavingPwd(false);
    }
  };

  const handleResetPassword = async () => {
    if (!session?.user.email) return;
    setResetLoading(true);
    try {
      await authClient.requestPasswordReset({ email: session.user.email, redirectTo: "/reset-password" });
      toast({ title: "Reset link sent to your email" });
    } catch {
      toast({ title: "Failed to send reset link", variant: "destructive" });
    } finally {
      setResetLoading(false);
    }
  };

  const handleSignOutAll = async () => {
    setSignOutLoading(true);
    try {
      await authClient.revokeOtherSessions();
      toast({ title: "All other sessions signed out" });
    } catch {
      toast({ title: "Failed to revoke sessions", variant: "destructive" });
    } finally {
      setSignOutLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Change password */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Change password</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="current-password">Current password</Label>
            <Input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              placeholder="••••••••"
            />
            {errors.currentPassword && <p className="text-xs text-destructive">{errors.currentPassword}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="••••••••"
            />
            {errors.newPassword && <p className="text-xs text-destructive">{errors.newPassword}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <Input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="••••••••"
            />
            {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword}</p>}
          </div>
          <div className="flex items-center justify-between pt-1">
            <p className="text-xs text-muted-foreground">Other sessions will be signed out</p>
            <Button onClick={handleChangePassword} disabled={savingPwd}>
              {savingPwd && <Loader2 className="w-4 h-4 animate-spin" />}
              Update password
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reset via email */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Forgot your password?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Send a reset link to <strong className="text-foreground">{session?.user.email}</strong>
            </p>
            <Button variant="outline" onClick={handleResetPassword} disabled={resetLoading} className="shrink-0">
              {resetLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Send reset link
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sessions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Active sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Sign out of all other devices and browsers
            </p>
            <Button variant="destructive" onClick={handleSignOutAll} disabled={signOutLoading} className="shrink-0">
              {signOutLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign out elsewhere
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Root component ───────────────────────────────────────────────────────────

export default function ProfilePage() {
  const trpc = useTRPC();
  const { data: session, isPending } = authClient.useSession();
  const { data: lastOnlineMeta } = useQuery(trpc.activity.getMyMeta.queryOptions());

  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold">Account</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage your profile and security settings
          </p>
        </div>

        <Tabs defaultValue="overview">
          <TabsList className="mb-6">
            <TabsTrigger value="overview">Profile</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <OverviewTab session={session} lastOnlineMeta={lastOnlineMeta ?? null} />
          </TabsContent>
          <TabsContent value="activity">
            <ActivityTab />
          </TabsContent>
          <TabsContent value="security">
            <SecurityTab />
          </TabsContent>
        </Tabs>
      </div>

      <Toaster />
    </div>
  );
}