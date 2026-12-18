"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { useShallow } from "zustand/react/shallow";
import { getIncidentStats } from "@/actions/incidents";
import { HOME_FILTER_STORAGE_KEY } from "@/constants/app";
import { useEditModeStore } from "@/store/use-edit-mode-store";
import type {
  AnalysisStatus,
  FilterParams,
  IncidentDashboardStats,
  SidebarFilterFormValues,
} from "@/types";
import { CauseBarSection } from "./CauseGroupChart";
import { IncidentGroupPieSection } from "./IncidentGroupPieChart";
import { LocationPieSection } from "./LocationPieChart";
import { MonthlyTrendSection } from "./MonthlyTrendChart";

interface IncidentStatsDashboardProps {
  initialStats: IncidentDashboardStats;
  initialError?: string | null;
}

const ANALYSIS_STATUS_LABELS: Record<AnalysisStatus, string> = {
  TAT_CA: "Tất cả trạng thái",
  DA_PHAN_TICH: "Đã phân tích",
  CHUA_PHAN_TICH: "Chưa phân tích",
};

const emptySubscribe = () => () => {};

function toFilterParams(values: SidebarFilterFormValues): FilterParams {
  const parsedPhong = values.maphong ? parseInt(values.maphong, 10) : NaN;
  return {
    trangThai: values.trangThai,
    tuNgay: values.tuNgayDate || undefined,
    tuNgayTime: values.tuNgayTime || undefined,
    denNgay: values.denNgayDate || undefined,
    denNgayTime: values.denNgayTime || undefined,
    maphong: !isNaN(parsedPhong) ? parsedPhong : undefined,
  };
}

export function IncidentStatsDashboard({
  initialStats,
  initialError = null,
}: IncidentStatsDashboardProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const { appliedHomeFilter, setAppliedHomeFilter } = useEditModeStore(
    useShallow((state) => ({
      appliedHomeFilter: state.appliedHomeFilter,
      setAppliedHomeFilter: state.setAppliedHomeFilter,
    })),
  );

  const [stats, setStats] = useState<IncidentDashboardStats>(initialStats);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError);
  const [overrideYear, setOverrideYear] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const skipInitialDefaultRef = useRef(appliedHomeFilter === null);

  useEffect(() => {
    if (skipInitialDefaultRef.current && appliedHomeFilter === null) {
      skipInitialDefaultRef.current = false;
      return;
    }
    skipInitialDefaultRef.current = false;

    let cancelled = false;
    const params = appliedHomeFilter
      ? toFilterParams(appliedHomeFilter)
      : undefined;

    startTransition(async () => {
      const result = await getIncidentStats(params);
      if (cancelled) return;

      if (result.success && result.data) {
        setStats(result.data);
        setErrorMsg(null);
        setOverrideYear(null);
      } else {
        setErrorMsg(result.error ?? "Không thể tải dữ liệu thống kê.");
      }
    });

    return () => {
      cancelled = true;
    };
  }, [appliedHomeFilter]);

  const handleResetToDefault = () => {
    try {
      sessionStorage.removeItem(HOME_FILTER_STORAGE_KEY);
    } catch (e) {
      console.error("Lỗi khi xóa home filter khỏi sessionStorage:", e);
    }
    setAppliedHomeFilter(null);
  };

  const activeYear =
    overrideYear !== null && stats.availableYears.includes(overrideYear)
      ? overrideYear
      : stats.selectedYear;

  const monthlyData = stats.monthlyByYear[activeYear] ?? [];
  const unanalyzedIncidents = Math.max(
    0,
    stats.totalIncidents - stats.analyzedIncidents,
  );
  const analyzedRate =
    stats.totalIncidents > 0
      ? ((stats.analyzedIncidents / stats.totalIncidents) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="max-w-[1440px] mx-auto space-y-5 pb-6">
      {/* Header & Trạng thái bộ lọc */}
      <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs px-5 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-slate-800 tracking-tight">
            Tổng quan thống kê sự cố y khoa
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {appliedHomeFilter ? (
              <span>
                Đang lọc theo Sidebar:{" "}
                <span className="font-semibold text-blue-700">
                  {appliedHomeFilter.tuNgayDate || "..."} →{" "}
                  {appliedHomeFilter.denNgayDate || "..."}
                </span>{" "}
                ·{" "}
                <span className="font-medium text-slate-700">
                  {ANALYSIS_STATUS_LABELS[appliedHomeFilter.trangThai]}
                </span>
              </span>
            ) : (
              <span>
                Chế độ mặc định: đang tổng hợp{" "}
                <span className="font-semibold text-emerald-700">
                  toàn bộ dữ liệu trong hệ thống
                </span>{" "}
                (nhấn <strong>Nạp</strong> ở thanh bộ lọc bên trái để lọc)
              </span>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isPending && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg px-2.5 py-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              Đang cập nhật biểu đồ...
            </span>
          )}
          {appliedHomeFilter && (
            <button
              type="button"
              onClick={handleResetToDefault}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700 bg-slate-100 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 rounded-lg px-3 py-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              ↺ Xem toàn bộ (Mặc định)
            </button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          {errorMsg}
        </div>
      )}

      {/* KPI Tổng hợp */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-4">
          <div className="text-xs font-medium text-slate-500">
            Tổng số sự cố
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-800">
              {stats.totalIncidents.toLocaleString("vi-VN")}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
              {appliedHomeFilter ? "Theo bộ lọc" : "Toàn hệ thống"}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-4">
          <div className="text-xs font-medium text-slate-500">
            Sự cố đã phân tích
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-emerald-600">
              {stats.analyzedIncidents.toLocaleString("vi-VN")}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
              {analyzedRate}% tổng số
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-4">
          <div className="text-xs font-medium text-slate-500">
            Chưa phân tích
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-amber-600">
              {unanalyzedIncidents.toLocaleString("vi-VN")}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
              Cần xử lý
            </span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-4">
          <div className="text-xs font-medium text-slate-500">
            Địa điểm phát sinh
          </div>
          <div className="mt-1.5 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-indigo-600">
              {stats.locationStats.length.toLocaleString("vi-VN")}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
              Khoa / Phòng
            </span>
          </div>
        </div>
      </div>

      {/* Lưới 2x2 hiển thị 4 biểu đồ thống kê */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <IncidentGroupPieSection
          isClient={isClient}
          classifiedIncidents={stats.classifiedIncidents}
          groupStats={stats.groupStats}
        />

        <MonthlyTrendSection
          isClient={isClient}
          activeYear={activeYear}
          availableYears={stats.availableYears}
          monthlyData={monthlyData}
          onChangeYear={setOverrideYear}
        />

        <CauseBarSection
          isClient={isClient}
          analyzedIncidents={stats.analyzedIncidents}
          causeStats={stats.causeStats}
        />

        <LocationPieSection
          isClient={isClient}
          locationStats={stats.locationStats}
        />
      </div>
    </div>
  );
}
