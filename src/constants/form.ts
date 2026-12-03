// Form Field & Select Option Constants

export const CO_KHONG_OPTIONS = [
  { value: "1", label: "Có" },
  { value: "0", label: "Không" },
  { value: "2", label: "Không ghi nhận" },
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
