// server side & tRPC auth helpers 
import { redirect } from "next/navigation";
import { getSession, User } from "@/lib/auth"; // your better-auth instance

export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();

  return session?.user ?? null;
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  return user;
}

export const authIsRequired = async () => {
  const session = await getSession();

  if (!session) {
    redirect("/sign-in");
  }

  return session;
};

export const authIsNotRequired = async () => {
  const session = await getSession();
  if (session) {
    redirect("/dashboard"); // or wherever logged-in users should go
  }
};
