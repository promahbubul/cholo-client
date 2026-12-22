import { z } from "zod";

// The same rules as the server (server/src/validations/auth.validation.ts).
// Client validation is for a quick, friendly message. It is NOT security:
// anyone can skip the browser and call the API directly, so the server checks again.

export const loginSchema = z.object({
  email: z.email("Enter a valid email").trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(50),
    email: z.email("Enter a valid email").trim().toLowerCase(),
    password: z.string().min(6, "Password must be at least 6 characters").max(64),
    confirmPassword: z.string(),
    role: z.enum(["customer", "owner"], "Choose how you will use Cholo"),
  })
  // Only the browser cares about this one, the server never receives confirmPassword
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type FieldErrors = Record<string, string[] | undefined>;

// Turn a Zod error into { email: ["Enter a valid email"], ... } for the form
export function fieldErrors(error: z.ZodError): FieldErrors {
  return z.flattenError(error).fieldErrors;
}
