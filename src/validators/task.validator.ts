import { z } from "zod";

export const taskSchemas = {
  create: z.object({
    body: z.object({
      title: z
        .string()
        .min(1, "Title is required")
        .max(200, "Title must be less than 200 characters"),
      description: z.string().optional(),
      status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
    }),
  }),

  update: z.object({
    body: z.object({
      title: z
        .string()
        .min(1, "Title is required")
        .max(200, "Title must be less than 200 characters")
        .optional(),
      description: z.string().optional(),
      status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
    }),
  }),

  query: z.object({
    query: z.object({
      page: z.string().regex(/^\d+$/).transform(Number).optional(),
      limit: z.string().regex(/^\d+$/).transform(Number).optional(),
      status: z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional(),
      search: z.string().optional(),
    }),
  }),
};
