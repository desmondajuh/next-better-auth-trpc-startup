import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";
import { db } from "@/db";
import { userActivity, userMeta } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export const activityRouter = createTRPCRouter({
  // Get current user's activity log
  getMyActivity: protectedProcedure
    .input(z.object({ limit: z.number().min(1).max(100).default(20) }))
    .query(async ({ ctx, input }) => {
      return db
        .select()
        .from(userActivity)
        .where(eq(userActivity.userId, ctx.user.id))
        .orderBy(desc(userActivity.createdAt))
        .limit(input.limit);
    }),

  // Get last online + last login IP
  getMyMeta: protectedProcedure.query(async ({ ctx }) => {
    const [meta] = await db
      .select()
      .from(userMeta)
      .where(eq(userMeta.userId, ctx.user.id));
    return meta ?? null;
  }),

  // Admin: get activity for any user
  getUserActivity: protectedProcedure
    .input(z.object({ userId: z.string(), limit: z.number().default(50) }))
    .query(async ({ ctx, input }) => {
      // Add your own admin check here
      return db
        .select()
        .from(userActivity)
        .where(eq(userActivity.userId, input.userId))
        .orderBy(desc(userActivity.createdAt))
        .limit(input.limit);
    }),
});