import { z } from "zod";

export const invoiceItemSchema = z.object({
  description: z.string().trim().min(1, "Description is required").max(240),
  quantity: z.coerce.number().positive("Quantity must be greater than 0"),
  unit_price: z.coerce.number().min(0, "Unit price cannot be negative"),
});

export const invoiceSchema = z
  .object({
    client_id: z.string().uuid("Please select a valid client"),
    project_id: z.string().uuid().optional().or(z.literal("")),
    invoice_number: z.string().trim().min(2, "Invoice number is required").max(50),
    issue_date: z.string().trim().min(1, "Issue date is required"),
    due_date: z.string().trim().min(1, "Due date is required"),
    tax: z.coerce.number().min(0, "Tax cannot be negative").default(0),
    status: z.enum(["draft", "sent", "paid"]).default("draft"),
    items: z.array(invoiceItemSchema).min(1, "Add at least one line item"),
  })
  .refine((val) => val.due_date >= val.issue_date, {
    message: "Due date must be on or after the issue date",
    path: ["due_date"],
  })
  .refine(
    (val) => {
      const subtotal = val.items.reduce(
        (sum, item) => sum + item.quantity * item.unit_price,
        0
      );
      return subtotal + val.tax > 0;
    },
    {
      message: "Invoice total must be greater than $0.00",
      path: ["items"],
    }
  );

export const invoiceStatusUpdateSchema = z.object({
  status: z.enum(["draft", "sent", "paid"]),
});

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;
