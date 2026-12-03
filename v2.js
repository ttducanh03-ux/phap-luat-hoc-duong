/* PHÁP LUẬT HỌC ĐƯỜNG 2.0 — progressive enhancement */
(()=>{'use strict';
 const ready=()=> {
  const body=document.body;if(!body||body.dataset.v2Ready==='1')return;body.dataset.v2Ready='1';
  const main=document.querySelector('main');
  if(main&&!document.querySelector('.v2-skip')){const skip=document.createElement('a');skip.className='v2-skip';skip.href='#main-content';skip.textContent='Bỏ qua điều hướng, đến nội dung chính';main.id=main.id||'main-content';body.insertBefore(skip,body.firstChild);}
  const progress=document.createElement('div');progress.className='v2-progress';progress.setAttribute('aria-hidden','true');body.appendChild(progress);
  const back=document.createElement('button');back.id='v2-back-top';back.type='button';back.setAttribute('aria-label','Trở về đầu trang');back.title='Trở về đầu trang';back.textContent='↑';body.appendChild(back);
  const update=()=>{const doc=document.documentElement,max=doc.scrollHeight-innerHeight,top=scrollY;progress.style.width=(max>0?Math.min(100,top/max*100):0)+'%';back.classList.toggle('is-visible',top>520);};
  addEventListener('scroll',update,{passive:true});addEventListener('resize',update,{passive:true});update();
  back.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
  const menu=document.getElementById('menu-btn'),nav=document.getElementById('nav');
  if(menu&&nav){
   menu.setAttribute('aria-controls','nav');menu.setAttribute('aria-expanded',String(nav.classList.contains('open')));
   menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(nav.classList.contains('open'))));
   nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');}));
   addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus();}});
  }
  document.querySelectorAll('a[target="_blank"]').forEach(a=>{const rel=new Set((a.getAttribute('rel')||'').split(/\s+/).filter(Boolean));rel.add('noopener');rel.add('noreferrer');a.setAttribute('rel',[...rel].join(' '));});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();