const V='mj-1',F=["./", "index.html", "ort.js", "bundle.js", "ort-wasm-simd.wasm", "model.onnx", "manifest.json", "icon-192.png", "icon-512.png"];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=V).map(n=>caches.delete(n))))));
addEventListener('fetch',e=>{const big=/\.(wasm|onnx|png)$/.test(e.request.url),net=()=>fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c))}return r});
e.respondWith(big?caches.match(e.request).then(r=>r||net()):net().catch(()=>caches.match(e.request)))});
