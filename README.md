# An & Dương — Our Little World

Website kỷ niệm tình yêu bản đầu tiên, giao diện hồng pastel.

## Chạy thử trên máy tính
1. Giải nén thư mục.
2. Mở `index.html` bằng Chrome, Edge hoặc Safari.
3. Vào phần **Cài đặt**, nhập tên hai người và ngày bắt đầu yêu nhau.
4. Trong **Album**, chọn ảnh/video rồi nhấn **Thêm vào album**.
5. Trong **Nhạc**, chọn file nhạc trên thiết bị rồi nhấn **Phát nhạc**.

## Đưa website lên Internet bằng Vercel
1. Tạo tài khoản GitHub tại https://github.com nếu chưa có.
2. Tạo repository mới, ví dụ `an-duong-love`.
3. Upload toàn bộ nội dung thư mục này lên repository (đặc biệt là `index.html`).
4. Đăng nhập https://vercel.com bằng GitHub.
5. Chọn **Add New → Project**, Import repository vừa tạo.
6. Framework Preset chọn **Other**; Build Command và Output Directory để trống nếu Vercel cho phép, sau đó Deploy.
7. Mở URL Vercel cấp cho bạn.

## Lưu ý quan trọng về dữ liệu
- Album ảnh/video được lưu trong IndexedDB của trình duyệt và thiết bị hiện tại.
- Cài đặt tên/ngày được lưu trong localStorage.
- Nhạc được chọn từ thiết bị và phát trong phiên trình duyệt hiện tại.
- Dữ liệu chưa tự đồng bộ giữa các thiết bị hoặc trình duyệt. Xóa dữ liệu website/trình duyệt có thể làm mất album.
- Để hai người cùng xem và upload từ nhiều thiết bị, cần nâng cấp thêm Supabase Storage + Database + xác thực người dùng. Không đưa ảnh riêng tư lên website công khai nếu chưa cấu hình quyền truy cập phù hợp.

## Gợi ý nâng cấp tiếp theo
- Supabase để đồng bộ ảnh/video giữa iPhone và máy tính.
- Trang quản trị có mật khẩu.
- Album theo tháng/năm, chú thích ảnh, phân loại kỷ niệm.
- Lưu bài hát trên cloud hoặc dùng link nhạc được cấp phép.
