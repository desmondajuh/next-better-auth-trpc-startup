import { OtpCodeForm } from "@/components/auth/otp-code-form";
import { authIsNotRequired } from "@/lib/auth/session";
import { ResetPasswordSkeleton } from "@/components/auth/skeletons/reset-password";

import { Suspense } from "react";

export default async function TwoFactorCodePage() {
  await authIsNotRequired();

  <Suspense fallback={<ResetPasswordSkeleton />}>
    <OtpCodeForm />
  </Suspense>;
}
