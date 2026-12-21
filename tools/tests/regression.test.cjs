'use strict'
const assert=require('node:assert/strict'),test=require('node:test')
const {sim,flush}=require('./sim.cjs')
const play=(args={})=>sim({frameMs:80,...args})
const menu=(a,key)=>{if(!a.actions().includes(key))a.click('modes');a.click(key)}
const three=a=>{a.hold(525);a.hold(750);a.hold(750)}
test('Every legacy menu opens and closes without requests',()=>{
 const a=play()
 for(const name of ['crew','shop','scores','festival','arena','den','atlas','help','modes','trial','map','daily','book','install']){
   menu(a,name)
   assert.ok(a.popup.open,name)
   assert.ok(a.popup.textContent.trim(),name)
   a.click('close');assert.equal(a.popup.open,false)
 }
 assert.deepEqual(a.calls,[])
})
test('Classic keyboard play, pointer cancel, pause and single cash-out after reload',()=>{
 const a=play()
 menu(a,'play');a.step(3000);assert.equal(a.snap().game.time,30)
 a.hold(900,'pointercancel');assert.equal(a.snap().game.grabs,0)
 a.space(770);assert.equal(a.snap().game.score,20)
 a.key('Escape');const left=a.snap().game.time
 a.step(12500);assert.equal(a.snap().game.time,left)
 a.click('resume');a.until(s=>s.panel==='offer')
 const b=play({saveData:a.saveData});assert.equal(b.snap().panel,'offer')
 b.click('cash');assert.equal(b.snap().save.bank,20)
 b.click('cash',true);assert.equal(b.snap().save.bank,20)
 b.click('home');assert.equal(b.snap().mode,'home')
})
test('Endless checkpoint, replay and retirement with local-only scores',async()=>{
 const a=play()
 menu(a,'endless');await flush()
 assert.ok(a.snap().game.endless)
 three(a);a.until(s=>s.panel==='wave-clear')
 const s=a.snap(),earned=s.save.bank
 assert.ok(earned>0)
 assert.equal(a.run('Endless.verify(game.seed,[game.log]).score'),s.game.score)
 a.click('retire');assert.equal(a.snap().save.bank,earned);assert.ok(!a.actions().includes('post'))
 a.click('home');assert.equal(a.snap().mode,'home')
 assert.equal(a.calls.length,0)
})
test('Boss battle pause, perfect Ruby win, inactive loss, menu return',()=>{
 const a=play()
 menu(a,'arena');a.click('duel:0');a.node('[data-duel="go"]').click()
 a.step(500);a.world.fire('blur');a.step(10000);assert.equal(a.snap().mode,'arena')
 a.node('[data-duel="go"]').click()
 for(let i=0;i<600&&a.snap().mode==='arena';i++){
   const p=a.node('.aa-pad[data-mark="hit"]')
   if(p)p.fire('pointerdown')
   a.step(80)
 }
 assert.equal(a.snap().mode,'result')
 assert.equal(a.snap().save.duels[0],1)
 assert.match(a.popup.textContent,/Flawless/)
 const bank=a.snap().save.bank
 a.click('arena');a.click('duel:5');a.node('[data-duel="go"]').click()
 a.step(40000);assert.equal(a.snap().mode,'result');assert.equal(a.snap().save.bank,bank)
 a.click('home');assert.equal(a.snap().mode,'home')
})
test('Rewards chest and carnival wheel pay once across reload',()=>{
 const a=play()
 menu(a,'daily');a.click('reward-chest')
 const first=a.snap().save.bank
 assert(first>0)
 a.click('close');menu(a,'festival');a.click('fv-spin');a.step(3600)
 const both=a.snap().save.bank
 assert(both>first)
 const b=play({saveData:a.saveData})
 menu(b,'daily');assert(!b.actions().includes('reward-chest'));b.click('close')
 menu(b,'festival');assert(!b.actions().includes('fv-spin'))
 assert.equal(b.snap().save.bank,both)
})
test('Night Market checkpoint and cashout receipt',()=>{
 const a=play()
 menu(a,'night');three(a);a.until(s=>s.panel==='route')
 const pot=a.snap().save.route.pot;assert.ok(pot>0)
 const b=play({saveData:a.saveData})
 b.click('bankroute');assert.equal(b.snap().save.bank,pot)
})
test('City unlocks, chest, successful getaway and no duplicate payout',()=>{
 const a=play()
 menu(a,'atlas');a.click('atlas-pin:6');assert(!a.actions().includes('stop:6'))
 a.click('atlas-cache');a.click('atlas-cache',true);assert.equal(a.snap().save.bank,250)
 a.click('atlas-pin:0');a.click('stop:0')
 a.hold(1220);a.hold(710);a.hold(710);a.until(s=>s.mode==='sprint')
 a.key('Enter');a.key('ArrowRight');a.step(2000);a.key('ArrowLeft');a.step(2000);a.key('ArrowDown')
 a.step(1000);a.key('ArrowRight');a.step(1800);a.key('ArrowDown');a.step(1000);a.key('ArrowLeft');a.step(5000)
 assert.equal(a.snap().save.city[0],1)
 assert(a.snap().save.bank>250)
})
test('Storage disabled, catches and generating a wanted poster',async()=>{
 const a=play({noSave:true})
 menu(a,'play');a.hold(5000);a.step(4000);await flush()
 assert.equal(a.snap().mode,'result');assert.equal(a.snap().save.bank,0)
 assert(a.logs.includes('WANTED'))
 assert(a.snap().volatileSave)
})
