import { z } from "zod/v4";

export type AnalysisStatus = "CHUA_PHAN_TICH" | "DA_PHAN_TICH" | "TAT_CA";
export type ReportType = "TU_NGUYEN" | "BAT_BUOC";

export const IncidentCodeSchema = z
  .string()
  .regex(/^SC\d{8}$/, { error: "Mã sự cố không hợp lệ (VD: SC26000001)" });

export interface SuCoListItem {
  masuco: number;
  sosuco: string | null;
  hoten: string | null;
  ngaysuco: Date | null;
  maphong: number | null;
  daPhanTich?: boolean;
}

export type SidebarFilterFormValues = {
  trangThai: AnalysisStatus;
  tuNgayDate: string;
  tuNgayTime: string;
  denNgayDate: string;
  denNgayTime: string;
  maphong: string;
};

export interface FilterParams {
  trangThai?: AnalysisStatus;
  tuNgay?: string;
  tuNgayTime?: string;
  denNgay?: string;
  denNgayTime?: string;
  maphong?: number;
}

export interface SuCoDetail {
  sucoykhoa: {
    masuco: number;
    sosuco: string | null;
    ngay: Date | null;
    mahinhthuc: number | null;
    makcb: string | null;
    hoten: string | null;
    maphong: number | null;
    ngaysinh: Date | null;
    sobenhan: string | null;
    maphai: number | null;
    madoituongsc: number | null;
    tensuco: string | null;
    ngaysuco: Date | null;
    maphongnoi: number | null;
    vitricuthe: string | null;
    mota: string | null;
    giaiphapdexuat: string | null;
    xulybandau: string | null;
    thongbaobacsy: string | null;
    thongbaonguoinha: string | null;
    ghinhan: string | null;
    thongbaonguoibenh: string | null;
    phanloaibandau: string | number | null;
    danhgiabandau: string | number | null;
    manguoibaocao: number | null;
    hotennguoibaocao: string | null;
    dienthoainguoibaocao: string | null;
    emailnguoibaocao: string | null;
    chungkien1: string | null;
    chungkien2: string | null;
    nguyennhangoc: string | null;
    giaiphaptranhlaplai: string | null;
    maloaiscyk: number | null;
  };

  phantichsuco: {
    masuco: number;
    ngay: Date | null;
    mota: string | null;
    kythuat: string | null;
    nhiemkhuan: string | null;
    thuoc: string | null;
    mau: string | null;
    thietbiyte: string | null;
    hanhvi: string | null;
    tainan: string | null;
    hatang: string | null;
    nguonluc: string | null;
    tailieu: string | null;
    ptkhac: string | null;
    ylenh: string | null;
    nnnnhanvien: string | null;
    nnnnguoibenh: string | null;
    nnnmoitruong: string | null;
    nnntochuc: string | null;
    nnnbenngoai: string | null;
    nnnkhac: string | null;
    khacphucsuco: string | null;
    dexuat: string | null;
    chuyengiadanhgia: string | null;
    cgthaoluan: string | null;
    phuhop: string | null;
    khuyencao: string | null;
    tt_NC0: boolean | null;
    tt_NC1: string | null;
    tt_NC2: string | null;
    tt_NC3: string | null;
    tttochuc: string | null;
    malanhdao: number | null;
    duyet: boolean | null;
  } | null;
}

export type IncidentFormValues = {
  sosuco: string;
  ngayLapDate: string;
  ngayLapTime: string;
  mahinhthuc: string;
  maloaiscyk: string;
  makcb: string;
  hoten: string;
  maphong: string;
  ngaysinh: string;
  sobenhan: string;
  maphai: string;
  madoituongsc: string;
  tensuco: string;
  ngaySuCoDate: string;
  ngaySuCoTime: string;
  maphongnoi: string;
  vitricuthe: string;
  mota: string;
  giaiphapdexuat: string;
  xulybandau: string;
  nguyennhangoc: string;
  giaiphaptranhlaplai: string;
  thongbaobacsy: string;
  thongbaonguoinha: string;
  ghinhan: string;
  thongbaonguoibenh: string;
  phanloaibandau: string;
  danhgiabandau: string;
  hotennguoibaocao: string;
  dienthoainguoibaocao: string;
  emailnguoibaocao: string;
  chungkien1: string;
  chungkien2: string;
};

export const IncidentSavePayloadSchema = z.object({
  ngay: z.coerce.date().nullable().optional(),
  mahinhthuc: z.number().nullable().optional(),
  makcb: z.string().nullable().optional(),
  hoten: z.string().nullable().optional(),
  maphong: z.number().nullable().optional(),
  ngaysinh: z.coerce.date().nullable().optional(),
  sobenhan: z.string().nullable().optional(),
  maphai: z.number().nullable().optional(),
  madoituongsc: z.number().nullable().optional(),
  tensuco: z.string().nullable().optional(),
  ngaysuco: z.coerce.date().nullable().optional(),
  maphongnoi: z.number().nullable().optional(),
  vitricuthe: z.string().nullable().optional(),
  mota: z.string().nullable().optional(),
  giaiphapdexuat: z.string().nullable().optional(),
  xulybandau: z.string().nullable().optional(),
  nguyennhangoc: z.string().nullable().optional(),
  giaiphaptranhlaplai: z.string().nullable().optional(),
  thongbaobacsy: z.string().nullable().optional(),
  thongbaonguoinha: z.string().nullable().optional(),
  ghinhan: z.string().nullable().optional(),
  thongbaonguoibenh: z.string().nullable().optional(),
  phanloaibandau: z.number().nullable().optional(),
  danhgiabandau: z.number().nullable().optional(),
  manguoibaocao: z.number().nullable().optional(),
  hotennguoibaocao: z.string().nullable().optional(),
  dienthoainguoibaocao: z.string().nullable().optional(),
  emailnguoibaocao: z.string().nullable().optional(),
  chungkien1: z.string().nullable().optional(),
  chungkien2: z.string().nullable().optional(),
  maloaiscyk: z.number().nullable().optional(),
});

export type IncidentSavePayload = z.infer<typeof IncidentSavePayloadSchema>;

export const AnalysisSavePayloadSchema = z.object({
  ngay: z.coerce.date().nullable().optional(),
  mota: z.string().nullable().optional(),
  kythuat: z.string().nullable().optional(),
  nhiemkhuan: z.string().nullable().optional(),
  thuoc: z.string().nullable().optional(),
  mau: z.string().nullable().optional(),
  thietbiyte: z.string().nullable().optional(),
  hanhvi: z.string().nullable().optional(),
  tainan: z.string().nullable().optional(),
  hatang: z.string().nullable().optional(),
  nguonluc: z.string().nullable().optional(),
  tailieu: z.string().nullable().optional(),
  ptkhac: z.string().nullable().optional(),
  ylenh: z.string().nullable().optional(),
  nnnnhanvien: z.string().nullable().optional(),
  nnnnguoibenh: z.string().nullable().optional(),
  nnnmoitruong: z.string().nullable().optional(),
  nnntochuc: z.string().nullable().optional(),
  nnnbenngoai: z.string().nullable().optional(),
  nnnkhac: z.string().nullable().optional(),
  khacphucsuco: z.string().nullable().optional(),
  dexuat: z.string().nullable().optional(),
  chuyengiadanhgia: z.string().nullable().optional(),
  cgthaoluan: z.string().nullable().optional(),
  phuhop: z.string().nullable().optional(),
  khuyencao: z.string().nullable().optional(),
  tt_NC0: z.boolean().nullable().optional(),
  tt_NC1: z.string().nullable().optional(),
  tt_NC2: z.string().nullable().optional(),
  tt_NC3: z.string().nullable().optional(),
  tttochuc: z.string().nullable().optional(),
  malanhdao: z.number().nullable().optional(),
  duyet: z.boolean().nullable().optional(),
});

export type AnalysisSavePayload = z.infer<typeof AnalysisSavePayloadSchema>;

export type ConfirmForm = {
  masuco: string;
  sosuco: string;
  makcb: string;
  hoten: string;
  maphong: string;
  vitricuthe: string;
  ngaySuCoDate: string;
  ngaySuCoTime: string;
  motasuco: string;
  tensuco?: string;

  pt_ngayDate: string;
  pt_ngayTime: string;
  pt_mota: string;
  kythuat: string;
  nhiemkhuan: string;
  thuoc: string;
  mau: string;
  thietbiyte: string;
  hanhvi: string;
  tainan: string;
  hatang: string;
  nguonluc: string;
  tailieu: string;
  ptkhac: string;
  ylenh: string;
  nnnnhanvien: string;
  nnnnguoibenh: string;
  nnnmoitruong: string;
  nnntochuc: string;
  nnnbenngoai: string;
  nnnkhac: boolean;
  khacphucsuco: string;
  dexuat: string;
  chuyengiadanhgia: string;
  cgthaoluan: string;
  phuhop: string;
  khuyencao: string;
  tt_NC0: boolean;
  tt_NC1: string;
  tt_NC2: string;
  tt_NC3: string;
  tttochuc: string;
  duyet: boolean;
};

export type IncidentGroupKey = "near_miss" | "occurred_a" | "occurred_b";

export interface IncidentGroupStat {
  key: IncidentGroupKey;
  label: string;
  description: string;
  count: number;
  percentage: number;
}

export type CauseGroupKey =
  | "nnnnhanvien"
  | "nnnnguoibenh"
  | "nnnmoitruong"
  | "nnntochuc"
  | "nnnbenngoai"
  | "nnnkhac";

export interface MonthlyIncidentStat {
  month: number;
  label: string;
  count: number;
}

export interface CauseGroupStat {
  key: CauseGroupKey;
  label: string;
  count: number;
  percentage: number;
}

export interface LocationStat {
  locationKey: string;
  label: string;
  count: number;
  percentage: number;
}

export interface IncidentDashboardStats {
  totalIncidents: number;
  analyzedIncidents: number;
  classifiedIncidents: number;
  selectedYear: number;
  availableYears: number[];
  groupStats: IncidentGroupStat[];
  monthlyByYear: Record<number, MonthlyIncidentStat[]>;
  causeStats: CauseGroupStat[];
  locationStats: LocationStat[];
}
