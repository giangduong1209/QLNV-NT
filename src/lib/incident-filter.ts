import "server-only";
import { prisma, type Prisma } from "@/lib/prisma";
import { toDate } from "@/utils";
import type { FilterParams } from "@/types";

/**
 * Xây dựng điều kiện lọc Prisma và tập mã sự cố đã phân tích dùng chung cho danh sách & export
 */
export async function buildIncidentQueryFilter(params?: FilterParams): Promise<{
  where: Prisma.dangky_sucoykhoaWhereInput;
  analyzedSet: Set<number>;
}> {
  const analyzedRows = await prisma.dangky_phantichsuco.findMany({
    select: { masuco: true },
  });
  const analyzedSet = new Set(analyzedRows.map((row) => row.masuco));

  if (!params) {
    return { where: {}, analyzedSet };
  }

  const { trangThai, tuNgay, tuNgayTime, denNgay, denNgayTime, maphong } =
    params;

  const startDate = tuNgay
    ? toDate(tuNgay, tuNgayTime || "00:00", false)
    : null;
  const endDate = denNgay
    ? toDate(denNgay, denNgayTime || "23:59", true)
    : null;

  const conditions: Prisma.dangky_sucoykhoaWhereInput[] = [];

  if (startDate || endDate) {
    conditions.push({
      ngaysuco: {
        ...(startDate ? { gte: startDate } : {}),
        ...(endDate ? { lte: endDate } : {}),
      },
    });
  }

  const analyzedMasucoList = Array.from(analyzedSet);
  if (trangThai === "DA_PHAN_TICH") {
    conditions.push({
      masuco: { in: analyzedMasucoList.length > 0 ? analyzedMasucoList : [-1] },
    });
  } else if (trangThai === "CHUA_PHAN_TICH" && analyzedMasucoList.length > 0) {
    conditions.push({ masuco: { notIn: analyzedMasucoList } });
  }

  if (maphong !== undefined && maphong !== null && !isNaN(maphong)) {
    const subRooms = await prisma.dmphongnoi_scyk.findMany({
      where: { maphong },
      select: { maphongnoi: true },
    });
    const maphongnoiIds = subRooms.map((room) => room.maphongnoi);

    conditions.push({
      OR: [
        { maphong: { in: [maphong] } },
        { makkbaocao: { in: [maphong] } },
        {
          maphongnoi: {
            in: maphongnoiIds.length > 0 ? maphongnoiIds : [maphong],
          },
        },
      ],
    });
  }

  return {
    where: conditions.length > 0 ? { AND: conditions } : {},
    analyzedSet,
  };
}
