// 保健 一問一答: 一度開けば、次からはキャッシュから読み込む（オフラインでも動く）
const V='hoken-v7';
const CORE=['./','./index.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  // フォントは一度取ったら変わらないのでキャッシュ優先
  if(u.hostname==='fonts.gstatic.com'){e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}))));return}
  // ページ本体はネット優先（更新がすぐ反映される）。オフラインのときだけキャッシュ
  if(r.mode==='navigate'||(u.origin===location.origin&&(u.pathname.endsWith('/')||u.pathname.endsWith('.html')))){e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const c2=res.clone();caches.open(V).then(c=>c.put(r,c2))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));return}
  // フォントCSSなどはキャッシュをすぐ返し、裏で新しい版に更新する
  if(u.origin===location.origin||u.hostname==='fonts.googleapis.com'){
    e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>{const f=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>m);return m||f})));
  }
});
