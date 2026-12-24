"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Loader2, Plus, Trash2, X } from "lucide-react";
import {
  downloadInvoicePdf,
  type PrintableInvoice,
} from "@/lib/pdf/generate-invoice";
import type { Client, InvoiceStatus } from "@/types/database";

interface LineItemDraft {
  description: string;
  quantity: string;
  unit_price: string;
}

const STATUS_BADGE: Record<InvoiceStatus, string> = {
  paid: "bg-[#14B8A6]/15 text-[#0f766e]",
  sent: "bg-[#123B5D]/10 text-[#123B5D]",
  draft: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

interface InvoicesManagerProps {
  isAdmin?: boolean;
}

export function InvoicesManager({ isAdmin = false }: InvoicesManagerProps) {
  const [invoices, setInvoices] = useState<PrintableInvoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deletingInvoice, setDeletingInvoice] =
    useState<PrintableInvoice | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [clientId, setClientId] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [tax, setTax] = useState("0");
  const [status, setStatus] = useState<InvoiceStatus>("draft");
  const [items, setItems] = useState<LineItemDraft[]>([
    { description: "", quantity: "1", unit_price: "0" },
  ]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const requests: Promise<Response>[] = [fetch("/api/invoices")];
      if (isAdmin) {
        requests.push(fetch("/api/clients?limit=50"));
      }
      const [invRes, clientRes] = await Promise.all(requests);
      const invJson = await invRes.json();

      if (!invRes.ok) {
        throw new Error(invJson.error ?? "Failed to load invoices");
      }

      setInvoices(invJson.data ?? []);

      if (clientRes && clientRes.ok) {
        const clientJson = await clientRes.json();
        setClients(clientJson.data ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load invoices.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const openCreateModal = () => {
    const now = new Date();
    setInvoiceNumber(`INV-${now.getFullYear()}-001`);
    setIssueDate(now.toISOString().slice(0, 10));
    setDueDate(
      new Date(now.getTime() + 14 * 86400000).toISOString().slice(0, 10)
    );
    setFormError(null);
    setModalOpen(true);
  };

  const updateItem = (
    index: number,
    field: keyof LineItemDraft,
    value: string
  ) => {
    setItems((curr) =>
      curr.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const subtotal = items.reduce(
    (sum, item) =>
      sum + (Number(item.quantity) || 0) * (Number(item.unit_price) || 0),
    0
  );
  const total = subtotal + (Number(tax) || 0);

  const handleStatusChange = async (
    invoiceId: string,
    nextStatus: InvoiceStatus
  ) => {
    if (!isAdmin) return;
    const previous = invoices;
    setUpdatingId(invoiceId);
    setError(null);
    setInvoices((curr) =>
      curr.map((inv) =>
        inv.id === invoiceId ? { ...inv, status: nextStatus } : inv
      )
    );

    try {
      const res = await fetch(`/api/invoices/${invoiceId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to update invoice status");
      }
    } catch (err) {
      setInvoices(previous);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update invoice status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deletingInvoice || !isAdmin) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/invoices/${deletingInvoice.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error ?? "Failed to delete invoice");
      }
      setInvoices((curr) => curr.filter((i) => i.id !== deletingInvoice.id));
      setDeletingInvoice(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete invoice."
      );
      setDeletingInvoice(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: clientId,
          invoice_number: invoiceNumber,
          issue_date: issueDate,
          due_date: dueDate,
          tax: Number(tax) || 0,
          status,
          items: items.map((item) => ({
            description: item.description,
            quantity: Number(item.quantity),
            unit_price: Number(item.unit_price),
          })),
        }),
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error ?? "Failed to create invoice");
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create invoice."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#123B5D] dark:text-white">
            Invoices
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? "Create invoices, update statuses, and download formatted PDFs."
              : "View and download PDF invoices for your account."}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[#123B5D] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#123B5D]/15 transition hover:bg-[#0d2d47]"
          >
            <Plus size={18} />
            Create Invoice
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left">
            <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-400 dark:bg-slate-800/60">
              <tr>
                <th className="px-6 py-4 font-semibold">Invoice #</th>
                <th className="px-5 py-4 font-semibold">Client</th>
                <th className="px-5 py-4 font-semibold">Issue Date</th>
                <th className="px-5 py-4 font-semibold">Due Date</th>
                <th className="px-5 py-4 font-semibold">Total</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-6 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                [0, 1, 2].map((row) => (
                  <tr key={row} className="animate-pulse">
                    <td colSpan={7} className="px-6 py-5">
                      <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800" />
                    </td>
                  </tr>
                ))
              ) : invoices.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-sm text-slate-400"
                  >
                    {isAdmin
                      ? "No invoices yet. Create your first invoice to generate a PDF."
                      : "No invoices have been issued to your account yet."}
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr
                    key={inv.id}
                    className="transition hover:bg-slate-50/90 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-6 py-4 text-sm font-semibold text-[#123B5D] dark:text-white">
                      {inv.invoice_number}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-300">
                      {inv.clients?.name ?? "Client"}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-500">
                      {inv.issue_date}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-500">
                      {inv.due_date}
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold text-[#123B5D] dark:text-white">
                      ${Number(inv.total).toFixed(2)}
                    </td>
                    <td className="px-5 py-4">
                      {isAdmin ? (
                        <select
                          aria-label={`Change status for ${inv.invoice_number}`}
                          value={inv.status}
                          disabled={updatingId === inv.id}
                          onChange={(e) =>
                            handleStatusChange(
                              inv.id,
                              e.target.value as InvoiceStatus
                            )
                          }
                          className={`cursor-pointer rounded-full border-0 px-3 py-1 text-[11px] font-semibold capitalize outline-none ${STATUS_BADGE[inv.status]}`}
                        >
                          <option value="draft">Draft</option>
                          <option value="sent">Sent</option>
                          <option value="paid">Paid</option>
                        </select>
                      ) : (
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${STATUS_BADGE[inv.status]}`}
                        >
                          {inv.status}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => downloadInvoicePdf(inv)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0d9488] transition hover:bg-[#14B8A6]/10 dark:border-slate-700"
                        >
                          <Download size={14} /> PDF
                        </button>
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => setDeletingInvoice(inv)}
                            aria-label={`Delete ${inv.invoice_number}`}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {isAdmin && modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#123B5D] dark:text-white">
                  Create Invoice
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              {formError && (
                <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {formError}
                </div>
              )}

              <form onSubmit={handleCreate} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Client *
                    </label>
                    <select
                      required
                      value={clientId}
                      onChange={(e) => setClientId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="">Select client...</option>
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Invoice Number *
                    </label>
                    <input
                      required
                      value={invoiceNumber}
                      onChange={(e) => setInvoiceNumber(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Issue Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={issueDate}
                      onChange={(e) => setIssueDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Due Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) =>
                        setStatus(e.target.value as InvoiceStatus)
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="draft">Draft</option>
                      <option value="sent">Sent</option>
                      <option value="paid">Paid</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Line Items
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setItems((curr) => [
                          ...curr,
                          { description: "", quantity: "1", unit_price: "0" },
                        ])
                      }
                      className="text-xs font-semibold text-[#0d9488] hover:underline"
                    >
                      + Add Item
                    </button>
                  </div>

                  {items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2">
                      <input
                        required
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) =>
                          updateItem(idx, "description", e.target.value)
                        }
                        className="col-span-6 rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                      />
                      <input
                        required
                        type="number"
                        min="1"
                        step="1"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(idx, "quantity", e.target.value)
                        }
                        className="col-span-2 rounded-xl border border-slate-200 px-2 py-2 text-xs outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                      />
                      <input
                        required
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Price"
                        value={item.unit_price}
                        onChange={(e) =>
                          updateItem(idx, "unit_price", e.target.value)
                        }
                        className="col-span-3 rounded-xl border border-slate-200 px-2 py-2 text-xs outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                      />
                      <button
                        type="button"
                        disabled={items.length === 1}
                        onClick={() =>
                          setItems((curr) => curr.filter((_, i) => i !== idx))
                        }
                        className="col-span-1 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 disabled:opacity-30"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      Tax ($):
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={tax}
                      onChange={(e) => setTax(e.target.value)}
                      className="w-24 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <p className="text-sm font-bold text-[#123B5D] dark:text-white">
                    Total: ${total.toFixed(2)}
                  </p>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#123B5D] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0d2d47] disabled:opacity-70"
                  >
                    {saving && <Loader2 size={15} className="animate-spin" />}
                    Save Invoice
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deletingInvoice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            >
              <h3 className="text-base font-bold text-[#123B5D] dark:text-white">
                Delete Invoice?
              </h3>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Are you sure you want to delete invoice{" "}
                <strong>{deletingInvoice.invoice_number}</strong>? This action
                cannot be undone.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeletingInvoice(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDelete}
                  className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-70"
                >
                  {deleting && <Loader2 size={15} className="animate-spin" />}
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
