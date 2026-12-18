"use client";

import { memo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/Skeleton";
import type { CauseGroupStat } from "@/types";

interface CauseBarSectionProps {
  isClient: boolean;
  analyzedIncidents: number;
  causeStats: CauseGroupStat[];
}

const CAUSE_BAR_COLORS = [
  "#2563eb",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#64748b",
];

function CauseTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: CauseGroupStat }>;
}) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div className="bg-white/95 backdrop-blur border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-xs max-w-[240px]">
      <div className="font-semibold text-slate-800 mb-1">{item.label}</div>
      <div className="text-slate-600">
        Tỷ lệ:{" "}
        <span className="font-bold text-indigo-600">{item.percentage}%</span>
      </div>
      <div className="text-slate-600">
        Số sự cố: <span className="font-semibold">{item.count}</span>
      </div>
    </div>
  );
}

function CauseXAxisTick({
  x = 0,
  y = 0,
  payload,
}: {
  x?: number;
  y?: number;
  payload?: { value?: string };
}) {
  const text = payload?.value ?? "";
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  words.forEach((word) => {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (candidate.length > 13 && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = candidate;
    }
  });
  if (currentLine) lines.push(currentLine);

  return (
    <g transform={`translate(${x},${y})`}>
      {lines.map((line, index) => (
        <text
          key={index}
          x={0}
          y={0}
          dy={12 + index * 13}
          textAnchor="middle"
          fill="#475569"
          fontSize={11}
          fontWeight={500}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

function formatPercentageLabel(
  val: string | number | boolean | null | undefined,
): string {
  return `${val ?? 0}%`;
}

export const CauseBarSection = memo(function CauseBarSection({
  isClient,
  analyzedIncidents,
  causeStats,
}: CauseBarSectionProps) {
  const maxCausePct = causeStats.reduce(
    (max, item) => Math.max(max, item.percentage),
    0,
  );
  const causeAxisMax =
    maxCausePct > 100
      ? Math.min(120, Math.ceil(maxCausePct / 10) * 10)
      : 100;

  return (
    <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5 flex flex-col">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-slate-800">
          Tỷ lệ % sự cố y khoa theo nhóm nguyên nhân
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Tính trên{" "}
          <span className="font-semibold text-slate-700">
            {analyzedIncidents.toLocaleString("vi-VN")}
          </span>{" "}
          sự cố đã phân tích (tổng các cột có thể &gt; 100% nếu một sự cố có
          nhiều nguyên nhân)
        </p>
      </div>

      <div className="h-[300px] w-full">
        {!isClient ? (
          <Skeleton className="h-full w-full rounded-lg" />
        ) : analyzedIncidents === 0 ? (
          <div className="h-full flex items-center justify-center text-sm text-slate-400 bg-slate-50/70 rounded-lg border border-dashed border-slate-200">
            Chưa có sự cố đã phân tích trong phạm vi dữ liệu này.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={causeStats}
              margin={{ top: 22, right: 16, left: -12, bottom: 26 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e2e8f0"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                interval={0}
                tick={<CauseXAxisTick />}
                axisLine={{ stroke: "#cbd5e1" }}
                tickLine={false}
              />
              <YAxis
                domain={[0, causeAxisMax]}
                unit="%"
                tick={{ fontSize: 11, fill: "#475569" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CauseTooltip />} />
              <Bar dataKey="percentage" radius={[6, 6, 0, 0]} maxBarSize={52}>
                {causeStats.map((entry, index) => (
                  <Cell
                    key={entry.key}
                    fill={CAUSE_BAR_COLORS[index % CAUSE_BAR_COLORS.length]}
                  />
                ))}
                <LabelList
                  dataKey="percentage"
                  position="top"
                  formatter={formatPercentageLabel}
                  style={{
                    fill: "#334155",
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
});
