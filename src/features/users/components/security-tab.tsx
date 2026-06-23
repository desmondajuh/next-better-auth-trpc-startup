
// ─── Tab: Security ────────────────────────────────────────────────────────────

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";

 
export function SecurityTab() {
//   const { toast } = useToast();
  const { data: session } = authClient.useSession();
 
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword]         = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors]                   = useState<Record<string, string>>({});
  const [savingPwd, setSavingPwd]             = useState(false);
  const [resetLoading, setResetLoading]       = useState(false);
  const [signOutLoading, setSignOutLoading]   = useState(false);
 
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
      toast(" ",{ description: "Password updated" });
    } catch (e: unknown) {
      toast.error(" ",{ description: e instanceof Error ? e.message : "Failed to update password"});
    } finally {
      setSavingPwd(false);
    }
  };
 
  const handleResetPassword = async () => {
    if (!session?.user.email) return;
    setResetLoading(true);
    try {
      await authClient.requestPasswordReset({ email: session.user.email, redirectTo: "/reset-password" });
      toast(" ",{ description: "Reset link sent to your email" });
    } catch {
      toast.error(" ",{ description: "Failed to send reset link"});
    } finally {
      setResetLoading(false);
    }
  };
 
  const handleSignOutAll = async () => {
    setSignOutLoading(true);
    try {
      await authClient.revokeOtherSessions();
      toast(" ",{ description: "All other sessions signed out" });
    } catch {
      toast.error(" ",{ description: "Failed to revoke sessions" });
    } finally {
      setSignOutLoading(false);
    }
  };
 
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Change password</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="current-password">Current password</Label>
            <Input id="current-password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" placeholder="••••••••" />
            {errors.currentPassword && <p className="text-xs text-destructive">{errors.currentPassword}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-password">New password</Label>
            <Input id="new-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} autoComplete="new-password" placeholder="••••••••" />
            {errors.newPassword && <p className="text-xs text-destructive">{errors.newPassword}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <Input id="confirm-password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" placeholder="••••••••" />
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