"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireVerifiedUser } from "@/lib/dal";
import { buildIncidentQueryFilter } from "@/lib/incident-filter";
import { checkIsAdmin, generateRandomIncidentCodeParts } from "@/utils";
import { IncidentSavePayloadSchema, AnalysisSavePayloadSchema } from "@/types";
import type {
  FilterParams,
  SuCoListItem,
  SuCoDetail,
  IncidentSavePayload,
  AnalysisSavePayload,
  ActionResult,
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
