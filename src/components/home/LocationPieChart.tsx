"use client";

import { memo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Skeleton } from "@/components/ui/Skeleton";
import type { LocationStat } from "@/types";

interface LocationPieSectionProps {
  isClient: boolean;
  locationStats: LocationStat[];
}

const CHART_COLORS = [
  "#2563eb",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#ec4899",
  "#14b8a6",
  "#f97316",
  "#6366f1",
  "#84cc16",
  "#ef4444",
  "#06b6d4",
  "#a855f7",
  "#eab308",
  "#64748b",
];

function LocationTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: LocationStat }>;
}) {
  const item = payload?.[0]?.payload;
  if (!active || !item) return null;

  return (
    <div className="bg-white/95 backdrop-blur border border-slate-200 rounded-lg shadow-lg px-3 py-2 text-xs max-w-[260px]">
      <div className="font-semibold text-slate-800 mb-1">{item.label}</div>
      <div className="text-slate-600">
        Số sự cố: <span className="font-bold text-blue-600">{item.count}</span>{" "}
        ({item.percentage}%)
      </div>
    </div>
  );
}

export const LocationPieSection = memo(function LocationPieSection({
  isClient,
  locationStats,
}: LocationPieSectionProps) {
  const [highlightedLocation, setHighlightedLocation] = useState<string | null>(
    null,
  );

  return (
    <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800">
            Phân loại theo địa điểm xảy ra sự cố
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Hiển thị toàn bộ {locationStats.length} khoa / phòng phát sinh sự
            cố trong phạm vi đang chọn
          </p>
        </div>
      </div>

      {locationStats.length === 0 ? (
        <div className="h-[300px] flex items-center justify-center text-sm text-slate-400 bg-slate-50/70 rounded-lg border border-dashed border-slate-200">
          Không có dữ liệu địa điểm trong phạm vi lọc hiện tại.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="h-[220px] w-full min-w-0">
            {!isClient ? (
              <Skeleton className="h-full w-full rounded-lg" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={locationStats}
                    dataKey="count"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={88}
                    paddingAngle={
                      locationStats.length > 1 && locationStats.length <= 12
                        ? 1.5
                        : 0
                    }
                    isAnimationActive={false}
                    onMouseEnter={(_, idx) => {
                      const loc = locationStats[idx];
                      if (loc) setHighlightedLocation(loc.locationKey);
                    }}
                    onMouseLeave={() => setHighlightedLocation(null)}
                  >
                    {locationStats.map((entry, index) => {
                      const isDimmed =
                        highlightedLocation !== null &&
                        highlightedLocation !== entry.locationKey;
                      return (
                        <Cell
                          key={entry.locationKey}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                          fillOpacity={isDimmed ? 0.35 : 1}
                          stroke="#ffffff"
                          strokeWidth={locationStats.length > 20 ? 0.75 : 1.5}
                        />
                      );
                    })}
                  </Pie>
                  <Tooltip content={<LocationTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Danh sách đầy đủ toàn bộ địa điểm */}
          <div className="max-h-[190px] overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 gap-1.5 border border-slate-100 rounded-lg p-2 bg-slate-50/40">
            {locationStats.map((loc, index) => {
              const color = CHART_COLORS[index % CHART_COLORS.length];
              const isHighlighted = highlightedLocation === loc.locationKey;
              return (
                <div
                  key={loc.locationKey}
                  onMouseEnter={() => setHighlightedLocation(loc.locationKey)}
                  onMouseLeave={() => setHighlightedLocation(null)}
                  className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-xs border transition-colors ${
                    isHighlighted
                      ? "bg-blue-50/90 border-blue-200"
                      : "bg-white border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <span
                      className="font-medium text-slate-700 truncate"
                      title={loc.label}
                    >
                      {loc.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="font-bold text-slate-800">
                      {loc.count.toLocaleString("vi-VN")}
                    </span>
                    <span className="text-right font-semibold text-slate-500">
                      {loc.percentage}%
                    </span>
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
