import { createAuthClient } from "better-auth/react";
import {
  adminClient,
  twoFactorClient,
  lastLoginMethodClient,
} from "better-auth/client/plugins";
import { ac, roles } from "@/lib/auth/permissions";
import { nextCookies } from "better-auth/next-js";

// =============================================================================
// BETTER AUTH CLIENT - Client-side auth utilities
// =============================================================================
//
// WHY: The auth client provides React hooks and methods for client-side
// authentication operations like signing in, signing out, and checking session.
//
// USAGE:
//   import { authClient } from "@/lib/auth-client";
//
//   // Sign in with OAuth
//   authClient.signIn.social({ provider: "github" });
//
//   // Sign out
//   authClient.signOut();
//
//   // Get session (hook)
//   const { data: session } = authClient.useSession();
// =============================================================================

export const authClient = createAuthClient({
  // Client configuration options can be added here
  // baseURL is automatically inferred from the current origin
  plugins: [
    // other plugin options
    twoFactorClient(),
    lastLoginMethodClient(),
    adminClient({ ac, roles,}),
    nextCookies(),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;