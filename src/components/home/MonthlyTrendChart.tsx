"use client";

import { memo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/Skeleton";
import type { MonthlyIncidentStat } from "@/types";

interface MonthlyTrendSectionProps {
  isClient: boolean;
  activeYear: number;
  availableYears: number[];
  monthlyData: MonthlyIncidentStat[];
  onChangeYear: (year: number) => void;
}

function MonthlyTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: MonthlyIncidentStat }>;
}) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div className="bg-white/95 backdrop-blur border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-xs">
      <div className="font-semibold text-slate-800 mb-0.5">
        Tháng {item.month}
      </div>
      <div className="text-blue-600 font-medium">
        Tổng số sự cố: <span className="font-bold">{item.count}</span>
      </div>
    </div>
  );
}

export const MonthlyTrendSection = memo(function MonthlyTrendSection({
  isClient,
  activeYear,
  availableYears,
  monthlyData,
  onChangeYear,
}: MonthlyTrendSectionProps) {
  const totalInActiveYear = monthlyData.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  return (
    <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800">
            Biểu đồ thời gian theo tháng
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tổng số sự cố theo 12 tháng trong năm {activeYear} ({" "}
            <span className="font-semibold text-slate-700">
              {totalInActiveYear.toLocaleString("vi-VN")}
            </span>{" "}
            sự cố)
          </p>
        </div>

        {availableYears.length > 1 ? (
          <div className="flex items-center gap-1.5 text-xs">
            <label
              htmlFor="home-chart-year"
              className="text-slate-500 font-medium"
            >
              Năm:
            </label>
            <select
              id="home-chart-year"
              value={activeYear}
              onChange={(e) => onChangeYear(Number(e.target.value))}
              className="border border-slate-300 rounded-md px-2 py-1 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">
            Năm {activeYear}
          </span>
        )}
      </div>

      <div className="h-[300px] w-full">
        {!isClient ? (
          <Skeleton className="h-full w-full rounded-lg" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={monthlyData}
              margin={{ top: 12, right: 16, left: -12, bottom: 4 }}
            >
              <defs>
                <linearGradient
                  id="incidentMonthlyGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: "#475569" }}
                axisLine={{ stroke: "#cbd5e1" }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fill: "#475569" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<MonthlyTooltip />} />
              <Area
                type="monotone"
                dataKey="count"
                stroke="#2563eb"
                strokeWidth={2.5}
                fill="url(#incidentMonthlyGradient)"
                dot={{ r: 4, fill: "#2563eb", strokeWidth: 2, stroke: "#fff" }}
                activeDot={{
                  r: 6,
                  fill: "#1d4ed8",
                  stroke: "#fff",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
});
