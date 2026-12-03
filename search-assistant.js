import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY} from './config.js';
import {legalDocuments,historicalDocuments} from './data/legal-documents.js';
import {quizBank} from './data/quiz-data.js';
import {situations} from './data/situations.js';
const sb=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY),$=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('vi').replace(/đ/g,'d').trim();
const safeUrl=u=>/^https?:\/\//i.test(String(u||''))?String(u):'';
let corpus=[],activeFilter='all';
const staticItems=[
 ...legalDocuments.map(x=>({kind:'Văn bản pháp luật',type:'law',title:x.title,code:x.code,summary:x.summary,detail:x.role||x.status,href:x.url,search:[x.code,x.title,x.summary,x.type,x.category].join(' ')})),
 ...(historicalDocuments||[]).map(x=>({kind:'Văn bản tham khảo/lịch sử',type:'law',title:x.title,code:x.code,summary:x.summary,detail:x.status||'Cần kiểm tra hiệu lực',href:x.url,search:[x.code,x.title,x.summary,x.type].join(' ')})),
 ...quizBank.map((x,i)=>({kind:'Câu hỏi ôn tập',type:'quiz',title:x.q,summary:x.e,detail:'Câu hỏi '+(i+1),href:'#quiz',search:[x.q,x.e,...x.a].join(' ')})),
 ...situations.map((x,i)=>({kind:'Tình huống thực tiễn',type:'scenario',title:x.title,summary:x.context,detail:x.basis,answer:x.answer,href:'#situations',search:[x.title,x.context,x.answer,x.basis].join(' ')}))
];
async function loadCorpus(){
 corpus=[...staticItems];
 const jobs=[
  ['learning_resources',r=>({kind:'Học liệu',type:'resource',title:r.title,summary:r.summary,detail:r.category,href:safeUrl(r.url),search:[r.title,r.summary,r.category].join(' ')})],
  ['quiz_questions',r=>({kind:'Câu hỏi trắc nghiệm',type:'quiz',title:r.question,summary:r.explanation,detail:(r.topic||'')+' · '+(r.difficulty||''),href:'#quiz',search:[r.question,r.explanation,r.topic,r.difficulty].join(' ')})],
  ['learning_scenarios',r=>({kind:'Tình huống',type:'scenario',title:r.title,summary:r.context,detail:r.legal_basis,answer:r.suggested_action,href:'#situations',search:[r.title,r.context,r.suggested_action,r.legal_basis].join(' ')})]
 ];
 await Promise.all(jobs.map(async([table,map])=>{try{const {data,error}=await sb.from(table).select(table==='learning_resources'?'title,category,summary,url':table==='quiz_questions'?'question,topic,difficulty,explanation':'title,context,suggested_action,legal_basis').eq('is_published',true).limit(150);if(!error&&data)corpus.push(...data.map(map));}catch(e){console.warn('Search source unavailable:',table,e);}}));
}
function score(item,q){const hay=norm(item.search||[item.title,item.summary,item.detail].join(' ')),title=norm(item.title),terms=norm(q).split(/\s+/).filter(Boolean);let n=0;for(const t of terms){if(title.includes(t))n+=4;else if(hay.includes(t))n+=1;}return n;}
function resultHtml(x){const link=safeUrl(x.href);const destination=link?'<a href="'+esc(link)+'" target="_blank" rel="noopener noreferrer">Mở nguồn ↗</a>':'<a href="'+esc(x.href||'#')+'" class="search-jump">Xem nội dung ↗</a>';return '<article class="global-result"><div class="global-result-meta"><span>'+esc(x.kind)+'</span>'+(x.code?'<span>'+esc(x.code)+'</span>':'')+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.summary||'')+'</p>'+(x.detail?'<small>'+esc(x.detail)+'</small>':'')+'<div class="global-result-actions">'+destination+'</div></article>';}
function render(q){const out=$('#global-search-results');if(!out)return;const term=norm(q);if(!term){out.innerHTML='<p class="search-empty">Nhập từ khóa để tìm trong văn bản, học liệu, câu hỏi và tình huống.</p>';$('#global-search-count').textContent='';return;}const found=corpus.map(x=>({...x,_score:score(x,q)})).filter(x=>x._score>0&&(activeFilter==='all'||x.type===activeFilter)).sort((a,b)=>b._score-a._score).slice(0,60);$('#global-search-count').textContent='Tìm thấy '+found.length+' kết quả phù hợp';out.innerHTML=found.length?found.map(resultHtml).join(''):'<p class="search-empty">Chưa tìm thấy kết quả. Hãy thử từ khóa khác hoặc bỏ bộ lọc.</p>';}
function setupAssistant(){
 const root=document.createElement('aside');root.className='legal-assistant';root.innerHTML='<button type="button" class="assistant-launch" id="assistant-open" aria-expanded="false" aria-controls="assistant-panel"><span>§</span><b>Trợ lý pháp luật</b></button><section class="assistant-panel hidden" id="assistant-panel" role="dialog" aria-modal="false" aria-labelledby="assistant-title"><header><div><b id="assistant-title">Trợ lý tra cứu pháp luật</b><small>Tra cứu theo kho dữ liệu đã công bố</small></div><button type="button" id="assistant-close" aria-label="Đóng trợ lý">×</button></header><div class="assistant-disclaimer">Câu trả lời được tổng hợp từ học liệu và văn bản có trong website; luôn mở văn bản gốc để đối chiếu.</div><div id="assistant-messages" class="assistant-messages" aria-live="polite"><p class="assistant-bubble">Xin chào! Bạn muốn tìm hiểu quy định, văn bản hay tình huống pháp luật nào?</p></div><form id="assistant-form"><label class="sr-only" for="assistant-question">Nhập câu hỏi pháp luật</label><textarea id="assistant-question" rows="2" maxlength="500" required placeholder="Ví dụ: Quy định về phòng, chống ma túy..."></textarea><button type="submit">Tra cứu</button></form></section>';
 document.body.appendChild(root);const panel=$('#assistant-panel'),open=$('#assistant-open');
 open.addEventListener('click',()=>{panel.classList.remove('hidden');open.setAttribute('aria-expanded','true');$('#assistant-question').focus();});
 const closeAssistant=()=>{panel.classList.add('hidden');open.setAttribute('aria-expanded','false');open.focus();};$('#assistant-close').addEventListener('click',closeAssistant);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.classList.contains('hidden'))closeAssistant();});
 $('#assistant-form').addEventListener('submit',e=>{e.preventDefault();const q=$('#assistant-question').value.trim();if(!q)return;const messages=$('#assistant-messages');messages.insertAdjacentHTML('beforeend','<p class="assistant-user">'+esc(q)+'</p>');const hits=corpus.map(x=>({...x,_score:score(x,q)})).filter(x=>x._score>0).sort((a,b)=>b._score-a._score).slice(0,4);let answer='';
 if(!hits.length){answer='<p>Chưa tìm thấy nội dung phù hợp trong kho dữ liệu hiện có. Bạn hãy thử số hiệu văn bản, tên chủ đề hoặc từ khóa ngắn hơn.</p>';}
 else{const best=hits[0];if(best.type==='law'||best.type==='law-old'){answer='<p><b>'+esc(best.title)+' '+(best.code?'('+esc(best.code)+')':'')+'</b></p><p>'+esc(best.summary||'')+'</p><p><b>Lưu ý:</b> Đây là phần tóm lược để học tập; tình trạng hiệu lực và việc áp dụng phải được đối chiếu văn bản gốc.</p>';}
 else if(best.type==='scenario'){answer='<p><b>Tình huống liên quan: '+esc(best.title)+'</b></p><p>'+esc(best.answer||best.summary||'')+'</p><p><b>Căn cứ tham khảo:</b> '+esc(best.detail||'Xem văn bản liên quan trong thư viện.')+'</p>';}
 else{answer='<p><b>Nội dung liên quan: '+esc(best.title)+'</b></p><p>'+esc(best.summary||'Đây là nội dung trong kho học liệu của website.')+'</p>';}
 answer+='<div class="assistant-sources"><b>Nguồn tham khảo</b>'+hits.map(x=>{const u=safeUrl(x.href);return '<a href="'+esc(u||x.href||'#')+'" '+(u?'target="_blank" rel="noopener noreferrer"':'')+'>'+esc(x.title)+(x.code?' · '+esc(x.code):'')+' ↗</a>';}).join('')+'</div>';}
 messages.insertAdjacentHTML('beforeend','<div class="assistant-bubble">'+answer+'</div>');messages.scrollTop=messages.scrollHeight;$('#assistant-question').value='';});
}
async function init(){await loadCorpus();const input=$('#global-search-input');if(input){input.addEventListener('input',()=>render(input.value));$('#global-search-form').addEventListener('submit',e=>{e.preventDefault();render(input.value);});document.querySelectorAll('[data-search-filter]').forEach(b=>b.addEventListener('click',()=>{activeFilter=b.dataset.searchFilter;document.querySelectorAll('[data-search-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render(input.value);}));render('');}setupAssistant();}
init();
