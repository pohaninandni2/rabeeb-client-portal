import { jsPDF } from "jspdf";
import type { Invoice, InvoiceItem } from "@/types/database";

export interface PrintableInvoice extends Invoice {
  clients?: {
    id: string;
    name: string;
    email?: string | null;
    company?: string | null;
    address?: string | null;
  } | null;
  projects?: {
    id: string;
    title: string;
  } | null;
  invoice_items?: Pick<
    InvoiceItem,
    "description" | "quantity" | "unit_price" | "amount"
  >[];
}

export function downloadInvoicePdf(invoice: PrintableInvoice) {
  const doc = new jsPDF();
  const navy = [18, 59, 93] as const;
  const teal = [20, 184, 166] as const;

  // Header Banner
  doc.setFillColor(...navy);
  doc.rect(0, 0, 210, 38, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("RABEEB CODES TECHNOLOGIES", 16, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(200, 220, 235);
  doc.text("Client Management Portal · Official Invoice", 16, 26);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...teal);
  doc.text("INVOICE", 194, 18, { align: "right" });

  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(invoice.invoice_number, 194, 26, { align: "right" });

  // Client & Invoice Meta
  doc.setTextColor(30, 41, 59);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Bill To:", 16, 52);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(invoice.clients?.name ?? "Client", 16, 59);
  if (invoice.clients?.company) doc.text(invoice.clients.company, 16, 65);
  if (invoice.clients?.email) doc.text(invoice.clients.email, 16, 71);
  if (invoice.clients?.address) doc.text(invoice.clients.address, 16, 77);

  doc.setFont("helvetica", "bold");
  doc.text("Invoice Details:", 130, 52);
  doc.setFont("helvetica", "normal");
  doc.text(`Issue Date: ${invoice.issue_date}`, 130, 59);
  doc.text(`Due Date: ${invoice.due_date}`, 130, 65);
  doc.text(`Status: ${invoice.status.toUpperCase()}`, 130, 71);
  if (invoice.projects?.title) {
    doc.text(`Project: ${invoice.projects.title}`, 130, 77);
  }

  // Table Header
  let y = 94;
  doc.setFillColor(241, 245, 249);
  doc.rect(16, y - 6, 178, 9, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...navy);
  doc.text("DESCRIPTION", 20, y);
  doc.text("QTY", 125, y, { align: "right" });
  doc.text("UNIT PRICE", 156, y, { align: "right" });
  doc.text("AMOUNT", 190, y, { align: "right" });

  // Line Items
  doc.setFont("helvetica", "normal");
  doc.setTextColor(51, 65, 85);
  y += 10;

  const items = invoice.invoice_items ?? [];
  items.forEach((item) => {
    doc.text(item.description, 20, y);
    doc.text(String(item.quantity), 125, y, { align: "right" });
    doc.text(`$${Number(item.unit_price).toFixed(2)}`, 156, y, {
      align: "right",
    });
    doc.text(`$${Number(item.amount).toFixed(2)}`, 190, y, { align: "right" });
    y += 8;
  });

  // Totals
  y += 8;
  doc.setDrawColor(226, 232, 240);
  doc.line(120, y - 4, 194, y - 4);

  doc.setFontSize(10);
  doc.text("Subtotal:", 156, y + 2, { align: "right" });
  doc.text(`$${Number(invoice.subtotal).toFixed(2)}`, 190, y + 2, {
    align: "right",
  });

  doc.text("Tax:", 156, y + 9, { align: "right" });
  doc.text(`$${Number(invoice.tax).toFixed(2)}`, 190, y + 9, {
    align: "right",
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(...navy);
  doc.text("Total:", 156, y + 18, { align: "right" });
  doc.text(`$${Number(invoice.total).toFixed(2)}`, 190, y + 18, {
    align: "right",
  });

  // Footer
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(
    "Thank you for your business! — Rabeeb Codes Technologies",
    105,
    282,
    { align: "center" }
  );

  doc.save(`${invoice.invoice_number}.pdf`);
}
