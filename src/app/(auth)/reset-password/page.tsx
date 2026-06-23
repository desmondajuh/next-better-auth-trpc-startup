import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { ResetPasswordSkeleton } from "@/components/auth/skeletons/reset-password";
import { authIsNotRequired } from "@/lib/auth/session";
import { Suspense } from "react";

// Force dynamic rendering
// export const dynamic = 'force-dynamic';

export default async function ResetPasswordPage() {
  await authIsNotRequired();

  return (
    <Suspense fallback={<ResetPasswordSkeleton />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
