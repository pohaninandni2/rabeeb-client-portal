import { z } from "zod";

export const clientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(120, "Name is too long"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(160, "Email is too long"),
  phone: z
    .string()
    .trim()
    .max(40, "Phone number is too long")
    .optional()
    .or(z.literal("")),
  company: z
    .string()
    .trim()
    .max(120, "Company name is too long")
    .optional()
    .or(z.literal("")),
  address: z
    .string()
    .trim()
    .max(300, "Address is too long")
    .optional()
    .or(z.literal("")),
  status: z.enum(["active", "inactive"]),
});

export const clientUpdateSchema = clientSchema.partial();

export type ClientFormValues = z.infer<typeof clientSchema>;
