/* Chủ đề lễ hội và đồng hồ đếm ngược năm mới 2027. */
(()=>{
 const KEY='plh-season-theme';
 const FESTIVE_DEFAULT=(new Date()>=new Date('2026-12-01T00:00:00') && new Date()<new Date('2027-01-08T00:00:00'));

 const $=(tag,attrs={},html='')=>{const el=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));el.innerHTML=html;return el;};
 function makeBanner(){
  if(document.getElementById('plh-festive-banner'))return;
  const bar=$('section',{id:'plh-festive-banner','aria-label':'Chào mừng mùa lễ hội'},'<div class="plh-festive-inner"><div class="plh-festive-copy"><span class="plh-festive-kicker">MÙA LỄ HỘI 2026 · KẾT NỐI TRI THỨC</span><strong>GIÁNG SINH AN LÀNH <i>✦</i> CHÀO NĂM MỚI 2027</strong><small>Lan tỏa yêu thương · Vững bước tương lai · Sống và học tập theo pháp luật</small></div><div class="plh-countdown" aria-label="Đếm ngược đến năm mới 2027"><div><span id="plh-countdown-days">--</span><small>NGÀY</small></div><div><span id="plh-countdown-hours">--</span><small>GIỜ</small></div><div><span id="plh-countdown-minutes">--</span><small>PHÚT</small></div><div><span id="plh-countdown-seconds">--</span><small>GIÂY</small></div></div><span class="plh-banner-spark">✧ ❄ ✧</span></div>');
  const top=document.querySelector('.topline'); if(top)top.insertAdjacentElement('afterend',bar);else document.body.prepend(bar);
 }
 function updateCountdown(){
  const target=new Date('2027-01-01T00:00:00+07:00').getTime();
  const remaining=Math.max(0,target-Date.now());
  const values={
   days:Math.floor(remaining/86400000),
   hours:Math.floor((remaining%86400000)/3600000),
   minutes:Math.floor((remaining%3600000)/60000),
   seconds:Math.floor((remaining%60000)/1000)
  };
  Object.entries(values).forEach(([unit,value])=>{
   const el=document.getElementById('plh-countdown-'+unit);
   if(el)el.textContent=String(value).padStart(2,'0');
  });
  const kicker=document.querySelector('.plh-festive-kicker');
  if(remaining===0&&kicker)kicker.textContent='CHÚC MỪNG NĂM MỚI 2027';
 }
 function makeSnow(){
  if(document.getElementById('plh-snow-layer'))return;
  const layer=$('div',{id:'plh-snow-layer','aria-hidden':'true'});
  for(let i=0;i<24;i++){const flake=$('span',{class:'plh-snowflake'},i%4===0?'✦':'❄');flake.style.left=((i*37)%100)+'%';flake.style.animationDelay=(-(i%12)*1.7)+'s';flake.style.animationDuration=(10+(i%8)*1.8)+'s';flake.style.fontSize=(9+(i%5)*3)+'px';flake.style.opacity=String(.25+(i%5)*.12);layer.appendChild(flake);}
  document.body.appendChild(layer);
 }
 const apply=(mode)=>{
  document.body.dataset.season=mode;
  const b=document.getElementById('portal-theme-toggle');
  if(b){b.setAttribute('aria-pressed',String(mode==='festive'));b.innerHTML=(mode==='festive'?'<span class="theme-dot"></span> Chủ đề thường trực':'<span class="theme-dot"></span> Không khí lễ hội');}
 };
 const init=()=>{
  makeBanner();makeSnow();updateCountdown();setInterval(updateCountdown,1000);
  const saved=localStorage.getItem(KEY),mode=saved==='standard'?'standard':saved==='festive'?'festive':(FESTIVE_DEFAULT?'festive':'standard');
  apply(mode);
  const b=$('button',{id:'portal-theme-toggle',type:'button','aria-label':'Chuyển đổi chủ đề giao diện'});
  if(!document.getElementById('portal-theme-toggle'))document.body.appendChild(b);
  apply(mode);
  b.addEventListener('click',()=>{const next=document.body.dataset.season==='festive'?'standard':'festive';localStorage.setItem(KEY,next);apply(next);});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();