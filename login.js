import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './config.js';
const ready=/^https:\/\/.+/.test(SUPABASE_URL)&&SUPABASE_PUBLISHABLE_KEY&&!SUPABASE_PUBLISHABLE_KEY.includes('YOUR_');
const sb=ready?createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY):null;
const form=document.querySelector('#login-form'),msg=document.querySelector('#login-message');
function destination(user){const role=user?.app_metadata?.role||'student';if(role==='admin')return 'admin.html';if(role==='lecturer')return 'lecturer.html';if(role==='student')return 'index.html';return null;}
async function route(session){if(!session?.user)return false;const target=destination(session.user);if(!target){await sb.auth.signOut();msg.textContent='Tài khoản chưa được phân quyền. Vui lòng liên hệ quản trị viên.';return true;}location.replace(target);return true;}
if(!sb)msg.textContent='Chưa cấu hình kết nối Supabase. Vui lòng liên hệ quản trị viên.';
else {sb.auth.getSession().then(({data})=>route(data.session));sb.auth.onAuthStateChange((_event,session)=>{if(session)route(session);});}
form.addEventListener('submit',async e=>{e.preventDefault();if(!sb)return;const button=form.querySelector('button');button.disabled=true;msg.textContent='Đang xác thực tài khoản...';const fd=new FormData(form);const {data,error}=await sb.auth.signInWithPassword({email:String(fd.get('email')||'').trim().toLowerCase(),password:fd.get('password')});if(error){msg.textContent='Đăng nhập chưa thành công. Hãy kiểm tra địa chỉ Gmail, mật khẩu website và xác nhận tài khoản.';button.disabled=false;return;}if(!await route(data.session)){msg.textContent='Không xác định được vai trò tài khoản.';button.disabled=false;}});

const googleButton=document.querySelector('#google-signin');
googleButton?.addEventListener('click',async()=>{
 if(!sb){msg.textContent='Chưa cấu hình kết nối Supabase.';return;}
 googleButton.disabled=true;msg.textContent='Đang chuyển đến Google để xác thực...';
 const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:`${location.origin}/login.html`,queryParams:{prompt:'select_account'}}});
 if(error){msg.textContent='Chưa thể đăng nhập Google. Hãy thử lại hoặc sử dụng Gmail và mật khẩu website.';googleButton.disabled=false;}
});
