import type {
  SuCoDetail,
  ConfirmForm,
  LookupData,
  CauseSubItem,
} from "@/types";
import { formatDate, toTimeStr } from "@/utils";
import type { CauseItem } from "@/constants";

export interface ResolvedCauseItem {
  causeKey: string;
  causeLabel: string;
  maxOptionsCount: number;
  subItems: CauseSubItem[];
}

export function buildDefaultValues(
  suco: SuCoDetail["sucoykhoa"] | undefined,
  phanTich: SuCoDetail["phantichsuco"] | null | undefined,
): ConfirmForm {
  return {
    masuco: suco?.masuco?.toString() ?? "",
    sosuco: suco?.sosuco ?? "",
    makcb: suco?.makcb ?? "",
    hoten: suco?.hoten ?? "",
    maphong: suco?.maphong?.toString() ?? "",
    vitricuthe: suco?.vitricuthe ?? "",
    ngaySuCoDate: formatDate(suco?.ngaysuco),
    ngaySuCoTime: toTimeStr(suco?.ngaysuco),
    motasuco: suco?.mota ?? "",

    pt_ngayDate: formatDate(phanTich?.ngay),
    pt_ngayTime: toTimeStr(phanTich?.ngay),
    pt_mota: phanTich?.mota ?? "",
    kythuat: phanTich?.kythuat ?? "",
    nhiemkhuan: phanTich?.nhiemkhuan ?? "",
    thuoc: phanTich?.thuoc ?? "",
    mau: phanTich?.mau ?? "",
    thietbiyte: phanTich?.thietbiyte ?? "",
    hanhvi: phanTich?.hanhvi ?? "",
    tainan: phanTich?.tainan ?? "",
    hatang: phanTich?.hatang ?? "",
    nguonluc: phanTich?.nguonluc ?? "",
    tailieu: phanTich?.tailieu ?? "",
    ptkhac: phanTich?.ptkhac ?? "",
    ylenh: phanTich?.ylenh ?? "",
    nnnnhanvien: phanTich?.nnnnhanvien ?? "",
    nnnnguoibenh: phanTich?.nnnnguoibenh ?? "",
    nnnmoitruong: phanTich?.nnnmoitruong ?? "",
    nnntochuc: phanTich?.nnntochuc ?? "",
    nnnbenngoai: phanTich?.nnnbenngoai ?? "",
    nnnkhac: Boolean(phanTich?.nnnkhac),
    khacphucsuco: phanTich?.khacphucsuco ?? "",
    dexuat: phanTich?.dexuat ?? "",
    chuyengiadanhgia: phanTich?.chuyengiadanhgia ?? "",
    cgthaoluan: phanTich?.cgthaoluan ?? "",
    phuhop: phanTich?.phuhop ?? "",
    khuyencao: phanTich?.khuyencao ?? "",
    tt_NC0: phanTich?.tt_NC0 ?? false,
    tt_NC1: phanTich?.tt_NC1 ?? "",
    tt_NC2: phanTich?.tt_NC2 ?? "",
    tt_NC3: phanTich?.tt_NC3 ?? "",
    tttochuc: phanTich?.tttochuc ?? "",
    duyet: phanTich?.duyet ?? false,
  };
}

/**
 * Tính toán danh mục nguyên nhân động từ LookupData (CSDL), bao gồm danh sách tiểu mục subItems
 */
export function buildCauseItemsFromLookup(
  baseCauseItems: CauseItem[],
  lookupData?: LookupData,
): ResolvedCauseItem[] {
  return baseCauseItems.map((causeItem) => {
    const dbSubItems = lookupData?.causeSubItemsMap?.[causeItem.causeKey];
    const subItems: CauseSubItem[] =
      dbSubItems && dbSubItems.length > 0
        ? dbSubItems
        : Array.from({ length: causeItem.defaultMaxOptions }, (_, i) => ({
            id: i + 1,
            name: `Tùy chọn ${i + 1}`,
          }));

    return {
      causeKey: causeItem.causeKey,
      causeLabel: causeItem.causeLabel,
      maxOptionsCount: subItems.length,
      subItems,
    };
  });
}
