import { cache } from "react";
import { headers } from "next/headers";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin, anonymous, lastLoginMethod } from "better-auth/plugins";
import { createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { sendEmail } from "@/lib/email";
import { ac, roles } from "@/lib/auth/permissions";
import { redirect } from "next/navigation";
import { uuid } from "@/lib/uuid";
import { logActivity, updateLastOnline } from "./activity";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.users,
      session: schema.sessions,
      account: schema.accounts,
      verification: schema.verificationTokens,
    },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // requireEmailVerification: true, //only if you want to block login completely 
    async sendResetPassword({ user, url }) {
      await sendEmail({
        to: user.email,
        subject: "Reset your password",
        text: `Click the link to reset you password: ${url}`,
      });
    },
  },
    emailVerification:{
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      async sendVerificationEmail({ user, url }) {
      await sendEmail({
        to: user.email,
        subject: "Reset your password",
        text: `Click the link to verify your email: ${url}`,
      });
    },
    },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 60 * 60 * 24 * 7,
    },
  },
  advanced: {
    database: {
      generateId: () => uuid(),
    },
  },
  plugins: [
    admin({
      ac,
      roles,
      defaultRole: "member",
      adminRoles: ["admin", "super_admin"],
    }),
    lastLoginMethod(),
    nextCookies(),
  ],
    hooks: {
    after: createAuthMiddleware(async (ctx) => {
      const user = ctx.context.session?.user;

      const ip =
        ctx.request?.headers?.get("x-forwarded-for") ??
        ctx.request?.headers?.get("x-real-ip") ??
        undefined;

      const ua = ctx.request?.headers?.get("user-agent") ?? undefined;

      if (ctx.path === "/sign-in/email" && user) {
        await Promise.all([
          logActivity({ userId: user.id, type: "login", ipAddress: ip, userAgent: ua }),
          updateLastOnline(user.id, ip),
        ]);
      }

      if (ctx.path === "/sign-out" && user) {
        await logActivity({ userId: user.id, type: "logout" });
      }

      if (ctx.path.startsWith("/update-user") && user) {
        await logActivity({ userId: user.id, type: "profile_update", ipAddress: ip });
      }

      if (ctx.path === "/change-password" && user) {
        await logActivity({ userId: user.id, type: "password_change", ipAddress: ip });
      }
    }),
  },
});

export const getSession = cache(async () =>
  auth.api.getSession({
    headers: await headers(),
  }),
);

// export const getSession = async () => 
// auth.api.getSession({
//   headers: await headers()
// })

// export type Auth = ReturnType<typeof betterAuth>
// export type Session = Auth["$Infer"]["Session"]


/**
 * Redirects to login with the current path as returnTo parameter
 *
 * This function is used to redirect unauthenticated users to the login page
 * while preserving their intended destination and any query parameters.
 * After successful login, the user will be redirected back to the original page.
 *
 * @param currentPath - The current page path that user should return to after login
 * @param searchParams - Optional search parameters to preserve in the redirect
 * @returns never - This function always redirects and never returns
 */
export function redirectToLogin(
  currentPath: string,
  searchParams?: { [key: string]: string | string[] | undefined }
): never {
  let fullPath = currentPath;

  if (searchParams) {
    const params = new URLSearchParams();

    Object.entries(searchParams).forEach(([key, value]) => {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          value.forEach((v) => params.append(key, v));
        } else {
          params.set(key, value);
        }
      }
    });

    const queryString = params.toString();
    if (queryString) {
      fullPath = `${currentPath}?${queryString}`;
    }
  }

  const returnTo = encodeURIComponent(fullPath);
  redirect(`/login?returnTo=${returnTo}`);
}

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;
export type Auth = ReturnType<typeof betterAuth>
