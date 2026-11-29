-- CHỈ THIẾT LẬP QUYỀN TRÊN BẢNG ĐANG CÓ.
-- Không tạo lại, xóa, truncate hoặc sửa cấu trúc public.survey_responses.
-- Bảng hiện hữu phải có các cột: id, year, knowledge, exposure, channels, method, suggestion, created_at.

alter table public.survey_responses enable row level security;

-- Cho phép khách ẩn danh gửi phiếu; không cấp quyền SELECT cho anon.
do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='survey_responses' and policyname='survey_insert_anon') then
    create policy survey_insert_anon on public.survey_responses for insert to anon with check (true);
  end if;
end $$;

-- Chỉ người dùng đã xác thực có app_metadata.role = 'admin' được đọc dữ liệu.
do $$ begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='survey_responses' and policyname='survey_select_admin') then
    create policy survey_select_admin on public.survey_responses for select to authenticated
      using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
  end if;
end $$;

-- Lưu ý: gán role admin bằng Supabase Dashboard / công cụ quản trị tin cậy ở phía server.
-- Không cho phép người dùng tự sửa user_metadata để trở thành admin.
