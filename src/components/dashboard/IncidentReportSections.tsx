"use client";

import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { DatePicker } from "@/components/ui/DatePicker";
import { TimePicker } from "@/components/ui/TimePicker";
import { FormFieldControl } from "@/components/ui/FormFieldControl";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { CO_KHONG_OPTIONS, NOTIFICATION_FIELDS } from "@/constants";
import { todayStr } from "@/utils";
import type { IncidentFormValues, LookupData, SelectOption } from "@/types";

interface SectionBaseProps {
  register: UseFormRegister<IncidentFormValues>;
  control: Control<IncidentFormValues>;
  errors: FieldErrors<IncidentFormValues>;
  canEdit: boolean;
}

export function ReportHeaderSection({
  register,
  control,
  errors,
  canEdit,
  isNew,
  lookupData,
  loaiSuCoOptions,
}: SectionBaseProps & {
  isNew: boolean;
  lookupData: LookupData;
  loaiSuCoOptions: SelectOption[];
}) {
  return (
    <div className="ql-form-header-line">
      <div className="ql-form-header-field col-span-3">
        <span className="ql-field-label">Mã sự cố:</span>
        <input
          type="text"
          {...register("sosuco")}
          readOnly
          placeholder={isNew ? "..." : ""}
          className="w-full font-bold bg-primary-light border border-[rgba(220,38,38,0.2)] text-primary-dark"
        />
      </div>

      <div className="ql-form-header-field col-span-5">
        <span className="ql-field-label">Ngày lập:</span>
        <div className="flex gap-1.5 items-center flex-1">
          <Controller
            name="ngayLapDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                value={field.value}
                onChange={field.onChange}
                max={todayStr()}
                readOnly={!canEdit}
                disabled={!canEdit}
                className={`w-full bg-primary-light border border-[rgba(220,38,38,0.15)] ${isNew || canEdit ? "bg-white!" : ""}`}
              />
            )}
          />
          <Controller
            name="ngayLapTime"
            control={control}
            render={({ field }) => (
              <TimePicker
                value={field.value}
                onChange={field.onChange}
                disabled={!canEdit}
                className="bg-primary-light border-[rgba(220,38,38,0.15)]"
              />
            )}
          />
        </div>
      </div>

      <div className="ql-form-header-field col-span-4">
        <span className="ql-field-label">Hình thức:</span>
        <select
          {...register("mahinhthuc")}
          disabled={!canEdit}
          className="w-full"
        >
          {lookupData.hinhThuc.map((o) => (
            <option key={o.mahinhthuc} value={o.mahinhthuc.toString()}>
              {o.tenhinhthuc}
            </option>
          ))}
        </select>
      </div>

      <div className="ql-form-header-field col-span-12">
        <span className="ql-field-label">
          Loại sự cố <span className="text-red-500 font-bold">*</span>:
        </span>
        <FormFieldControl error={errors.maloaiscyk}>
          <Controller
            name="maloaiscyk"
            control={control}
            rules={{ required: "Vui lòng chọn loại sự cố" }}
            render={({ field }) => (
              <SearchableSelect
                value={field.value}
                onChange={field.onChange}
                options={loaiSuCoOptions}
                disabled={!canEdit}
                error={!!errors.maloaiscyk}
                placeholder="-- Chọn loại sự cố --"
              />
            )}
          />
        </FormFieldControl>
      </div>
    </div>
  );
}

export function PatientInfoSection({
  register,
  control,
  errors,
  canEdit,
  lookupData,
  phongOptions,
  doiTuongScOptions,
}: SectionBaseProps & {
  lookupData: LookupData;
  phongOptions: SelectOption[];
  doiTuongScOptions: SelectOption[];
}) {
  return (
    <div className="ql-form-section">
      <div className="ql-form-section-header">
        <span>THÔNG TIN NGƯỜI BỆNH</span>
      </div>
      <div className="ql-form-section-body">
        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-3">
            <div className="ql-field">
              <span className="ql-field-label w-15">Mã KCB:</span>
              <div className="ql-field-control">
                <FormFieldControl error={errors.makcb}>
                  <input
                    type="text"
                    {...register("makcb")}
                    readOnly={!canEdit}
                    className={errors.makcb ? "ql-input-error" : ""}
                  />
                </FormFieldControl>
              </div>
            </div>
          </div>
          <div className="col-span-4">
            <div className="ql-field">
              <span className="ql-field-label w-17.5">Họ và tên:</span>
              <div className="ql-field-control">
                <FormFieldControl error={errors.hoten}>
                  <input
                    type="text"
                    {...register("hoten")}
                    readOnly={!canEdit}
                    className={errors.hoten ? "ql-input-error" : ""}
                  />
                </FormFieldControl>
              </div>
            </div>
          </div>
          <div className="col-span-5">
            <div className="ql-field">
              <span className="ql-field-label w-20">Khoa/phòng:</span>
              <div className="ql-field-control">
                <FormFieldControl error={errors.maphong}>
                  <Controller
                    name="maphong"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        value={field.value}
                        onChange={field.onChange}
                        options={phongOptions}
                        disabled={!canEdit}
                        error={!!errors.maphong}
                        placeholder="-- Chọn khoa/phòng --"
                      />
                    )}
                  />
                </FormFieldControl>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-3">
            <div className="ql-field">
              <span className="ql-field-label w-15">Ngày sinh:</span>
              <div className="ql-field-control">
                <FormFieldControl error={errors.ngaysinh}>
                  <Controller
                    name="ngaysinh"
                    control={control}
                    render={({ field }) => (
                      <DatePicker
                        value={field.value}
                        onChange={field.onChange}
                        readOnly={!canEdit}
                        disabled={!canEdit}
                        error={!!errors.ngaysinh}
                        placeholder="dd/mm/yyyy"
                        className="w-full"
                      />
                    )}
                  />
                </FormFieldControl>
              </div>
            </div>
          </div>
          <div className="col-span-4">
            <div className="ql-field">
              <span className="ql-field-label w-17.5">Số bệnh án:</span>
              <div className="ql-field-control">
                <FormFieldControl error={errors.sobenhan}>
                  <input
                    type="text"
                    {...register("sobenhan")}
                    readOnly={!canEdit}
                    className={errors.sobenhan ? "ql-input-error" : ""}
                  />
                </FormFieldControl>
              </div>
            </div>
          </div>
          <div className="col-span-3">
            <div className="ql-field">
              <span className="ql-field-label w-20">Giới tính:</span>
              <div className="ql-field-control">
                <FormFieldControl error={errors.maphai}>
                  <select
                    {...register("maphai")}
                    disabled={!canEdit}
                    className={errors.maphai ? "ql-input-error" : ""}
                  >
                    {lookupData.phai.map((o) => (
                      <option key={o.maphai} value={o.maphai.toString()}>
                        {o.phai}
                      </option>
                    ))}
                  </select>
                </FormFieldControl>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-3">
            <div className="ql-field">
              <span className="ql-field-label w-15">Đối tượng:</span>
              <div className="ql-field-control">
                <FormFieldControl error={errors.madoituongsc}>
                  <Controller
                    name="madoituongsc"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        value={field.value}
                        onChange={field.onChange}
                        options={doiTuongScOptions}
                        disabled={!canEdit}
                        error={!!errors.madoituongsc}
                        placeholder="-- Chọn đối tượng sự cố --"
                      />
                    )}
                  />
                </FormFieldControl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function IncidentLocationSection({
  register,
  control,
  errors,
  canEdit,
  phongXayRaSuCoOptions,
}: SectionBaseProps & {
  phongXayRaSuCoOptions: SelectOption[];
}) {
  return (
    <div className="ql-form-section">
      <div className="ql-form-section-header">
        <span>NƠI XẢY RA SỰ CỐ</span>
      </div>
      <div className="ql-form-section-body">
        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-4">
            <div className="ql-field">
              <span className="ql-field-label">Ngày sự cố:</span>
              <div className="ql-field-control ql-datetime-row">
                <Controller
                  name="ngaySuCoDate"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      value={field.value}
                      onChange={field.onChange}
                      max={todayStr()}
                      readOnly={!canEdit}
                      disabled={!canEdit}
                      className="flex-1"
                    />
                  )}
                />
                <Controller
                  name="ngaySuCoTime"
                  control={control}
                  render={({ field }) => (
                    <TimePicker
                      value={field.value}
                      onChange={field.onChange}
                      disabled={!canEdit}
                    />
                  )}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-8">
            <div className="ql-field">
              <span className="ql-field-label">
                Khoa/phòng <span className="text-red-500 font-bold">*</span>:
              </span>
              <div className="ql-field-control">
                <FormFieldControl error={errors.maphongnoi}>
                  <Controller
                    name="maphongnoi"
                    control={control}
                    rules={{
                      required: "Vui lòng chọn khoa/phòng nơi xảy ra sự cố",
                    }}
                    render={({ field }) => (
                      <SearchableSelect
                        value={field.value}
                        onChange={field.onChange}
                        options={phongXayRaSuCoOptions}
                        disabled={!canEdit}
                        error={!!errors.maphongnoi}
                        placeholder="-- Chọn khoa/phòng nơi xảy ra sự cố --"
                      />
                    )}
                  />
                </FormFieldControl>
              </div>
            </div>
          </div>
          <div className="col-span-4">
            <div className="ql-field">
              <span className="ql-field-label">Vị trí cụ thể:</span>
              <div className="ql-field-control">
                <input
                  type="text"
                  {...register("vitricuthe")}
                  readOnly={!canEdit}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-6">
            <div className="ql-field-label mb-1">
              Mô tả <span className="text-red-500 font-bold">*</span>:
            </div>
            <div className="ql-field-control">
              <FormFieldControl error={errors.mota}>
                <textarea
                  rows={5}
                  {...register("mota", {
                    required: "Vui lòng nhập mô tả sự cố",
                  })}
                  readOnly={!canEdit}
                  className={errors.mota ? "ql-input-error" : ""}
                />
              </FormFieldControl>
            </div>
          </div>
          <div className="col-span-6">
            <div className="ql-field-label mb-1">
              Đề xuất giải pháp{" "}
              <span className="text-red-500 font-bold">*</span>:
            </div>
            <div className="ql-field-control">
              <FormFieldControl error={errors.giaiphapdexuat}>
                <textarea
                  rows={5}
                  {...register("giaiphapdexuat", {
                    required: "Vui lòng nhập đề xuất giải pháp",
                  })}
                  readOnly={!canEdit}
                  className={errors.giaiphapdexuat ? "ql-input-error" : ""}
                />
              </FormFieldControl>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-12">
            <div className="ql-field-label mb-1">
              Xử lý ban đầu <span className="text-red-500 font-bold">*</span>:
            </div>
            <div className="ql-field-control">
              <FormFieldControl error={errors.xulybandau}>
                <textarea
                  rows={4}
                  {...register("xulybandau", {
                    required: "Vui lòng nhập xử lý ban đầu",
                  })}
                  readOnly={!canEdit}
                  className={errors.xulybandau ? "ql-input-error" : ""}
                />
              </FormFieldControl>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-12">
            <div className="ql-field">
              <span className="ql-field-label w-27.5">Nguyên nhân gốc:</span>
              <div className="ql-field-control">
                <input
                  type="text"
                  {...register("nguyennhangoc")}
                  readOnly={!canEdit}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12">
            <div className="ql-field">
              <span className="ql-field-label w-57.2">
                Giải pháp tránh lặp lại sai sót, sự cố:
              </span>
              <div className="ql-field-control">
                <input
                  type="text"
                  {...register("giaiphaptranhlaplai")}
                  readOnly={!canEdit}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function NotificationReporterSection({
  register,
  errors,
  canEdit,
  lookupData,
}: Omit<SectionBaseProps, "control"> & {
  lookupData: LookupData;
}) {
  return (
    <div className="ql-form-section mb-0">
      <div className="ql-form-section-header">
        <span>THÔNG BÁO &amp; XÁC NHẬN</span>
      </div>
      <div className="ql-form-section-body">
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-7 flex flex-col gap-3">
            {NOTIFICATION_FIELDS.map(({ name, label }) => (
              <div key={name} className="ql-field">
                <span className="ql-field-label w-85 text-xs">{label}</span>
                <div className="ql-field-control">
                  <select {...register(name)} disabled={!canEdit}>
                    {CO_KHONG_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}

            <div className="ql-field">
              <span className="ql-field-label w-85 text-xs">
                Phân loại ban đầu về sự cố{" "}
                <span className="text-red-500 font-bold">*</span>:
              </span>
              <div className="ql-field-control">
                <FormFieldControl error={errors.phanloaibandau}>
                  <select
                    {...register("phanloaibandau", {
                      required: "Vui lòng chọn phân loại ban đầu về sự cố",
                    })}
                    disabled={!canEdit}
                    className={errors.phanloaibandau ? "ql-input-error" : ""}
                  >
                    {lookupData.phanLoaiBanDau?.map((o) => (
                      <option
                        key={o.maphanloai}
                        value={o.maphanloai.toString()}
                      >
                        {o.tenphanloai}
                      </option>
                    ))}
                  </select>
                </FormFieldControl>
              </div>
            </div>

            <div className="ql-field">
              <span className="ql-field-label w-85 text-xs">
                Đánh giá ban đầu về mức độ ảnh hưởng của sự cố{" "}
                <span className="text-red-500 font-bold">*</span>:
              </span>
              <div className="ql-field-control">
                <FormFieldControl error={errors.danhgiabandau}>
                  <select
                    {...register("danhgiabandau", {
                      required:
                        "Vui lòng chọn đánh giá ban đầu về mức độ ảnh hưởng",
                    })}
                    disabled={!canEdit}
                    className={errors.danhgiabandau ? "ql-input-error" : ""}
                  >
                    {lookupData.danhGiaBanDau?.map((o) => (
                      <option key={o.madanhgia} value={o.madanhgia.toString()}>
                        {o.tendanhgia}
                      </option>
                    ))}
                  </select>
                </FormFieldControl>
              </div>
            </div>
          </div>

          <div className="col-span-5 bg-slate-50 p-4 border border-slate-200 rounded-xl flex flex-col gap-3">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">
              Người báo cáo
            </div>

            <div className="ql-field">
              <span className="ql-field-label w-15">Họ tên:</span>
              <div className="ql-field-control">
                <input
                  type="text"
                  {...register("hotennguoibaocao")}
                  readOnly={!canEdit}
                />
              </div>
            </div>

            <div className="ql-field">
              <span className="ql-field-label w-15">SĐT:</span>
              <div className="ql-field-control">
                <input
                  type="text"
                  {...register("dienthoainguoibaocao")}
                  readOnly={!canEdit}
                />
              </div>
            </div>

            <div className="ql-field">
              <span className="ql-field-label w-15">Email:</span>
              <div className="ql-field-control">
                <input
                  type="text"
                  {...register("emailnguoibaocao")}
                  readOnly={!canEdit}
                />
              </div>
            </div>

            <div className="ql-field">
              <span className="ql-field-label w-20">Chứng kiến 1:</span>
              <div className="ql-field-control">
                <input
                  type="text"
                  {...register("chungkien1")}
                  readOnly={!canEdit}
                />
              </div>
            </div>

            <div className="ql-field">
              <span className="ql-field-label w-20">Chứng kiến 2:</span>
              <div className="ql-field-control">
                <input
                  type="text"
                  {...register("chungkien2")}
                  readOnly={!canEdit}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
