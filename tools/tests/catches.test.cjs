'use strict'
const assert=require('node:assert/strict'),test=require('node:test')
const {sim}=require('./sim.cjs')
const chefs=['Ruby','Sunny','Gia','Nia','Rei','Vesper']
const pandas=['Bandit','Cinnamon','Frost']
const photo=(chef,panda)=>'art/caught-'+chef.toLowerCase()+'-'+panda.toLowerCase()+'.webp'
const play=(reduce=false)=>sim({frameMs:80,reduce,save:{characters:[1,2],bank:250,level:3,lifetime:120000}})

function panic(a){
  const pad=a.node('[data-dish="1"]'),point={clientX:190,clientY:325}
  pad.fire('pointerdown',point)
  a.until(s=>s.game.state==='panic',5200)
  pad.fire('pointerup',point)
  assert.equal(a.byId('bt-panic').hidden,false)
}
function shot(a,chef,panda){
  const screen=a.byId('outtake')
  a.until(()=>!screen.hidden,4200)
  assert.equal(screen.querySelector('img.sh-shot')?.src,photo(chef,panda))
  const words=screen.textContent+' '+screen.getAttribute('aria-label')
  for(const name of [chef,panda])assert.match(words,new RegExp(name,'i'))
  assert.ok(a.actions().includes('shskip'))
}
function result(a,path){
  a.until(s=>s.panel==='bt-result',4800)
  assert.equal(a.byId('outtake').hidden,true)
  assert.equal(a.snap().game.reason,'caught')
  assert.match(a.popup.textContent,/Busted!/)
  assert.ok(a.popup.querySelectorAll('img').some(img=>img.src===path),path)
  assert.equal(a.snap().save.bank,250)
}

test('All 18 catches follow kitchen and shop changes through panic, outtake and result',()=>{
  // Reuse one session so a stale image from any previous heist fails the test.
  const a=play()
  for(const [hero,panda] of pandas.entries()){
    if(hero){
      a.click('shop');a.click('tab:hero');a.click('buy:'+hero);a.click('close')
    }
    assert.equal(a.snap().save.hero,hero)
    for(const [level,chef] of chefs.entries()){
      const path=photo(chef,panda)
      assert.equal(a.run('Shame.photo('+level+','+hero+')'),path)
      a.click('kitchens');a.click('bite:'+level)
      assert.equal(a.byId('bt-caught').src,path)
      panic(a)
      assert.equal(a.byId('bt-caught').src,path)
      shot(a,chef,panda)
      if(level!==0)a.click('shskip')
      result(a,path)
      a.click('home')
    }
  }
})

test('A rescue hides the catch and an ordinary timeout gets no catch artwork',()=>{
  const a=play()
  a.click('bite')
  panic(a)
  a.click('dodge-bite')
  a.step(100)
  assert.equal(a.snap().game.saves,1)
  assert.equal(a.byId('bt-panic').hidden,true)
  assert.equal(a.byId('outtake').hidden,true)
  a.until(s=>s.panel==='bt-result',26000)
  assert.equal(a.snap().game.reason,'timeout')
  assert.ok(!a.popup.querySelectorAll('img').some(img=>img.src.includes('caught-')))
})

test('Reduced motion retains the pair on the result, even on a second catch',()=>{
  const a=play(true)
  a.click('shop');a.click('tab:hero');a.click('buy:2');a.click('close')
  a.click('kitchens');a.click('bite:5')
  panic(a)
  a.click('dodge-bite')
  a.until(s=>s.game.phase==='green',1500)
  a.key('Digit1',4000)
  result(a,photo('Vesper','Frost'))
})

test('Classic catches use the active venue, independent of the One More Bite kitchen',()=>{
  const a=play()
  a.click('shop');a.click('tab:hero');a.click('buy:1');a.click('close')
  a.click('modes');a.click('play');a.down()
  a.until(s=>s.mode==='ending',10000)
  a.up()
  shot(a,'Nia','Cinnamon')
  a.click('shskip')
  assert.equal(a.snap().panel,'result busted')
  assert.ok(a.actions().includes('again'))
})

test('The #catches album previews all pairs without buying or equipping anything',()=>{
  const a=sim({hash:'#catches',save:{bank:250,hero:1,characters:[1],biteLevel:2}})
  const original=JSON.stringify(a.snap().save)
  const preview=()=>a.popup.querySelector('img.sh-shot')
  const thumbs=()=>a.popup.querySelectorAll('img.sh-shot').map(img=>img.src)
  const expected=chefs.flatMap(chef=>pandas.map(hero=>photo(chef,hero)))
  assert.deepEqual(thumbs(),expected)
  for (const [i,path] of expected.entries()){
    a.click('shopen:'+i)
    assert.equal(preview().src,path)
    a.click('shback')
    assert.deepEqual(thumbs(),expected)
  }
  a.click('shopen:7')
  assert.equal(preview().src,photo('Gia','Cinnamon'))
  for(const [level,chef] of chefs.entries()){
    a.click('shchef:'+level)
    for(const [hero,panda] of pandas.entries()){
      a.click('shhero:'+hero)
      assert.equal(preview().src,photo(chef,panda))
      assert.equal(preview().getAttribute('alt'),chef+' caught '+panda)
      const selected=a.popup.querySelectorAll('[aria-pressed="true"]').map(b=>b.dataset.do)
      assert.deepEqual(selected,['shchef:'+level,'shhero:'+hero])
    }
  }
  assert.equal(JSON.stringify(a.snap().save),original)
  a.click('close');a.click('modes');a.click('book');a.click('catches')
  assert.deepEqual(thumbs(),expected)
  a.click('close');a.click('bite')
  assert.equal(a.byId('bt-caught').src,photo('Gia','Cinnamon'))
})

test('The direct gallery link also works with an unclaimed reward or a saved market run',()=>{
  const cases=[
    ['pending',{level:0,score:450,grabs:3,perfects:1},'offer'],
    ['route',{stage:1,middle:3,pot:1110,grabs:4,perfects:1,gems:2,cards:['shield','clock','bolt']},'route']
  ]
  for(const [field,value,panel] of cases){
    const a=sim({hash:'#catches',save:{[field]:value,bank:50}})
    assert.equal(a.popup.querySelectorAll('img.sh-shot').length,18)
    a.click('shopen:17')
    a.click('close')
    assert.equal(a.snap().panel,panel)
    assert.deepEqual(structuredClone(a.snap().save[field]),value)
    assert.equal(a.snap().save.bank,50)
  }
})
