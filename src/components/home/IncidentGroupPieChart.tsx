"use client";

import { memo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Skeleton } from "@/components/ui/Skeleton";
import type { IncidentGroupKey, IncidentGroupStat } from "@/types";

interface IncidentGroupPieSectionProps {
  isClient: boolean;
  classifiedIncidents: number;
  groupStats: IncidentGroupStat[];
}

const GROUP_COLORS: Record<IncidentGroupKey, string> = {
  near_miss: "#0ea5e9",
  occurred_a: "#f59e0b",
  occurred_b: "#ef4444",
};

function IncidentGroupTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: IncidentGroupStat }>;
}) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div className="bg-white/95 backdrop-blur border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-xs max-w-[260px]">
      <div className="font-semibold text-slate-800">{item.label}</div>
      <div className="text-[11px] text-slate-500 mb-1">{item.description}</div>
      <div className="text-slate-600">
        Số sự cố: <span className="font-bold text-blue-600">{item.count}</span>{" "}
        ({item.percentage}%)
      </div>
    </div>
  );
}

export const IncidentGroupPieSection = memo(function IncidentGroupPieSection({
  isClient,
  classifiedIncidents,
  groupStats,
}: IncidentGroupPieSectionProps) {
  const [highlightedGroup, setHighlightedGroup] =
    useState<IncidentGroupKey | null>(null);

  const nonZeroGroups = groupStats.filter((item) => item.count > 0);

  return (
    <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5 flex flex-col">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-slate-800">
          Tỷ lệ % phân nhóm sự cố y khoa
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Thống kê trên{" "}
          <span className="font-semibold text-slate-700">
            {classifiedIncidents.toLocaleString("vi-VN")}
          </span>{" "}
          sự cố đã phân loại mức độ tổn thương (ưu tiên mức nặng nhất)
        </p>
      </div>

      {classifiedIncidents === 0 ? (
        <div className="h-[300px] flex items-center justify-center text-sm text-slate-400 bg-slate-50/70 rounded-lg border border-dashed border-slate-200">
          Chưa có sự cố được phân loại tổn thương trong phạm vi dữ liệu này.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center flex-1">
          <div className="md:col-span-5 h-[240px] w-full min-w-0">
            {!isClient ? (
              <Skeleton className="h-full w-full rounded-lg" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroGroups}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={84}
                    paddingAngle={nonZeroGroups.length > 1 ? 2 : 0}
                    isAnimationActive={false}
                    onMouseEnter={(_, idx) => {
                      const item = nonZeroGroups[idx];
                      if (item) setHighlightedGroup(item.key);
                    }}
                    onMouseLeave={() => setHighlightedGroup(null)}
                  >
                    {nonZeroGroups.map((entry) => {
                      const isDimmed =
                        highlightedGroup !== null &&
                        highlightedGroup !== entry.key;
                      return (
                        <Cell
                          key={entry.key}
                          fill={GROUP_COLORS[entry.key]}
                          fillOpacity={isDimmed ? 0.35 : 1}
                          stroke="#ffffff"
                          strokeWidth={1.5}
                        />
                      );
                    })}
                  </Pie>
                  <Tooltip content={<IncidentGroupTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="md:col-span-7 min-w-0 space-y-2">
            {groupStats.map((group) => {
              const color = GROUP_COLORS[group.key];
              const isHighlighted = highlightedGroup === group.key;
              return (
                <div
                  key={group.key}
                  onMouseEnter={() => setHighlightedGroup(group.key)}
                  onMouseLeave={() => setHighlightedGroup(null)}
                  className={`rounded-lg border px-3 py-2.5 text-xs transition-colors ${
                    isHighlighted
                      ? "border-blue-200 bg-blue-50/70"
                      : "border-slate-100 bg-slate-50/50 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2 min-w-0">
                      <span
                        className="w-3 h-3 rounded-xs shrink-0 mt-0.5"
                        style={{ backgroundColor: color }}
                      />
                      <span className="font-semibold text-slate-800 leading-snug">
                        {group.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="font-bold text-slate-800">
                        {group.count.toLocaleString("vi-VN")}
                      </span>
                      <span className="font-semibold text-slate-500 w-11 text-right">
                        {group.percentage}%
                      </span>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 pl-5">
                    {group.description}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
});
