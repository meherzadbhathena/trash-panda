const cacheName='bandit-1beaa14769dc9d',staticFiles=["/arena.css","/arena.js","/art/Nunito_700Bold.ttf","/art/alley.webp","/art/app180.png","/art/app192.png","/art/app512.png","/art/bandit.webp","/art/bolt.webp","/art/c1-0.webp","/art/c1-1.webp","/art/c1-2.webp","/art/c2-0.webp","/art/c2-1.webp","/art/c2-2.webp","/art/c3-0.webp","/art/c3-1.webp","/art/c3-2.webp","/art/c4-0.webp","/art/c4-1.webp","/art/c4-2.webp","/art/c5-0.webp","/art/c5-1.webp","/art/c5-2.webp","/art/cap.webp","/art/caught-gia-bandit.webp","/art/caught-gia-cinnamon.webp","/art/caught-gia-frost.webp","/art/caught-nia-bandit.webp","/art/caught-nia-cinnamon.webp","/art/caught-nia-frost.webp","/art/caught-rei-bandit.webp","/art/caught-rei-cinnamon.webp","/art/caught-rei-frost.webp","/art/caught-ruby-bandit.webp","/art/caught-ruby-cinnamon.webp","/art/caught-ruby-frost.webp","/art/caught-sunny-bandit.webp","/art/caught-sunny-cinnamon.webp","/art/caught-sunny-frost.webp","/art/caught-vesper-bandit.webp","/art/caught-vesper-cinnamon.webp","/art/caught-vesper-frost.webp","/art/chef0.webp","/art/chef1.webp","/art/chef2.webp","/art/chest.webp","/art/clock.webp","/art/crown.webp","/art/den0.webp","/art/den1.webp","/art/den2.webp","/art/den3.webp","/art/dinner.webp","/art/donut.webp","/art/escape.webp","/art/gem.webp","/art/i-book.webp","/art/i-daily.webp","/art/i-den.webp","/art/i-dog.webp","/art/i-fire.webp","/art/i-grill.webp","/art/i-map.webp","/art/i-phone.webp","/art/i-shop.webp","/art/level1.webp","/art/level2.webp","/art/level3.webp","/art/level4.webp","/art/level5.webp","/art/logo.webp","/art/loot0.webp","/art/loot1.webp","/art/loot10.webp","/art/loot11.webp","/art/loot12.webp","/art/loot13.webp","/art/loot14.webp","/art/loot15.webp","/art/loot16.webp","/art/loot17.webp","/art/loot18.webp","/art/loot19.webp","/art/loot2.webp","/art/loot20.webp","/art/loot21.webp","/art/loot22.webp","/art/loot23.webp","/art/loot24.webp","/art/loot25.webp","/art/loot26.webp","/art/loot27.webp","/art/loot28.webp","/art/loot29.webp","/art/loot3.webp","/art/loot30.webp","/art/loot4.webp","/art/loot5.webp","/art/loot6.webp","/art/loot7.webp","/art/loot8.webp","/art/loot9.webp","/art/magnet.webp","/art/mansion.webp","/art/mascot.webp","/art/night.webp","/art/panda0.webp","/art/panda1.webp","/art/pirate.webp","/art/r0-2.webp","/art/r0-3.webp","/art/r1-0.webp","/art/r1-1.webp","/art/r1-2.webp","/art/r1-3.webp","/art/r2-0.webp","/art/r2-1.webp","/art/r2-2.webp","/art/r2-3.webp","/art/roofs.webp","/art/run.webp","/art/shield.webp","/art/top.webp","/art/viking.webp","/art/wizard.webp","/art/wood.svg","/art/yard.webp","/atlas.css","/atlas.js","/bite-run.js","/bite.css","/bite.js","/chefs.css","/chefs.js","/city.css","/city.js","/crew.css","/crew.js","/edition.js","/endless.js","/festival.css","/festival.js","/game.css","/game.js","/heist.js","/hideout.css","/hideout.js","/journal.js","/manifest.webmanifest","/market.js","/night.css","/ranks.js","/rewards.css","/rewards.js","/rival.css","/rival.js","/sfx.js","/shame.css","/shame.js","/sprint.css","/sprint.js","/stack.js","/v2.css","/v5.css","/wanted.js"];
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
