// server/api/routers/account.ts

import z from "zod";
import { createTRPCRouter, protectedProcedure } from "../init";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export const accountRouter = createTRPCRouter({
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.query.users.findFirst({
      where: eq(users.id, ctx.user.id),
    });
  }),

  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().min(2).max(50),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [updated] = await ctx.db
        .update(users)
        .set({
          name: input.name,
        })
        .where(eq(users.id, ctx.user.id))
        .returning();

      return updated;
    }),

    updateAvatar: protectedProcedure
    .input(
      z.object({
        image:
          z.string().url(),
      })
    ).mutation(async ({ ctx, input }) => {
        await ctx.db
          .update(users)
          .set({
            image: input.image,
          })
          .where(
            eq( users.id, ctx.user.id)
          );
      }),
});