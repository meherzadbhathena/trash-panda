'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const [input,output]=process.argv.slice(2)
assert(input&&output,'Usage: node tools/scripts/check.cjs game/index.html Trash-Panda-6.html')
const src=path.dirname(path.resolve(input))
const html=fs.readFileSync(output,'utf8'),index=fs.readFileSync(input,'utf8')
const blocks=[...html.matchAll(/<script data-game="([^"]+)">([\s\S]*?)<\/script>/g)].map(m=>[m[1],m[2]])
assert.equal(blocks[0][0],'assets')
const page=html.slice(0,html.indexOf('<script data-game="assets">'))
const sourceFiles=(tag,attr)=>[...index.matchAll(new RegExp('<'+tag+'\\b[^>]*?'+attr+'=["\']([^"\'?#]+)','gi'))].map(m=>m[1].replace(/^(?:\.\/|\/)/,''))
const css=sourceFiles('link','href').filter(a=>a.endsWith('.css'))
assert.deepEqual(blocks.slice(1).map(b=>b[0]),sourceFiles('script','src'))
assert.deepEqual([...page.matchAll(/<style data-style="([^"]+)">/g)].map(m=>m[1]),css)
assert.equal(html.match(/<script\b/gi).length,blocks.length)
assert(page.includes("connect-src 'none'")&&page.includes("worker-src 'none'"))
assert(page.includes(fs.readFileSync(path.join(src,'art','OFL.txt'),'utf8')))
for(const [tag] of page.matchAll(/<(?:link|img|video|source|audio|use|image)\b[^>]*>/gi)){
  for(const [,attr] of tag.matchAll(/\b(?:src|href|poster)=["']([^'"]*)['"]/gi))
    assert(/^(?:data:|#)/.test(attr),'External media '+attr.slice(0,90))
}
for(const [,url] of page.matchAll(/url\(\s*["']?([^"'\s)]+)["']?\s*\)/gi))
  assert(/^(?:data:|#)/i.test(url),'External CSS URL '+url.slice(0,90))
const images=[...page.matchAll(/\bdata-offline="([^"]+)"/g)].map(m=>({dataset:{offline:m[1]}}))
assert(images.length>0)
const props=new Map(),document={
 documentElement:{style:{setProperty:(name,value)=>props.set(name,value)}},
 querySelectorAll:q=>{assert.equal(q,'[data-offline]');return images}
}
const context=vm.createContext({document})
vm.runInContext(blocks[0][1],context,{filename:'assets'})
const api=vm.runInContext('__tpOffline',context)
for(const el of images)assert(el.src.startsWith('data:image/'))
for(const [,key] of page.matchAll(/var\((--tp-bg-\d+)\)/g))assert(props.get(key)?.startsWith('url("data:image/'))
let artCount=0
for(const f of fs.readdirSync(path.join(src,'art'),{recursive:true})){
  if(!/\.(?:webp|png|svg|avif|jpe?g|gif|woff2?|ttf|mp3|wav|ogg|mp4)$/i.test(f))continue
  const file='art/'+f
  const data=fs.readFileSync(path.join(src,file)).toString('base64')
  artCount++
  if(/\.(?:svg|woff2?|ttf)$/i.test(f)&&page.includes(data))continue
  const raw=api.src('/'+file+'?v=6')
  assert(raw.startsWith('data:')&&raw.slice(raw.indexOf(',')+1)===data,'Asset mismatch '+f)
  assert(api.src(raw)===raw)
  assert(api.markup('<img src="./'+file+'?v=3">')==='<img src="'+raw+'">','Dynamic image mismatch '+f)
  assert(api.markup('url("'+file+'")')==='url("'+raw+'")','CSS mismatch '+f)
}
assert(artCount>=100)
assert.throws(()=>api.src('art/unknown-asset-test.webp'))
for(const [name,code] of blocks.slice(1)){
  assert(!/location\?*\.protocol\s*===\s*['"]https:/.test(code),'Possible HTTPS functionality in '+name)
  new vm.Script(code,{filename:name})
}
new vm.Script(blocks.slice(1).map(b=>b[1]).join('\n;\n'),{filename:'bundle'})
console.log('Verified all',artCount,'art and font files byte-for-byte,',blocks.length-1,'scripts,',css.length,'stylesheets,',images.length,'static images and',props.size,'CSS image variables')

// Execute the generated HTML with the same test fixture as the source game.
async function smoke(){
  const {sim,flush}=require('../tests/sim.cjs')
  const start=options=>sim({base:path.dirname(path.resolve(output)),filename:path.basename(output),frameMs:80,...options})
  function noNetwork(a){
    assert.equal(a.calls.length,0,'Unexpected fetch attempt')
    assert.equal(a.assets.size,0,'Unresolved media URL')
    assert(!/(?:src|poster)=["'](?:https?:|\.?\/?art\/)/i.test(a.popup.innerHTML))
  }
  const a=start()
  noNetwork(a)
  assert(a.byId('yard').style.backgroundImage.includes('data:image/'))
  if(a.run('typeof BiteRun!=="undefined"&&typeof BiteStack!=="undefined"')){
    const game=a.run(`(()=>{
      const stack=new BiteStack(document.createElement('canvas'),preload)
      const r=new BiteRun()
      for(const i of [0,1,0]){
        r.press(i);r.tick(.1);r.release();r.tick(.34)
        stack.draw(r.items,r.elapsed,{lean:r.lean})
      }
      r.bank()
      return r
    })()`)
    assert.equal(game.grabs,3)
    assert(game.saved>0)
    noNetwork(a)
    console.log('Verified three One More Bite steals, tray image loading and banking')
  }
  for(const menu of ['showMap()','showDen()','showBook()','showShop()','showDaily()','City.map()','Crew.show()','Arena.show()','Festival.show()','Edition.more()','Ladder.scores()']){
    a.run(menu)
    await flush()
    noNetwork(a)
    assert(a.popup.open,menu+' did not open')
    a.run('closePanel()')
  }
  for(let chef=0;chef<6;chef++){
    a.run('start('+chef+',true)')
    a.hold(680);assert.equal(a.snap().game.grabs,1)
    for(const img of a.all('#chef img'))assert(img.src.startsWith('data:image/'))
    noNetwork(a);a.run('leave()')
  }
  a.run('Ladder.launch()');await flush()
  a.hold(525);a.hold(750);a.hold(750);a.step(16600)
  assert(a.actions().includes('nextwave'));a.click('nextwave')
  a.hold(525);a.step(17200)
  assert(!a.actions().includes('post'))
  noNetwork(a)
  const b=start({noSave:true,protocol:'https:',extras:{navigator:{onLine:true,serviceWorker:{
    register(){throw Error('Offline copy tried to register a service worker')}
  }}}})
  b.run('Ladder.scores()');await flush()
  noNetwork(b)
  b.run('closePanel();start(0,true);showBusted(2)');await flush()
  noNetwork(b)
  console.log('Verified offline startup, 11 menus, six chefs, two Endless waves, poster with storage off and zero network requests')
}
smoke().catch(err=>{console.error(String(err.stack).slice(-1200));process.exitCode=1})
