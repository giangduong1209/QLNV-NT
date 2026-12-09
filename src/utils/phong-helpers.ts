import type {
  LookupData,
  SelectOption,
  TonThuongNguoiBenhItem,
} from "@/types";
import { safeToString, safeParseInt } from "./helpers";
import { KHOA_PHONG_MAP } from "@/constants/department";

/**
 * Xây dựng danh sách tùy chọn Khoa & Phòng cho dropdown select từ LookupData
 */
export function buildPhongSelectOptions(
  lookupData: LookupData,
): SelectOption[] {
  const optionsMap = new Map<string, string>();
  if (lookupData.phong?.length) {
    lookupData.phong.forEach((phongItem) => {
      optionsMap.set(
        safeToString(phongItem.maphong),
        phongItem.tenphong ?? `Khoa/Phòng ${phongItem.maphong}`,
      );
    });
  }

  return Array.from(optionsMap.entries()).map(([value, label]) => ({
    value,
    label,
  }));
}

export function buildDoiTuongScOptions(lookupData: LookupData): SelectOption[] {
  const optionsMap = new Map<string, string>();
  if (lookupData.doiTuong?.length) {
    lookupData.doiTuong.forEach((doituong) => {
      optionsMap.set(
        safeToString(doituong.madoituongsc),
        doituong.doituongsc ?? `Đối tượng ${doituong.madoituongsc}`,
      );
    });
  }
  return Array.from(optionsMap.entries()).map(([value, label]) => ({
    value,
    label,
  }));
}

/**
 * Xây dựng danh sách tùy chọn Phòng nội bộ trực thuộc Khoa & Phòng hoặc Khoa/Phòng (nếu không có phòng nội bộ)
 */
export function buildPhongNoiSelectOptions(
  lookupData: LookupData,
  selectedMaphong?: string,
): SelectOption[] {
  const optionsMap = new Map<string, string>();

  const filterMaphong = safeParseInt(selectedMaphong);

  if (lookupData.phong?.length) {
    const targetPhongList = filterMaphong
      ? lookupData.phong.filter((p) => p.maphong === filterMaphong)
      : lookupData.phong;

    targetPhongList.forEach((phongItem) => {
      const subRooms =
        lookupData.phongNoi?.filter((pn) => pn.maphong === phongItem.maphong) ??
        [];

      if (subRooms.length > 0) {
        subRooms.forEach((subRoom) => {
          const label = !filterMaphong
            ? `${subRoom.tenphongnoi} (${phongItem.tenphong})`
            : (subRoom.tenphongnoi ?? `Phòng ${subRoom.maphongnoi}`);
          optionsMap.set(safeToString(subRoom.maphongnoi), label);
        });
      } else {
        optionsMap.set(
          safeToString(phongItem.maphong),
          phongItem.tenphong ?? `Khoa/Phòng ${phongItem.maphong}`,
        );
      }
    });
  }

  if (lookupData.phongNoi?.length) {
    lookupData.phongNoi.forEach((pn) => {
      const key = safeToString(pn.maphongnoi);
      if (!optionsMap.has(key)) {
        optionsMap.set(key, pn.tenphongnoi ?? `Phòng ${pn.maphongnoi}`);
      }
    });
  }

  return Array.from(optionsMap.entries()).map(([value, label]) => ({
    value,
    label,
  }));
}

/**
 * Xây dựng danh sách tùy chọn Khoa & Phòng cho Sidebar Filter
 */
export function buildDepartmentSelectOptions(
  lookupData: LookupData,
): SelectOption[] {
  const options: SelectOption[] = [];

  if (lookupData.phong?.length) {
    lookupData.phong.forEach((parentPhong) => {
      options.push({
        value: parentPhong.maphong.toString(),
        label: parentPhong.tenphong ?? `Khoa/Phòng ${parentPhong.maphong}`,
      });
    });
  }

  if (options.length === 0) {
    Object.entries(KHOA_PHONG_MAP).forEach(([maKhoa, tenKhoa]) => {
      options.push({ value: maKhoa, label: tenKhoa });
    });
  }

  return options;
}

const INJURY_LEVEL_CONFIG = {
  NC1: { codes: ["B", "C", "D"], ids: [1, 2, 3] },
  NC2: { codes: ["E", "F"], ids: [4, 5] },
  NC3: { codes: ["G", "H", "I"], ids: [6, 7, 8] },
} as const;

function formatTonThuongLabel(item: TonThuongNguoiBenhItem): string {
  const code = item.macapdotonthuong ? item.macapdotonthuong.trim() : "";
  const desc = item.motasucoykhoa
    ? item.motasucoykhoa.trim()
    : item.capdotonthuong
      ? item.capdotonthuong.trim()
      : "";
  if (code && desc) {
    return `${code} - ${desc}`;
  }
  return code || desc || `Mục ${item.maphanloai}`;
}

/**
 * Xây dựng danh sách tùy chọn tổn thương người bệnh theo cấp độ NC1 / NC2 / NC3
 */
export function buildTonThuongOptions(
  lookupData: LookupData,
  level: keyof typeof INJURY_LEVEL_CONFIG,
): SelectOption[] {
  if (!lookupData.tonThuongNguoiBenh?.length) return [];
  const { codes, ids } = INJURY_LEVEL_CONFIG[level];
  return lookupData.tonThuongNguoiBenh
    .filter(
      (item) =>
        item.capdotonthuong?.includes(level) ||
        (codes as readonly string[]).includes(
          item.macapdotonthuong?.trim() ?? "",
        ) ||
        (ids as readonly number[]).includes(item.maphanloai),
    )
    .map((item) => ({
      value: String(item.maphanloai),
      label: formatTonThuongLabel(item),
    }));
}

/**
 * Xây dựng danh sách tùy chọn combobox cho tổn thương trên tổ chức
 */
export function buildTonThuongToChucOptions(
  lookupData: LookupData,
): SelectOption[] {
  if (!lookupData.tonThuongToChuc?.length) return [];
  return lookupData.tonThuongToChuc.map((item) => ({
    value: String(item.matonthuong),
    label: item.tentonthuong ?? `Mục ${item.matonthuong}`,
  }));
}
