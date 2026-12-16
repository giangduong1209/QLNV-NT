"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "@/store/use-toast-store";
import { useEditModeStore } from "@/store/use-edit-mode-store";
import { saveIncident, getPreviewSoSuCo } from "@/actions/incidents";
import type { SuCoDetail, IncidentFormValues, LookupData } from "@/types";
import {
  toDate,
  todayStr,
  buildPhongSelectOptions,
  buildDoiTuongScOptions,
} from "@/utils";
import { buildDefaultValues, buildSavePayload } from "./dashboard.helpers";
import {
  ReportHeaderSection,
  PatientInfoSection,
  IncidentLocationSection,
  NotificationReporterSection,
} from "./IncidentReportSections";

interface IncidentReportFormProps {
  initialData: SuCoDetail | null;
  lookupData: LookupData;
  isNew: boolean;
}

export function IncidentReportForm({
  initialData,
  lookupData,
  isNew,
}: IncidentReportFormProps) {
  const router = useRouter();

  const isEditing = useEditModeStore((state) => state.isEditing);
  const setIsEditing = useEditModeStore((state) => state.setIsEditing);
  const setActiveIncident = useEditModeStore(
    (state) => state.setActiveIncident,
  );
  const setSubmittingAction = useEditModeStore(
    (state) => state.setSubmittingAction,
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<IncidentFormValues>({
    defaultValues: buildDefaultValues(initialData, lookupData, "", ""),
    mode: "onTouched",
  });

  const canEdit = isNew || isEditing;
  const [isSaving, setIsSaving] = useState(false);

  const loaiSuCoOptions = useMemo(
    () =>
      lookupData.loaiSuCo.map((item) => ({
        value: item.maloaiscyk.toString(),
        label: item.tenloaiscyk ?? "",
      })),
    [lookupData.loaiSuCo],
  );

  const phongOptions = useMemo(
    () => buildPhongSelectOptions(lookupData),
    [lookupData],
  );

  const doiTuongScOptions = useMemo(
    () => buildDoiTuongScOptions(lookupData),
    [lookupData],
  );

  const onSubmit = useCallback(
    async (values: IncidentFormValues) => {
      const now = new Date();

      const ngayLap = toDate(values.ngayLapDate, values.ngayLapTime);
      if (ngayLap && ngayLap > now) {
        toast.error("Ngày lập không được vượt quá thời gian và ngày hiện tại!");
        return;
      }

      const ngaySuCo = toDate(values.ngaySuCoDate, values.ngaySuCoTime);
      if (ngaySuCo && ngaySuCo > now) {
        toast.error(
          "Ngày sự cố không được vượt quá thời gian và ngày hiện tại!",
        );
        return;
      }

      setIsSaving(true);
      setSubmittingAction("save");

      const masuco = initialData?.sucoykhoa?.masuco ?? null;
      const result = await saveIncident(masuco, buildSavePayload(values));

      setIsSaving(false);
      setSubmittingAction(null);

      if (result.success && result.data?.masuco) {
        toast.success("Lưu thông tin sự cố thành công!");
        setIsEditing(false);
        router.push(`/incidents?masuco=${result.data.masuco}`);
      } else {
        toast.error(result.error ?? "Lưu không thành công. Vui lòng thử lại.");
      }
    },
    [initialData, router, setIsEditing, setSubmittingAction],
  );

  const onError = useCallback(() => {
    toast.error("Vui lòng kiểm tra và nhập đầy đủ các thông tin bắt buộc!");
  }, []);

  useEffect(() => {
    if (initialData?.sucoykhoa) {
      setActiveIncident({
        masuco: initialData.sucoykhoa.masuco,
        ngaysuco: initialData.sucoykhoa.ngaysuco,
        maphong: initialData.sucoykhoa.maphong,
        daPhanTich: Boolean(initialData.phantichsuco),
        daDuyet: Boolean(initialData.phantichsuco?.duyet),
      });
    } else {
      setActiveIncident(null);
    }

    return () => {
      setActiveIncident(null);
    };
  }, [initialData, setActiveIncident]);

  useEffect(() => {
    const date = todayStr();
    const pad = (n: number) => String(n).padStart(2, "0");
    const now = new Date();
    const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

    reset(buildDefaultValues(initialData, lookupData, date, time));
    setIsEditing(isNew);

    if (isNew) {
      getPreviewSoSuCo().then((res) => {
        if (res.success && res.data?.sosuco) {
          setValue("sosuco", res.data.sosuco);
        }
      });
    }

    return () => {
      setIsEditing(false);
    };
  }, [initialData, lookupData, isNew, reset, setValue, setIsEditing]);

  return (
    <form
      id="incident-report-form"
      onSubmit={handleSubmit(onSubmit, onError)}
      className="ql-form-container"
    >
      {isSaving && (
        <div className="mb-3 px-4 py-2.5 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm flex items-center gap-2">
          <svg
            className="w-4 h-4 animate-spin text-blue-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 4v1m0 14v1m8-8h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707"
            />
          </svg>
          Đang lưu dữ liệu...
        </div>
      )}

      <ReportHeaderSection
        register={register}
        control={control}
        errors={errors}
        canEdit={canEdit}
        isNew={isNew}
        lookupData={lookupData}
        loaiSuCoOptions={loaiSuCoOptions}
      />

      <PatientInfoSection
        register={register}
        control={control}
        errors={errors}
        canEdit={canEdit}
        lookupData={lookupData}
        phongOptions={phongOptions}
        doiTuongScOptions={doiTuongScOptions}
      />

      <IncidentLocationSection
        register={register}
        control={control}
        errors={errors}
        canEdit={canEdit}
        phongXayRaSuCoOptions={phongOptions}
      />

      <NotificationReporterSection
        register={register}
        errors={errors}
        canEdit={canEdit}
        lookupData={lookupData}
      />
    </form>
  );
}
