"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireVerifiedUser } from "@/lib/dal";
import { buildIncidentQueryFilter } from "@/lib/incident-filter";
import { getLookupData } from "./lookup";
import {
  checkIsAdmin,
  generateRandomIncidentCodeParts,
  toDate,
} from "@/utils";
import { IncidentSavePayloadSchema, AnalysisSavePayloadSchema } from "@/types";
import type {
  FilterParams,
  SuCoListItem,
  SuCoDetail,
  IncidentSavePayload,
  AnalysisSavePayload,
  ActionResult,
  CauseGroupKey,
  CauseGroupStat,
  IncidentDashboardStats,
  IncidentGroupKey,
  IncidentGroupStat,
  LocationStat,
  MonthlyIncidentStat,
} from "@/types";

const UNAUTHORIZED_ERROR = "Phiên đăng nhập không hợp lệ hoặc đã hết hạn.";

function isValidMasuco(masuco: number): boolean {
  return Number.isInteger(masuco) && masuco > 0;
}

// ============================================================
// Lấy Mã sự cố ngẫu nhiên dự kiến (Preview cho màn hình Thêm mới)
// ============================================================
export async function getPreviewSoSuCo(): Promise<
  ActionResult<{ sosuco: string }>
> {
  try {
    const auth = await requireVerifiedUser();
    if (!auth) {
      return { success: false, error: UNAUTHORIZED_ERROR };
    }

    const maxRetries = 20;
    for (let i = 0; i < maxRetries; i++) {
      const candidate = generateRandomIncidentCodeParts();
      const existing = await prisma.dangky_sucoykhoa.findUnique({
        where: { masuco: candidate.masuco },
        select: { masuco: true },
      });
      if (!existing) {
        return { success: true, data: { sosuco: candidate.sosuco } };
      }
    }

    const fallbackMasuco = parseInt(String(Date.now()).slice(-9), 10);
    return { success: true, data: { sosuco: `SC${fallbackMasuco}` } };
  } catch (error) {
    console.error("[getPreviewSoSuCo] Exception:", error);
    return {
      success: false,
      error: "Không thể lấy mã sự cố dự kiến.",
    };
  }
}

// ============================================================
// Lấy danh sách sự cố theo bộ lọc
// ============================================================
export async function getSuCoList(
  params: FilterParams,
): Promise<ActionResult<SuCoListItem[]>> {
  try {
    const auth = await requireVerifiedUser();
    if (!auth) {
      return { success: false, error: UNAUTHORIZED_ERROR };
    }

    const { where, analyzedSet } = await buildIncidentQueryFilter(params);
    const list = await prisma.dangky_sucoykhoa.findMany({
      where,
      orderBy: { ngaysuco: "desc" },
      select: {
        masuco: true,
        sosuco: true,
        hoten: true,
        ngaysuco: true,
        maphong: true,
      },
    });

    const rows = list.map((item) => ({
      ...item,
      daPhanTich: analyzedSet.has(item.masuco),
    }));

    return { success: true, data: rows };
  } catch (error) {
    console.error("[getSuCoList] Exception:", error);
    return {
      success: false,
      error: "Không thể tải danh sách sự cố. Vui lòng thử lại sau.",
    };
  }
}

// ============================================================
// Lấy chi tiết 1 sự cố (cả 2 bảng)
// ============================================================
export async function getSuCoDetail(
  masuco: number,
): Promise<ActionResult<SuCoDetail>> {
  try {
    const auth = await requireVerifiedUser();
    if (!auth) {
      return { success: false, error: UNAUTHORIZED_ERROR };
    }

    if (!isValidMasuco(masuco)) {
      return { success: false, error: "Mã sự cố không hợp lệ." };
    }

    const [sucoykhoa, phantichsuco] = await Promise.all([
      prisma.dangky_sucoykhoa.findUnique({ where: { masuco } }),
      prisma.dangky_phantichsuco.findUnique({ where: { masuco } }),
    ]);

    if (!sucoykhoa) {
      return { success: false, error: "Không tìm thấy sự cố yêu cầu" };
    }

    return {
      success: true,
      data: {
        sucoykhoa,
        phantichsuco: phantichsuco ?? null,
      },
    };
  } catch (error) {
    console.error("[getSuCoDetail] Exception:", error);
    return { success: false, error: "Không thể tải chi tiết sự cố." };
  }
}

// ============================================================
// Lưu sự cố (tạo mới hoặc cập nhật dangky_sucoykhoa)
// ============================================================
export async function saveIncident(
  masuco: number | null,
  payload: IncidentSavePayload,
): Promise<ActionResult<{ masuco?: number }>> {
  try {
    const auth = await requireVerifiedUser();
    if (!auth) {
      return { success: false, error: UNAUTHORIZED_ERROR };
    }

    if (masuco !== null && !isValidMasuco(masuco)) {
      return { success: false, error: "Mã sự cố không hợp lệ." };
    }

    const parseResult = IncidentSavePayloadSchema.safeParse(payload);
    if (!parseResult.success) {
      return { success: false, error: "Dữ liệu sự cố không hợp lệ." };
    }

    const validData = parseResult.data;

    // 1. Kiểm tra không trùng Mã KCB nếu có nhập
    const trimmedKcb = validData.makcb ? String(validData.makcb).trim() : "";
    if (trimmedKcb !== "") {
      const existingKcb = await prisma.dangky_sucoykhoa.findFirst({
        where: {
          makcb: trimmedKcb,
          ...(masuco ? { masuco: { not: masuco } } : {}),
        },
        select: { masuco: true, sosuco: true },
      });

      if (existingKcb) {
        return {
          success: false,
          error: `Mã KCB "${trimmedKcb}" đã được sử dụng ở sự cố ${existingKcb.sosuco ?? existingKcb.masuco}.`,
        };
      }
    }

    // 2. Kiểm tra không trùng Số bệnh án nếu có nhập
    const trimmedBenhAn = validData.sobenhan
      ? String(validData.sobenhan).trim()
      : "";
    if (trimmedBenhAn !== "") {
      const existingBenhAn = await prisma.dangky_sucoykhoa.findFirst({
        where: {
          sobenhan: trimmedBenhAn,
          ...(masuco ? { masuco: { not: masuco } } : {}),
        },
        select: { masuco: true, sosuco: true },
      });

      if (existingBenhAn) {
        return {
          success: false,
          error: `Số bệnh án "${trimmedBenhAn}" đã được sử dụng ở sự cố ${existingBenhAn.sosuco ?? existingBenhAn.masuco}.`,
        };
      }
    }

    if (masuco) {
      await prisma.dangky_sucoykhoa.update({
        where: { masuco },
        data: validData,
      });
      revalidatePath("/home");
      revalidatePath("/dashboard");
      revalidatePath("/incidents");
      return { success: true, data: { masuco } };
    }

    const maximumRetryAttempts = 10;
    for (let attempt = 0; attempt < maximumRetryAttempts; attempt++) {
      const candidate = generateRandomIncidentCodeParts();
      const existing = await prisma.dangky_sucoykhoa.findUnique({
        where: { masuco: candidate.masuco },
        select: { masuco: true },
      });

      if (existing) continue;

      try {
        await prisma.dangky_sucoykhoa.create({
          data: {
            masuco: candidate.masuco,
            sosuco: candidate.sosuco,
            ...validData,
          },
        });
        revalidatePath("/home");
        revalidatePath("/dashboard");
        revalidatePath("/incidents");
        return { success: true, data: { masuco: candidate.masuco } };
      } catch (databaseInsertError: unknown) {
        console.warn(
          `[saveIncident] Xung đột DB/Race Condition tại lượt ${attempt + 1}:`,
          (databaseInsertError as Error)?.message,
        );
        if (attempt === maximumRetryAttempts - 1) {
          throw databaseInsertError;
        }
      }
    }

    return { success: false, error: "Không thể tạo mã sự cố tự động." };
  } catch (error) {
    console.error("[saveIncident] Exception:", error);
    return { success: false, error: "Không thể lưu sự cố. Vui lòng thử lại." };
  }
}

// ============================================================
// Xóa sự cố theo mã sự cố
// ============================================================
export async function deleteIncident(
  masuco: number,
): Promise<ActionResult<{ masuco: number }>> {
  try {
    const auth = await requireVerifiedUser();
    if (!auth) {
      return { success: false, error: UNAUTHORIZED_ERROR };
    }

    if (!isValidMasuco(masuco)) {
      return { success: false, error: "Mã sự cố không hợp lệ." };
    }

    const incidentRecord = await prisma.dangky_sucoykhoa.findUnique({
      where: { masuco },
      select: { masuco: true },
    });

    if (!incidentRecord) {
      return { success: false, error: "Không tìm thấy sự cố cần xóa." };
    }

    const phanTichRecord = await prisma.dangky_phantichsuco.findUnique({
      where: { masuco },
      select: { duyet: true },
    });

    if (phanTichRecord) {
      if (phanTichRecord.duyet === true) {
        return {
          success: false,
          error: "Sự cố đã được duyệt và không được phép xóa.",
        };
      }

      if (!checkIsAdmin(auth.role)) {
        return {
          success: false,
          error: "Sự cố đã được phân tích, không được phép xóa.",
        };
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.dangky_phantichsuco.deleteMany({ where: { masuco } });
      await tx.dangky_sucoykhoa.delete({ where: { masuco } });
    });

    revalidatePath("/home");
    revalidatePath("/dashboard");
    revalidatePath("/incidents");
    return { success: true, data: { masuco } };
  } catch (error) {
    console.error("[deleteIncident] Exception:", error);
    return { success: false, error: "Không thể xóa sự cố. Vui lòng thử lại." };
  }
}

// ============================================================
// Lưu / Duyệt kết quả phân tích sự cố (dangky_phantichsuco)
// ============================================================
export async function saveAnalysisIncident(
  masuco: number,
  payload: AnalysisSavePayload,
  isApprove?: boolean,
): Promise<ActionResult<{ masuco: number }>> {
  try {
    const auth = await requireVerifiedUser();
    if (!auth) {
      return { success: false, error: UNAUTHORIZED_ERROR };
    }

    if (!checkIsAdmin(auth.role)) {
      return {
        success: false,
        error: "Bạn không có quyền phân tích hoặc duyệt sự cố.",
      };
    }

    if (!isValidMasuco(masuco)) {
      return { success: false, error: "Mã sự cố không hợp lệ." };
    }

    const incidentExists = await prisma.dangky_sucoykhoa.findUnique({
      where: { masuco },
      select: { masuco: true },
    });
    if (!incidentExists) {
      return { success: false, error: "Không tìm thấy sự cố cần phân tích." };
    }

    const parseResult = AnalysisSavePayloadSchema.safeParse(payload);
    if (!parseResult.success) {
      return { success: false, error: "Dữ liệu phân tích không hợp lệ." };
    }

    const dataToSave = {
      ...parseResult.data,
      ...(isApprove !== undefined ? { duyet: isApprove } : {}),
    };

    await prisma.dangky_phantichsuco.upsert({
      where: { masuco },
      create: {
        masuco,
        ...dataToSave,
      },
      update: dataToSave,
    });

    revalidatePath("/home");
    revalidatePath("/dashboard");
    revalidatePath("/incidents");
    return { success: true, data: { masuco } };
  } catch (error) {
    console.error("[saveAnalysisIncident] Exception:", error);
    return {
      success: false,
      error: "Không thể lưu kết quả phân tích. Vui lòng thử lại.",
    };
  }
}

const INCIDENT_GROUP_DEFS: ReadonlyArray<{
  key: IncidentGroupKey;
  label: string;
  description: string;
}> = [
  {
    key: "near_miss",
    label: "Sự cố suýt xảy ra",
    description: "Phân nhóm A (NC0 - Near miss)",
  },
  {
    key: "occurred_a",
    label: "Sự cố đã xảy ra (phân nhóm A)",
    description: "Phân nhóm B (chưa tác động trực tiếp đến NB)",
  },
  {
    key: "occurred_b",
    label: "Sự cố đã xảy ra (phân nhóm B)",
    description: "Phân nhóm C–I (tác động / gây nguy hại)",
  },
];

const CAUSE_GROUP_DEFS: ReadonlyArray<{ key: CauseGroupKey; label: string }> = [
  { key: "nnnnhanvien", label: "Nhân viên" },
  { key: "nnnnguoibenh", label: "Người bệnh" },
  { key: "nnnmoitruong", label: "Môi trường làm việc" },
  { key: "nnntochuc", label: "Tổ chức/dịch vụ" },
  { key: "nnnbenngoai", label: "Yếu tố bên ngoài" },
  { key: "nnnkhac", label: "Khác" },
];

function createEmptyMonthlySeries(): MonthlyIncidentStat[] {
  return Array.from({ length: 12 }, (_, index) => ({
    month: index + 1,
    label: `T${index + 1}`,
    count: 0,
  }));
}

function hasTextValue(val: string | null | undefined): boolean {
  return typeof val === "string" && val.trim() !== "";
}

function hasInjurySelection(val: string | null | undefined): boolean {
  if (typeof val !== "string") return false;
  const trimmed = val.trim();
  return trimmed !== "" && trimmed !== "0";
}

function classifyIncidentGroup(
  row: {
    tt_NC0: boolean | null;
    tt_NC1: string | null;
    tt_NC2: string | null;
    tt_NC3: string | null;
  },
  tonThuongCodeMap: Map<string, string>,
): IncidentGroupKey | null {
  // Ưu tiên mức độ nặng nhất: tt_NC3 > tt_NC2 > tt_NC1 > tt_NC0
  if (hasInjurySelection(row.tt_NC3) || hasInjurySelection(row.tt_NC2)) {
    return "occurred_b";
  }

  if (hasInjurySelection(row.tt_NC1)) {
    const raw = row.tt_NC1!.trim();
    const mappedCode = tonThuongCodeMap.get(raw) ?? raw.toUpperCase();
    if (mappedCode === "B" || (!tonThuongCodeMap.has(raw) && raw === "1")) {
      return "occurred_a";
    }
    if (mappedCode === "A") {
      return "near_miss";
    }
    return "occurred_b";
  }

  if (row.tt_NC0 === true) {
    return "near_miss";
  }

  return null;
}

// ============================================================
// Thống kê biểu đồ Trang chủ theo bộ lọc (mặc định toàn bộ DB)
// ============================================================
export async function getIncidentStats(
  params?: FilterParams,
): Promise<ActionResult<IncidentDashboardStats>> {
  try {
    const auth = await requireVerifiedUser();
    if (!auth) {
      return { success: false, error: UNAUTHORIZED_ERROR };
    }

    const { where, analyzedSet } = await buildIncidentQueryFilter(params);

    const [incidents, phanTichRows, lookupData] = await Promise.all([
      prisma.dangky_sucoykhoa.findMany({
        where,
        select: {
          masuco: true,
          ngaysuco: true,
          maphong: true,
          maphongnoi: true,
        },
      }),
      prisma.dangky_phantichsuco.findMany({
        select: {
          masuco: true,
          nnnnhanvien: true,
          nnnnguoibenh: true,
          nnnmoitruong: true,
          nnntochuc: true,
          nnnbenngoai: true,
          nnnkhac: true,
          tt_NC0: true,
          tt_NC1: true,
          tt_NC2: true,
          tt_NC3: true,
        },
      }),
      getLookupData(),
    ]);

    const totalIncidents = incidents.length;
    const matchedMasucoSet = new Set(incidents.map((item) => item.masuco));
    const analyzedIncidents = incidents.reduce(
      (sum, item) => sum + (analyzedSet.has(item.masuco) ? 1 : 0),
      0,
    );

    // 1. Thống kê theo tháng trong năm của bộ lọc (mặc định năm hiện tại)
    const filterRefDate =
      toDate(params?.tuNgay) ?? toDate(params?.denNgay) ?? new Date();
    const fallbackYear = filterRefDate.getFullYear();

    const monthlyByYear: Record<number, MonthlyIncidentStat[]> = {};
    incidents.forEach((item) => {
      if (!item.ngaysuco) return;
      const dt = new Date(item.ngaysuco);
      if (isNaN(dt.getTime())) return;
      const year = dt.getFullYear();
      const monthIndex = dt.getMonth();
      if (!monthlyByYear[year]) {
        monthlyByYear[year] = createEmptyMonthlySeries();
      }
      monthlyByYear[year][monthIndex].count += 1;
    });

    const availableYears = Object.keys(monthlyByYear)
      .map(Number)
      .sort((a, b) => b - a);

    const hasExplicitFilterYear = Boolean(params?.tuNgay || params?.denNgay);
    let selectedYear = fallbackYear;
    if (!hasExplicitFilterYear && availableYears.length > 0) {
      selectedYear = availableYears.includes(fallbackYear)
        ? fallbackYear
        : availableYears[0];
    }

    if (!monthlyByYear[selectedYear]) {
      monthlyByYear[selectedYear] = createEmptyMonthlySeries();
      availableYears.push(selectedYear);
      availableYears.sort((a, b) => b - a);
    }

    // 2. Thống kê Biểu đồ 1 (3 phân nhóm mức độ tổn thương) & Biểu đồ 3 (6 nhóm nguyên nhân)
    const tonThuongCodeMap = new Map<string, string>();
    lookupData.tonThuongNguoiBenh?.forEach((item) => {
      const code = item.macapdotonthuong?.trim().toUpperCase();
      if (code) {
        tonThuongCodeMap.set(String(item.maphanloai), code);
        tonThuongCodeMap.set(code, code);
      }
    });

    const groupCounts: Record<IncidentGroupKey, number> = {
      near_miss: 0,
      occurred_a: 0,
      occurred_b: 0,
    };
    let classifiedIncidents = 0;

    const causeCounts: Record<CauseGroupKey, number> = {
      nnnnhanvien: 0,
      nnnnguoibenh: 0,
      nnnmoitruong: 0,
      nnntochuc: 0,
      nnnbenngoai: 0,
      nnnkhac: 0,
    };

    phanTichRows.forEach((row) => {
      if (!matchedMasucoSet.has(row.masuco)) return;

      const groupKey = classifyIncidentGroup(row, tonThuongCodeMap);
      if (groupKey) {
        groupCounts[groupKey] += 1;
        classifiedIncidents += 1;
      }

      CAUSE_GROUP_DEFS.forEach(({ key }) => {
        if (hasTextValue(row[key])) {
          causeCounts[key] += 1;
        }
      });
    });

    const groupStats: IncidentGroupStat[] = INCIDENT_GROUP_DEFS.map(
      ({ key, label, description }) => {
        const count = groupCounts[key];
        const percentage =
          classifiedIncidents > 0
            ? Number(((count / classifiedIncidents) * 100).toFixed(1))
            : 0;
        return {
          key,
          label,
          description,
          count,
          percentage,
        };
      },
    );

    const causeStats: CauseGroupStat[] = CAUSE_GROUP_DEFS.map(
      ({ key, label }) => {
        const count = causeCounts[key];
        const percentage =
          analyzedIncidents > 0
            ? Number(((count / analyzedIncidents) * 100).toFixed(1))
            : 0;
        return {
          key,
          label,
          count,
          percentage,
        };
      },
    );

    // 3. Thống kê phân loại theo địa điểm xảy ra sự cố (giữ toàn bộ địa điểm)
    const phongMap = new Map(
      lookupData.phong.map((p) => [p.maphong, p.tenphong]),
    );
    const phongNoiMap = new Map(
      lookupData.phongNoi.map((pn) => [pn.maphongnoi, pn.tenphongnoi]),
    );

    const locationCounts = new Map<string, number>();
    incidents.forEach((item) => {
      const rawLabel =
        (item.maphongnoi != null
          ? (phongNoiMap.get(item.maphongnoi) ??
            phongMap.get(item.maphongnoi))
          : undefined) ??
        (item.maphong != null ? phongMap.get(item.maphong) : undefined);

      const label = rawLabel?.trim() || "Chưa xác định";
      locationCounts.set(label, (locationCounts.get(label) ?? 0) + 1);
    });

    const locationStats: LocationStat[] = Array.from(locationCounts.entries())
      .map(([label, count]) => ({
        locationKey: label,
        label,
        count,
        percentage:
          totalIncidents > 0
            ? Number(((count / totalIncidents) * 100).toFixed(1))
            : 0,
      }))
      .sort(
        (a, b) =>
          b.count - a.count || a.label.localeCompare(b.label, "vi-VN"),
      );

    return {
      success: true,
      data: {
        totalIncidents,
        analyzedIncidents,
        classifiedIncidents,
        selectedYear,
        availableYears,
        groupStats,
        monthlyByYear,
        causeStats,
        locationStats,
      },
    };
  } catch (error) {
    console.error("[getIncidentStats] Exception:", error);
    return {
      success: false,
      error: "Không thể tải dữ liệu thống kê biểu đồ.",
    };
  }
}
