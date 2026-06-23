// app/(dashboard)/profile/page.tsx

import { ProfileForm } from "@/features/users/components/profile-form";
import { ProfileHeader } from "@/features/users/components/profile-header";
import ProfileView from "@/features/users/views/profile-view";
import { requireUser } from "@/lib/auth/session";
import {
  HydrateClient,
  trpc,
  prefetch,
} from "@/trpc/server";

export default async function ProfilePage() {
  const user = await requireUser();
  //  void trpc.account.getProfile.queryOptions();
  prefetch(trpc.account.getProfile.queryOptions());

  return (
    <HydrateClient>
    <div className="container max-w-5xl mx-auto py-10">
      <ProfileView/>
      <ProfileHeader user={user} />
      <ProfileForm />
    </div>
    </HydrateClient>
  );
}