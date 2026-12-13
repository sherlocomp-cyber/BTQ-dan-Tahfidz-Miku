/* ===== DATA: IndexedDB (stores: kv = pengaturan, siswa) ===== */
const DB={
  db:null,
  open(){return new Promise((ok,no)=>{const q=indexedDB.open('btq-tahfidz',1);
    q.onupgradeneeded=()=>{const d=q.result;d.createObjectStore('kv');d.createObjectStore('siswa',{keyPath:'id'})};
    q.onsuccess=()=>{this.db=q.result;ok()};q.onerror=()=>no(q.error)})},
  tx(s,m,fn){return new Promise((ok,no)=>{const t=this.db.transaction(s,m),r=fn(t);t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error)})},
  get:k=>DB.tx('kv','readonly',t=>t.objectStore('kv').get(k)),
  set:(k,v)=>DB.tx('kv','readwrite',t=>t.objectStore('kv').put(v,k)),
  all:()=>DB.tx('siswa','readonly',t=>t.objectStore('siswa').getAll()),
  put:s=>DB.tx('siswa','readwrite',t=>t.objectStore('siswa').put(s)),
  saveSiswa:a=>DB.tx('siswa','readwrite',t=>{const o=t.objectStore('siswa');o.clear();a.forEach(x=>o.put(x))}),
  clear:()=>DB.tx(['siswa','kv'],'readwrite',t=>{t.objectStore('siswa').clear();t.objectStore('kv').clear()})
};
/* Model siswa (diisi mulai Tahap 2):
 {id,no,nis,nisn,nama, surat:{1..48:'A'|'A-'|'B'|'C'|'-'|''}, hadist:{1..14}, doa:{1..11},
  aspek:{tjT,mkT,mrT,kl,tjB,mkB,mn,mb}, pcBTQ:{status,pos}, pcTah:{status,pos}, tahap:[5]} */
const DEFAULT={madrasah:'MI Khoiru Ummah',kelas:'IV (Empat) Thalhah bin Ubaidillah',semester:'II (Dua)',tp:'2024/2025',
  tempat:'Cikarang Selatan, 20 Juni 2025',guru:'Budi Syahbuana Faturrohman, S.Pd',kepala:'Tittu Riana Sari, S.Pd',
  target:'Al-Quran/Ad-Dhuha-An Nas',targetMode:'auto',tema:'terang',logo:'',kode:'',footer:'Sherlocomp'};
const FIELDS=[['madrasah','Nama madrasah'],['kelas','Kelas'],['kota','Kota rapor'],['guru','Nama guru tahfidz','Umum; dipakai bila siswa belum punya kelompok.'],['kepala','Nama kepala madrasah'],['kode','Kode kelas untuk judul rekap','Contoh: 4A.'],['footer','Teks kaki halaman cetak rekap']];
