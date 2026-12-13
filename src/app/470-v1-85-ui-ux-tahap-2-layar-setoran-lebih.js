/* ===== v1.85 (UI/UX Tahap 2): layar Setoran lebih ringan. Satu pilihan "Setelah setoran ini" menggantikan dua centang (dipetakan ke ST.harus/ST.koor yang sama, jadi rekap dan rapor tidak berubah); keterangan, tidak setor, mundurkan, dan mode Per tahap dilipat di "Lainnya". ===== */
function stHk(){const j=ST.j,v=ST.koor?'koor':(ST.harus&&j==='tahfidz')?'koor':ST.harus?'ulang':'lancar',
  o=j==='tahfidz'?[['lancar','Lanjut dengan guru'],['koor','Ke koordinator']]:[['lancar','Lancar'],['ulang','Ulang lagi'],['koor','Koordinator']],
  tx={lancar:j==='tahfidz'?'Siswa tetap setor ke guru kelompoknya.':'Siswa lanjut ke setoran berikutnya.',
   ulang:'Belum lancar: siswa muncul lagi di antrean untuk mengulang.',
   koor:j==='tahfidz'?'Sudah lulus dari guru tahfidz; siswa masuk antrean koordinator tahfidz.':'Sudah lulus dari guru (bukan karena belum lancar); setor berikutnya ke koordinator BTQ.'}[v];
  return `<div class="stHk"><div class="mut" id="stHkL">Setelah setoran ini</div><div class="seg" role="group" aria-labelledby="stHkL">${o.map(([k,x])=>`<button type="button" class="${v===k?'on':''}" data-hk="${k}" aria-pressed="${v===k}">${x}</button>`).join('')}</div><p class="mut stHkT">${tx}</p></div>`}
function stLain(s){const j=ST.j,buka=ST.more||ST.tm==='tahap'||ST.kl||(ST.kc||[]).length||ST.ket||stAda(s,j)||mdr(s,j);
  return `<details class="stMore" id="stMore"${buka?' open':''}><summary>Lainnya<span class="mut">keterangan, tidak setor, mundurkan</span></summary><div class="fl">${j==='tahfidz'?`<div><div class="mut" style="margin-bottom:6px">Cara menyetor</div>${tmSeg()}</div>`:''}
     <label>Kelancaran<select data-f="kl">${opt(KL_OPSI.map(x=>[x,x]),ST.kl,'– pilih (opsional) –')}</select></label>
     <div><div class="mut" style="margin-bottom:6px">Catatan cepat (ketuk untuk memilih)</div><div class="chips" style="flex-wrap:wrap;overflow:visible;margin-bottom:0">${(ST.j==='tahfidz'?KC_T:KC_B).map((x,k)=>`<button type="button" class="chip${(ST.kc||[]).includes(x)?' on':''}" data-kc="${k}">${esc(x)}</button>`).join('')}</div></div>
     <label>Keterangan tambahan<input type="text" data-f="ket" placeholder="Ketik sendiri (opsional)" value="${esc(ST.ket)}"></label>
${sdHari(s,ST.j)||stAda(s,ST.j)?'':`<button class="btn ghost" id="stBack">${mdr(s,ST.j)?'Batal mundur':'Mundurkan (belum siap)'}</button>`}${stAlasanUI(s)}</div></details>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hk]');if(!b||S.page!=='setoran')return;const k=b.dataset.hk,sy=scrollY;
  if(ST.j==='tahfidz'){ST.harus=(k==='koor');ST.koor=false}else{ST.harus=(k==='ulang');ST.koor=(k==='koor')}
  render();scrollTo(0,sy)});
document.addEventListener('toggle',e=>{const x=e.target;if(x&&x.id==='stMore')ST.more=x.open},true);
