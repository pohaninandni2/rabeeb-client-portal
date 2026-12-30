import type {
  AnalyticsMetric,
  ProjectItem,
  RevenuePoint,
  RevenueYear,
} from "@/lib/types/dashboard";

/**
 * Sample dashboard data for UI development.
 * Replace these exports with database queries (e.g. Supabase) in a later task.
 */

export const SAMPLE_ANALYTICS_METRICS: AnalyticsMetric[] = [
  {
    id: "total-clients",
    title: "Total Clients",
    value: "48",
    change: "+12.5%",
    positive: true,
    detail: "vs last month",
    accent: "navy",
    iconName: "users",
  },
  {
    id: "total-revenue",
    title: "Total Revenue",
    value: "$24,580",
    change: "+8.2%",
    positive: true,
    detail: "vs last month",
    accent: "teal",
    iconName: "revenue",
  },
  {
    id: "active-projects",
    title: "Active Projects",
    value: "16",
    change: "-2.4%",
    positive: false,
    detail: "vs last month",
    accent: "slate",
    iconName: "projects",
  },
];

export const SAMPLE_REVENUE_DATA: Record<RevenueYear, RevenuePoint[]> = {
  "2026": [
    { month: "Jan", revenue: 12000 },
    { month: "Feb", revenue: 18000 },
    { month: "Mar", revenue: 15000 },
    { month: "Apr", revenue: 26000 },
    { month: "May", revenue: 22000 },
    { month: "Jun", revenue: 32000 },
    { month: "Jul", revenue: 28000 },
    { month: "Aug", revenue: 42000 },
    { month: "Sep", revenue: 36000 },
    { month: "Oct", revenue: 48000 },
    { month: "Nov", revenue: 44000 },
    { month: "Dec", revenue: 58000 },
  ],
  "2025": [
    { month: "Jan", revenue: 9500 },
    { month: "Feb", revenue: 13000 },
    { month: "Mar", revenue: 11800 },
    { month: "Apr", revenue: 19000 },
    { month: "May", revenue: 17500 },
    { month: "Jun", revenue: 24000 },
    { month: "Jul", revenue: 21500 },
    { month: "Aug", revenue: 30000 },
    { month: "Sep", revenue: 27000 },
    { month: "Oct", revenue: 35000 },
    { month: "Nov", revenue: 33000 },
    { month: "Dec", revenue: 41000 },
  ],
};

export const SAMPLE_RECENT_PROJECTS: ProjectItem[] = [
  {
    id: "proj-1",
    name: "Website Redesign",
    client: "Acme Studio",
    deadline: "Dec 24, 2026",
    status: "In Progress",
    priority: "High",
  },
  {
    id: "proj-2",
    name: "Mobile Application",
    client: "TechNova",
    deadline: "Dec 27, 2026",
    status: "Review",
    priority: "Medium",
  },
  {
    id: "proj-3",
    name: "E-commerce Platform",
    client: "Urban Store",
    deadline: "Dec 30, 2026",
    status: "Completed",
    priority: "Low",
  },
  {
    id: "proj-4",
    name: "CRM Dashboard",
    client: "Digital Works",
    deadline: "Jan 05, 2027",
    status: "To Do",
    priority: "High",
  },
];
