import { UploadThingError } from "uploadthing/server";
import { AuthenticationError, AuthorizationError } from "@/lib/auth/errors";
import { requireMinRole } from "@/lib/auth/require-role";
// import { requireMinRole } from "@/lib/auth/require-roles";
import { UserRole } from "@/db/schema";
import { TRPCError } from "@trpc/server";

export async function requireMinRoleUploadThing(requiredRole: UserRole) {
  try {
    return await requireMinRole(requiredRole);
  } catch (e) {
    if (e instanceof AuthenticationError)
      throw new UploadThingError("Unauthorized");
    if (e instanceof AuthorizationError)
      throw new UploadThingError("Insufficient permissions");
    throw e;
  }
}

export async function requireMinRoleTRPC(requiredRole: UserRole) {
  try {
    return await requireMinRole(requiredRole);
  } catch (e) {
    if (e instanceof AuthenticationError) throw new TRPCError({ code: "UNAUTHORIZED"});
    if (e instanceof AuthorizationError) throw new TRPCError({code: "FORBIDDEN"});
    throw e;
  }
}
