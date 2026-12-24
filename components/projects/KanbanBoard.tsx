"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  Loader2,
  Paperclip,
  Plus,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  Client,
  Project,
  ProjectPriority,
  ProjectStatus,
} from "@/types/database";

interface ProjectWithClient extends Project {
  clients?: { id: string; name: string } | null;
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_UPLOAD_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const COLUMNS: { id: ProjectStatus; label: string; badgeClass: string }[] = [
  {
    id: "todo",
    label: "To Do",
    badgeClass:
      "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
  },
  {
    id: "in_progress",
    label: "In Progress",
    badgeClass:
      "bg-[#123B5D]/15 text-[#123B5D] dark:bg-blue-900/40 dark:text-blue-200",
  },
  {
    id: "review",
    label: "Review",
    badgeClass:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200",
  },
  {
    id: "completed",
    label: "Completed",
    badgeClass:
      "bg-[#14B8A6]/20 text-[#0f766e] dark:bg-teal-900/40 dark:text-teal-200",
  },
];

const PRIORITY_DOT: Record<ProjectPriority, string> = {
  high: "bg-rose-500",
  medium: "bg-amber-400",
  low: "bg-[#14B8A6]",
};

interface KanbanBoardProps {
  isAdmin?: boolean;
}

export function KanbanBoard({ isAdmin = false }: KanbanBoardProps) {
  const [projects, setProjects] = useState<ProjectWithClient[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<ProjectStatus | null>(null);

  // Add project modal
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState({
    client_id: "",
    title: "",
    description: "",
    status: "todo" as ProjectStatus,
    priority: "medium" as ProjectPriority,
    deadline: "",
    attachment_url: "",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const requests: Promise<Response>[] = [fetch("/api/projects")];
      if (isAdmin) {
        requests.push(fetch("/api/clients?limit=50"));
      }

      const [projRes, clientRes] = await Promise.all(requests);
      const projJson = await projRes.json();

      if (!projRes.ok) {
        throw new Error(projJson.error ?? "Failed to load projects");
      }

      setProjects(projJson.data ?? []);

      if (clientRes && clientRes.ok) {
        const clientJson = await clientRes.json();
        setClients(clientJson.data ?? []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects.");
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

  const moveProject = async (projectId: string, nextStatus: ProjectStatus) => {
    if (!isAdmin) return;

    const previous = projects;
    const target = projects.find((p) => p.id === projectId);
    if (!target || target.status === nextStatus) return;

    // Optimistic UI update
    setProjects((curr) =>
      curr.map((p) => (p.id === projectId ? { ...p, status: nextStatus } : p))
    );
    setError(null);

    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? "Failed to update project status");
      }
    } catch (err) {
      // Rollback on failure
      setProjects(previous);
      setError(
        err instanceof Error
          ? `${err.message} (reverted)`
          : "Could not move project (reverted)."
      );
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError(null);

    if (file.size > MAX_UPLOAD_BYTES) {
      setFormError("File size must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }

    if (!ALLOWED_UPLOAD_TYPES.has(file.type)) {
      setFormError(
        "Unsupported file type. Allowed: PDF, PNG, JPG, WEBP, TXT, DOCX."
      );
      e.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);

      const res = await fetch("/api/projects/upload", {
        method: "POST",
        body,
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error ?? "File upload failed");
      }

      setForm((curr) => ({ ...curr, attachment_url: json.url }));
      setUploadedFileName(file.name);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "File upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error ?? "Failed to create project");
      }

      setProjects((curr) => [json.data, ...curr]);
      setModalOpen(false);
      setUploadedFileName(null);
      setForm({
        client_id: "",
        title: "",
        description: "",
        status: "todo",
        priority: "medium",
        deadline: "",
        attachment_url: "",
      });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create project."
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
            Projects Kanban
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? "Drag and drop project cards across columns to update status."
              : "Track the live progress of your assigned projects."}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#123B5D] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#123B5D]/15 transition hover:bg-[#0d2d47]"
          >
            <Plus size={18} />
            Add Project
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

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => (
            <div
              key={col.id}
              className="h-80 animate-pulse rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => {
            const columnProjects = projects.filter((p) => p.status === col.id);
            const isDragOver = dragOverCol === col.id;

            return (
              <div
                key={col.id}
                onDragOver={(e) => {
                  if (!isAdmin) return;
                  e.preventDefault();
                  setDragOverCol(col.id);
                }}
                onDragLeave={() => setDragOverCol(null)}
                onDrop={(e) => {
                  if (!isAdmin) return;
                  e.preventDefault();
                  setDragOverCol(null);
                  const id = e.dataTransfer.getData("text/plain") || draggingId;
                  if (id) moveProject(id, col.id);
                  setDraggingId(null);
                }}
                className={`flex min-h-[340px] flex-col rounded-2xl border p-4 transition-colors ${
                  isDragOver
                    ? "border-[#14B8A6] bg-[#14B8A6]/5"
                    : "border-slate-200/80 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/60"
                }`}
              >
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#123B5D] dark:text-white">
                    {col.label}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${col.badgeClass}`}
                  >
                    {columnProjects.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {columnProjects.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-400 dark:border-slate-700">
                      {isAdmin ? "Drop project here" : "No projects"}
                    </div>
                  ) : (
                    columnProjects.map((project) => (
                      <motion.div
                        key={project.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        draggable={isAdmin}
                        onDragStart={(e) => {
                          if (!isAdmin) return;
                          const dragEvent = e as unknown as React.DragEvent<HTMLDivElement>;
                          setDraggingId(project.id);
                          dragEvent.dataTransfer.setData(
                            "text/plain",
                            project.id
                          );
                        }}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOverCol(null);
                        }}
                        className={`rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 ${
                          isAdmin
                            ? "cursor-grab active:cursor-grabbing"
                            : "cursor-default"
                        } ${draggingId === project.id ? "opacity-50" : ""}`}
                      >
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="truncate text-[11px] font-semibold text-[#0d9488]">
                            {project.clients?.name ?? "Unassigned"}
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium capitalize text-slate-500 dark:text-slate-300">
                            <span
                              className={`h-2 w-2 rounded-full ${PRIORITY_DOT[project.priority]}`}
                            />
                            {project.priority}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-[#123B5D] dark:text-white">
                          {project.title}
                        </h3>

                        {project.description && (
                          <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                            {project.description}
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-400 dark:border-slate-700">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} />
                            {project.deadline || "No deadline"}
                          </span>

                          {project.attachment_url && (
                            <a
                              href={project.attachment_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[#0d9488] hover:underline"
                            >
                              <Paperclip size={12} /> File
                            </a>
                          )}
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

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
              className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-lg font-bold text-[#123B5D] dark:text-white">
                  Add New Project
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
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Client *
                  </label>
                  <select
                    required
                    value={form.client_id}
                    onChange={(e) =>
                      setForm({ ...form, client_id: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="">Select a client...</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Project Title *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Status
                    </label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          status: e.target.value as ProjectStatus,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="review">Review</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Priority
                    </label>
                    <select
                      value={form.priority}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          priority: e.target.value as ProjectPriority,
                        })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Deadline
                    </label>
                    <input
                      type="date"
                      value={form.deadline}
                      onChange={(e) =>
                        setForm({ ...form, deadline: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#14B8A6] dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Attachment (PDF, PNG, JPG, WEBP, TXT, DOCX — max 5 MB)
                  </label>

                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-3 text-xs font-medium text-slate-600 transition hover:border-[#14B8A6] hover:bg-[#14B8A6]/5 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                    {uploading ? (
                      <>
                        <Loader2 size={15} className="animate-spin text-[#0d9488]" />
                        Uploading to Supabase Storage...
                      </>
                    ) : (
                      <>
                        <Upload size={15} className="text-[#0d9488]" />
                        {uploadedFileName
                          ? `Uploaded: ${uploadedFileName}`
                          : "Click to upload project file"}
                      </>
                    )}
                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.docx"
                      disabled={uploading}
                      onChange={handleFileUpload}
                    />
                  </label>

                  {form.attachment_url && (
                    <div className="flex items-center justify-between rounded-lg bg-[#14B8A6]/10 px-3 py-1.5 text-[11px] text-[#0f766e]">
                      <a
                        href={form.attachment_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 truncate hover:underline"
                      >
                        <Paperclip size={12} />
                        {uploadedFileName ?? form.attachment_url}
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          setForm((curr) => ({ ...curr, attachment_url: "" }));
                          setUploadedFileName(null);
                        }}
                        aria-label="Remove attachment"
                        className="ml-2 text-rose-600 hover:text-rose-800"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  )}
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
                    disabled={saving || uploading}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#123B5D] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#0d2d47] disabled:opacity-70"
                  >
                    {saving && <Loader2 size={15} className="animate-spin" />}
                    Create Project
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
