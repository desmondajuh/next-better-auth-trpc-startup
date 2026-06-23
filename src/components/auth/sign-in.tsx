"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import z from "zod";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldDescription,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
// import { SeparatorWithText } from "@/components/custom/separator-with-text";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
// import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { GoogleAuthButton } from "./login-button";
import { useState } from "react";
import { LastBadge } from "./last-badge";

const formSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Enter a valid password"),
});

export function SignInForm() {
  const [error, setError] = useState<string | null>(null);

  const lastMethod = authClient.getLastUsedLoginMethod();
  // const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await authClient.signIn.email(
        {
          email: data.email,
          password: data.password,
          callbackURL: "/dashboard",
        },
        {
          // onSuccess: async () => {
          //   router.push("/dashboard");
          // },
          onError: (ctx) => {
            toast.error(ctx.error.message);
            setError(ctx.error.message);
          },
        }
      );
    } catch {
      throw new Error("Something went wrong");
    }
  };

  return (
    <Card className="w-full sm:max-w-md">
      <CardContent>
        <form
          id="signin-form"
          onSubmit={form.handleSubmit(onSubmit)}
          className="relative flex flex-col gap-4"
        >
          <FieldGroup>
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="text-2xl font-bold">Welcome back</h1>
              <p className="text-muted-foreground text-balance">
                {error ? (
                  <span className="text-red-500">{error}</span>
                ) : (
                  "Login to with credentials"
                )}
              </p>
            </div>

            <div className="relative">
              {lastMethod === "email" && (
                <LastBadge title="Last used" className="absolute right-0 top-0 bg-primary text-white ml-2"/>
              )}
              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid} className="gap-1">
                    <FieldLabel>Email</FieldLabel>
                    <Input
                      {...field}
                      autoComplete="off"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-1">
                  <FieldLabel className="flex items-center justify-between">
                    <span>Password</span>
                    <Link
                      className="cursor-pointer text-xs underline-offset-2 hover:underline hover:text-primary"
                      href="/request-password"
                    >
                      Forgot password
                    </Link>
                  </FieldLabel>
                  <Input
                    {...field}
                    autoComplete="off"
                    aria-invalid={fieldState.invalid}
                    type="password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="flex-col w-full">
        <Field
          orientation="horizontal"
          className="flex w-full items-center justify-between flex-col gap-2"
        >
          <Button
            type="submit"
            form="signin-form"
            className="cursor-pointer w-full text-foreground"
          >
            {form.formState.isSubmitting ? (
              <Spinner className="size-6" />
            ) : (
              "Sign in"
            )}
          </Button>
        </Field>
        <div className="flex flex-col w-full my-6 items-center justify-center">
          {/* <p className="text-sm">Or</p> */}
          {/* <Separator className="gap-6 my-1" /> */}
          {/* <SeparatorWithText className="" text="Or continue with" /> */}
          <GoogleAuthButton lastUsed={lastMethod} />
          {/* <SocialLoginButtons lastUsed={lastMethod} /> */}
        </div>

        <FieldDescription className="text-sm flex items-center gap-1">
          Do not have an account?{" "}
          <Link href="/sign-up" className="">
            {" "}
            Sign up
          </Link>
        </FieldDescription>
      </CardFooter>
    </Card>
  );
}
