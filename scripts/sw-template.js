// Cache just this version's game shell and public assets. Never cache account,
// leaderboard, redirect or sign-in responses.
const shellKey='/__panda_shell_v6'
const assetSet=new Set(staticFiles)
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const res=await fetch('/',{cache:'reload'})
  if(!res.ok||res.redirected||!(await res.clone().text()).includes('id="panda-six"'))throw Error('Game shell unavailable')
  const cache=await caches.open(cacheName)
  await cache.put(shellKey,res)
  for(let i=0;i<staticFiles.length;i+=8){
    await Promise.all(staticFiles.slice(i,i+8).map(async path=>{
      const r=await fetch(path,{cache:'reload'})
      if(!r.ok||r.redirected||r.headers.get('content-type')?.includes('text/html'))throw Error(path)
      await cache.put(path,r)
    }))
  }
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('bandit-')&&k!==cacheName)await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request, u=new URL(req.url)
  if(req.method!=='GET'||u.origin!==self.location.origin)return
  if(req.mode==='navigate'&&(u.pathname==='/'||u.pathname==='/index.html')){
    event.respondWith(fetch(req).catch(async()=> (await caches.open(cacheName)).match(shellKey)))
  }else if(assetSet.has(u.pathname)){
    event.respondWith((async()=>await (await caches.open(cacheName)).match(u.pathname)||fetch(req))())
  }
})
