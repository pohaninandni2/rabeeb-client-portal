"use client";

import { ArrowUpRight, CheckCircle2, Clock } from "lucide-react";
import type {
  ProjectItem,
  ProjectPriority,
  ProjectStatus,
} from "@/lib/types/dashboard";

const STATUS_STYLES: Record<ProjectStatus, string> = {
  Completed: "bg-[#14B8A6]/15 text-[#0f766e]",
  "In Progress": "bg-[#123B5D]/10 text-[#123B5D]",
  Review: "bg-indigo-50 text-indigo-700",
  "To Do": "bg-slate-100 text-slate-600",
};

const PRIORITY_DOT_STYLES: Record<ProjectPriority, string> = {
  High: "bg-rose-500",
  Medium: "bg-amber-400",
  Low: "bg-[#14B8A6]",
};

interface RecentProjectsTableProps {
  projects: ProjectItem[];
  onViewAll: () => void;
}

export function RecentProjectsTable({
  projects,
  onViewAll,
}: RecentProjectsTableProps) {
  return (
    <section
      aria-label="Recent Projects"
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:px-7">
        <div>
          <h3 className="text-base font-bold text-[#123B5D]">
            Recent Projects
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Overview of your latest client engagements
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#0d9488] transition hover:bg-[#14B8A6]/10 hover:text-[#123B5D]"
        >
          View all <ArrowUpRight size={15} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[650px] text-left">
          <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-7 py-4 font-semibold">Project Name</th>
              <th className="px-5 py-4 font-semibold">Client Name</th>
              <th className="px-5 py-4 font-semibold">Deadline</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 font-semibold">Priority</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {projects.map((project) => (
              <tr
                key={project.id}
                className="transition-colors duration-150 hover:bg-slate-50/90"
              >
                <td className="px-7 py-5 text-sm font-semibold text-[#123B5D]">
                  {project.name}
                </td>
                <td className="px-5 py-5 text-sm text-slate-500">
                  {project.client}
                </td>
                <td className="px-5 py-5 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-2">
                    <Clock size={14} className="text-slate-400" />
                    {project.deadline}
                  </span>
                </td>
                <td className="px-5 py-5">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-[11px] font-semibold ${STATUS_STYLES[project.status]}`}
                  >
                    {project.status}
                  </span>
                </td>
                <td className="px-5 py-5">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                    <span
                      className={`h-2 w-2 rounded-full ${PRIORITY_DOT_STYLES[project.priority]}`}
                    />
                    {project.priority}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 sm:px-7">
        <p className="text-xs text-slate-400">
          Showing {projects.length} recent projects
        </p>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0d9488]">
          <CheckCircle2 size={14} /> Sample data loaded
        </span>
      </div>
    </section>
  );
}
