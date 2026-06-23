import { RequestPasswordForm } from "@/components/auth/request-password-form";
import { ResetPasswordSkeleton } from "@/components/auth/skeletons/reset-password";
import { authIsNotRequired } from "@/lib/auth/session";
import { Suspense } from "react";

export default async function RequestPasswordPage() {
  await authIsNotRequired();
  return (
    <Suspense fallback={<ResetPasswordSkeleton />}>
      <RequestPasswordForm />
    </Suspense>
  );
}
