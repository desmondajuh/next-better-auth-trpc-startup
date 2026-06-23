import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/auth/sign-in";

const SignInPage = async () => {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div className="flex items-center justify-center w-full">
      <SignInForm />
    </div>
  );
};

export default SignInPage;
