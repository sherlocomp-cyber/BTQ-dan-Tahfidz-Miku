/* ===== SISWA: CRUD, tempel, impor Excel ===== */
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const ALIAS_NAMA={'ALFIN FAQIH':'ALVIN FAQIH HUSEINI','ATTHAYA SYABIL PRATAMA':'ATHAYA SYABIL PRATAMA'};
const nm=t=>{const k=String(t||'').trim().replace(/\s+/g,' ').toUpperCase();return ALIAS_NAMA[k]||k};
const blank=()=>({id:newId(),kelas:S.set.kelasAktif||'4A',no:0,nis:'',nisn:'',nama:'',surat:{},hadist:{},doa:{},aspek:{},pcBTQ:{status:'',pos:'',raw:''},pcTah:{status:'',pos:'',raw:''},tahap:['','','','',''],setoran:[],kel:{t:0,b:0}});
/* Siswa selalu berurutan A–Z; nomor absen mengikuti urutan itu. */
const cmpNama=(a,b)=>a.localeCompare(b,'id',{sensitivity:'base'});
function persist(){urutAZ();DB.saveSiswa(S.siswa);saved()}
