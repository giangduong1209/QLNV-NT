import { NextRequest, NextResponse } from "next/server";
import { requireVerifiedUser } from "@/lib/dal";
import { generateIncidentExportWorkbook } from "@/lib/incident-export";
import type { AnalysisStatus } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireVerifiedUser();
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Phiên đăng nhập không hợp lệ." },
        { status: 401 },
      );
    }
    const searchParams = request.nextUrl.searchParams;

    const mode = searchParams.get("mode") || "full";
    const masucoParam = searchParams.get("masuco");
    const activeMasuco = masucoParam ? parseInt(masucoParam, 10) : undefined;
    const maphongParam = searchParams.get("maphong");
    const maphong = maphongParam ? parseInt(maphongParam, 10) : undefined;

    const { buffer, filename } = await generateIncidentExportWorkbook({
      mode,
      activeMasuco,
      filterParams: {
        trangThai:
          (searchParams.get("trangThai") as AnalysisStatus) || undefined,
        tuNgay: searchParams.get("tuNgay") || undefined,
        tuNgayTime: searchParams.get("tuNgayTime") || "00:00",
        denNgay: searchParams.get("denNgay") || undefined,
        denNgayTime: searchParams.get("denNgayTime") || "23:59",
        maphong,
      },
    });

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch (error) {
    console.error("[API GET /api/incidents/export] Exception:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Không thể xuất file Excel. Vui lòng thử lại sau.",
      },
      { status: 500 },
    );
  }
}
