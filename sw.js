/* ZML offline service worker */
const VER='zml-off-1';
const SHELL=['./','./index.html','./manifest.json'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(VER).then(function(c){
    return Promise.all(SHELL.map(function(u){return c.add(u).catch(function(){})}));
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==VER}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var u;try{u=new URL(req.url)}catch(x){return}
  if(u.origin===self.location.origin){
    e.respondWith(
      fetch(req).then(function(r){
        if(r&&r.ok){var cp=r.clone();caches.open(VER).then(function(c){c.put(req,cp)})}
        return r;
      }).catch(function(){
        return caches.match(req).then(function(m){return m||caches.match('./index.html')||caches.match('./')});
      })
    );
    return;
  }
  var host=u.hostname;
  var isStore=(host==='ohgyxkdvmiaevkxnaaxi.supabase.co'&&u.pathname.indexOf('/storage/v1/object/public/')===0);
  var isCdn=(host==='cdnjs.cloudflare.com');
  if(isStore||isCdn){
    e.respondWith(
      caches.match(req).then(function(m){
        if(m)return m;
        return fetch(req).then(function(r){
          if(r&&r.ok){var cp=r.clone();caches.open(VER).then(function(c){c.put(req,cp)})}
          return r;
        });
      })
    );
  }
});
