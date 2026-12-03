/* Chuyển chủ đề hiển thị phía trình duyệt; không đụng tới dữ liệu hay xác thực. */
(()=>{
 const KEY='plh-season-theme';
 const apply=(mode)=>{
  document.body.dataset.season=mode;
  const b=document.getElementById('portal-theme-toggle');
  if(b){b.setAttribute('aria-pressed',String(mode==='festive'));b.innerHTML=(mode==='festive'?'<span class="theme-dot"></span> Chủ đề thường trực':'<span class="theme-dot"></span> Không khí lễ hội');}
 };
 const init=()=>{
  const saved=localStorage.getItem(KEY);
  const mode=saved==='festive'?'festive':'standard';
  apply(mode);
  if(!document.getElementById('portal-theme-toggle')){
   const b=document.createElement('button');b.id='portal-theme-toggle';b.type='button';
   b.setAttribute('aria-label','Chuyển đổi chủ đề giao diện');document.body.appendChild(b);
   b.addEventListener('click',()=>{
    const next=document.body.dataset.season==='festive'?'standard':'festive';
    localStorage.setItem(KEY,next);apply(next);
   });
   apply(mode);
  }
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();