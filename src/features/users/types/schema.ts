import { z } from "zod";

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(50),
//   username: z.string().min(3).max(32).regex(/^[a-z0-9_]+$/),
//   bio: z.string().max(300).optional(),
//   website: z.string().url().optional().or(z.literal("")),
//   location: z.string().max(100).optional(),
});

export type UpdateProfileInput =
  z.infer<typeof updateProfileSchema>;