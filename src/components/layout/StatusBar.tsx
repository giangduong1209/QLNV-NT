"use client";

import { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEditMode } from "@/store/use-edit-mode-store";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { deleteIncident } from "@/actions/incidents";
import { checkIsAdmin, todayStr } from "@/utils";
import { FILTER_STORAGE_KEY } from "@/constants/app";

interface StatusBarProps {
  userRole?: string;
}

function StatusBarContent({ userRole }: StatusBarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const toast = useToast();
  const {
    isEditing,
    setIsEditing,
    disableEditButton,
    disableApproveButton,
    daPhanTich,
    daDuyet,
    isSubmitting,
    submitAction,
    triggerSubmit,
    currentFilter,
  } = useEditMode();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  const masucoParam = searchParams.get("masuco");
  const activeMasuco = masucoParam ? parseInt(masucoParam, 10) : null;

  // Đóng menu khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(event.target as Node)
      ) {
        setShowExportMenu(false);
      }
    };
    if (showExportMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showExportMenu]);

  const handleExportExcel = async (
    mode: "notification" | "analysis" | "full" = "full",
  ) => {
    try {
      setIsExporting(true);
      setShowExportMenu(false);

      // Lấy filter từ store hoặc fallback từ sessionStorage
      let filterValues = currentFilter;
      if (!filterValues && typeof window !== "undefined") {
        try {
          const saved = sessionStorage.getItem(FILTER_STORAGE_KEY);
          if (saved) {
            filterValues = JSON.parse(saved);
          }
        } catch (e) {
          console.error("Lỗi đọc filter từ sessionStorage:", e);
        }
      }

      const params = new URLSearchParams();
      params.set("mode", mode);

      if (filterValues?.trangThai)
        params.set("trangThai", filterValues.trangThai);
      if (filterValues?.tuNgayDate)
        params.set("tuNgay", filterValues.tuNgayDate);
      if (filterValues?.tuNgayTime)
        params.set("tuNgayTime", filterValues.tuNgayTime);
      if (filterValues?.denNgayDate)
        params.set("denNgay", filterValues.denNgayDate);
      if (filterValues?.denNgayTime)
        params.set("denNgayTime", filterValues.denNgayTime);
      if (filterValues?.maphong) params.set("maphong", filterValues.maphong);

      const response = await fetch(
        `/api/incidents/export?${params.toString()}`,
      );
      if (!response.ok) {
        throw new Error("Xuất dữ liệu không thành công");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const disposition = response.headers.get("Content-Disposition");
      let filename = `Bao_cao_SCYK_${todayStr().replace(/\//g, "-")}.xlsx`;
      if (disposition && disposition.includes("filename=")) {
        const match = disposition.match(/filename="?([^"]+)"?/);
        if (match?.[1]) filename = match[1];
      }
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

      toast.success("Xuất file Excel thành công!");
    } catch (err) {
      console.error("Lỗi xuất Excel:", err);
      toast.error("Không thể xuất file Excel. Vui lòng thử lại!");
    } finally {
      setIsExporting(false);
    }
  };

  // Trigger form submit via React context
  const handleSave = () => {
    triggerSubmit("save");
  };

  const handleApprove = () => {
    if (disableApproveButton) {
      toast.error("Sự cố này đã được duyệt.");
      return;
    }
    triggerSubmit("approve");
  };

  const handleEdit = () => {
    if (!activeMasuco) {
      toast.error("Vui lòng chọn sự cố để phân tích hoặc duyệt");
      return;
    }
    setIsEditing(true);
  };

  const handleExit = useCallback(() => {
    // 1. Nếu đang ở chế độ sửa -> tắt chế độ sửa
    if (isEditing) {
      setIsEditing(false);
      return;
    }

    // 2. Nếu đang chọn một sự cố -> bỏ chọn sự cố (xóa query ?masuco=)
    if (activeMasuco) {
      router.push(pathname);
      return;
    }

    // 3. Nếu ở tab Duyệt thông tin sự cố (/incidents) và chưa chọn sự cố -> quay về tab Khai báo (/dashboard)
    if (pathname === "/incidents") {
      router.push("/dashboard");
      return;
    }

    if (pathname === "/dashboard") {
      router.push("/dashboard");
    }
  }, [isEditing, setIsEditing, activeMasuco, router, pathname]);

  // Lắng nghe sự kiện phím Esc trên bàn phím
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleExit();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleExit]);

  const handleNew = () => {
    setIsEditing(true);
    router.push("/dashboard");
  };

  const isAdmin = checkIsAdmin(userRole);

  // Tính toán điều kiện xóa và tooltip
  let canDelete = false;
  let deleteTooltip = "";

  if (!activeMasuco) {
    canDelete = false;
    deleteTooltip = "Chọn sự cố để xóa";
  } else if (isEditing) {
    canDelete = false;
    deleteTooltip = "Hoàn tất hoặc hủy chỉnh sửa trước khi xóa";
  } else if (daDuyet) {
    canDelete = false;
    deleteTooltip = "Sự cố đã được duyệt và không được phép xóa";
  } else if (daPhanTich && !isAdmin) {
    canDelete = false;
    deleteTooltip = "Sự cố đã được phân tích, không được phép xóa";
  } else {
    canDelete = true;
    deleteTooltip = "Xóa sự cố đang chọn";
  }

  const handleOpenDeleteModal = () => {
    if (canDelete && activeMasuco) {
      setShowDeleteModal(true);
    }
  };

  const handleConfirmDelete = async () => {
    if (!activeMasuco) return;

    setIsDeleting(true);
    const result = await deleteIncident(activeMasuco);
    setIsDeleting(false);
    setShowDeleteModal(false);

    if (result.success) {
      toast.success("Xóa sự cố thành công!");
      setIsEditing(false);
      window.location.href = "/dashboard";
    } else {
      toast.error(result.error ?? "Không thể xóa sự cố. Vui lòng thử lại.");
    }
  };

  const canSave = (isEditing || disableEditButton) && !isSubmitting;
  const isSavingNow = isSubmitting && submitAction === "save";
  const isApprovingNow = isSubmitting && submitAction === "approve";

  return (
    <>
      <div className="ql-status-bar">
        <div className="ql-status-actions">
          {/* Thêm mới (nếu ở dashboard) / Duyệt (nếu ở incidents & là admin) */}
          {pathname !== "/incidents" ? (
            <button
              className="ql-btn-action"
              onClick={handleNew}
              disabled={isSubmitting || isDeleting}
            >
              <span className="ql-btn-icon-green">&#10010;</span> Thêm mới
            </button>
          ) : (
            isAdmin && (
              <button
                className="ql-btn-action"
                onClick={handleApprove}
                disabled={disableApproveButton || isSubmitting || isDeleting}
                title={
                  disableApproveButton
                    ? "Sự cố này đã được duyệt"
                    : "Duyệt thông tin sự cố"
                }
              >
                {isApprovingNow ? (
                  <svg
                    className="w-3.5 h-3.5 animate-spin text-green-600 inline-block"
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
                ) : (
                  <span className="ql-btn-icon-green">&#10003;</span>
                )}
                {isApprovingNow ? "Đang duyệt..." : "Duyệt"}
              </button>
            )
          )}

          <button
            className="ql-btn-action"
            onClick={handleEdit}
            disabled={
              !activeMasuco ||
              isEditing ||
              disableEditButton ||
              isSubmitting ||
              isDeleting
            }
          >
            <span className="ql-btn-icon-yellow">&#9999;</span> Sửa
          </button>

          {/* Lưu — chỉ active khi đang ở chế độ sửa, sự cố chưa phân tích, hoặc trang khai báo mới */}
          {pathname !== "/incidents" ? (
            <button
              className="ql-btn-action"
              onClick={handleSave}
              disabled={!canSave}
            >
              {isSavingNow ? (
                <svg
                  className="w-3.5 h-3.5 animate-spin text-blue-600 inline-block"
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
              ) : (
                <span className="ql-btn-icon-blue">&#128190;</span>
              )}
              {isSavingNow ? "Đang lưu..." : "Lưu"}
            </button>
          ) : (
            <button
              className="ql-btn-action"
              onClick={handleSave}
              disabled={!isAdmin}
            >
              {isSavingNow ? (
                <svg
                  className="w-3.5 h-3.5 animate-spin text-blue-600 inline-block"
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
              ) : (
                <span className="ql-btn-icon-blue">&#128190;</span>
              )}
              {isSavingNow ? "Đang lưu..." : "Lưu"}
            </button>
          )}

          {/* Xóa */}
          {pathname !== "/incidents" ? (
            <button
              className="ql-btn-action"
              onClick={handleOpenDeleteModal}
              disabled={!canDelete || isSubmitting || isDeleting}
              title={deleteTooltip}
            >
              {isDeleting ? (
                <svg
                  className="w-3.5 h-3.5 animate-spin text-red-600 inline-block"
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
              ) : (
                <span className="ql-btn-icon-red">&#10008;</span>
              )}
              {isDeleting ? "Đang xóa..." : "Xóa"}
            </button>
          ) : (
            <button
              className="ql-btn-action"
              onClick={handleOpenDeleteModal}
              disabled={!canDelete || isSubmitting || isDeleting || !isAdmin}
              title={deleteTooltip}
            >
              {isDeleting ? (
                <svg
                  className="w-3.5 h-3.5 animate-spin text-red-600 inline-block"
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
              ) : (
                <span className="ql-btn-icon-red">&#10008;</span>
              )}
              {isDeleting ? "Đang xóa..." : "Xóa"}
            </button>
          )}

          {/* Xuất Excel với Popover Menu */}
          <div className="relative inline-block" ref={exportMenuRef}>
            <button
              className="ql-btn-action"
              onClick={() => setShowExportMenu((prev) => !prev)}
              disabled={isExporting || isSubmitting || isDeleting}
              title="Xuất báo cáo sự cố y khoa theo Thông tư 43"
            >
              {isExporting ? (
                <svg
                  className="w-3.5 h-3.5 animate-spin text-emerald-600 inline-block"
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
              ) : (
                <span
                  className="ql-btn-icon-green"
                  style={{ color: "#166534" }}
                >
                  📊
                </span>
              )}
              {isExporting ? "Đang xuất..." : "Xuất báo cáo ▾"}
            </button>

            {showExportMenu && (
              <div
                className="absolute bottom-full mb-1.5 left-0 w-80 bg-white rounded-lg shadow-2xl border border-slate-200 z-50 py-1.5 text-xs text-slate-700 animate-in fade-in"
                style={{ filter: "drop-shadow(0 10px 15px rgba(0,0,0,0.15))" }}
              >
                <div className="px-3 py-1.5 font-semibold text-slate-800 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-lg">
                  <span className="flex items-center gap-1.5">
                    <span>📄</span>
                    <span>Xuất báo cáo theo Thông tư 43</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowExportMenu(false)}
                    className="text-slate-400 hover:text-slate-600 text-sm font-bold px-1"
                  >
                    ×
                  </button>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => handleExportExcel("notification")}
                    className="w-full text-left px-3 py-2 hover:bg-blue-50 flex items-start gap-2.5 transition-colors group cursor-pointer"
                  >
                    <span className="text-base leading-none mt-0.5">📋</span>
                    <div>
                      <div className="font-semibold text-slate-800 group-hover:text-blue-700">
                        1. Báo cáo Sự cố y khoa
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportExcel("analysis")}
                    className="w-full text-left px-3 py-2 hover:bg-purple-50 flex items-start gap-2.5 transition-colors group border-t border-slate-50 cursor-pointer"
                  >
                    <span className="text-base leading-none mt-0.5">🔬</span>
                    <div>
                      <div className="font-semibold text-slate-800 group-hover:text-purple-700">
                        2. Báo cáo Phân tích sự cố
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleExportExcel("full")}
                    className="w-full text-left px-3 py-2 hover:bg-emerald-50 flex items-start gap-2.5 transition-colors group border-t border-slate-100 cursor-pointer"
                  >
                    <span className="text-base leading-none mt-0.5">📁</span>
                    <div>
                      <div className="font-semibold text-slate-800 group-hover:text-emerald-900 flex items-center gap-1.5">
                        <span>3. Xuất toàn bộ báo cáo</span>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Thoát: tắt edit mode */}
          <button
            className="ql-btn-action"
            onClick={handleExit}
            disabled={isSubmitting || isDeleting}
          >
            <span className="ql-btn-icon-red">&#128682;</span> Thoát (Esc)
          </button>
        </div>
      </div>

      {/* Confirm Delete Popup Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        title="Xác nhận xóa sự cố"
        message={`Bạn có chắc chắn muốn xóa sự cố này không?`}
        confirmText="Xác nhận xóa"
        cancelText="Hủy"
        isDanger={true}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setShowDeleteModal(false)}
      />
    </>
  );
}

export function StatusBar({ userRole }: StatusBarProps) {
  return (
    <Suspense fallback={<div className="ql-status-bar" />}>
      <StatusBarContent userRole={userRole} />
    </Suspense>
  );
}
