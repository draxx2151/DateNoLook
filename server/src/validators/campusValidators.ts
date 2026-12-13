import { z } from "zod";

export const campusCodeParamSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Campus code is required")
    .max(32, "Campus code is invalid")
    .transform((v) => v.toUpperCase()),
});
