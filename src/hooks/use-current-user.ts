import { authClient } from "@/lib/auth-client";

export function useCurrentUser() {
  const { data: session, isPending } = authClient.useSession();

  return {
    user: session?.user ?? null,
    isLoading: isPending,
  };
}

export type Session =
  typeof authClient.$Infer.Session;

export type User =
  Session["user"];