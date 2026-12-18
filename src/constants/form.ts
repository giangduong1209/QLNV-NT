// Form Field & Select Option Constants

export const YES_NO_UNKNOWN_LABELS = {
  "0": "Không",
  "1": "Có",
  "2": "Không ghi nhận",
} as const;

export const CO_KHONG_OPTIONS = [
  { value: "1", label: YES_NO_UNKNOWN_LABELS["1"] },
  { value: "0", label: YES_NO_UNKNOWN_LABELS["0"] },
  { value: "2", label: YES_NO_UNKNOWN_LABELS["2"] },
];

export const NOTIFICATION_FIELDS = [
  {
    name: "thongbaobacsy" as const,
    label: "Thông báo cho Bác sĩ điều trị/người có trách nhiệm:",
  },
  {
    name: "thongbaonguoinha" as const,
    label: "Thông báo cho người nhà/người bảo hộ:",
  },
  {
    name: "ghinhan" as const,
    label: "Ghi nhận vào hồ sơ bệnh án/giấy tờ liên quan:",
  },
  {
    name: "thongbaonguoibenh" as const,
    label: "Thông báo cho người bệnh:",
  },
] as const;
