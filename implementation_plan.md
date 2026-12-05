# Kế hoạch tối ưu `StatusBar.tsx`

## Mục tiêu

Loại bỏ tooltip dạng `title` khỏi thanh trạng thái và làm các điều kiện hiển thị/vô hiệu hóa nút rõ ràng, dễ bảo trì hơn, trong khi giữ hành vi phân quyền hiện có.

## File dự kiến chỉnh sửa

- `src/components/layout/StatusBar.tsx`
  - Tạo các cờ có tên rõ nghĩa cho trang phân tích (`/incidents`), sự cố đang chọn, quyền sửa, quyền lưu và quyền xóa.
  - Dùng các cờ này để giảm điều kiện lặp trong JSX; gộp markup nút Sửa/Lưu/Xóa ở nơi hành vi giống nhau.
  - Xóa `title` và logic `deleteTooltip` vì không còn cần tooltip.
  - Bỏ `console.log({ activeMasuco })` còn trong phiên bản đang sửa.
  - Giữ nguyên các handler, luồng xuất Excel, modal xác nhận và điều hướng.

## Hành vi cần giữ

- Nút Thêm mới xuất hiện ngoài trang `/incidents`; nút Duyệt chỉ xuất hiện trên `/incidents` với admin.
- Chỉ admin được sửa, lưu hoặc xóa trên `/incidents`; các giới hạn hiện tại ở `/dashboard` vẫn được giữ.
- Lưu chỉ khả dụng theo điều kiện hiện tại `(isEditing || disableEditButton) && !isSubmitting`.
- Chỉ cho phép xóa khi có sự cố được chọn, không ở chế độ sửa, sự cố chưa duyệt, và nếu đã phân tích thì người dùng phải là admin. Trạng thái submit/xóa tiếp tục vô hiệu hóa nút.
- Xóa toàn bộ tooltip `title` của các nút trong `StatusBar`; nội dung nhãn và trạng thái loading vẫn giữ nguyên.

## Phạm vi và kiểm tra

- Không tạo component/hàm mới và không đổi cấu trúc ứng dụng; chỉ sửa file trên.
- Không chạy test hoặc thay đổi file khác. Sau khi được duyệt, sẽ xem diff để xác nhận chỉ có các chỉnh sửa đã nêu.

## Trạng thái

Đã được người dùng duyệt và hoàn thành. Các thay đổi được giới hạn trong `src/components/layout/StatusBar.tsx`.
