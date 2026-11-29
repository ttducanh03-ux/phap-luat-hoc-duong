# Pháp luật học đường – Chung tay phòng, chống ma túy

Website tĩnh HTML/CSS/JavaScript, không yêu cầu sinh viên đăng nhập. Có các mục: trang chủ, kiến thức pháp luật, nhận diện nguy cơ, tình huống, trắc nghiệm, khảo sát, hỏi đáp mẫu và nguồn tham khảo.

## 1. Chạy thử trên máy tính

1. Giải nén thư mục.
2. Mở thư mục `phap-luat-hoc-duong` bằng Visual Studio Code.
3. Cài extension **Live Server** trong VS Code (nếu muốn chạy thử thuận tiện).
4. Nhấn chuột phải vào `index.html` → **Open with Live Server**.
5. Website mở trong trình duyệt.

Có thể mở trực tiếp `index.html` để xem phần giao diện; tuy nhiên nên dùng Live Server vì website dùng JavaScript module.

## 2. Đưa mã nguồn lên GitHub bằng trình duyệt (không cần Git)

1. Tạo tài khoản tại https://github.com/
2. Xác nhận email.
3. Nhấn dấu `+` góc trên bên phải → **New repository**.
4. Repository name: `phap-luat-hoc-duong`.
5. Chọn **Public**, sau đó **Create repository**.
6. Trong trang repository, chọn **Add file** → **Upload files**.
7. Mở thư mục đã giải nén trên máy, chọn tất cả file bên trong (index.html, styles.css, app.js, config.js, schema.sql, README.md) và kéo thả vào vùng upload.
8. Chọn **Commit changes**.

Lưu ý: tải các file nằm bên trong thư mục dự án, không tải file ZIP lên thay cho các file nguồn.

## 3. Đưa website lên Vercel

1. Truy cập https://vercel.com/ và chọn Sign Up / Continue with GitHub.
2. Cho phép Vercel kết nối GitHub.
3. Tại Vercel chọn **Add New…** → **Project**.
4. Chọn repository `phap-luat-hoc-duong` → **Import**.
5. Framework Preset chọn **Other** nếu hệ thống hỏi. Build Command và Output Directory để trống hoặc theo mặc định cho static site.
6. Nhấn **Deploy**.
7. Khi hoàn tất, mở tên miền `.vercel.app` được cấp để kiểm tra website.

Khi cập nhật mã nguồn: tải file mới lên GitHub và commit; Vercel tự triển khai lại.

## 4. Kết nối Supabase để lưu khảo sát tập trung

### Tạo dự án

1. Vào https://supabase.com/ và đăng ký/đăng nhập.
2. Chọn **New project**, đặt tên dự án và tạo mật khẩu cơ sở dữ liệu mạnh.
3. Chọn khu vực gần Việt Nam nếu có lựa chọn phù hợp.
4. Sau khi dự án được tạo, vào **SQL Editor** → **New query**.
5. Mở file `schema.sql` trong thư mục này, sao chép toàn bộ nội dung, dán vào SQL Editor và nhấn **Run**.
6. Vào **Project Settings** → **API** (hoặc **Data API / API Keys**, tùy giao diện). Sao chép **Project URL** và **anon/public key** (không dùng service_role/secret key).
7. Mở file `config.js`, điền:
   ```js
   export const SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
   export const SUPABASE_ANON_KEY = "YOUR_PUBLIC_ANON_KEY";
   ```
8. Lưu `config.js`, tải file đã sửa lên GitHub và commit.
9. Chờ Vercel triển khai lại. Gửi thử một phiếu khảo sát, sau đó vào Supabase → **Table Editor** → `survey_responses` để kiểm tra dữ liệu.

### Bảo mật quan trọng

- Không bao giờ đưa `service_role` key hoặc secret key vào `config.js`, GitHub hay mã trình duyệt.
- SQL đã bật Row Level Security và chỉ tạo quyền INSERT cho vai trò `anon`; không cấp quyền đọc công khai.
- Chủ dự án xem dữ liệu bằng tài khoản Supabase trong Dashboard.
- Trước khi khảo sát thật, cần thử nghiệm, rà soát câu hỏi, thông báo mục đích thu thập, thời hạn lưu, người được quyền truy cập và phương án xử lý dữ liệu.
- Hạn chế thu thập dữ liệu nhạy cảm hoặc thông tin định danh nếu không cần thiết.

## 5. Giới hạn của phiên bản hiện tại

- Trợ lý hỏi đáp là bộ câu trả lời mẫu theo từ khóa, **chưa phải AI kết nối API**.
- Trắc nghiệm chấm điểm tại trình duyệt; số lượt hiển thị trên thiết bị đó, chưa đồng bộ lên máy chủ.
- Khảo sát lưu cục bộ nếu chưa cấu hình Supabase; khi đã cấu hình thì gửi lên bảng `survey_responses`.
- Chưa có trang dashboard quản trị riêng. Chủ dự án có thể xem dữ liệu khảo sát trong Supabase Dashboard.
- Website chưa phải nguồn tư vấn pháp lý chính thức. Cần rà soát, cập nhật căn cứ pháp luật trước khi công bố rộng rãi.

## 6. Cấu trúc thư mục

- `index.html`: nội dung và cấu trúc website.
- `styles.css`: giao diện responsive.
- `app.js`: điều hướng, trắc nghiệm, khảo sát, hỏi đáp.
- `config.js`: cấu hình Supabase public URL/key.
- `schema.sql`: tạo bảng và chính sách bảo mật dữ liệu.
- `README.md`: hướng dẫn cài đặt và triển khai.
