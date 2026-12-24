import { z } from "zod";

export const PROJECT_STATUSES = [
  "todo",
  "in_progress",
  "review",
  "completed",
] as const;

export const PROJECT_PRIORITIES = ["low", "medium", "high"] as const;

export const projectSchema = z.object({
  client_id: z.string().uuid("Please select a valid client"),
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(160, "Title is too long"),
  description: z
    .string()
    .trim()
    .max(1000, "Description is too long")
    .optional()
    .or(z.literal("")),
  status: z.enum(PROJECT_STATUSES).default("todo"),
  priority: z.enum(PROJECT_PRIORITIES).default("medium"),
  deadline: z
    .string()
    .trim()
    .optional()
    .or(z.literal("")),
  attachment_url: z
    .string()
    .trim()
    .url("Attachment must be a valid URL")
    .optional()
    .or(z.literal("")),
});

export const projectUpdateSchema = projectSchema.partial();

export type ProjectFormValues = z.infer<typeof projectSchema>;
