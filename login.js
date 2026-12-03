import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './config.js';
const ready=/^https:\/\/.+/.test(SUPABASE_URL)&&SUPABASE_PUBLISHABLE_KEY&&!SUPABASE_PUBLISHABLE_KEY.includes('YOUR_');
const sb=ready?createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY):null;
const form=document.querySelector('#login-form'),msg=document.querySelector('#login-message');
let routing=false;
const studentDestination=()=>new URLSearchParams(location.search).get('next')==='student-profile.html'?'student-profile.html':'index.html';
function showRoleChoice(user,notice=''){
 document.querySelector('.portal-card').innerHTML=`<div class="portal-symbol">§</div><span class="eyebrow">HOÀN TẤT HỒ SƠ TÀI KHOẢN</span><h2>Bạn là ai?</h2><p class="portal-muted">Chọn vai trò phù hợp để hệ thống thiết lập không gian sử dụng. ${user.email||''}</p>
 ${notice?'<p class="form-message" role="status">'+notice+'</p>':''}
 <div class="role-choice-grid"><button type="button" class="role-choice" id="choose-student"><span>🎓</span><b>Tôi là Sinh viên</b><small>Vào ngay không gian học tập, khảo sát và trắc nghiệm.</small></button><button type="button" class="role-choice" id="choose-lecturer"><span>📚</span><b>Tôi là Giảng viên</b><small>Gửi yêu cầu để quản trị viên xét duyệt quyền giảng viên.</small></button></div><button type="button" class="btn btn-secondary full" id="role-logout">Đăng xuất</button>`;
 document.querySelector('#choose-student').addEventListener('click',async()=>{
  const b=document.querySelector('#choose-student');b.disabled=true;b.querySelector('small').textContent='Đang lưu lựa chọn...';
  const {error}=await sb.auth.updateUser({data:{portal_choice:'student'}});
  if(error){b.disabled=false;msg.textContent='Không lưu được lựa chọn. '+error.message;return;}
  location.replace(studentDestination());
 });
 document.querySelector('#choose-lecturer').addEventListener('click',async()=>{
  const b=document.querySelector('#choose-lecturer');b.disabled=true;b.querySelector('small').textContent='Đang gửi yêu cầu...';
  const {data:{user:current}}=await sb.auth.getUser();
  const {data:existing}=await sb.from('role_requests').select('id,status').eq('user_id',current.id).order('created_at',{ascending:false}).limit(1).maybeSingle();
  if(existing?.status==='pending'){await sb.auth.updateUser({data:{portal_choice:'lecturer_pending'}});showPending();return;}
  const {error}=await sb.from('role_requests').insert({user_id:current.id,email:current.email||'',requested_role:'lecturer',status:'pending'});
  if(error){b.disabled=false;msg.textContent=error.code==='23505'?'Bạn đã gửi yêu cầu trước đó.':'Chưa gửi được yêu cầu. '+error.message;return;}
  const {error:metaError}=await sb.auth.updateUser({data:{portal_choice:'lecturer_pending'}});
  if(metaError){console.warn('Could not store portal preference',metaError);}
  showPending();
 });
 document.querySelector('#role-logout').addEventListener('click',async()=>{await sb.auth.signOut();location.replace('login.html');});
}
function showPending(){
 document.querySelector('.portal-card').innerHTML='<div class="portal-symbol">§</div><span class="eyebrow">YÊU CẦU ĐÃ GỬI</span><h2>Đang chờ quản trị viên duyệt</h2><p class="portal-muted">Yêu cầu cấp quyền giảng viên của bạn đã được ghi nhận. Trong thời gian chờ, bạn vẫn có thể sử dụng đầy đủ các chức năng dành cho sinh viên.</p><a class="btn btn-primary full" href="index.html">Tiếp tục với tư cách sinh viên →</a><button type="button" class="btn btn-secondary full" id="pending-logout">Đăng xuất</button>';
 document.querySelector('#pending-logout').addEventListener('click',async()=>{await sb.auth.signOut();location.replace('login.html');});
}
async function route(session){
 if(!session?.user||routing)return false;
 const user=session.user,role=user.app_metadata?.role;
 if(role==='admin'){routing=true;location.replace('admin.html');return true;}
 if(role==='lecturer'){routing=true;location.replace('lecturer.html');return true;}
 if(role==='student'){routing=true;location.replace('index.html');return true;}
 const choice=user.user_metadata?.portal_choice;
 if(choice==='student'){routing=true;location.replace('index.html');return true;}
 if(choice==='lecturer_pending'){showPending();return true;}
 showRoleChoice(user);return true;
}
if(!sb)msg.textContent='Chưa cấu hình kết nối Supabase. Vui lòng liên hệ quản trị viên.';
else {sb.auth.getSession().then(({data})=>route(data.session));sb.auth.onAuthStateChange((_event,session)=>{if(session)route(session);});}
form.addEventListener('submit',async e=>{e.preventDefault();if(!sb)return;const button=form.querySelector('button');button.disabled=true;msg.textContent='Đang xác thực tài khoản...';const fd=new FormData(form);const {data,error}=await sb.auth.signInWithPassword({email:String(fd.get('email')||'').trim().toLowerCase(),password:fd.get('password')});if(error){msg.textContent='Đăng nhập chưa thành công. Hãy kiểm tra địa chỉ Gmail, mật khẩu website và xác nhận tài khoản.';button.disabled=false;return;}if(!await route(data.session)){msg.textContent='Không xác định được vai trò tài khoản.';button.disabled=false;}});

const googleButton=document.querySelector('#google-signin');
googleButton?.addEventListener('click',async()=>{
 if(!sb){msg.textContent='Chưa cấu hình kết nối Supabase.';return;}
 googleButton.disabled=true;msg.textContent='Đang chuyển đến Google để xác thực...';
 const {error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:`${location.origin}/login.html?next=${encodeURIComponent(new URLSearchParams(location.search).get('next')||'')}`,queryParams:{prompt:'select_account'}}});
 if(error){msg.textContent='Chưa thể đăng nhập Google. Hãy thử lại hoặc sử dụng Gmail và mật khẩu website.';googleButton.disabled=false;}
});
