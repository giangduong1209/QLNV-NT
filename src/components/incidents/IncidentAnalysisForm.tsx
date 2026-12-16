"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "@/store/use-toast-store";
import { useEditModeStore } from "@/store/use-edit-mode-store";
import { saveAnalysisIncident } from "@/actions/incidents";
import type { LookupData, SuCoDetail, ConfirmForm } from "@/types";
import {
  toDate,
  toNullableString,
  checkIsAdmin,
  buildPhongSelectOptions,
  buildTonThuongOptions,
  buildTonThuongToChucOptions,
} from "@/utils";
import { CAUSES_LEFT_DEFAULT, CAUSES_RIGHT_DEFAULT } from "@/constants";
import {
  buildDefaultValues,
  buildCauseItemsFromLookup,
} from "./incidents.helpers";
import {
  IncidentSummarySection,
  CauseAnalysisSection,
  ExpertEvaluationSection,
} from "./IncidentAnalysisSections";

interface IncidentAnalysisFormProps {
  initialData: SuCoDetail | null;
  lookupData: LookupData;
  userRole?: string;
}

export function IncidentAnalysisForm({
  initialData,
  lookupData,
  userRole,
}: IncidentAnalysisFormProps) {
  const router = useRouter();
  const isEditing = useEditModeStore((state) => state.isEditing);
  const setIsEditing = useEditModeStore((state) => state.setIsEditing);
  const setActiveIncident = useEditModeStore(
    (state) => state.setActiveIncident,
  );
  const setSubmittingAction = useEditModeStore(
    (state) => state.setSubmittingAction,
  );
  const [isSaving, setIsSaving] = useState(false);

  const suco = initialData?.sucoykhoa;
  const phanTich = initialData?.phantichsuco;

  const { control, register, reset, handleSubmit } = useForm<ConfirmForm>({
    defaultValues: buildDefaultValues(suco, phanTich),
  });

  const phongOptions = useMemo(
    () => buildPhongSelectOptions(lookupData),
    [lookupData],
  );

  const tonThuongNC1Options = useMemo(
    () => buildTonThuongOptions(lookupData, "NC1"),
    [lookupData],
  );

  const tonThuongNC2Options = useMemo(
    () => buildTonThuongOptions(lookupData, "NC2"),
    [lookupData],
  );

  const tonThuongNC3Options = useMemo(
    () => buildTonThuongOptions(lookupData, "NC3"),
    [lookupData],
  );

  const tonThuongToChucOptions = useMemo(
    () => buildTonThuongToChucOptions(lookupData),
    [lookupData],
  );

  const causesLeft = useMemo(
    () => buildCauseItemsFromLookup(CAUSES_LEFT_DEFAULT, lookupData),
    [lookupData],
  );

  const causesRight = useMemo(
    () => buildCauseItemsFromLookup(CAUSES_RIGHT_DEFAULT, lookupData),
    [lookupData],
  );

  useEffect(() => {
    reset(buildDefaultValues(suco, phanTich));
    setIsEditing(false);
  }, [initialData, reset, suco, phanTich, setIsEditing]);

  const daPhanTich = !!phanTich;
  const daDuyet = !!phanTich?.duyet;
  const isAdmin = checkIsAdmin(userRole);

  useEffect(() => {
    if (suco) {
      setActiveIncident({
        masuco: suco.masuco,
        ngaysuco: suco.ngaysuco,
        maphong: suco.maphong,
        daPhanTich,
        daDuyet,
      });
    } else {
      setActiveIncident(null);
    }

    return () => {
      setIsEditing(false);
      setActiveIncident(null);
    };
  }, [suco, daPhanTich, daDuyet, setIsEditing, setActiveIncident]);

  const canEditExpert = Boolean(suco) && isAdmin && (!daPhanTich || isEditing);

  const onSubmit = useCallback(
    async (values: ConfirmForm, isApprove?: boolean) => {
      if (!suco?.masuco) {
        toast.error("Vui lòng chọn một sự cố để thực hiện phân tích/duyệt.");
        return;
      }

      if (!values.pt_ngayDate || !values.pt_ngayDate.trim()) {
        toast.error("Vui lòng chọn Ngày phân tích!");
        return;
      }

      const ptNgay = toDate(values.pt_ngayDate, values.pt_ngayTime);
      const now = new Date();

      if (ptNgay && ptNgay > now) {
        toast.error(
          "Ngày phân tích không được vượt quá thời gian và ngày hiện tại!",
        );
        return;
      }

      setSubmittingAction(isApprove ? "approve" : "save");
      setIsSaving(true);

      const payload = {
        ngay: ptNgay,
        mota: toNullableString(values.pt_mota),
        kythuat: toNullableString(values.kythuat),
        nhiemkhuan: toNullableString(values.nhiemkhuan),
        thuoc: toNullableString(values.thuoc),
        mau: toNullableString(values.mau),
        thietbiyte: toNullableString(values.thietbiyte),
        hanhvi: toNullableString(values.hanhvi),
        tainan: toNullableString(values.tainan),
        hatang: toNullableString(values.hatang),
        nguonluc: toNullableString(values.nguonluc),
        tailieu: toNullableString(values.tailieu),
        ptkhac: toNullableString(values.ptkhac),
        ylenh: toNullableString(values.ylenh),
        nnnnhanvien: toNullableString(values.nnnnhanvien),
        nnnnguoibenh: toNullableString(values.nnnnguoibenh),
        nnnmoitruong: toNullableString(values.nnnmoitruong),
        nnntochuc: toNullableString(values.nnntochuc),
        nnnbenngoai: toNullableString(values.nnnbenngoai),
        nnnkhac: toNullableString(
          values.nnnkhac ? "Các yếu tố không đề cập trong mục từ 1 đến 5" : "",
        ),
        khacphucsuco: toNullableString(values.khacphucsuco),
        dexuat: toNullableString(values.dexuat),
        chuyengiadanhgia: toNullableString(values.chuyengiadanhgia),
        cgthaoluan: toNullableString(values.cgthaoluan),
        phuhop: toNullableString(values.phuhop),
        khuyencao: toNullableString(values.khuyencao),
        tt_NC0: values.tt_NC0,
        tt_NC1: toNullableString(values.tt_NC1),
        tt_NC2: toNullableString(values.tt_NC2),
        tt_NC3: toNullableString(values.tt_NC3),
        tttochuc: toNullableString(values.tttochuc),
      };

      const result = await saveAnalysisIncident(
        suco.masuco,
        payload,
        isApprove,
      );

      setIsSaving(false);
      setSubmittingAction(null);

      if (result.success) {
        toast.success(
          isApprove
            ? "Duyệt thông tin sự cố thành công!"
            : "Lưu kết quả phân tích sự cố thành công!",
        );
        setIsEditing(false);
        router.refresh();
      } else {
        toast.error(
          result.error ?? "Thao tác không thành công. Vui lòng thử lại!",
        );
      }
    },
    [suco, setIsEditing, setSubmittingAction, router],
  );

  const onError = useCallback(() => {
    toast.error("Vui lòng kiểm tra và nhập đầy đủ các thông tin bắt buộc!");
  }, []);

  return (
    <form
      id="incident-analysis-form"
      onSubmit={(e) => {
        const submitter = (e.nativeEvent as SubmitEvent)
          .submitter as HTMLButtonElement | null;
        const isApprove = submitter?.value === "approve";
        handleSubmit((values) => onSubmit(values, isApprove), onError)(e);
      }}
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

      <IncidentSummarySection
        register={register}
        control={control}
        phongOptions={phongOptions}
      />

      <CauseAnalysisSection
        register={register}
        control={control}
        canEditExpert={canEditExpert}
        daPhanTich={daPhanTich}
        causesLeft={causesLeft}
        causesRight={causesRight}
      />

      <ExpertEvaluationSection
        register={register}
        canEditExpert={canEditExpert}
        daDuyet={daDuyet}
        tonThuongNC1Options={tonThuongNC1Options}
        tonThuongNC2Options={tonThuongNC2Options}
        tonThuongNC3Options={tonThuongNC3Options}
        tonThuongToChucOptions={tonThuongToChucOptions}
      />
    </form>
  );
}
