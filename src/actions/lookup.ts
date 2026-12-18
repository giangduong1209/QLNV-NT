"use server";

import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { verifySession } from "@/lib/session";
import { DANH_MUC_PHAI } from "@/constants/department";
import type { CauseSubItem, LookupData } from "@/types";

function toCauseSubItems<T extends Record<string, unknown>>(
  rows: T[],
  idKey: keyof T,
  nameKey: keyof T,
): CauseSubItem[] {
  return rows.map((row) => {
    const id = Number(row[idKey]);
    const name = row[nameKey] as string | null | undefined;
    return { id, name: name ?? `Mục ${id}` };
  });
}

const EMPTY_LOOKUP_DATA: LookupData = {
  loaiSuCo: [],
  tenSuCo: [],
  hinhThuc: [],
  phai: DANH_MUC_PHAI,
  doiTuong: [],
  phong: [],
  phongNoi: [],
  phanLoaiBanDau: [],
  danhGiaBanDau: [],
  tonThuongNguoiBenh: [],
  tonThuongToChuc: [],
  causeMaxOptionsMap: {},
  causeSubItemsMap: {},
};

async function fetchCachedLookupData(): Promise<LookupData> {
  "use cache";
  cacheLife("days");
  cacheTag("lookup-data");

  try {
    const [
      loaiSuCo,
      tenSuCo,
      hinhThuc,
      doiTuong,
      phong,
      phongNoi,
      phanLoaiBanDau,
      danhGiaBanDau,
      listKyThuat,
      listNhiemKhuan,
      listThuoc,
      listMau,
      listThietBiYTe,
      listHanhVi,
      listTaiNan,
      listHaTang,
      listNguonLuc,
      listTaiLieu,
      listNhanVien,
      listNguoiBenh,
      listMoiTruong,
      listToChuc,
      listYeuToBenNgoai,
      tonThuongNguoiBenh,
      tonThuongToChuc,
    ] = await Promise.all([
      prisma.dmloaisuco.findMany({
        where: { ksd: false },
        orderBy: { sapxep: "asc" },
        select: { maloaiscyk: true, tenloaiscyk: true },
      }),
      prisma.dmtensucoyk.findMany({
        where: { ksd: false },
        orderBy: { sapxep: "asc" },
        select: { idscyk: true, maloaiscyk: true, tensucoyk: true },
      }),
      prisma.dmhinhthuc_scyk.findMany({
        select: { mahinhthuc: true, tenhinhthuc: true },
      }),
      prisma.dmdoituongsc_scyk.findMany({
        select: { madoituongsc: true, doituongsc: true },
      }),
      prisma.dmphong_scyk.findMany({
        where: { ksd: false },
        orderBy: { sapxep: "asc" },
        select: { maphong: true, tenphong: true, loai: true, sapxep: true },
      }),
      prisma.dmphongnoi_scyk.findMany({
        where: { ksd: false },
        orderBy: { sapxep: "asc" },
        select: {
          maphongnoi: true,
          maphong: true,
          tenphongnoi: true,
          sapxep: true,
        },
      }),
      prisma.dmphanloaibandau.findMany({
        where: { ksd: false },
        orderBy: { sapxep: "asc" },
        select: { maphanloai: true, tenphanloai: true },
      }),
      prisma.dmdanhgiabandau.findMany({
        select: { madanhgia: true, tendanhgia: true },
      }),
      prisma.dmkythuat_scyk.findMany({
        select: { makythuat: true, tenkythuat: true },
      }),
      prisma.dmnhiemkhuan_scyk.findMany({
        select: { manhiemkhuan: true, tennhiemkhuan: true },
      }),
      prisma.dmthuoc_scyk.findMany({
        select: { mathuoc: true, tenthuoc: true },
      }),
      prisma.dmmau_scyk.findMany({
        select: { mamau: true, tenmau: true },
      }),
      prisma.dmthietbiyte_scyk.findMany({
        select: { mathietbiyte: true, tenthietbiyte: true },
      }),
      prisma.dmhanhvi_scyk.findMany({
        select: { mahanhvi: true, tenhanhvi: true },
      }),
      prisma.dmtainan_scyk.findMany({
        select: { matainan: true, tentainan: true },
      }),
      prisma.dmhatang_scyk.findMany({
        select: { mahatang: true, tenhatang: true },
      }),
      prisma.dmnguonluc_scyk.findMany({
        select: { manguonluc: true, tennguonluc: true },
      }),
      prisma.dmtailieu_scyk.findMany({
        select: { matailieu: true, tentailieu: true },
      }),
      prisma.dmnhanvien_scyk.findMany({
        select: { manhanvien: true, tennhanvien: true },
      }),
      prisma.dmnguoibenh_scyk.findMany({
        select: { manguoibenh: true, tennguoibenh: true },
      }),
      prisma.dmmoitruong_scyk.findMany({
        select: { mamoitruong: true, tenmoitruong: true },
      }),
      prisma.dmtochuc_scyk.findMany({
        select: { matochuc: true, tentochuc: true },
      }),
      prisma.dmyeutobenngoai_scyk.findMany({
        select: { mayeutobenngoai: true, tenyeutobenngoai: true },
      }),
      prisma.dmtonthuongnguoibenh_scyk.findMany({
        select: {
          maphanloai: true,
          macapdotonthuong: true,
          capdotonthuong: true,
          motasucoykhoa: true,
        },
        orderBy: { sapxep: "asc" },
      }),
      prisma.dmtonthuongtrentochuc_scyk.findMany({
        select: { matonthuong: true, tentonthuong: true },
        orderBy: { matonthuong: "asc" },
      }),
    ]);

    const causeSubItemsMap: Record<string, CauseSubItem[]> = {
      kythuat: toCauseSubItems(listKyThuat, "makythuat", "tenkythuat"),
      nhiemkhuan: toCauseSubItems(
        listNhiemKhuan,
        "manhiemkhuan",
        "tennhiemkhuan",
      ),
      thuoc: toCauseSubItems(listThuoc, "mathuoc", "tenthuoc"),
      mau: toCauseSubItems(listMau, "mamau", "tenmau"),
      thietbiyte: toCauseSubItems(
        listThietBiYTe,
        "mathietbiyte",
        "tenthietbiyte",
      ),
      hanhvi: toCauseSubItems(listHanhVi, "mahanhvi", "tenhanhvi"),
      tainan: toCauseSubItems(listTaiNan, "matainan", "tentainan"),
      hatang: toCauseSubItems(listHaTang, "mahatang", "tenhatang"),
      nguonluc: toCauseSubItems(listNguonLuc, "manguonluc", "tennguonluc"),
      tailieu: toCauseSubItems(listTaiLieu, "matailieu", "tentailieu"),
      nnnnhanvien: toCauseSubItems(listNhanVien, "manhanvien", "tennhanvien"),
      nnnnguoibenh: toCauseSubItems(
        listNguoiBenh,
        "manguoibenh",
        "tennguoibenh",
      ),
      nnnmoitruong: toCauseSubItems(
        listMoiTruong,
        "mamoitruong",
        "tenmoitruong",
      ),
      nnntochuc: toCauseSubItems(listToChuc, "matochuc", "tentochuc"),
      nnnbenngoai: toCauseSubItems(
        listYeuToBenNgoai,
        "mayeutobenngoai",
        "tenyeutobenngoai",
      ),
    };

    const causeMaxOptionsMap = Object.fromEntries(
      Object.entries(causeSubItemsMap).map(([key, items]) => [
        key,
        items.length,
      ]),
    );

    return {
      loaiSuCo,
      tenSuCo,
      hinhThuc,
      phai: DANH_MUC_PHAI,
      doiTuong,
      phong,
      phongNoi,
      phanLoaiBanDau,
      danhGiaBanDau,
      tonThuongNguoiBenh,
      tonThuongToChuc,
      causeMaxOptionsMap,
      causeSubItemsMap,
    };
  } catch (error) {
    console.error("getLookupData error:", error);
    return EMPTY_LOOKUP_DATA;
  }
}

// ─── Entrypoint kiểm tra session trước khi đọc cache danh mục ────────────────

export async function getLookupData(): Promise<LookupData> {
  const session = await verifySession();
  if (!session) {
    return EMPTY_LOOKUP_DATA;
  }

  return fetchCachedLookupData();
}
