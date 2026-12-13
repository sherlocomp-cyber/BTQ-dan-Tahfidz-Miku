function rval(k,s){const [t,a]=k.split(':'),m=S.set;
  if(t==='f')return s[a]||'';if(t==='m')return m[a]||'';if(t==='s')return s.surat[a]||'';
  if(t==='a')return s.aspek[a]||'';if(t==='t')return s.tahap[a]||'';
  if(t==='p'){const p=s[a];return p.raw||pcText(p)}
  if(t==='u')return ujRval(a,s);
  if(t==='x')return a==='tp'?'TAHUN PELAJARAN '+m.tp:'Kepala '+m.madrasah;return''}
function raporHTML(s){const g=RP.lg;
  const nameBorders=cells=>{const m={};let seg=[];const fl=()=>{const n=seg.length;if(n>=4&&seg[n-1][1][0]===2&&seg.slice(1,n-1).every(x=>x[1][0]===1))for(let k=1;k<n-1;k++)m[seg[k][0]]=k===1?'border-right:0;padding-left:.9mm':'border-left:0;border-right:0';seg=[]};
    cells.forEach((c,i)=>{if(c[1]===0&&c[0]===1&&c[2]==='')fl();else seg.push([i,c])});fl();return m};  /* hapus garis tegak liar di dalam kolom NAMA SURAT */
  const rows=RP.rows.map(([h,cells])=>{const nb=nameBorders(cells);return `<tr style="height:${h}mm">`+cells.map(([cs,st,v,rs],ci)=>
    `<td${cs>1?` colspan="${cs}"`:''}${rs>1?` rowspan="${rs}"`:''}${nb[ci]?` style="${nb[ci]}"`:''} class="s${st}">${Array.isArray(v)?`<span${rs>1?'':' class="fit"'}>${esc(rval(v[0],s))}</span>`:v?`<span>${esc(nb[ci]&&nb[ci].includes('padding')?v.trim():v)}</span>`:''}</td>`).join('')+'</tr>'}).join('');
  return `<div class="page"><table class="rp" style="left:${RP.x}mm;top:${RP.y}mm;width:${RP.cw.reduce((x,y)=>x+y,0).toFixed(3)}mm"><colgroup>${RP.cw.map(w=>`<col style="width:${w}mm">`).join('')}</colgroup>${rows}</table>
  <img class="lg" alt="" src="${S.set.logo||LOGO_DEF}" style="left:${g[0]}mm;top:${g[1]}mm;width:${g[2]}mm;height:${g[3]}mm"></div>`}
function fitText(root){root.querySelectorAll('.rp td>span').forEach(e=>{const td=e.parentNode,cs=getComputedStyle(td);
  if(e.classList.contains('fit')&&td.colSpan>1){let f=parseFloat(getComputedStyle(e).fontSize);while(e.offsetWidth>td.clientWidth-2&&f>5){f-=.5;e.style.fontSize=f+'px'}}
  const o=e.offsetWidth-td.clientWidth;  /* teks rata tengah yang melebihi sel meluber ke dua sisi, seperti Excel */
  if(o>0&&cs.textAlign==='center'&&cs.whiteSpace==='pre'){e.style.display='inline-block';e.style.marginLeft=-o/2+'px'}})}
function cetak(list,juz){autoSet();juz=juz||S.rjuz||30;list=(list||[S.ks[S.rp]]).filter(Boolean);if(!list.length)return toast('Pilih siswa dulu.');if(!cekLengkap(list,juz))return;
  const pa=$('#printArea');pa.innerHTML=list.map(s=>rapJ(s,juz)).join('');fitText(pa);
  const t0=document.title;const jt=juz===30?'':'Juz'+juz+'-';document.title=list.length===1?'Rapor-'+jt+list[0].nama.replace(/\s+/g,'_'):'Rapor-'+jt+S.set.kelas.split(' ')[0]+'-'+list.length+'-siswa';
  window.onafterprint=()=>{document.title=t0;pa.innerHTML=''};setTimeout(()=>print(),60)}
