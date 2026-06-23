import { db } from "@/db";
import { userActivity, userMeta } from "@/db/schema";
import { eq } from "drizzle-orm";

type ActivityType = typeof userActivity.$inferInsert["type"];

export async function logActivity({
  userId,
  type,
  ipAddress,
  userAgent,
  metadata,
}: {
  userId: string;
  type: ActivityType;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}) {
  await db.insert(userActivity).values({
    userId,
    type,
    ipAddress,
    userAgent,
    metadata: metadata ? JSON.stringify(metadata) : null,
  });
}

// export async function updateLastOnline(userId: string, ip?: string) {
//   const existing = await db
//     .select({ id: userMeta.id })
//     .from(userMeta)
//     .where(eq(userMeta.userId, userId))
//     .limit(1);
 
//   if (existing.length > 0) {
//     await db
//       .update(userMeta)
//       .set({ lastOnline: new Date(), lastLoginIp: ip })
//       .where(eq(userMeta.userId, userId));
//   } else {
//     await db
//       .insert(userMeta)
//       .values({ userId, lastOnline: new Date(), lastLoginIp: ip });
//   }
// }


export async function updateLastOnline(userId: string, ip?: string) {
  await db
    .insert(userMeta)
    .values({ userId, lastOnline: new Date(), lastLoginIp: ip })
    .onConflictDoUpdate({
      target: userMeta.userId,
      set: { lastOnline: new Date(), lastLoginIp: ip },
    });
}
 

// =============================================================================
// 7. Usage in components
// =============================================================================
// USAGE IN SERVER COMPONENTS:
//  -- FETCH ACTIVITY LOG
//   import { trpc } from "@/trpc/server";
//      const { data: activity } = trpc.activity.getMyActivity.useQuery({ limit: 10 });
// 
//  -- FETCH LAST ONLINE
//      const { data: meta } = trpc.activity.getMyMeta.useQuery();

//  **Log a manual event (e.g. after profile update)
//  **Call from a server action or tRPC mutation:
// await logActivity({ userId, type: "profile_update" });
// =============================================================================
