/* ===== v1.71: tombol tema di header HP berputar satu-satu; sebut nama tema yang dipilih (tidak menyentuh data) ===== */
try{const th=document.getElementById('themes');if(th&&!th.dataset.tn){th.dataset.tn='1';let tk=0;
  th.addEventListener('click',()=>{tk=Date.now()},true);
  new MutationObserver(()=>{if(Date.now()-tk>600)return;const b=th.querySelector('button.on');toast('Tema: '+(b&&b.title?b.title:document.documentElement.dataset.theme))}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})}}catch(_){}
