"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { authClient } from "@/lib/auth-client";
import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Toaster } from "sonner";
import { OverviewTab } from "../components/overview-tab";
import { ActivityTab } from "../components/activity-tab";
import { SecurityTab } from "../components/security-tab";


export default function ProfileView() {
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
 