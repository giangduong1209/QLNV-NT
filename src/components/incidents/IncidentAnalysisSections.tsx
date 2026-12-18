"use client";

import {
  Controller,
  type Control,
  type UseFormRegister,
} from "react-hook-form";
import { DatePicker } from "@/components/ui/DatePicker";
import { TimePicker } from "@/components/ui/TimePicker";
import { MultiSelect } from "@/components/ui/MultiSelect";
import { CGTHAOLUAN_OPTIONS, INJURY_FIELDS } from "@/constants";
import { todayStr } from "@/utils";
import type { ConfirmForm, SelectOption } from "@/types";
import type { ResolvedCauseItem } from "./incidents.helpers";

function CauseRow({
  causeItem,
  control,
  disabled,
}: {
  causeItem: ResolvedCauseItem;
  control: Control<ConfirmForm>;
  disabled: boolean;
}) {
  return (
    <div className="flex items-center gap-2 mb-1.5 text-[13px]">
      <span className="flex-1 min-w-0 font-bold text-slate-800">
        {causeItem.causeLabel}
      </span>
      <Controller
        name={causeItem.causeKey as keyof ConfirmForm}
        control={control}
        render={({ field }) => {
          const selectedOptionValue = (field.value as string) || "";
          const isChecked = Boolean(
            selectedOptionValue && selectedOptionValue !== "0",
          );

          const handleCheckboxChange = (
            e: React.ChangeEvent<HTMLInputElement>,
          ) => {
            if (e.target.checked) {
              const defaultFirstId = String(causeItem.subItems[0]?.id || 1);
              field.onChange(defaultFirstId);
            } else {
              field.onChange("");
            }
          };

          return (
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={isChecked}
                onChange={handleCheckboxChange}
                disabled={disabled}
                className="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer disabled:opacity-50"
              />
              <MultiSelect
                value={selectedOptionValue}
                onChange={field.onChange}
                options={causeItem.subItems}
                totalMax={causeItem.maxOptionsCount}
                disabled={disabled}
              />
            </div>
          );
        }}
      />
    </div>
  );
}

export function IncidentSummarySection({
  register,
  control,
  phongOptions,
}: {
  register: UseFormRegister<ConfirmForm>;
  control: Control<ConfirmForm>;
  phongOptions: SelectOption[];
}) {
  return (
    <div className="ql-form-section">
      <div className="ql-form-section-body">
        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-3">
            <div className="ql-field">
              <span className="ql-field-label w-25">Mã sự cố:</span>
              <div className="ql-field-control">
                <div className="ql-field-control-wrapper">
                  <input type="text" {...register("sosuco")} readOnly />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-5">
            <div className="ql-field">
              <span className="ql-field-label w-25">Mô tả sự cố:</span>
              <div className="ql-field-control">
                <textarea rows={5} {...register("motasuco")} readOnly />
              </div>
            </div>
          </div>
          <div className="col-span-4">
            <div className="ql-field">
              <span className="ql-field-label w-20">Ngày sự cố:</span>
              <div className="ql-field-control ql-datetime-row">
                <Controller
                  name="ngaySuCoDate"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      value={field.value}
                      onChange={field.onChange}
                      readOnly
                      disabled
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
                      disabled
                    />
                  )}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-4">
            <div className="ql-field">
              <span className="ql-field-label w-25">Mã KCB:</span>{" "}
              <div className="ql-field-control">
                <input type="text" {...register("makcb")} readOnly />
              </div>
            </div>
          </div>
          <div className="col-span-8">
            <div className="ql-field">
              <span className="ql-field-label w-25">Họ và tên:</span>
              <div className="ql-field-control">
                <input type="text" {...register("hoten")} readOnly />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-4">
            <div className="ql-field">
              <span className="ql-field-label w-25">Khoa/phòng:</span>
              <div className="ql-field-control">
                <select {...register("maphong")} disabled>
                  {phongOptions.map((departmentOption) => (
                    <option
                      key={departmentOption.value}
                      value={departmentOption.value}
                    >
                      {departmentOption.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
          <div className="col-span-8">
            <div className="ql-field">
              <span className="ql-field-label w-25">Vị trí cụ thể:</span>
              <div className="ql-field-control">
                <input type="text" {...register("vitricuthe")} readOnly />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CauseAnalysisSection({
  register,
  control,
  canEditExpert,
  daPhanTich,
  causesLeft,
  causesRight,
}: {
  register: UseFormRegister<ConfirmForm>;
  control: Control<ConfirmForm>;
  canEditExpert: boolean;
  daPhanTich: boolean;
  causesLeft: ResolvedCauseItem[];
  causesRight: ResolvedCauseItem[];
}) {
  return (
    <div className="ql-form-section">
      <div className="ql-form-section-header">
        <span>PHÂN TÍCH SỰ CỐ</span>
        {daPhanTich && (
          <span className="text-xs font-normal text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
            ✓ Đã phân tích
          </span>
        )}
      </div>
      <div className="ql-form-section-body">
        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-6">
            <div className="ql-field">
              <span className="ql-field-label">
                Ngày phân tích:{" "}
                <span className="text-red-500 font-bold ml-0.5">*</span>
              </span>
              <div className="ql-field-control ql-datetime-row">
                <Controller
                  name="pt_ngayDate"
                  control={control}
                  render={({ field }) => (
                    <DatePicker
                      value={field.value}
                      onChange={field.onChange}
                      max={todayStr()}
                      disabled={!canEditExpert}
                      readOnly={!canEditExpert}
                      className="flex-1"
                    />
                  )}
                />
                <Controller
                  name="pt_ngayTime"
                  control={control}
                  render={({ field }) => (
                    <TimePicker
                      value={field.value}
                      onChange={field.onChange}
                      disabled={!canEditExpert}
                    />
                  )}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-6">
            <div className="ql-field-label">Mô tả:</div>
            <div className="ql-field-control">
              <textarea
                rows={5}
                {...register("pt_mota")}
                disabled={!canEditExpert}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-2">
          <div className="col-span-6">
            {causesLeft.map((causeItem) => (
              <CauseRow
                key={causeItem.causeKey}
                causeItem={causeItem}
                control={control}
                disabled={!canEditExpert}
              />
            ))}
            <div className="ql-field">
              <span className="ql-field-label w-10 font-bold">Khác:</span>
              <div className="ql-field-control">
                <input
                  type="text"
                  {...register("ptkhac")}
                  disabled={!canEditExpert}
                />
              </div>
            </div>
          </div>

          <div className="col-span-6">
            <div className="ql-field mb-2">
              <span className="ql-field-label w-10 font-bold">Y lệnh:</span>
              <div className="ql-field-control">
                <textarea
                  rows={3}
                  {...register("ylenh")}
                  disabled={!canEditExpert}
                />
              </div>
            </div>

            {causesRight.map((causeItem) => (
              <CauseRow
                key={causeItem.causeKey}
                causeItem={causeItem}
                control={control}
                disabled={!canEditExpert}
              />
            ))}

            <div className="ql-field mb-2">
              <span className="ql-field-label w-10 font-bold">Khác:</span>
              <div className="ql-field-control">
                <input
                  type="checkbox"
                  {...register("nnnkhac")}
                  disabled={!canEditExpert}
                />

                <span className="text-[13px] ml-2">
                  Các yếu tố không đề cập trong mục từ 1 đến 5
                </span>
              </div>
            </div>

            <div>
              <span className="ql-field-label font-bold">Khắc phục sự cố</span>
              <div className="ql-field-control">
                <textarea
                  rows={3}
                  {...register("khacphucsuco")}
                  disabled={!canEditExpert}
                />
              </div>
            </div>
            <div className="mt-2">
              <div className="ql-field-label font-bold">
                Đề xuất khuyến cáo
              </div>
              <div className="ql-field-control">
                <textarea
                  rows={3}
                  {...register("dexuat")}
                  disabled={!canEditExpert}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ExpertEvaluationSection({
  register,
  canEditExpert,
  daDuyet,
  tonThuongNC1Options,
  tonThuongNC2Options,
  tonThuongNC3Options,
  tonThuongToChucOptions,
}: {
  register: UseFormRegister<ConfirmForm>;
  canEditExpert: boolean;
  daDuyet: boolean;
  tonThuongNC1Options: SelectOption[];
  tonThuongNC2Options: SelectOption[];
  tonThuongNC3Options: SelectOption[];
  tonThuongToChucOptions: SelectOption[];
}) {
  return (
    <div className="ql-form-section mt-6">
      <div className="ql-form-section-header">
        <span>ĐÁNH GIÁ CỦA CHUYÊN GIA</span>
        {daDuyet && (
          <span className="text-xs font-normal text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
            ✓ Đã duyệt
          </span>
        )}
      </div>
      <div className="ql-form-section-body">
        <div className="grid grid-cols-12 gap-4 my-6">
          <div className="col-span-12">
            <div className="ql-field">
              <div className="ql-field-label w-47.5 font-bold">
                Đánh giá của chuyên gia:
              </div>
              <div className="ql-field-control">
                <textarea
                  rows={5}
                  {...register("chuyengiadanhgia")}
                  disabled={!canEditExpert}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-8">
            <div className="ql-field">
              <span className="ql-field-label font-bold">
                Đã thảo luận đưa ra khuyến cáo:
              </span>
              <div className="ql-field-control">
                <select {...register("cgthaoluan")} disabled={!canEditExpert}>
                  <option value="">-- Chọn --</option>
                  {CGTHAOLUAN_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-8">
            <div className="ql-field">
              <span className="ql-field-label w-47.5 font-bold">
                Phù hợp với các khuyến cáo:
              </span>
              <div className="ql-field-control">
                <select {...register("phuhop")} disabled={!canEditExpert}>
                  <option value="">-- Chọn --</option>
                  {CGTHAOLUAN_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-8">
            <div className="ql-field">
              <span className="ql-field-label w-47.5 font-bold">
                Cụ thể khuyến cáo:
              </span>
              <div className="ql-field-control">
                <input
                  type="text"
                  {...register("khuyencao")}
                  disabled={!canEditExpert}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-4 mb-4">
          <div className="col-span-12">
            <div className="ql-field">
              <div className="ql-field-label w-47.5 font-bold">
                Tổn thương trên người bệnh:
              </div>
              <div className="ql-field-control">
                <input
                  type="checkbox"
                  {...register("tt_NC0")}
                  disabled={!canEditExpert}
                  className="disabled:opacity-50 cursor-pointer"
                />
                <span className="text-[13px] ml-2">Chưa xảy ra NC0(A)</span>
              </div>
            </div>
          </div>
        </div>

        {INJURY_FIELDS.map(({ field, label }) => {
          const options =
            field === "tt_NC1"
              ? tonThuongNC1Options
              : field === "tt_NC2"
                ? tonThuongNC2Options
                : field === "tt_NC3"
                  ? tonThuongNC3Options
                  : tonThuongToChucOptions;

          return (
            <div key={field} className="grid grid-cols-12 gap-4 mb-4">
              <div className="col-span-8">
                <div className="ql-field">
                  <span className="ql-field-label w-47.5 font-bold">
                    {label}
                  </span>
                  <div className="ql-field-control">
                    <select {...register(field)} disabled={!canEditExpert}>
                      <option value="">-- Chọn --</option>
                      {options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
