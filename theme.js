/* Chủ đề lễ hội và nhạc nền nguyên bản cho Pháp luật học đường.
   Âm thanh chỉ phát sau thao tác chủ động của người dùng; không dùng tệp nhạc có bản quyền. */
(()=>{
 const KEY='plh-season-theme';
 const FESTIVE_DEFAULT=(new Date()>=new Date('2026-12-01T00:00:00') && new Date()<new Date('2027-01-08T00:00:00'));
 let audioContext=null, masterGain=null, musicTimer=null, noteIndex=0, musicOn=false;
 const melody=[659.25,783.99,880,783.99,659.25,587.33,523.25,587.33,659.25,659.25,587.33,587.33,659.25,783.99,659.25,523.25];
 const $=(tag,attrs={},html='')=>{const el=document.createElement(tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));el.innerHTML=html;return el;};
 function makeBanner(){
  if(document.getElementById('plh-festive-banner'))return;
  const bar=$('section',{id:'plh-festive-banner','aria-label':'Chào mừng mùa lễ hội'},'<div class="plh-festive-inner"><div class="plh-festive-copy"><span class="plh-festive-kicker">MÙA LỄ HỘI 2026 · KẾT NỐI TRI THỨC</span><strong>GIÁNG SINH AN LÀNH <i>✦</i> CHÀO NĂM MỚI 2027</strong><small>Lan tỏa yêu thương · Vững bước tương lai · Sống và học tập theo pháp luật</small></div><div class="plh-countdown"><span id="plh-countdown-days">--</span><small>NGÀY ĐẾN 2027</small></div><span class="plh-banner-spark">✧ ❄ ✧</span></div>');
  const top=document.querySelector('.topline'); if(top)top.insertAdjacentElement('afterend',bar);else document.body.prepend(bar);
 }
 function updateCountdown(){
  const el=document.getElementById('plh-countdown-days');if(!el)return;
  const ms=new Date('2027-01-01T00:00:00+07:00').getTime()-Date.now();
  el.textContent=String(Math.max(0,Math.ceil(ms/86400000)));
 }
 function makeSnow(){
  if(document.getElementById('plh-snow-layer'))return;
  const layer=$('div',{id:'plh-snow-layer','aria-hidden':'true'});
  for(let i=0;i<24;i++){const flake=$('span',{class:'plh-snowflake'},i%4===0?'✦':'❄');flake.style.left=((i*37)%100)+'%';flake.style.animationDelay=(-(i%12)*1.7)+'s';flake.style.animationDuration=(10+(i%8)*1.8)+'s';flake.style.fontSize=(9+(i%5)*3)+'px';flake.style.opacity=String(.25+(i%5)*.12);layer.appendChild(flake);}
  document.body.appendChild(layer);
 }
 function makeMusicControl(){
  if(document.getElementById('plh-music-control'))return;
  const panel=$('div',{id:'plh-music-control'},'<button type="button" id="plh-music-toggle" aria-pressed="false"><span class="plh-music-icon">♫</span><span id="plh-music-label">Bật nhạc lễ hội</span></button><label class="plh-volume-label" for="plh-music-volume">Âm lượng</label><input id="plh-music-volume" type="range" min="0" max="100" value="24" aria-label="Điều chỉnh âm lượng nhạc">');
  document.body.appendChild(panel);
  panel.querySelector('#plh-music-toggle').addEventListener('click',toggleMusic);
  panel.querySelector('#plh-music-volume').addEventListener('input',e=>{if(masterGain)masterGain.gain.value=Number(e.target.value)/100*.16;});
 }
 function playNote(){
  if(!musicOn||!audioContext)return;
  const freq=melody[noteIndex%melody.length], now=audioContext.currentTime;
  const osc=audioContext.createOscillator(), gain=audioContext.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(freq,now);
  gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.24,now+.035);gain.gain.exponentialRampToValueAtTime(.0001,now+.34);
  osc.connect(gain);gain.connect(masterGain);osc.start(now);osc.stop(now+.36);
  if(noteIndex%4===0){const harmony=audioContext.createOscillator(),hg=audioContext.createGain();harmony.type='triangle';harmony.frequency.setValueAtTime(freq/2,now);hg.gain.setValueAtTime(.0001,now);hg.gain.exponentialRampToValueAtTime(.045,now+.04);hg.gain.exponentialRampToValueAtTime(.0001,now+.42);harmony.connect(hg);hg.connect(masterGain);harmony.start(now);harmony.stop(now+.44);}
  noteIndex++;musicTimer=setTimeout(playNote,390);
 }
 async function toggleMusic(){
  const btn=document.getElementById('plh-music-toggle'),label=document.getElementById('plh-music-label');
  if(!musicOn){
   const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx){label.textContent='Trình duyệt không hỗ trợ nhạc';return;}
   audioContext=audioContext||new AudioCtx();if(audioContext.state==='suspended')await audioContext.resume();
   masterGain=masterGain||audioContext.createGain();masterGain.gain.value=Number(document.getElementById('plh-music-volume').value)/100*.16;masterGain.connect(audioContext.destination);
   musicOn=true;noteIndex=0;playNote();btn.setAttribute('aria-pressed','true');label.textContent='Tắt nhạc lễ hội';btn.classList.add('is-playing');
  }else{
   musicOn=false;clearTimeout(musicTimer);btn.setAttribute('aria-pressed','false');label.textContent='Bật nhạc lễ hội';btn.classList.remove('is-playing');
  }
 }
 const apply=(mode)=>{
  document.body.dataset.season=mode;
  const b=document.getElementById('portal-theme-toggle');
  if(b){b.setAttribute('aria-pressed',String(mode==='festive'));b.innerHTML=(mode==='festive'?'<span class="theme-dot"></span> Chủ đề thường trực':'<span class="theme-dot"></span> Không khí lễ hội');}
 };
 const init=()=>{
  makeBanner();makeSnow();makeMusicControl();updateCountdown();setInterval(updateCountdown,60000);
  const saved=localStorage.getItem(KEY),mode=saved==='standard'?'standard':saved==='festive'?'festive':(FESTIVE_DEFAULT?'festive':'standard');
  apply(mode);
  const b=$('button',{id:'portal-theme-toggle',type:'button','aria-label':'Chuyển đổi chủ đề giao diện'});
  if(!document.getElementById('portal-theme-toggle'))document.body.appendChild(b);
  apply(mode);
  b.addEventListener('click',()=>{const next=document.body.dataset.season==='festive'?'standard':'festive';localStorage.setItem(KEY,next);apply(next);});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();