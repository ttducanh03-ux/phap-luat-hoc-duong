# PHÁP LUẬT HỌC ĐƯỜNG – bản nâng cấp triển khai

## Chức năng
- Website responsive; thư viện pháp luật có tìm kiếm, lọc theo loại và khu vực văn bản lịch sử.
- Trắc nghiệm lấy ngẫu nhiên 10 câu từ ngân hàng hiện có; tình huống tương tác dạng mở/đóng.
- Khảo sát ẩn danh tiếp tục ghi vào bảng `public.survey_responses` hiện hữu.
- Trang `admin.html`: đăng nhập Supabase Auth, kiểm tra role `app_metadata.role=admin`, biểu đồ phân tích, lọc bảng và xuất CSV.

## Bắt đầu
1. Giải nén và mở `config.js`.
2. Điền Project URL và Publishable key của dự án Supabase hiện tại. Không đưa Secret/Service Role key lên trình duyệt.
3. Triển khai toàn bộ thư mục lên hosting hỗ trợ HTTPS và ES Modules (Vercel/Netlify).
4. Kiểm tra form khảo sát với một phiếu thử, sau đó xác nhận bản ghi xuất hiện trong đúng bảng hiện tại.

## Bảo toàn dữ liệu
Không có lệnh DROP, TRUNCATE, DELETE hoặc tạo lại bảng. Website vẫn insert các trường `year`, `knowledge`, `exposure`, `channels`, `method`, `suggestion` vào `public.survey_responses`. Trước khi chạy `supabase/policies.sql`, kiểm tra schema và RLS đang áp dụng. Cột `channels` cần tương thích với kiểu dữ liệu thực tế; nếu là `text` thay vì `text[]`, cần chuyển mảng thành chuỗi trong payload.

## Bảo mật quản trị
- Cấp role `admin` bằng cơ chế tin cậy phía server/Supabase Dashboard, không dùng `user_metadata`.
- RLS phải chỉ cho phép `anon` INSERT (nếu phù hợp với chính sách nghiên cứu), không cho `anon` SELECT.
- Chỉ `authenticated` có `app_metadata.role=admin` được SELECT. Kiểm tra các policy SELECT cũ vì policy permissive có thể cộng dồn quyền.
- Không đưa thông tin định danh hoặc nội dung nhạy cảm do người khảo sát tự nhập vào báo cáo công khai.

## Cập nhật pháp luật
Danh mục hiện tại được rà soát theo các bản ghi trên Cổng văn bản Chính phủ đến 30/11/2026. Các liên kết văn bản gốc được lưu trong `data/legal-documents.js`. Website không tự động đồng bộ trạng thái hiệu lực; khi có văn bản mới/sửa đổi, người quản trị cần kiểm tra lại CSDL quốc gia về pháp luật và cập nhật dữ liệu. Không xem danh mục trọng tâm là cơ sở dữ liệu đầy đủ.

## Kiểm thử trước khi công bố
- Kiểm tra trên điện thoại và máy tính.
- Gửi phiếu thử, xác nhận dữ liệu cũ không thay đổi và dữ liệu mới được ghi đúng.
- Đăng nhập bằng tài khoản admin; thử tài khoản thường để xác nhận bị từ chối.
- Kiểm tra biểu đồ, bộ lọc, CSV tiếng Việt và RLS.
- Đọc văn bản gốc trước khi dùng làm căn cứ cho nghiên cứu hoặc tư vấn pháp lý.
