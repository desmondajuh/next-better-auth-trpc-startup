import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SignUpForm } from "@/components/auth/sign-up";

const SignUpPage = async () => {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div className="flex items-center justify-center w-full">
      {/* <LoginButtons /> */}
      <SignUpForm />
    </div>
  );
};

export default SignUpPage;
