import { z } from "zod";

const credentialsSchema = z.object({
  email: z.email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});

export const loginSchema = credentialsSchema;

export const signupSchema = credentialsSchema.extend({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be at most 100 characters"),
});

export type LoginInput = z.input<typeof loginSchema>;
export type SignupInput = z.input<typeof signupSchema>;
