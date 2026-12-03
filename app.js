import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './config.js';
import { legalDocuments, historicalDocuments } from './data/legal-documents.js';
import { quizBank } from './data/quiz-data.js';
import { situations } from './data/situations.js';

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const supabaseReady = /^https:\/\/.+/.test(SUPABASE_URL) && !SUPABASE_URL.includes('YOUR_') && SUPABASE_PUBLISHABLE_KEY && !SUPABASE_PUBLISHABLE_KEY.includes('YOUR_');
const supabase = supabaseReady ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY) : null;

// Điều hướng mobile + trạng thái mục đang xem.
const nav = $('#nav');
$('#menu-btn')?.addEventListener('click', () => { nav.classList.toggle('open'); $('#menu-btn').setAttribute('aria-expanded',String(nav.classList.contains('open'))); });
$$('.nav-link').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
const sections = $$('main section[id]');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) $$('.nav-link').forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
  }), {rootMargin:'-25% 0px -65% 0px'});
  sections.forEach(section => observer.observe(section));
}

$('#today-label').textContent = 'Cập nhật pháp luật · 30/11/2026';

// Bộ đếm lượt truy cập toàn website: mỗi tab ghi nhận một lượt trong một phiên.
async function updateVisitCounter(){
 const counter=$('#site-visit-count');if(!counter||!supabase)return;
 try{
  if(!sessionStorage.getItem('plhd_visit_recorded')){
   const {error}=await supabase.from('website_visits').insert({});
   if(error)throw error;
   sessionStorage.setItem('plhd_visit_recorded','1');
  }
  const {count,error}=await supabase.from('website_visits').select('id',{count:'exact',head:true});
  if(error)throw error;
  counter.textContent=Number(count||0).toLocaleString('vi-VN');
 }catch(error){console.warn('Không tải được bộ đếm lượt truy cập:',error);counter.textContent='Chưa khả dụng';}
}
updateVisitCounter();


// Không gian học tập cá nhân: dùng cùng Supabase, không can thiệp bảng khảo sát ẩn danh.
const studentPortal = document.createElement('section');
studentPortal.className = 'student-portal wrap';
studentPortal.id = 'student-dashboard';
studentPortal.innerHTML = `<div class="student-portal-head"><div><span class="eyebrow">KHÔNG GIAN CÁ NHÂN</span><h2>Hồ sơ và tiến độ học tập</h2><p class="student-portal-message" id="student-account-state">Đăng nhập để lưu kết quả học tập và theo dõi tiến độ của bạn.</p></div><a class="btn btn-primary" id="student-login-link" href="login.html">Đăng nhập hệ thống →</a></div><div id="student-personal-data"></div></section>`;
document.querySelector('#home')?.insertAdjacentElement('afterend', studentPortal);
const safeText = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function loadStudentPortal(){
 if(!supabase)return;
 const {data:{session}}=await supabase.auth.getSession();
 const state=$('#student-account-state'),target=$('#student-personal-data'),login=$('#student-login-link');
 const [{data:resources},{data:qs},{data:sc}]=await Promise.all([
  supabase.from('learning_resources').select('id,title,category,summary,url').eq('is_published',true).order('created_at',{ascending:false}).limit(8),
  supabase.from('quiz_questions').select('question,options,correct_index,explanation,topic,difficulty').eq('is_published',true),
  supabase.from('learning_scenarios').select('title,context,suggested_action,legal_basis').eq('is_published',true)
 ]);
 publishedQuizQuestions=(qs||[]).map(q=>({q:q.question,a:q.options,c:q.correct_index,e:q.explanation,topic:q.topic||'Phòng, chống ma túy',difficulty:q.difficulty||'Cơ bản'}));
 const topicSelect=$('#quiz-topic');if(topicSelect){const selected=topicSelect.value;topicSelect.innerHTML='<option value="">Tất cả chủ đề</option>'+[...new Set(publishedQuizQuestions.map(q=>q.topic).filter(Boolean))].sort().map(t=>'<option value="'+safeText(t)+'">'+safeText(t)+'</option>').join('');topicSelect.value=selected;}
 if(sc?.length)$('#situations-list').innerHTML=sc.map((x,i)=>'<article class="scenario-card"><span class="scenario-no">TÌNH HUỐNG '+String(i+1).padStart(2,'0')+'</span><h3>'+safeText(x.title)+'</h3><p>'+safeText(x.context)+'</p><details><summary>Xem gợi ý xử lý và căn cứ ↗</summary><div class="answer"><strong>Gợi ý:</strong> '+safeText(x.suggested_action)+'<br><br><strong>Cơ sở tham khảo:</strong> '+safeText(x.legal_basis)+'</div></details></article>').join('');
 let attempts=[],progress=[];
 const role=session?.user?.app_metadata?.role||'student';
 if(session&&role==='student'){
  state.textContent='Đang đăng nhập: '+session.user.email;
  login.textContent='Đăng xuất';login.href='#student-dashboard';
  login.onclick=async e=>{e.preventDefault();await supabase.auth.signOut();location.reload();};
  const [{data:a},{data:p}]=await Promise.all([
   supabase.from('quiz_attempts').select('id,score_percent,correct_answers,total_questions,created_at,quiz_title,topic,difficulty').eq('user_id',session.user.id).order('created_at',{ascending:false}).limit(5),
   supabase.from('learning_progress').select('resource_id,completed').eq('user_id',session.user.id)
  ]);
  attempts=a||[];progress=p||[];
 }else if(session){
  state.textContent='Tài khoản của bạn thuộc vai trò '+role+'. Hãy sử dụng không gian làm việc tương ứng.';
  login.textContent='Mở không gian của tôi →';login.href=role==='admin'?'admin.html':'lecturer.html';
 }else{
  state.textContent='Bạn đang xem với tư cách khách. Đăng nhập để lưu kết quả trắc nghiệm và tiến độ học tập.';
  login.textContent='Đăng nhập hệ thống →';login.href='login.html';
 }
 const done=new Set(progress.filter(x=>x.completed).map(x=>x.resource_id));
 if(!session){
  target.innerHTML='<div class="student-guest-note"><span class="guest-icon">↗</span><span>Đăng nhập để xem hồ sơ, lưu kết quả và theo dõi tiến độ học tập.</span></div>';
  return;
 }
 if(role!=='student'){
  target.innerHTML='<div class="student-guest-note"><span class="guest-icon">§</span><span>Không gian học tập cá nhân dành cho sinh viên. Bạn có thể truy cập khu vực làm việc theo vai trò của mình.</span></div>';
  return;
 }
 const average=attempts.length?Math.round(attempts.reduce((sum,row)=>sum+Number(row.score_percent||0),0)/attempts.length):'—';
 const resourcesHtml=(resources||[]).map(x=>'<article class="student-resource"><div><b>'+safeText(x.title)+'</b><p>'+safeText(x.category||'Học liệu')+' · '+safeText(x.summary||'')+'</p>'+( /^https?:\/\//i.test(x.url||'')?'<a href="'+safeText(x.url)+'" target="_blank" rel="noopener">Mở tài liệu ↗</a>':'')+'</div><button class="btn '+(done.has(x.id)?'btn-secondary':'btn-primary')+'" data-progress="'+x.id+'" data-done="'+done.has(x.id)+'">'+(done.has(x.id)?'Đã hoàn thành ✓':'Đánh dấu hoàn thành')+'</button></article>').join('')||'<p class="student-portal-message">Chưa có học liệu được giảng viên xuất bản.</p>';
 const historyHtml=attempts.map(x=>'<tr><td>'+new Date(x.created_at).toLocaleString('vi-VN')+'</td><td>'+safeText(x.quiz_title||'Bài luyện tập')+'</td><td>'+safeText(x.topic||'—')+'</td><td>'+safeText(x.difficulty||'—')+'</td><td><b>'+Number(x.score_percent||0)+'%</b></td><td>'+Number(x.correct_answers||0)+'/'+Number(x.total_questions||0)+' câu</td></tr>').join('')||'<tr><td colspan="6" class="student-empty">Chưa có kết quả. Hãy hoàn thành bài trắc nghiệm đầu tiên để lưu lịch sử.</td></tr>';
 target.innerHTML='<details class="student-details"><summary><span><b>Tiến độ học tập của tôi</b><small>'+safeText(session.user.email)+' · Xem thống kê, học liệu và lịch sử</small></span><span class="student-details-action">Mở hồ sơ⌄</span></summary><div class="student-details-body"><div class="student-portal-grid"><div class="student-mini"><strong>'+attempts.length+'</strong><span>Lượt trắc nghiệm gần đây</span></div><div class="student-mini"><strong>'+average+(average==='—'?'':'%')+'</strong><span>Điểm trung bình 5 lượt gần nhất</span></div><div class="student-mini"><strong>'+done.size+'</strong><span>Học liệu đã hoàn thành</span></div></div><details class="student-subdetails"><summary>Học liệu được giảng viên xuất bản <span>'+((resources||[]).length)+' học liệu</span></summary><div class="student-resources">'+resourcesHtml+'</div></details><details class="student-subdetails"><summary>Lịch sử trắc nghiệm <span>'+attempts.length+' lượt gần đây</span></summary><div class="table-scroll"><table class="admin-table student-history"><thead><tr><th>Thời gian</th><th>Tên đề</th><th>Chủ đề</th><th>Mức độ</th><th>Điểm</th><th>Kết quả</th></tr></thead><tbody>'+historyHtml+'</tbody></table></div></details></div></details>';
 target.querySelectorAll('[data-progress]').forEach(btn=>btn.addEventListener('click',async()=>{const resource_id=btn.dataset.progress,completed=btn.dataset.done!=='true';const {error}=await supabase.from('learning_progress').upsert({user_id:session.user.id,resource_id,completed,updated_at:new Date().toISOString()},{onConflict:'user_id,resource_id'});if(error){showToast('Chưa lưu được tiến độ. Vui lòng thử lại.');return;}await loadStudentPortal();}));
}
loadStudentPortal();

// Thư viện pháp luật: tìm kiếm/lọc tại trình duyệt; văn bản lịch sử tách riêng.
const lawList = $('#law-list');
const lawSearch = $('#law-search');
const lawFilter = $('#law-filter');
const lawHistory = $('#law-history');
function renderLegalLibrary(){
 const term=(lawSearch?.value||'').trim().toLocaleLowerCase('vi');
 const type=lawFilter?.value||'all';
 const filtered=legalDocuments.filter(doc=>(type==='all'||doc.type===type)&&[doc.code,doc.title,doc.summary,doc.role].join(' ').toLocaleLowerCase('vi').includes(term));
 lawList.innerHTML=filtered.length?filtered.map((doc,i)=>`<article class="law-card"><span class="law-tag">${String(i+1).padStart(2,'0')} · ${doc.role.toUpperCase()}</span><h3>${doc.title}</h3><p><b>${doc.code}</b> · ${doc.type}<br>Ban hành: ${doc.issued} · Hiệu lực/áp dụng: ${doc.effective}<br><span class="law-status">${doc.status||'Cần đối chiếu trạng thái tại nguồn gốc'}</span><br>${doc.summary}</p><small class="law-checked">Rà soát thuộc tính: ${doc.checkedAt||'30/11/2026'}</small><a href="${doc.url}" target="_blank" rel="noopener">Mở văn bản gốc ↗</a></article>`).join(''):'<div class="law-empty">Không tìm thấy văn bản phù hợp. Hãy thử từ khóa hoặc bộ lọc khác.</div>';
 $('#law-result-count').textContent=`${filtered.length}/${legalDocuments.length} văn bản`;
 lawHistory.innerHTML=`<details class="law-history-details"><summary>Văn bản lịch sử – không dùng làm căn cứ hiện hành</summary>${historicalDocuments.map(doc=>`<article><b>${doc.title}</b><p>${doc.code} · ${doc.status}</p><a href="${doc.url}" target="_blank" rel="noopener">Tra cứu văn bản ↗</a></article>`).join('')}</details>`;
}
lawSearch?.addEventListener('input',renderLegalLibrary);lawFilter?.addEventListener('change',renderLegalLibrary);renderLegalLibrary();

const awareness = [
 ['01','Ma túy tổng hợp và chất hướng thần','Tên gọi đường phố, hình thức viên/bột/dung dịch không đủ để xác định thành phần hoặc tính pháp lý của một chất. Danh mục kiểm soát phải được tra cứu theo văn bản hiện hành.'],
 ['02','Thủ đoạn lôi kéo qua mạng','Cảnh giác lời mời “thử miễn phí”, tuyển giao hàng kín, lời hứa việc nhẹ lương cao hoặc yêu cầu giữ bí mật.'],
 ['03','Nguy cơ từ đồ ăn, thức uống','Không nhận đồ uống, thực phẩm, thuốc hoặc vật phẩm không rõ nguồn gốc; đặc biệt khi bị thúc ép sử dụng ngay.'],
 ['04','Dụ dỗ cất giữ, vận chuyển','Không nhận giữ hộ túi, bưu kiện hoặc giao nhận hàng hóa khi không biết rõ nội dung và nguồn gốc.'],
 ['05','Dấu hiệu sức khỏe bất thường','Biểu hiện bất thường không đủ để kết luận một người sử dụng hay nghiện ma túy. Không tự chẩn đoán, kỳ thị hoặc lan truyền thông tin.'],
 ['06','Chất mới và thông tin sai lệch','Không tin quảng cáo “không gây nghiện”, “hợp pháp”, “an toàn tuyệt đối”. Kiểm tra nguồn chính thống và tìm hỗ trợ khi cần.']
];
$('#awareness-list').innerHTML = awareness.map(x => `<article class="awareness-card"><span class="num">${x[0]} / CẢNH BÁO</span><h3>${x[1]}</h3><p>${x[2]}</p></article>`).join('');
$('#situations-list').innerHTML = situations.map((s,i) => `<article class="scenario-card"><span class="scenario-no">TÌNH HUỐNG ${String(i+1).padStart(2,'0')}</span><h3>${s.title}</h3><p>${s.context}</p><details><summary>Xem gợi ý xử lý và căn cứ ↗</summary><div class="answer"><strong>Gợi ý:</strong> ${s.answer}<br><br><strong>Cơ sở tham khảo:</strong> ${s.basis}</div></details></article>`).join('');

// Trắc nghiệm: xáo trộn câu hỏi, không xáo trộn phương án để giữ chỉ số đáp án.
let quizQuestions=[], quizIndex=0, quizScore=0, quizLocked=false, quizAnswers=[], publishedQuizQuestions=[], activeQuiz={title:'Kiểm tra kiến thức pháp luật',topic:'',difficulty:'',count:10};
const shuffle = arr => [...arr].sort(() => Math.random() - .5);
function startQuiz(){ const source=publishedQuizQuestions.length?publishedQuizQuestions:quizBank.map(q=>({...q,topic:'Phòng, chống ma túy',difficulty:'Cơ bản'}));const topic=$('#quiz-topic')?.value||'',difficulty=$('#quiz-difficulty')?.value||'',count=Number($('#quiz-count')?.value||10);const filtered=source.filter(q=>(!topic||q.topic===topic)&&(!difficulty||q.difficulty===difficulty));if(!filtered.length){$('#quiz-builder-message').textContent='Không có câu hỏi phù hợp với tiêu chí đã chọn. Hãy đổi chủ đề hoặc mức độ.';return;}if(filtered.length<count){$('#quiz-builder-message').textContent='Chỉ có '+filtered.length+' câu phù hợp. Hệ thống sẽ tạo đề với '+filtered.length+' câu.';}else $('#quiz-builder-message').textContent='';activeQuiz={title:($('#quiz-title')?.value||'Kiểm tra kiến thức pháp luật').trim(),topic,difficulty,count:Math.min(count,filtered.length)};quizQuestions=shuffle(filtered).slice(0,activeQuiz.count);quizIndex=0;quizScore=0;quizAnswers=[];$('#quiz-result').classList.add('hidden');$('#quiz-play').classList.remove('hidden');renderQuestion();}
function renderQuestion(){
 const q=quizQuestions[quizIndex];quizLocked=false;
 $('#quiz-play').innerHTML=`<div class="quiz-meta"><span>CÂU ${quizIndex+1} / ${quizQuestions.length}</span><span>Điểm: ${quizScore}</span></div><div class="quiz-progress"><span style="width:${quizIndex/quizQuestions.length*100}%"></span></div><h3 class="quiz-question">${safeText(q.q)}</h3><div class="quiz-options">${q.a.map((v,i)=>`<button class="quiz-option" data-answer="${i}"><b>${String.fromCharCode(65+i)}.</b> ${safeText(v)}</button>`).join('')}</div><div id="quiz-explain"></div>`;
 $$('.quiz-option',$('#quiz-play')).forEach(btn=>btn.addEventListener('click',()=>chooseAnswer(Number(btn.dataset.answer))));
}
function chooseAnswer(index){if(quizLocked)return;quizLocked=true;const q=quizQuestions[quizIndex];quizAnswers.push({question:q.q,selected:index,correct:index===q.c});const buttons=$$('.quiz-option',$('#quiz-play'));buttons.forEach((b,i)=>{b.disabled=true;if(i===q.c)b.classList.add('correct');else if(i===index)b.classList.add('wrong')});if(index===q.c)quizScore++;
 $('#quiz-explain').innerHTML=`<div class="quiz-explain"><b>${index===q.c?'Chính xác!':'Chưa chính xác.'}</b> ${safeText(q.e)}</div><button class="btn btn-primary" id="next-question">${quizIndex===quizQuestions.length-1?'Xem kết quả':'Câu tiếp theo'} →</button>`;
 $('#next-question').addEventListener('click',()=>{quizIndex++;if(quizIndex<quizQuestions.length)renderQuestion();else showResult()});
}
function showResult(){try{const n=Number(sessionStorage.getItem('plhd_quiz_count')||0)+1;sessionStorage.setItem('plhd_quiz_count',String(n));}catch{}const percent=Math.round(quizScore/quizQuestions.length*100);if(supabase){supabase.auth.getUser().then(({data:{user}})=>{if(user&&(user.app_metadata?.role||'student')==='student')supabase.from('quiz_attempts').insert({user_id:user.id,total_questions:quizQuestions.length,correct_answers:quizScore,score_percent:percent,answers:quizAnswers,quiz_title:activeQuiz.title,topic:activeQuiz.topic||'Tất cả chủ đề',difficulty:activeQuiz.difficulty||'Tất cả mức độ'}).then(({error})=>{if(error)console.warn('Không lưu được lịch sử trắc nghiệm:',error);else loadStudentPortal();});});}$('#quiz-play').classList.add('hidden');$('#quiz-result').classList.remove('hidden');$('#quiz-result').innerHTML=`<div class="quiz-intro"><div class="quiz-badge">${quizScore}/${quizQuestions.length}<span>ĐIỂM</span></div><div><h3>${percent>=80?'Rất tốt! Bạn đã nắm khá vững kiến thức.':percent>=50?'Bạn đã có nền tảng, hãy tiếp tục củng cố.':'Hãy dành thêm thời gian tìm hiểu pháp luật.'}</h3><p><b>${safeText(activeQuiz.title)}</b><br>Chủ đề: ${safeText(activeQuiz.topic||'Tất cả chủ đề')} · Mức độ: ${safeText(activeQuiz.difficulty||'Tất cả mức độ')}<br>Bạn trả lời đúng ${quizScore}/${quizQuestions.length} câu (${percent}%).</p><button class="btn btn-primary" id="again-quiz">Làm bài khác ↻</button></div></div>`;$('#again-quiz').addEventListener('click',startQuiz);}
$('#start-quiz').addEventListener('click',startQuiz);

// Khảo sát: giữ nguyên tên bảng và các trường hiện có. Không lưu khảo sát vào localStorage.
const surveyForm=$('#survey-form');
surveyForm.addEventListener('submit',async event=>{
 event.preventDefault();const message=$('#survey-message');message.textContent='';
 if(!supabase){message.textContent='Website chưa được cấu hình Supabase. Vui lòng kiểm tra config.js trước khi gửi phiếu.';message.style.color='#b45309';return;}
 const fd=new FormData(surveyForm);const channels=fd.getAll('channels');
 const payload={year:fd.get('year'),knowledge:fd.get('knowledge'),exposure:fd.get('exposure'),channels,method:fd.get('method'),suggestion:(fd.get('suggestion')||'').trim()||null};
 const submit=surveyForm.querySelector('button[type="submit"]');submit.disabled=true;submit.textContent='Đang gửi...';
 try{const {error}=await supabase.from('survey_responses').insert(payload);if(error)throw error;surveyForm.reset();message.textContent='Cảm ơn bạn! Phiếu khảo sát đã được ghi nhận.';message.style.color='#137b5b';showToast('Gửi khảo sát thành công');}
 catch(err){console.error('Survey insert error:',err);message.textContent='Chưa gửi được phiếu. Vui lòng thử lại sau hoặc báo quản trị viên.';message.style.color='#b42318';}
 finally{submit.disabled=false;submit.innerHTML='Gửi phiếu khảo sát <span>↗</span>';}
});

function showToast(text){const toast=$('#toast');toast.textContent=text;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),2800)}
