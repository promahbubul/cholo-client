import { z } from "zod";
import { countDays, todayInDhaka } from "./dates";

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

// Booking dates, same rules as server/src/validations/booking.validation.ts
export const MAX_BOOKING_DAYS = 30;

export const bookingDatesSchema = z
  .object({
    startDate: z.iso.date("Pick a start date"),
    endDate: z.iso.date("Pick an end date"),
  })
  .refine((d) => d.startDate >= todayInDhaka(), { message: "Start date cannot be in the past", path: ["startDate"] })
  .refine((d) => d.endDate >= d.startDate, { message: "End date cannot be before the start date", path: ["endDate"] })
  .refine((d) => countDays(d.startDate, d.endDate) <= MAX_BOOKING_DAYS, {
    message: `You can book at most ${MAX_BOOKING_DAYS} days at a time`,
    path: ["endDate"],
  });

// Same rules as updateProfileSchema on the server (PATCH /api/users/me)
export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(50, "Name must be 50 characters or less"),
  photo: z.union([z.url("Photo must be a valid URL"), z.literal("")]),
});

// Same rules as createContactSchema on the server (POST /api/contact)
export const CONTACT_SUBJECTS = [
  { value: "booking", label: "A booking" },
  { value: "payment", label: "A payment or refund" },
  { value: "owner", label: "Listing my vehicle" },
  { value: "other", label: "Something else" },
] as const;
export const CONTACT_MESSAGE_MAX = 2000;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(50, "Name must be 50 characters or less"),
  email: z.email("Enter a valid email").trim().toLowerCase(),
  subject: z.enum(["booking", "payment", "owner", "other"], "Choose a topic"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(CONTACT_MESSAGE_MAX, `Message must be ${CONTACT_MESSAGE_MAX} characters or less`),
});

// Same rules as createWithdrawalSchema on the server (POST /api/withdrawals)
const accountName = z.string().trim().min(2, "Enter the name on the account").max(60);
const mobile = z.string().trim().regex(/^01[3-9]\d{8}$/, "Enter an 11-digit mobile number, e.g. 01712345678");

export const withdrawSchema = z.discriminatedUnion(
  "method",
  [
    z.object({ method: z.literal("bkash"), accountName, accountNumber: mobile }),
    z.object({ method: z.literal("nagad"), accountName, accountNumber: mobile }),
    z.object({
      method: z.literal("bank"),
      accountName,
      bankName: z.string().trim().min(2, "Enter the bank name").max(80),
      accountNumber: z.string().trim().regex(/^\d{6,20}$/, "Account number must be 6 to 20 digits"),
    }),
  ],
  "Choose bKash, Nagad or bank"
);

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
export type FieldErrors = Record<string, string[] | undefined>;

// Turn a Zod error into { email: ["Enter a valid email"], ... } for the form
export function fieldErrors(error: z.ZodError): FieldErrors {
  return z.flattenError(error).fieldErrors;
}
