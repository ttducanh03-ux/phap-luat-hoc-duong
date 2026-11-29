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
$('#menu-btn')?.addEventListener('click', () => nav.classList.toggle('open'));
$$('.nav-link').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
const sections = $$('main section[id]');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) $$('.nav-link').forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
  }), {rootMargin:'-25% 0px -65% 0px'});
  sections.forEach(section => observer.observe(section));
}
$('#today-label').textContent = 'Cập nhật pháp luật · 30/11/2026';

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
let quizQuestions=[], quizIndex=0, quizScore=0, quizLocked=false;
const shuffle = arr => [...arr].sort(() => Math.random() - .5);
function startQuiz(){ quizQuestions=shuffle(quizBank).slice(0,10);quizIndex=0;quizScore=0;$('#quiz-result').classList.add('hidden');$('#quiz-play').classList.remove('hidden');$('#start-quiz').classList.add('hidden');renderQuestion(); }
function renderQuestion(){
 const q=quizQuestions[quizIndex];quizLocked=false;
 $('#quiz-play').innerHTML=`<div class="quiz-meta"><span>CÂU ${quizIndex+1} / ${quizQuestions.length}</span><span>Điểm: ${quizScore}</span></div><div class="quiz-progress"><span style="width:${quizIndex/quizQuestions.length*100}%"></span></div><h3 class="quiz-question">${q.q}</h3><div class="quiz-options">${q.a.map((v,i)=>`<button class="quiz-option" data-answer="${i}"><b>${String.fromCharCode(65+i)}.</b> ${v}</button>`).join('')}</div><div id="quiz-explain"></div>`;
 $$('.quiz-option',$('#quiz-play')).forEach(btn=>btn.addEventListener('click',()=>chooseAnswer(Number(btn.dataset.answer))));
}
function chooseAnswer(index){if(quizLocked)return;quizLocked=true;const q=quizQuestions[quizIndex];const buttons=$$('.quiz-option',$('#quiz-play'));buttons.forEach((b,i)=>{b.disabled=true;if(i===q.c)b.classList.add('correct');else if(i===index)b.classList.add('wrong')});if(index===q.c)quizScore++;
 $('#quiz-explain').innerHTML=`<div class="quiz-explain"><b>${index===q.c?'Chính xác!':'Chưa chính xác.'}</b> ${q.e}</div><button class="btn btn-primary" id="next-question">${quizIndex===quizQuestions.length-1?'Xem kết quả':'Câu tiếp theo'} →</button>`;
 $('#next-question').addEventListener('click',()=>{quizIndex++;if(quizIndex<quizQuestions.length)renderQuestion();else showResult()});
}
function showResult(){try{const n=Number(sessionStorage.getItem('plhd_quiz_count')||0)+1;sessionStorage.setItem('plhd_quiz_count',String(n));}catch{}const percent=Math.round(quizScore/quizQuestions.length*100);$('#quiz-play').classList.add('hidden');$('#quiz-result').classList.remove('hidden');$('#quiz-result').innerHTML=`<div class="quiz-intro"><div class="quiz-badge">${quizScore}/10<span>ĐIỂM</span></div><div><h3>${percent>=80?'Rất tốt! Bạn đã nắm khá vững kiến thức.':percent>=50?'Bạn đã có nền tảng, hãy tiếp tục củng cố.':'Hãy dành thêm thời gian tìm hiểu pháp luật.'}</h3><p>Bạn trả lời đúng ${quizScore}/${quizQuestions.length} câu. Hãy đọc phần giải thích để ghi nhớ cách xử lý an toàn.</p><button class="btn btn-primary" id="again-quiz">Làm bài khác ↻</button></div></div>`;$('#again-quiz').addEventListener('click',startQuiz);}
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
