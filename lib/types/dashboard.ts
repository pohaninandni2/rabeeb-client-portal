import type { LucideIcon } from "lucide-react";

export type NavSection =
  | "Dashboard"
  | "Clients"
  | "Projects"
  | "Invoices"
  | "Settings";

export interface NavItemConfig {
  label: NavSection;
  icon: LucideIcon;
}

export type ProjectStatus = "In Progress" | "Review" | "Completed" | "To Do";

export type ProjectPriority = "High" | "Medium" | "Low";

export interface ProjectItem {
  id: string;
  name: string;
  client: string;
  deadline: string;
  status: ProjectStatus;
  priority: ProjectPriority;
}

export interface RevenuePoint {
  month: string;
  revenue: number;
}

export type RevenueYear = string;

export interface AnalyticsMetric {
  id: string;
  title: string;
  value: string;
  change: string;
  positive: boolean;
  detail: string;
  accent: "navy" | "teal" | "slate";
  iconName: "users" | "revenue" | "projects";
}
