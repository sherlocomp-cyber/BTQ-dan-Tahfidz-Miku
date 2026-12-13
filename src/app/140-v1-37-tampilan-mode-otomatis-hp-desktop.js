/* ===== v1.37: TAMPILAN: mode Otomatis/HP/Desktop + perbesar/perkecil (per perangkat, disimpan di localStorage) ===== */
const TP_MQ=[];
function tampilMq(){if(!TP_MQ.length)for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules}catch(_){continue}
  for(const r of rs)if(r.type===CSSRule.MEDIA_RULE&&!/print|prefers|orientation|hover|pointer/.test(r.media.mediaText))TP_MQ.push([r,r.media.mediaText])}return TP_MQ}
function tampilTerap(){const T=TAMPIL,h=document.documentElement,W=T.mode==='desktop'?1280:T.mode==='hp'?400:0;
  tampilMq().forEach(([r,o])=>{if(!W){r.media.mediaText=o;return}const mn=/min-width:\s*(\d+)/.exec(o),mx=/max-width:\s*(\d+)/.exec(o);
    r.media.mediaText=(!mn||W>=+mn[1])&&(!mx||W<=+mx[1])?'all':'not all'});
  const kasar=matchMedia('(pointer:coarse)').matches,lyr=kasar?Math.min(screen.width||innerWidth,screen.height||innerWidth):innerWidth;/* v1.59: pakai lebar layar fisik di perangkat sentuh; innerWidth masih angka lama tepat sesudah viewport diganti */
  h.classList.toggle('fhp',T.mode==='hp'&&lyr>=700);h.style.setProperty('--zm',T.zoom/100);h.classList.toggle('zm',T.zoom!==100);
  const vp=T.mode==='desktop'&&kasar&&lyr<900?'width=1100,initial-scale=1':'width=device-width,initial-scale=1'+(kasar?',minimum-scale=1':'')+',viewport-fit=cover',v=document.querySelector('meta[name=viewport]');
  if(v&&v.content===vp)return;/* v1.59: meta diganti baru (bukan hanya isinya) supaya Chrome HP menghitung ulang tata letak setelah kembali dari mode Desktop */
  const n=document.createElement('meta');n.name='viewport';n.content=vp;if(v)v.replaceWith(n);else document.head.append(n)}
function tampilSet(o){Object.assign(TAMPIL,o);TAMPIL.zoom=Math.min(150,Math.max(70,Math.round(TAMPIL.zoom)));
  try{localStorage.setItem('btqTampil',JSON.stringify(TAMPIL))}catch(_){}tampilTerap();render()}
function tampilMuat(){try{const o=JSON.parse(localStorage.getItem('btqTampil')||'{}');if(['auto','hp','desktop'].includes(o.mode))TAMPIL.mode=o.mode;if(+o.zoom>=70&&+o.zoom<=150)TAMPIL.zoom=Math.round(+o.zoom);if(['auto','potret','lanskap'].includes(o.ori))TAMPIL.ori=o.ori;
  /* v1.76: HP (layar sentuh, sisi pendek < 600 px) default Potret selama pengguna belum memilih orientasi sendiri; pilihan eksplisit (oriPil) tetap dihormati */
  if(o.oriPil)TAMPIL.oriPil=1;else if(TAMPIL.ori==='auto'&&oriHP())TAMPIL.ori='potret'}catch(_){}tampilTerap();oriTerap(false)}
{const s2=VIEWS.setelan;VIEWS.setelan=function(){const T=TAMPIL,m=(k,t)=>`<button class="${T.mode===k?'on':''}" data-tm="${k}">${t}</button>`,og=(k,t)=>`<button class="${T.ori===k?'on':''}" data-to="${k}">${t}</button>`;
  return s2()+`<div class="card" style="margin-top:16px"><h3>Tampilan</h3><p class="mut">Berlaku hanya di perangkat ini.</p><p class="mut" style="margin:10px 0 6px">Mode tampilan</p><div class="seg">${m('auto','Otomatis')}${m('hp','HP')}${m('desktop','Desktop')}</div><p class="mut" style="margin:14px 0 6px">Orientasi layar</p><div class="seg">${og('auto','Otomatis')}${og('potret','Potret')}${og('lanskap','Lanskap')}</div><p class="mut" id="oriNote" role="status" style="margin-top:6px">${ORI_MSG}</p><p class="mut" style="margin:14px 0 6px">Ukuran tampilan: <b>${T.zoom}%</b></p><div class="row"><button class="sm" data-tz="-10">A− Perkecil</button><button class="sm" data-tz="10">A+ Perbesar</button><button class="sm" data-tz="0">Atur ulang</button></div></div>`}}
{const b2=bindSetelan;bindSetelan=function(){b2();document.querySelectorAll('[data-tm]').forEach(b=>b.onclick=()=>tampilSet({mode:b.dataset.tm}));
  document.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{ORI_MSG='';tampilSet({ori:b.dataset.to,oriPil:1});oriTerap(true)});
  document.querySelectorAll('[data-tz]').forEach(b=>b.onclick=()=>tampilSet({zoom:+b.dataset.tz?TAMPIL.zoom+ +b.dataset.tz:100}))}}
