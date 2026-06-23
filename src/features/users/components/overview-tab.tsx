import { useState, useRef } from "react";
import { formatDistanceToNow, format } from "date-fns";
import { Loader2, Camera, Mail, Calendar, CircleCheck } from "lucide-react";

import { authClient } from "@/lib/auth-client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
// import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { getInitials } from "@/lib/helpers/profile-utils";
import { toast } from "sonner";
import { isUserOnline } from "@/lib/helpers/profile-utils";


export function OverviewTab({
  session,
  lastOnlineMeta,
}: {
  session: ReturnType<typeof authClient.useSession>["data"];
  lastOnlineMeta: { lastOnline?: Date | null; lastLoginIp?: string | null } | null;
}) {
//   const { toast } = useToast();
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
      toast("SuccessFull", { description: "Name updated" });
    } catch {
      toast.error("Error updating data!", { description: "Failed to update name"});
    } finally {
      setSaving(false);
    }
  };

  // Replace with your actual storage upload (S3, Cloudinary, Uploadthing, etc.)
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      // const formData = new FormData();
      // formData.append("file", file);
      // const res = await fetch("/api/upload", { method: "POST", body: formData });
      // const { url } = await res.json();
      // await authClient.updateUser({ image: url });
      toast("Replace this",{ description: "Replace handleImageChange with your storage provider" });
    } catch {
      toast("Failed", { description: "Failed to upload image"});
    } finally {
      setUploadingImage(false);
    }
  };

 const online = isUserOnline(lastOnlineMeta?.lastOnline);

//   const isOnline = lastOnlineMeta?.lastOnline
//     ? Date.now() - new Date(lastOnlineMeta.lastOnline).getTime() < 5 * 60 * 1000
//     : false;

  return (
    <div className="space-y-4">
      {/* Profile header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-5">
            <div className="relative group shrink-0">
              <Avatar className="w-20 h-20 ring-2 ring-background">
                <AvatarImage src={user?.image ?? undefined} alt={user?.name ?? "Avatar"} />
                <AvatarFallback className="text-xl">{getInitials(user?.name)}</AvatarFallback>
              </Avatar>
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploadingImage}
                className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition cursor-pointer"
                aria-label="Change avatar"
              >
                {uploadingImage
                  ? <Loader2 className="w-5 h-5 text-white animate-spin" />
                  : <Camera className="w-5 h-5 text-white" />
                }
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            </div>
 
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <h1 className="text-lg font-semibold truncate">{user?.name ?? "Unnamed user"}</h1>
                <span className={cn("inline-block w-2.5 h-2.5 rounded-full shrink-0", online ? "bg-green-500" : "bg-muted-foreground/30")} />
              </div>
              <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
              {lastOnlineMeta?.lastOnline && (
                <p className="mt-2 text-xs text-muted-foreground/70">
                  {online
                    ? "Active now"
                    : `Last seen ${formatDistanceToNow(new Date(lastOnlineMeta.lastOnline), { addSuffix: true })}`}
                  {lastOnlineMeta.lastLoginIp && (
                    <span className="ml-2 font-mono">{lastOnlineMeta.lastLoginIp}</span>
                  )}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
 
      {/* Edit name */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Display name</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              onKeyDown={(e) => e.key === "Enter" && handleNameSave()}
              className="flex-1"
            />
            <Button onClick={handleNameSave} disabled={saving || !name.trim() || name === user?.name}>
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              Save
            </Button>
          </div>
        </CardContent>
      </Card>
 
      {/* Account details */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">Account details</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <dl>
            {[
              { label: "Email", value: user?.email, icon: Mail },
              {
                label: "Member since",
                value: user?.createdAt ? format(new Date(user.createdAt), "d MMM yyyy") : "—",
                icon: Calendar,
              },
              {
                label: "Email verified",
                icon: CircleCheck,
                value: user?.emailVerified
                  ? <Badge variant="secondary" className="text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950">Verified</Badge>
                  : <Badge variant="secondary" className="text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950">Not verified</Badge>,
              },
            ].map(({ label, value, icon: Icon }, i, arr) => (
              <div key={label}>
                <div className="flex items-center justify-between px-6 py-3.5">
                  <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                    <Icon className="w-4 h-4" aria-hidden />
                    {label}
                  </div>
                  <span className="text-sm font-medium">{value}</span>
                </div>
                {i < arr.length - 1 && <Separator />}
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}