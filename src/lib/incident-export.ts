import "server-only";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { getLookupData } from "@/actions/lookup";
import { buildIncidentQueryFilter } from "@/lib/incident-filter";
import {
  CAUSES_LEFT_DEFAULT,
  CAUSES_RIGHT_DEFAULT,
  YES_NO_UNKNOWN_LABELS,
} from "@/constants";
import {
  formatDate,
  toTimeStr,
  todayStr,
  getAnalysisLabel,
  normalizeYesNoOption,
  parseCommaSeparatedIds,
} from "@/utils";
import type { CauseSubItem, FilterParams } from "@/types";

export interface IncidentNotificationExportRow {
  stt: number;
  masuco: string;
  khoaPhongBaoCao: string;
  loaiBaoCao: string;
  phanLoaiSuCo: string;
  ngayGioXayRa: string;
  doiTuong: string;
  thongTinNguoiBenh: string;
  viTri: string;
  moTa: string;
  dieuTriBanDau: string;
  ghiNhanHSBA: string;
  thongBaoBacSy: string;
  thongBaoNguoiNha: string;
  thongBaoNguoiBenh: string;
  deXuatBanDau: string;
  nguoiChungKien: string;
  nguoiBaoCao: string;
  ngayBaoCao: string;
  trangThai: string;
}

export interface IncidentAnalysisExportRow {
  stt: number;
  masuco: string;
  khoaPhongBaoCao: string;
  loaiBaoCao: string;
  phanLoaiSuCo: string;
  ngayGioXayRa: string;
  doiTuong: string;
  thongTinNguoiBenh: string;
  viTri: string;
  moTa: string;
  nhomSuCo: string;
  moTaDieuTriYLenh: string;
  nhomNguyenNhan: string;
  hanhDongXuLy: string;
  deXuatKhuyenCao: string;
  ketQuaPhatHien: string;
  daThaoLuan: string;
  phuHopKhuyenCao: string;
  mucDoTonThuongNguoiBenh: string;
  mucDoAnhHuongToChuc: string;
  trangThaiPt: string;
}

interface ExportColumn<T> {
  key: keyof T;
  header: string;
  width: number;
  align: "left" | "center" | "right";
}

const notificationColumns: ExportColumn<IncidentNotificationExportRow>[] = [
  { key: "masuco", header: "Mã sự cố", width: 14, align: "center" },
  {
    key: "khoaPhongBaoCao",
    header: "1. Khoa/phòng báo cáo sự cố",
    width: 24,
    align: "left",
  },
  { key: "loaiBaoCao", header: "2. Loại báo cáo?", width: 14, align: "center" },
  {
    key: "phanLoaiSuCo",
    header: "3. Phân loại sự cố",
    width: 20,
    align: "left",
  },
  {
    key: "ngayGioXayRa",
    header: "4. Ngày, giờ xảy ra (phát hiện) sự cố",
    width: 18,
    align: "center",
  },
  {
    key: "doiTuong",
    header: "5. Đối tượng xảy ra sự cố",
    width: 18,
    align: "left",
  },
  {
    key: "thongTinNguoiBenh",
    header:
      "6. Thông tin người bệnh (Họ tên, ngày sinh, giới tính, số bệnh án, khoa/phòng)",
    width: 36,
    align: "left",
  },
  {
    key: "viTri",
    header:
      "7. Vị trí xảy ra sự cố (khoa/phòng; nhà vệ sinh, hành lang, cầu thang khu vực nào; bãi giữ xe;...)",
    width: 30,
    align: "left",
  },
  {
    key: "moTa",
    header: "8. Mô tả ngắn gọn nội dung sự cố",
    width: 38,
    align: "left",
  },
  {
    key: "dieuTriBanDau",
    header: "9. Điều trị/Xử trí ban đầu đã thực hiện",
    width: 32,
    align: "left",
  },
  {
    key: "ghiNhanHSBA",
    header: "10. Ghi nhận vào hồ sơ bệnh án/giấy tờ liên quan",
    width: 15,
    align: "center",
  },
  {
    key: "thongBaoBacSy",
    header:
      "11. Thông báo về sự cố cho: [Bác sỹ điều trị/ người có trách nhiệm]",
    width: 16,
    align: "center",
  },
  {
    key: "thongBaoNguoiNha",
    header: "11. Thông báo về sự cố cho: [Người nhà người bệnh/ người bảo hộ]",
    width: 16,
    align: "center",
  },
  {
    key: "thongBaoNguoiBenh",
    header: "11. Thông báo về sự cố cho: [Người bệnh]",
    width: 16,
    align: "center",
  },
  {
    key: "deXuatBanDau",
    header: "12. Đề xuất giải pháp ban đầu",
    width: 30,
    align: "left",
  },
  {
    key: "nguoiChungKien",
    header: "13. Thông tin người chứng kiến",
    width: 24,
    align: "left",
  },
  {
    key: "nguoiBaoCao",
    header:
      "14. Thông tin người báo cáo (Họ tên, SĐT/Email) - Căn cứ xét chế độ khuyến khích khen thưởng",
    width: 34,
    align: "left",
  },
  {
    key: "ngayBaoCao",
    header: "15. Ngày báo cáo sự cố",
    width: 18,
    align: "center",
  },
  { key: "trangThai", header: "Trạng thái", width: 16, align: "center" },
];

const analysisColumns: ExportColumn<IncidentAnalysisExportRow>[] = [
  { key: "masuco", header: "Mã sự cố", width: 14, align: "center" },
  {
    key: "khoaPhongBaoCao",
    header: "1. Khoa/phòng báo cáo sự cố?",
    width: 24,
    align: "left",
  },
  { key: "loaiBaoCao", header: "2. Loại báo cáo?", width: 14, align: "center" },
  {
    key: "phanLoaiSuCo",
    header: "3. Phân loại sự cố?",
    width: 20,
    align: "left",
  },
  {
    key: "ngayGioXayRa",
    header: "4. Ngày, giờ xảy ra (phát hiện) sự cố?",
    width: 18,
    align: "center",
  },
  {
    key: "doiTuong",
    header: "5. Đối tượng xảy ra sự cố?",
    width: 18,
    align: "left",
  },
  {
    key: "thongTinNguoiBenh",
    header:
      "6. Thông tin người bệnh (Họ tên, ngày sinh, giới tính, số bệnh án, khoa/phòng)",
    width: 36,
    align: "left",
  },
  {
    key: "viTri",
    header:
      "7. Vị trí xảy ra sự cố (khoa/phòng; nhà vệ sinh, hành lang, cầu thang khu vực nào; bãi giữ xe;...)",
    width: 30,
    align: "left",
  },
  {
    key: "moTa",
    header: "8. Mô tả ngắn gọn nội dung sự cố",
    width: 38,
    align: "left",
  },
  {
    key: "nhomSuCo",
    header: "9. Phân loại sự cố theo nhóm sự cố",
    width: 26,
    align: "left",
  },
  {
    key: "moTaDieuTriYLenh",
    header: "10.Mô tả Điều trị/y lệnh đã được thực hiện",
    width: 32,
    align: "left",
  },
  {
    key: "nhomNguyenNhan",
    header: "11. Phân loại sự cố theo nhóm nguyên nhân gây ra sự cố",
    width: 38,
    align: "left",
  },
  {
    key: "hanhDongXuLy",
    header: "12. Mô tả hành động xử lý sự cố",
    width: 32,
    align: "left",
  },
  {
    key: "deXuatKhuyenCao",
    header:
      "13. Đề xuất khuyến cáo phòng ngừa sự cố (Ghi đề xuất khuyến cáo phòng ngừa)",
    width: 34,
    align: "left",
  },
  {
    key: "ketQuaPhatHien",
    header: "14. Mô tả kết quả phát hiện được (không lặp lại các mô tả sự cố)",
    width: 32,
    align: "left",
  },
  {
    key: "daThaoLuan",
    header: "15. Đã thảo luận đưa khuyến cáo/hướng xử lý với người báo cáo",
    width: 26,
    align: "left",
  },
  {
    key: "phuHopKhuyenCao",
    header:
      "16. Phù hợp với các khuyến cáo chính thức được ban hành Ghi cụ thể khuyến cáo",
    width: 32,
    align: "left",
  },
  {
    key: "mucDoTonThuongNguoiBenh",
    header: "17.Mức độ tổn thương Trên người bệnh",
    width: 26,
    align: "left",
  },
  {
    key: "mucDoAnhHuongToChuc",
    header: "18.Mức độ ảnh hưởng Trên tổ chức",
    width: 24,
    align: "left",
  },
  {
    key: "trangThaiPt",
    header: "19.Trạng thái pt",
    width: 16,
    align: "center",
  },
];

const thinBorder: Partial<ExcelJS.Borders> = {
  top: { style: "thin", color: { argb: "000000" } },
  left: { style: "thin", color: { argb: "000000" } },
  bottom: { style: "thin", color: { argb: "000000" } },
  right: { style: "thin", color: { argb: "000000" } },
};

function formatExportDateTime(dt: Date | string | null | undefined): string {
  if (!dt) return "—";
  const d = formatDate(dt);
  const t = toTimeStr(dt);
  return t ? `${t} ${d}` : d || "—";
}

function formatBooleanCell(value: string | boolean | null | undefined): string {
  const normalized = normalizeYesNoOption(value);
  if (normalized in YES_NO_UNKNOWN_LABELS) {
    return YES_NO_UNKNOWN_LABELS[
      normalized as keyof typeof YES_NO_UNKNOWN_LABELS
    ];
  }
  return "—";
}

function formatCausesText(
  phanTich: Record<string, unknown> | null | undefined,
  causeSubItemsMap?: Record<string, CauseSubItem[]>,
): string {
  if (!phanTich) return "Chưa phân tích";

  const allCauseDefinitions = [
    ...CAUSES_LEFT_DEFAULT,
    ...CAUSES_RIGHT_DEFAULT,
  ].map((c) => ({ key: c.causeKey, label: c.causeLabel }));

  const matchedCauses: string[] = [];

  for (const def of allCauseDefinitions) {
    const rawVal = phanTich[def.key];
    if (rawVal && typeof rawVal === "string" && rawVal.trim() !== "") {
      const selectedIds = parseCommaSeparatedIds(rawVal);
      const subItems = causeSubItemsMap?.[def.key] ?? [];
      const subItemMap = new Map(
        subItems.map((item) => [String(item.id), item.name]),
      );

      const itemNames = selectedIds.map(
        (id) => subItemMap.get(id) ?? `Mục ${id}`,
      );

      if (itemNames.length > 0) {
        matchedCauses.push(`• ${def.label}: ${itemNames.join(", ")}`);
      }
    }
  }

  if (
    phanTich.ptkhac &&
    typeof phanTich.ptkhac === "string" &&
    phanTich.ptkhac.trim() !== ""
  ) {
    matchedCauses.push(`• Khác: ${phanTich.ptkhac.trim()}`);
  }
  if (
    phanTich.nnnkhac &&
    typeof phanTich.nnnkhac === "string" &&
    phanTich.nnnkhac.trim() !== ""
  ) {
    matchedCauses.push(`• Nguyên nhân khác: ${phanTich.nnnkhac.trim()}`);
  }

  return matchedCauses.length > 0
    ? matchedCauses.join("\n")
    : "Không ghi nhận nguyên nhân cụ thể";
}

function formatInjuryText(
  sucoykhoa: {
    danhgiabandau?: number | null;
    phanloaibandau?: number | null;
  },
  phanTich: Record<string, unknown> | null | undefined,
  danhGiaMap: Map<number, string | null>,
  phanLoaiMap: Map<number, string | null>,
  tonThuongNguoiBenhMap: Map<string, string>,
): string {
  if (phanTich) {
    const injuries: string[] = [];
    if (phanTich.tt_NC0 === true) {
      injuries.push("Không có tổn thương (NC0)");
    }

    const appendInjuryLevel = (val?: unknown) => {
      if (val == null) return;
      const raw = String(val).trim();
      if (raw !== "" && raw !== "0") {
        injuries.push(tonThuongNguoiBenhMap.get(raw) || raw);
      }
    };

    appendInjuryLevel(phanTich.tt_NC1);
    appendInjuryLevel(phanTich.tt_NC2);
    appendInjuryLevel(phanTich.tt_NC3);

    if (injuries.length > 0) {
      return Array.from(new Set(injuries)).join("\n");
    }
  }

  if (sucoykhoa.danhgiabandau && danhGiaMap.has(sucoykhoa.danhgiabandau)) {
    return danhGiaMap.get(sucoykhoa.danhgiabandau)!;
  }
  if (sucoykhoa.phanloaibandau && phanLoaiMap.has(sucoykhoa.phanloaibandau)) {
    return phanLoaiMap.get(sucoykhoa.phanloaibandau)!;
  }

  return "—";
}

async function getComprehensiveIncidentExportData(
  params?: FilterParams,
): Promise<{
  notificationRows: IncidentNotificationExportRow[];
  analysisRows: IncidentAnalysisExportRow[];
}> {
  const { where } = await buildIncidentQueryFilter(params);
  const list = await prisma.dangky_sucoykhoa.findMany({
    where,
    orderBy: { ngaysuco: "desc" },
  });

  if (!list.length) {
    return { notificationRows: [], analysisRows: [] };
  }

  const masucoList = list.map((item) => item.masuco);
  const [phanTichList, lookup] = await Promise.all([
    prisma.dangky_phantichsuco.findMany({
      where: { masuco: { in: masucoList } },
    }),
    getLookupData(),
  ]);

  const phanTichMap = new Map(phanTichList.map((p) => [p.masuco, p]));
  const phongMap = new Map(lookup.phong.map((p) => [p.maphong, p.tenphong]));
  const phongNoiMap = new Map(
    lookup.phongNoi.map((pn) => [pn.maphongnoi, pn.tenphongnoi]),
  );
  const hinhThucMap = new Map(
    lookup.hinhThuc.map((h) => [h.mahinhthuc, h.tenhinhthuc]),
  );
  const loaiSuCoMap = new Map(
    lookup.loaiSuCo.map((l) => [l.maloaiscyk, l.tenloaiscyk]),
  );
  const danhGiaMap = new Map(
    lookup.danhGiaBanDau.map((d) => [d.madanhgia, d.tendanhgia]),
  );
  const phanLoaiMap = new Map(
    lookup.phanLoaiBanDau.map((p) => [p.maphanloai, p.tenphanloai]),
  );
  const doiTuongMap = new Map(
    lookup.doiTuong.map((d) => [d.madoituongsc, d.doituongsc]),
  );
  const phaiMap = new Map([
    [0, "Nam"],
    [1, "Nữ"],
  ]);
  const tonThuongToChucMap = new Map(
    lookup.tonThuongToChuc?.map((t) => [
      String(t.matonthuong),
      t.tentonthuong,
    ]) ?? [],
  );
  const tonThuongNguoiBenhMap = new Map<string, string>();
  lookup.tonThuongNguoiBenh?.forEach((item) => {
    const capDo = item.capdotonthuong?.trim() ?? "";
    if (capDo) {
      tonThuongNguoiBenhMap.set(String(item.maphanloai), capDo);
      if (item.macapdotonthuong) {
        tonThuongNguoiBenhMap.set(item.macapdotonthuong.trim(), capDo);
      }
    }
  });

  const notificationRows: IncidentNotificationExportRow[] = [];
  const analysisRows: IncidentAnalysisExportRow[] = [];

  list.forEach((item, index) => {
    const pt = phanTichMap.get(item.masuco) as
      | Record<string, unknown>
      | undefined;

    const tenPhong = item.maphong ? (phongMap.get(item.maphong) ?? "") : "";
    const tenKkBaoCao = item.makkbaocao
      ? (phongMap.get(item.makkbaocao) ?? "")
      : "";
    const tenPhongNoi = item.maphongnoi
      ? (phongNoiMap.get(item.maphongnoi) ?? "")
      : "";

    const khoaPhongBaoCao = tenKkBaoCao || tenPhong || "—";
    const loaiBaoCao = item.mahinhthuc
      ? (hinhThucMap.get(item.mahinhthuc) ??
        (item.mahinhthuc === 1 ? "Tự nguyện" : "Bắt buộc"))
      : "—";
    const phanLoaiSuCo = item.phanloaibandau
      ? (phanLoaiMap.get(item.phanloaibandau) ?? "")
      : item.danhgiabandau
        ? (danhGiaMap.get(item.danhgiabandau) ?? "")
        : "—";
    const ngayGioXayRa = formatExportDateTime(item.ngaysuco);
    const doiTuong = item.madoituongsc
      ? (doiTuongMap.get(item.madoituongsc) ?? "—")
      : "—";

    const hotenStr = item.hoten || "Không rõ họ tên";
    const ngaysinhStr = item.ngaysinh ? formatDate(item.ngaysinh) : "";
    const phaiStr =
      item.maphai != null
        ? (phaiMap.get(item.maphai) ?? (item.maphai === 1 ? "Nữ" : "Nam"))
        : "";
    const sobenhanStr = item.sobenhan ? `Số BA: ${item.sobenhan}` : "";
    const phongDieuTriStr = tenPhong ? `Khoa/Phòng: ${tenPhong}` : "";

    const thongTinNguoiBenh = [
      hotenStr,
      ngaysinhStr ? `Sinh: ${ngaysinhStr}` : "",
      phaiStr ? `Giới tính: ${phaiStr}` : "",
      sobenhanStr,
      phongDieuTriStr,
    ]
      .filter(Boolean)
      .join(" | ");

    const viTriBase =
      tenPhong && tenPhongNoi
        ? `${tenPhong} - ${tenPhongNoi}`
        : tenPhong || tenPhongNoi;
    const viTri = item.vitricuthe
      ? viTriBase
        ? `${viTriBase} (${item.vitricuthe})`
        : item.vitricuthe
      : viTriBase || "—";

    const moTa = item.mota || (pt?.mota as string) || "—";
    const trangThai = pt
      ? pt.duyet === true
        ? "Đã duyệt"
        : "Đã phân tích (Chưa duyệt)"
      : "Chưa phân tích";

    notificationRows.push({
      stt: index + 1,
      masuco: item.sosuco ?? String(item.masuco),
      khoaPhongBaoCao,
      loaiBaoCao,
      phanLoaiSuCo,
      ngayGioXayRa,
      doiTuong,
      thongTinNguoiBenh,
      viTri,
      moTa,
      dieuTriBanDau: item.xulybandau || "—",
      ghiNhanHSBA: formatBooleanCell(item.ghinhan),
      thongBaoBacSy: formatBooleanCell(item.thongbaobacsy),
      thongBaoNguoiNha: formatBooleanCell(item.thongbaonguoinha),
      thongBaoNguoiBenh: formatBooleanCell(item.thongbaonguoibenh),
      deXuatBanDau: item.giaiphapdexuat || "—",
      nguoiChungKien:
        [item.chungkien1, item.chungkien2].filter(Boolean).join(", ") || "—",
      nguoiBaoCao:
        [
          item.hotennguoibaocao,
          item.dienthoainguoibaocao ? `SĐT: ${item.dienthoainguoibaocao}` : "",
          item.emailnguoibaocao ? `Email: ${item.emailnguoibaocao}` : "",
        ]
          .filter(Boolean)
          .join(" - ") || "—",
      ngayBaoCao: formatExportDateTime(item.ngay),
      trangThai,
    });

    const nhomSuCo =
      (item.maloaiscyk ? loaiSuCoMap.get(item.maloaiscyk) : null) ||
      item.tensuco ||
      "—";
    const phuHopText = getAnalysisLabel("cgthaoluan", pt?.phuhop as string, "");
    const phuHopKhuyenCao =
      [
        phuHopText ? `Phù hợp: ${phuHopText}` : "",
        pt?.khuyencao ? `Khuyến cáo: ${pt.khuyencao}` : "",
      ]
        .filter(Boolean)
        .join("\n") || "—";
    const ttToChucRaw = pt?.tttochuc ? String(pt.tttochuc).trim() : "";

    analysisRows.push({
      stt: index + 1,
      masuco: item.sosuco ?? String(item.masuco),
      khoaPhongBaoCao,
      loaiBaoCao,
      phanLoaiSuCo,
      ngayGioXayRa,
      doiTuong,
      thongTinNguoiBenh,
      viTri,
      moTa,
      nhomSuCo,
      moTaDieuTriYLenh: (pt?.ylenh as string) || "—",
      nhomNguyenNhan: formatCausesText(pt, lookup.causeSubItemsMap),
      hanhDongXuLy: (pt?.khacphucsuco as string) || "—",
      deXuatKhuyenCao:
        (pt?.dexuat as string) || item.giaiphaptranhlaplai || "—",
      ketQuaPhatHien: (pt?.chuyengiadanhgia as string) || "—",
      daThaoLuan: getAnalysisLabel("cgthaoluan", pt?.cgthaoluan as string),
      phuHopKhuyenCao,
      mucDoTonThuongNguoiBenh: formatInjuryText(
        item,
        pt,
        danhGiaMap,
        phanLoaiMap,
        tonThuongNguoiBenhMap,
      ),
      mucDoAnhHuongToChuc: ttToChucRaw
        ? tonThuongToChucMap.get(ttToChucRaw) || ttToChucRaw
        : "—",
      trangThaiPt: pt
        ? pt.duyet === true
          ? "Đã duyệt"
          : "Chưa duyệt"
        : "Chưa phân tích",
    });
  });

  return { notificationRows, analysisRows };
}

function buildSheetHeader(
  worksheet: ExcelJS.Worksheet,
  title: string,
  filterInfo: string,
  colCount: number,
) {
  const hospitalRow = worksheet.addRow(["SỞ Y TẾ AN GIANG"]);
  worksheet.mergeCells("A1:C1");
  hospitalRow.getCell(1).font = {
    name: "Times New Roman",
    size: 11,
    bold: true,
    color: { argb: "000000" },
  };
  hospitalRow.alignment = { horizontal: "center", vertical: "middle" };

  const subTitleRow = worksheet.addRow(["BỆNH VIỆN ĐA KHOA NHẬT TÂN"]);
  worksheet.mergeCells("A2:C2");
  subTitleRow.getCell(1).font = {
    name: "Times New Roman",
    size: 11,
    bold: true,
    color: { argb: "000000" },
  };
  subTitleRow.alignment = { horizontal: "center", vertical: "middle" };

  worksheet.addRow([]);

  const mainTitleRow = worksheet.addRow([title]);
  const endColLetter = worksheet.getColumn(colCount).letter;
  worksheet.mergeCells(`A4:${endColLetter}4`);
  const titleCell = mainTitleRow.getCell(1);
  titleCell.font = {
    name: "Times New Roman",
    size: 15,
    bold: true,
    color: { argb: "000000" },
  };
  titleCell.alignment = { horizontal: "center", vertical: "middle" };
  mainTitleRow.height = 28;

  const circularRow = worksheet.addRow([
    "(Theo hướng dẫn tại Thông tư số 43/2018/TT-BYT của Bộ Y tế)",
  ]);
  worksheet.mergeCells(`A5:${endColLetter}5`);
  const circularCell = circularRow.getCell(1);
  circularCell.font = {
    name: "Times New Roman",
    size: 10,
    italic: true,
    color: { argb: "FF475569" },
  };
  circularCell.alignment = { horizontal: "center", vertical: "middle" };

  const filterRow = worksheet.addRow([filterInfo]);
  worksheet.mergeCells(`A6:${endColLetter}6`);
  const filterCell = filterRow.getCell(1);
  filterCell.font = {
    name: "Times New Roman",
    size: 10,
    italic: true,
    color: { argb: "FF334155" },
  };
  filterCell.alignment = { horizontal: "center", vertical: "middle" };

  worksheet.addRow([]);
}

function buildSheetFooter(
  worksheet: ExcelJS.Worksheet,
  rowCount: number,
  colCount: number,
  isAnalysis: boolean,
) {
  worksheet.addRow([]);

  const summaryRow = worksheet.addRow([
    `Tổng cộng: ${rowCount} sự cố y khoa được ghi nhận.`,
  ]);
  const endColLetter = worksheet.getColumn(colCount).letter;
  worksheet.mergeCells(
    `A${summaryRow.number}:${endColLetter}${summaryRow.number}`,
  );
  summaryRow.getCell(1).font = {
    name: "Times New Roman",
    size: 10.5,
    bold: true,
    color: { argb: "000000" },
  };

  worksheet.addRow([]);

  const signDateRow = worksheet.addRow([]);
  const dateColIdx = colCount - 2;
  signDateRow.getCell(dateColIdx).value = "Ngày ...... tháng ...... năm 20...";
  worksheet.mergeCells(
    `${worksheet.getColumn(dateColIdx).letter}${signDateRow.number}:${endColLetter}${signDateRow.number}`,
  );
  signDateRow.getCell(dateColIdx).alignment = { horizontal: "center" };
  signDateRow.getCell(dateColIdx).font = {
    name: "Times New Roman",
    size: 10,
    italic: true,
  };

  const signTitleRow = worksheet.addRow([]);
  signTitleRow.getCell(2).value = "NGƯỜI LẬP BIỂU";
  worksheet.mergeCells(`B${signTitleRow.number}:D${signTitleRow.number}`);
  signTitleRow.getCell(2).alignment = { horizontal: "center" };
  signTitleRow.getCell(2).font = {
    name: "Times New Roman",
    size: 10.5,
    bold: true,
  };

  if (isAnalysis) {
    const midCol = Math.floor(colCount / 2);
    signTitleRow.getCell(midCol).value = "TRƯỞNG PHÒNG QLCL";
    worksheet.mergeCells(
      `${worksheet.getColumn(midCol).letter}${signTitleRow.number}:${worksheet.getColumn(midCol + 2).letter}${signTitleRow.number}`,
    );
    signTitleRow.getCell(midCol).alignment = { horizontal: "center" };
    signTitleRow.getCell(midCol).font = {
      name: "Times New Roman",
      size: 10.5,
      bold: true,
    };

    signTitleRow.getCell(dateColIdx).value = "GIÁM ĐỐC BỆNH VIỆN";
  } else {
    signTitleRow.getCell(dateColIdx).value = "TRƯỞNG PHÒNG QUẢN LÝ CHẤT LƯỢNG";
  }

  worksheet.mergeCells(
    `${worksheet.getColumn(dateColIdx).letter}${signTitleRow.number}:${endColLetter}${signTitleRow.number}`,
  );
  signTitleRow.getCell(dateColIdx).alignment = { horizontal: "center" };
  signTitleRow.getCell(dateColIdx).font = {
    name: "Times New Roman",
    size: 10.5,
    bold: true,
  };
}

function renderExcelSheet<T>(
  workbook: ExcelJS.Workbook,
  sheetName: string,
  title: string,
  filterInfo: string,
  columns: ExportColumn<T>[],
  rows: T[],
  isAnalysis: boolean,
) {
  const ws = workbook.addWorksheet(sheetName, {
    pageSetup: {
      orientation: "landscape",
      paperSize: 9,
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
    },
    views: [{ showGridLines: true }],
  });

  buildSheetHeader(ws, title, filterInfo, columns.length);

  const headerRow = ws.addRow(columns.map((col) => col.header));
  headerRow.height = 36;
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFFFFFFF" },
    };
    cell.font = {
      name: "Times New Roman",
      size: 10.5,
      bold: true,
      color: { argb: "000000" },
    };
    cell.alignment = {
      vertical: "middle",
      horizontal: "center",
      wrapText: true,
    };
    cell.border = thinBorder;
  });

  rows.forEach((row) => {
    const dataRow = ws.addRow(columns.map((col) => row[col.key]));
    dataRow.eachCell((cell, colNumber) => {
      const colDef = columns[colNumber - 1];
      cell.font = {
        name: "Times New Roman",
        size: 10,
        color: { argb: "000000" },
      };
      cell.alignment = {
        vertical: "top",
        horizontal: colDef ? colDef.align : "left",
        wrapText: true,
      };
      cell.border = thinBorder;
    });
  });

  columns.forEach((col, idx) => {
    ws.getColumn(idx + 1).width = col.width;
  });

  buildSheetFooter(ws, rows.length, columns.length, isAnalysis);
}

/**
 * Tạo workbook Excel theo Thông tư 43/2018/TT-BYT
 */
export async function generateIncidentExportWorkbook(options: {
  filterParams: FilterParams;
  mode: string;
  activeMasuco?: number;
}): Promise<{ buffer: ExcelJS.Buffer; filename: string }> {
  const { filterParams, mode, activeMasuco } = options;
  const { notificationRows, analysisRows } =
    await getComprehensiveIncidentExportData(filterParams);

  const filterByMasuco = <T extends { masuco: string }>(rows: T[]) =>
    activeMasuco
      ? rows.filter(
          (r) =>
            r.masuco === String(activeMasuco) ||
            r.masuco === `SC${activeMasuco}`,
        )
      : rows;

  const filteredNotificationRows = filterByMasuco(notificationRows);
  const filteredAnalysisRows = filterByMasuco(analysisRows);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Hệ thống QLSCYK - Bệnh viện Đa khoa Nhật Tân";
  workbook.created = new Date();

  const tuNgayTime = filterParams.tuNgayTime || "00:00";
  const denNgayTime = filterParams.denNgayTime || "23:59";
  const filterInfo = `Thời gian xuất: ${todayStr()} | Khoảng thời gian: ${
    filterParams.tuNgay ? `${tuNgayTime} ${filterParams.tuNgay}` : "Đầu"
  } — ${filterParams.denNgay ? `${denNgayTime} ${filterParams.denNgay}` : "Hiện tại"}`;

  if (mode === "notification" || mode === "full") {
    renderExcelSheet(
      workbook,
      "Thông báo sự cố",
      "DANH SÁCH BÁO CÁO SỰ CỐ Y KHOA",
      filterInfo,
      notificationColumns,
      filteredNotificationRows,
      false,
    );
  }

  if (mode === "analysis" || mode === "full") {
    renderExcelSheet(
      workbook,
      "Phân tích sự cố",
      "DANH SÁCH BÁO CÁO PHÂN TÍCH SỰ CỐ Y KHOA",
      filterInfo,
      analysisColumns,
      filteredAnalysisRows,
      true,
    );
  }

  const buffer = await workbook.xlsx.writeBuffer();
  const dateFormatted = todayStr().replace(/\//g, "-");

  let filename = `Bao_cao_SCYK_${dateFormatted}.xlsx`;
  if (mode === "analysis") {
    filename = `Bao_cao_phan_tich_SCYK_${dateFormatted}.xlsx`;
  } else if (mode === "full") {
    filename = `Tong_hop_SCYK_toan_dien_${dateFormatted}.xlsx`;
  }

  return { buffer, filename };
}
