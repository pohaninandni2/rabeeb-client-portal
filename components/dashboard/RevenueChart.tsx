"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RevenuePoint, RevenueYear } from "@/lib/types/dashboard";

interface RevenueChartProps {
  dataByYear: Record<RevenueYear, RevenuePoint[]>;
}

export function RevenueChart({ dataByYear }: RevenueChartProps) {
  const years = Object.keys(dataByYear).sort((a, b) => Number(b) - Number(a));
  const defaultYear = years[0] ?? String(new Date().getUTCFullYear());
  const [selectedYear, setSelectedYear] = useState<RevenueYear>(defaultYear);
  const activeYear = dataByYear[selectedYear] ? selectedYear : defaultYear;
  const chartData = dataByYear[activeYear] ?? [];

  return (
    <section
      aria-label="Revenue Overview"
      className="mb-7 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow duration-200 hover:shadow-md sm:p-7"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#123B5D]">
            Revenue Overview
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Monthly paid revenue performance for {activeYear}
          </p>
        </div>

        <select
          value={activeYear}
          onChange={(e) => setSelectedYear(e.target.value as RevenueYear)}
          aria-label="Select revenue year"
          className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 outline-none transition hover:border-[#14B8A6] focus:border-[#14B8A6] focus:bg-white"
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#14B8A6" stopOpacity={0.28} />
                <stop offset="100%" stopColor="#14B8A6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#edf0f5"
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94a3b8", fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              tickFormatter={(value: number) => `$${value / 1000}k`}
            />
            <Tooltip
              formatter={(value) => [
                `$${Number(value ?? 0).toLocaleString()}`,
                "Revenue",
              ]}
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 10px 25px -5px rgba(18, 59, 93, 0.1)",
                fontSize: "12px",
              }}
              labelStyle={{
                fontWeight: 600,
                color: "#123B5D",
                marginBottom: "4px",
              }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#14B8A6"
              strokeWidth={3}
              fill="url(#revenueGradient)"
              activeDot={{
                r: 6,
                fill: "#123B5D",
                stroke: "#14B8A6",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
