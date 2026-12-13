/* ZML offline + auto-update service worker (v2) */
const VER='zml-off-2';
const SHELL=['./','./index.html','./manifest.json'];
const isAppFile=function(p){
  return p.indexOf('/storage/v1/object/public/app/index.html')>-1
    || p.indexOf('/app/ver.json')>-1
    || p.indexOf('/app/library.json')>-1;
};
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
function netFirst(req){
  return fetch(req,{cache:'no-store'}).then(function(r){
    if(r&&r.ok){var cp=r.clone();caches.open(VER).then(function(c){c.put(req,cp)})}
    return r;
  }).catch(function(){
    return caches.match(req,{ignoreSearch:true}).then(function(m){
      if(m)return m;
      return caches.match('./index.html');
    });
  });
}
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var u;try{u=new URL(req.url)}catch(x){return}
  if(u.origin===self.location.origin){
    e.respondWith(netFirst(req));
    return;
  }
  var host=u.hostname;
  if(host==='ohgyxkdvmiaevkxnaaxi.supabase.co'&&u.pathname.indexOf('/storage/v1/object/public/')===0){
    if(isAppFile(u.pathname)){e.respondWith(netFirst(req));return}
    e.respondWith(caches.match(req,{ignoreSearch:true}).then(function(m){
      if(m)return m;
      return fetch(req).then(function(r){
        if(r&&r.ok){var cp=r.clone();caches.open(VER).then(function(c){c.put(req,cp)})}
        return r;
      });
    }));
    return;
  }
  if(host==='cdnjs.cloudflare.com'){
    e.respondWith(caches.match(req,{ignoreSearch:true}).then(function(m){
      return m||fetch(req).then(function(r){
        if(r&&r.ok){var cp=r.clone();caches.open(VER).then(function(c){c.put(req,cp)})}
        return r;
      });
    }));
  }
});
