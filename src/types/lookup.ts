export interface SelectOption {
  value: string;
  label: string;
}

export interface LoaiSuCoItem {
  maloaiscyk: number;
  tenloaiscyk: string | null;
}

export interface TenSuCoItem {
  idscyk: number;
  maloaiscyk?: number | null;
  tensucoyk: string | null;
}

export interface HinhThucItem {
  mahinhthuc: number;
  tenhinhthuc: string | null;
}

export interface PhaiItem {
  maphai: number;
  phai: string | null;
}

export interface DoiTuongItem {
  madoituongsc: number;
  doituongsc: string | null;
}

export interface PhongItem {
  maphong: number;
  tenphong: string | null;
  loai?: string | null;
  sapxep?: number | null;
  ksd?: boolean | null;
}

export interface PhongNoiItem {
  maphongnoi: number;
  maphong: number;
  tenphongnoi: string | null;
  sapxep?: number | null;
  ksd?: boolean | null;
}

export interface PhanLoaiBanDauItem {
  maphanloai: number;
  tenphanloai: string | null;
}

export interface DanhGiaBanDauItem {
  madanhgia: number;
  tendanhgia: string | null;
}

export interface TonThuongNguoiBenhItem {
  maphanloai: number;
  macapdotonthuong: string | null;
  capdotonthuong: string | null;
  motasucoykhoa: string | null;
}

export interface TonThuongToChucItem {
  matonthuong: number;
  tentonthuong: string | null;
}

export interface CauseSubItem {
  id: number;
  name: string;
}

export interface LookupData {
  loaiSuCo: LoaiSuCoItem[];
  tenSuCo: TenSuCoItem[];
  hinhThuc: HinhThucItem[];
  phai: PhaiItem[];
  doiTuong: DoiTuongItem[];
  phong: PhongItem[];
  phongNoi: PhongNoiItem[];
  phanLoaiBanDau: PhanLoaiBanDauItem[];
  danhGiaBanDau: DanhGiaBanDauItem[];
  tonThuongNguoiBenh?: TonThuongNguoiBenhItem[];
  tonThuongToChuc?: TonThuongToChucItem[];
  causeMaxOptionsMap?: Record<string, number>;
  causeSubItemsMap?: Record<string, CauseSubItem[]>;
}
