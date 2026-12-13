/* ===== v1.82: IMPOR TEMPLATE LEGER KELAS LAMA (.xlsx). Template dibuat di luar aplikasi: baris 4 tersembunyi memuat kunci kolom (surat.N, aspek.k, pcTah.status, tahap.N, nj.juz.surat, rj.juz.aspek.k, rj.juz.tahap.N); baris data = kolom NO berisi angka. Hasilnya disusun menjadi data yang sama dengan file .json kelas lama lalu diproses klProses (cadangan otomatis, tidak menimpa, aman diulang). Nilai di luar daftar dilewati dan dilaporkan. ===== */
const KL_N=['A','A-','B','C','-'],KL_A=['MUMTAZ','JAYYID JIDDAN','JAYYID','MAQBUL'],KL_P={TERCAPAI:'Tercapai',MELAMPAUI:'Melampaui',TIDAK:'Tidak'};
function klXlsxBaca(wb){const U=XLSX.utils,R={siswa:[],tahun:'',buruk:0,contoh:[],tanpaKelas:0,sel:0},SH=[];
  const tx=v=>v==null?'':typeof v==='number'?String(Math.round(v)):String(v).trim();
  const nl=v=>{const u=v.toUpperCase().replace(/[\u2010-\u2015\u2212]/g,'-').replace(/\s+/g,'');return KL_N.indexOf(u)>=0?u:''};
  const as=v=>{const u=v.toUpperCase().replace(/\s+/g,' ');return KL_A.indexOf(u)>=0?u:''};
  wb.SheetNames.forEach(n=>{const ws=wb.Sheets[n];if(!ws||!ws['!ref'])return;const g=U.sheet_to_json(ws,{header:1,raw:true,defval:''});
    for(let i=0;i<Math.min(g.length,15);i++)if(g[i][0]==='#KUNCI'){const K={};g[i].forEach((k,c)=>{if(c>=1&&tx(k))K[c]=tx(k)});SH.push({n,g,k:i,K});return}});
  const ds=SH.filter(s=>s.K[1]==='nama')[0];if(!ds)return R;
  ds.g.slice(0,6).forEach(r=>r.forEach(c=>{const m=/^\d{4}\/\d{4}$/.exec(tx(c));if(m&&!R.tahun)R.tahun=m[0]}));
  const baris=s=>s.g.slice(s.k+3).map((row,i)=>({row,r:s.k+3+i})).filter(o=>/^\d+$/.test(tx(o.row[0])));
  const naik=a=>klsOk(a)?(klsT(a)>=6?'LULUS':(klsT(a)+1)+a.slice(1)):'',byNo={};
  baris(ds).forEach(o=>{const f={};Object.keys(ds.K).forEach(c=>f[ds.K[c]]=tx(o.row[c]));const nama=nm(f.nama);if(!nama)return;
    const kl=String(f.kelasLama||'').toUpperCase().replace(/\s/g,'');let kb=String(f.kelas||'').toUpperCase().replace(/\s/g,'');
    if(!(klsOk(kb)||kb==='LULUS'))kb=naik(kl);if(!kb){R.tanpaKelas++;return}
    const x={kelas:kb,kelasLama:klsOk(kl)?kl:'',nama:nama,nis:f.nis||'',nisn:f.nisn||'',surat:{},hadist:{},doa:{},aspek:{},pcBTQ:{status:'',pos:'',raw:''},pcTah:{status:'',pos:'',raw:''},tahap:['','','','',''],nj:{},rj:{}};
    if(kb==='LULUS')x.lulus=/^\d{4}\/\d{4}$/.test(f.lulus)?f.lulus:R.tahun;byNo[+tx(o.row[0])]=x;R.siswa.push(x)});
  SH.forEach(s=>{if(s===ds)return;baris(s).forEach(o=>{const x=byNo[+tx(o.row[0])];if(!x)return;
    Object.keys(s.K).forEach(c=>{const raw=tx(o.row[c]);if(!raw)return;const p=s.K[c].split('.');let ok=true;
      const bad=()=>{R.buruk++;if(R.contoh.length<4)R.contoh.push(s.n+' baris '+(o.r+1)+': \u201C'+raw.slice(0,14)+'\u201D')};
      if(p[0]==='surat'){const v=nl(raw);if(!v)return bad();x.surat[p[1]]=v}
      else if(p[0]==='aspek'){const v=as(raw);if(!v)return bad();x.aspek[p[1]]=v}
      else if(p[0]==='tahap'){const v=as(raw);if(!v)return bad();x.tahap[+p[1]-1]=v}
      else if(p[0]==='pcTah'||p[0]==='pcBTQ'){if(p[1]==='pos')x[p[0]].pos=raw;else{const v=KL_P[raw.toUpperCase().replace(/\s+/g,'')];if(!v)return bad();x[p[0]].status=v}}
      else if(p[0]==='nj'){const v=nl(raw);if(!v)return bad();(x.nj[p[1]]||(x.nj[p[1]]={}))[p[2]]=v}
      else if(p[0]==='rj'){const r=x.rj[p[1]]||(x.rj[p[1]]={aspek:{},tahap:['','']});
        if(p[2]==='aspek'){const v=as(raw);if(!v)return bad();r.aspek[p[3]]=v}else if(p[2]==='tahap'){const v=as(raw);if(!v)return bad();r.tahap[+p[3]-1]=v}else ok=false}
      else ok=false;if(ok)R.sel++})})});
  R.siswa.forEach(x=>['pcTah','pcBTQ'].forEach(f=>{x[f].raw=pcText(x[f])||x[f].pos}));return R}
async function klXlsx(e){const fs=Array.from(e.target.files||[]);e.target.value='';if(!fs.length)return;
  try{await loadX()}catch(_){return toast('Pustaka Excel gagal dimuat. Sambungkan internet sekali, lalu coba lagi.')}
  const all=[],nama=[],gagal=[];let buruk=0,tk=0,sel=0;const contoh=[];
  for(const f of fs){let R=null;try{R=klXlsxBaca(XLSX.read(await f.arrayBuffer(),{type:'array'}))}catch(_){}
    if(!R||!R.siswa.length){gagal.push(f.name);continue}
    R.siswa.forEach(x=>all.push(x));nama.push(f.name);buruk+=R.buruk;tk+=R.tanpaKelas;sel+=R.sel;R.contoh.forEach(c=>{if(contoh.length<4)contoh.push(c)})}
  if(!all.length)return toast('Bukan template leger kelas lama (tidak ada siswa terbaca). Pakai file template yang dibagikan.');
  const info=`• ${nama.length} file template terbaca, ${all.length} siswa, ${sel} sel nilai.`+(gagal.length?`\n• Tidak terbaca: ${gagal.join(', ')}.`:'')+(tk?`\n• ${tk} baris dilewati (kelas lama dan kelas baru kosong).`:'')+(buruk?`\n• ${buruk} sel dilewati karena nilainya tidak dikenali (mis. ${contoh.join('; ')}).`:'');
  return klProses({app:'btq-tahfidz-kelas-lama',siswa:all},nama.length>1?nama.length+' file template':nama[0],info)}
