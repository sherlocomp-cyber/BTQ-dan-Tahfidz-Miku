// Server Firebase RTDB tiruan (subset REST + SSE) untuk uji multi-guru.
const http=require('http'),crypto=require('crypto');
function mulai(port,awal){
  const S={db:awal||{},klien:new Set(),log:[],etag:true,beku:new Set()};
  const get=(path)=>{let c=S.db;for(const k of path){if(c==null||typeof c!=='object')return null;c=c[k]}return c===undefined?null:c};
  const set=(path,v)=>{if(!path.length){S.db=v??{};return}let c=S.db;for(let i=0;i<path.length-1;i++){if(c[path[i]]==null||typeof c[path[i]]!=='object')c[path[i]]={};c=c[path[i]]}
    if(v===null)delete c[path[path.length-1]];else c[path[path.length-1]]=v};
  const tag=v=>'"'+crypto.createHash('sha1').update(JSON.stringify(v??null)).digest('base64')+'"';
  const kirim=(ev,path,data)=>{for(const k of S.klien){if(S.beku.has(k.nama))continue;k.res.write(`event: ${ev}\ndata: ${JSON.stringify({path,data})}\n\n`)}};
  const CORS={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,PUT,PATCH,DELETE,OPTIONS','Access-Control-Allow-Headers':'content-type,x-firebase-etag,if-match','Access-Control-Expose-Headers':'ETag'};
  const srv=http.createServer((req,res)=>{const u=new URL(req.url,'http://x');let body='';req.on('data',d=>body+=d);req.on('end',()=>{
    if(req.method==='OPTIONS'){res.writeHead(204,CORS);return res.end()}
    let p=u.pathname.replace(/\.json$/,'').split('/').filter(Boolean);
    if(p[0]==='btq-cadangan'){res.writeHead(401,CORS);return res.end('{"error":"Permission denied"}')}
    if(p[0]!=='btq'){res.writeHead(200,{...CORS,'Content-Type':'application/json'});return res.end('null')}
    p=p.slice(1);
    if(req.method==='GET'&&(req.headers.accept||'').includes('text/event-stream')){
      res.writeHead(200,{...CORS,'Content-Type':'text/event-stream','Cache-Control':'no-cache'});
      const k={res,nama:u.searchParams.get('nama')||req.headers['user-agent']};S.klien.add(k);
      res.write(`event: put\ndata: ${JSON.stringify({path:'/',data:S.db})}\n\n`);res.on('close',()=>S.klien.delete(k));return}
    if(req.method==='GET'){const v=get(p);const h={...CORS,'Content-Type':'application/json'};if(S.etag&&req.headers['x-firebase-etag'])h.ETag=tag(v);res.writeHead(200,h);return res.end(JSON.stringify(v))}
    const v=body?JSON.parse(body):null;
    if(req.method==='PUT'){const im=req.headers['if-match'];if(im&&u.searchParams.get('print')){S.log.push('400 '+p.join('/'));res.writeHead(400,{...CORS,'Content-Type':'application/json'});return res.end('{ "error" : "Mixing \'shallow\', querying parameters or \'print=silent\' and if-match or if-none-match is not supported." }')} /* perilaku Firebase asli */
      if(im&&im!==tag(get(p))){S.log.push('412 '+p.join('/'));res.writeHead(412,{...CORS,ETag:tag(get(p))});return res.end(JSON.stringify(get(p)))}
      set(p,v);S.log.push('PUT '+p.join('/')+(im?' if-match':''));kirim('put','/'+p.join('/'),v)}
    if(req.method==='PATCH'){for(const k in v)set(p.concat(k.split('/')),v[k]);S.log.push('PATCH '+Object.keys(v).join(','));kirim('patch','/'+p.join('/'),v)}
    if(req.method==='DELETE'){set(p,null);kirim('put','/'+p.join('/'),null)}
    res.writeHead(200,{...CORS,'Content-Type':'application/json'});res.end('null')})});
  srv.listen(port);S.srv=srv;S.get=get;S.set=(path,v)=>{set(path,v)};S.kirim=kirim;return S}
module.exports={mulai};
