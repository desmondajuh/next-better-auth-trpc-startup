export type ActivityType =
  | "login"
  | "logout"
  | "password_change"
  | "profile_update"
  | "email_change"
  | "two_factor_enabled"
  | "two_factor_disabled"
  | "session_revoked"
  | "account_deleted";

export interface ActivityItem {
  id: string;
  type: ActivityType;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: Date;
}

export interface ActivityMeta {
  label: string;
  iconName: string;
  color: string;
}

export const ACTIVITY_META: Record<ActivityType, ActivityMeta> = {
  login: { label: "Signed in", iconName: "LogIn", color: "text-green-600 dark:text-green-400" },
  logout: { label: "Signed out", iconName: "LogOut", color: "text-muted-foreground" },
  password_change: { label: "Password changed",  iconName: "Lock", color: "text-amber-600 dark:text-amber-400" },
  profile_update: { label: "Profile updated",   iconName: "UserPen", color: "text-blue-600 dark:text-blue-400" },
  email_change: { label: "Email changed", iconName: "Mail", color: "text-purple-600 dark:text-purple-400" },
  two_factor_enabled:  { label: "2FA enabled", iconName: "ShieldCheck", color: "text-green-600 dark:text-green-400" },
  two_factor_disabled: { label: "2FA disabled", iconName: "ShieldOff", color: "text-destructive" },
  session_revoked: { label: "Session revoked", iconName: "MonitorOff", color: "text-destructive" },
  account_deleted: { label: "Account deleted", iconName: "Trash2", color: "text-destructive" },
};

// const ACTIVITY_META2: Record<
//   ActivityType,
//   { label: string; icon: React.ElementType; color: string }
// > = {
//   login:              { label: "Signed in",       icon: LogIn,      color: "text-green-600 dark:text-green-400" },
//   logout:             { label: "Signed out",      icon: LogOut,     color: "text-muted-foreground" },
//   password_change:    { label: "Password changed", icon: Lock,       color: "text-amber-600 dark:text-amber-400" },
//   profile_update:     { label: "Profile updated", icon: UserPen,    color: "text-blue-600 dark:text-blue-400" },
//   email_change:       { label: "Email changed",   icon: Mail,       color: "text-purple-600 dark:text-purple-400" },
//   two_factor_enabled: { label: "2FA enabled",     icon: ShieldCheck,color: "text-green-600 dark:text-green-400" },
//   two_factor_disabled:{ label: "2FA disabled",    icon: ShieldOff,  color: "text-destructive" },
//   session_revoked:    { label: "Session revoked", icon: MonitorOff, color: "text-destructive" },
//   account_deleted:    { label: "Account deleted", icon: Trash2,     color: "text-destructive" },
// };

export function getInitials(name?: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function parseUserAgent(ua?: string | null): string {
  if (!ua) return "Unknown device";
  if (ua.includes("iPhone") || ua.includes("iPad")) return "iPhone / iPad";
  if (ua.includes("Android")) return "Android device";
  if (ua.includes("Mac")) return "macOS";
  if (ua.includes("Windows")) return "Windows";
  if (ua.includes("Linux")) return "Linux";
  return "Unknown device";
}

export function isUserOnline(lastOnline?: Date | null): boolean {
  if (!lastOnline) return false;
  return new Date().getTime() - new Date(lastOnline).getTime() < 5 * 60 * 1000;
}

export function groupActivityByDate(items: ActivityItem[]): Record<string, ActivityItem[]> {
  return items.reduce<Record<string, ActivityItem[]>>((acc, item) => {
    const date = new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(item.createdAt));
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {});
}