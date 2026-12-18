import { ANALYSIS_FIELD_LABELS } from "@/constants";

/**
 * Chuyển đổi giá trị sang string (null/undefined -> "")
 */
export const safeToString = (inputValue: unknown): string =>
  inputValue != null ? String(inputValue) : "";

/**
 * Parse chuỗi sang number (rỗng/invalid -> null)
 */
export const safeParseInt = (
  rawInput: string | null | undefined,
): number | null => (rawInput ? parseInt(rawInput, 10) : null);

/**
 * Trả về string đã trim hoặc null nếu rỗng
 */
export const toNullableString = (
  rawInput: string | null | undefined,
): string | null =>
  rawInput && rawInput.trim() !== "" ? rawInput.trim() : null;

/**
 * Chuẩn hóa giá trị Có/Không/Không ghi nhận sang mã option ("1" | "0" | "2" | "")
 * Hỗ trợ tương thích cả dữ liệu cũ dạng boolean / "true" / "false" / "Có" / "Không"
 */
export function normalizeYesNoOption(
  optionValue: boolean | string | null | undefined,
): string {
  if (optionValue === null || optionValue === undefined) return "";
  if (optionValue === true) return "1";
  if (optionValue === false) return "0";

  const trimmed = String(optionValue).trim();
  if (trimmed === "1" || trimmed === "true" || trimmed === "Có") return "1";
  if (trimmed === "0" || trimmed === "false" || trimmed === "Không") return "0";
  if (trimmed === "2" || trimmed === "Không ghi nhận") return "2";
  return "";
}

/**
 * Tách chuỗi ID phân cách bởi dấu phẩy thành mảng string ID đã trim
 */
export function parseCommaSeparatedIds(
  valueString: string | null | undefined,
): string[] {
  if (!valueString) return [];
  return valueString
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
}

/**
 * Kiểm tra người dùng có quyền Admin hay không (không phân biệt hoa/thường hay khoảng trắng)
 */
export function checkIsAdmin(role: string | null | undefined): boolean {
  if (!role) return false;
  const normalized = String(role).trim().toLowerCase();
  return (
    normalized === "admin" ||
    normalized === "quantri" ||
    normalized === "quan_tri" ||
    normalized === "administrator" ||
    normalized === "qt" ||
    normalized === "1"
  );
}

/**
 * Sinh ngẫu nhiên Mã sự cố theo format SC + YYMMDD + 3 số ngẫu nhiên
 */
export function generateRandomIncidentCodeParts(
  targetDate: Date = new Date(),
): {
  sosuco: string;
  masuco: number;
} {
  const yearSuffix = targetDate.getFullYear().toString().slice(-2);
  const monthPadded = String(targetDate.getMonth() + 1).padStart(2, "0");
  const dayPadded = String(targetDate.getDate()).padStart(2, "0");
  const formattedDatePrefix = `${yearSuffix}${monthPadded}${dayPadded}`;

  const randomSequenceSuffix = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, "0");

  const sosuco = `SC${formattedDatePrefix}${randomSequenceSuffix}`;
  const masuco = parseInt(`${formattedDatePrefix}${randomSequenceSuffix}`, 10);

  return { sosuco, masuco };
}

// Hàm tiện ích tra cứu nhãn dùng chung
export function getAnalysisLabel(
  field: keyof typeof ANALYSIS_FIELD_LABELS,
  value?: string | null,
  fallback = "—",
): string {
  if (!value) return fallback;
  const key = String(value).trim();
  return (ANALYSIS_FIELD_LABELS[field] as Record<string, string>)[key] ?? key;
}
