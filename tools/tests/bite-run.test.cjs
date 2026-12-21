'use strict'
// Exercise only the public actions that the browser wires to real gestures.
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const src=fs.readFileSync(path.join(__dirname,'../../game/bite-run.js'),'utf8')
const BiteRun=vm.runInNewContext(src+'\nBiteRun')
function setup(level=0,random=.5){
  const events=[]
  const g=new BiteRun(level,(event,d)=>events.push([event,d]),()=>random)
  return {g,events,named:key=>events.filter(e=>e[0]===key).map(e=>e[1])}
}
function step(g,t,hz){
  if(!hz){g.tick(t);return}
  for(let remaining=t;remaining>1e-8;remaining-=1/hz)g.tick(Math.min(remaining,1/hz))
}
function steal(g,index,hold=.054,hz){
  if(g.cool)step(g,g.cool+.005,hz)
  assert.ok(g.press(index),'could not press '+index+' during '+g.state)
  step(g,hold,hz)
  assert.ok(g.release(),'could not release during '+g.state+' '+g.phase)
  step(g,g.pullTime+.004,hz)
  assert.equal(g.state,g.table?'over':'idle','pull failed in '+g.phase)
}
function earn(g,hz){
  for(const i of [0,1,0])steal(g,i,.054,hz)
  assert.equal(g.grabs,3);assert.equal(g.unlocked,true)
  assert.equal(g.offers[2].title,'Birthday cake')
}
function waitGreen(g){
  for(let i=0;i<4;i++){
    if(g.phase==='green')return
    g.tick(g.remaining+.0001)
  }
  assert.fail('did not return to green')
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,'expected '+b+', got '+a)
test('No clock before input, banking unlocks on the third landing and pays once',()=>{
  const {g,named}=setup()
  g.tick(100);assert.equal(g.time,24)
  assert.equal(g.bank(),false)
  steal(g,0);steal(g,1)
  assert.equal(g.bank(),false);assert.equal(g.saved,0)
  g.tick(.13);assert.ok(g.press(0));g.tick(.1);assert.ok(g.release())
  assert.equal(g.bank(),false);assert.equal(g.score,150)
  g.tick(g.pullTime)
  assert.equal(g.canBank,true);assert.equal(g.score,200);assert.equal(g.saved,0)
  assert.equal(named('unlock').length,1)
  assert.equal(g.bank(),true);assert.equal(g.reason,'escape');assert.ok(g.winning)
  assert.equal(g.bank(),false);assert.equal(g.press(0),false);g.tick(100)
  assert.equal(g.saved,200);assert.deepEqual(named('finish'),['escape'])
})
test('Different hold tiers cost time to pull and award the amount displayed, even at exact thresholds',()=>{
  for(let i=0;i<3;i++){
    let prior=0
    for(const tier of [1,2,3]){
      const {g}=setup();const {hold,values}=g.offers[i]
      assert.ok(g.press(i));const secs=tier===1?.03:hold[tier-2];g.tick(secs)
      assert.equal(g.tier,tier);assert.equal(g.cost,values[tier-1])
      assert.ok(g.pullTime>prior);prior=g.pullTime
      assert.ok(g.release());assert.equal(g.pending.tier,tier)
      g.tick(prior-.002);assert.equal(g.score,0);assert.equal(g.items.length,0)
      g.tick(.002);assert.equal(g.score,values[tier-1]);assert.equal(g.items.length,1)
      assert.equal(g.items[0].points,g.score)
    }
  }
})
test('Cancelled reach, invalid pointer and overlapping presses cannot mint points',()=>{
  const {g}=setup()
  for(const invalid of [-1,3,1.5,'1',NaN,undefined])assert.equal(g.press(invalid),false)
  for(const t of [NaN,0,-2,Infinity])g.tick(t)
  assert.equal(g.started,false);assert.equal(g.release(),false)
  assert.ok(g.press(1));assert.equal(g.press(0),false);g.tick(.82)
  assert.equal(g.tier,2);assert.equal(g.release(true),true)
  assert.equal(g.state,'idle');assert.equal(g.index,-1);assert.equal(g.release(),false)
  assert.equal(g.grabs,0);assert.equal(g.score,0)
  assert.ok(g.press(2));g.tick(.05);g.release()
  assert.equal(g.press(0),false);assert.equal(g.distract(),false)
  g.tick(.14);assert.equal(g.grabs,1);assert.equal(g.press(0),false)
})
test('All chefs can reach the $5,000 cake, then the $10,000 table with a decoy',()=>{
  for(let level=0;level<6;level++){
    const {g,named}=setup(level)
    earn(g);steal(g,2,2.055)
    assert.equal(g.cake,true);assert.equal(g.table,false)
    assert.ok(g.items.at(-1).points>=5000)
    assert.equal(g.offers[2].title,'Whole table')
    assert.ok(g.distract());assert.equal(g.phase,'bait')
    assert.equal(g.distract(),false);steal(g,2,2.58)
    assert.equal(g.table,true);assert.equal(g.saved,g.score)
    assert.equal(g.items.at(-1).points,10000);assert.ok(g.saved>=15200)
    assert.equal(g.bank(),false);assert.deepEqual(named('finish'),['table'])
  }
})
test('First green after cake permits a table even without bait across 30/60/120 Hz',()=>{
  for(let level=0;level<6;level++)for(const hz of [30,60,120]){
    const {g}=setup(level,0)
    earn(g,hz);steal(g,2,2.055,hz);assert.ok(g.cake)
    waitGreen(g)
    if(g.hot===2)steal(g,1,.045,hz) // break Rei’s mirror trap
    steal(g,2,2.565,hz)
    assert.equal(g.reason,'table');assert.equal(g.saved,g.score)
    assert.equal(g.bait,1)
  }
})
test('Red during pull gives a frozen-clock rescue, consumes the dodge and cancels only the pending loot',()=>{
  const {g,named}=setup()
  steal(g,0);g.tick(.15);g.press(1)
  g.tick(g.remaining+.001);assert.equal(g.phase,'yellow')
  g.tick(g.remaining-.03);assert.ok(g.endangered);g.release()
  g.tick(.03);assert.equal(g.state,'panic')
  const clock=g.time;g.tick(1.1);near(g.time,clock)
  assert.equal(g.release(true),false);assert.equal(g.bank(),false);assert.equal(g.distract(),false)
  assert.ok(g.dodge());assert.equal(g.dodge(),false)
  assert.equal(g.pending,null);assert.equal(g.dodges,0);assert.equal(g.phase,'red')
  assert.equal(g.score,50);assert.equal(g.grabs,1)
  g.press(0);assert.equal(g.caught,true);assert.equal(g.saved,0)
  assert.deepEqual(named('finish'),['caught']);assert.equal(named('dodge').length,1)
})
test('Missing the dodge or missing the cash-out deadline both lose the unbanked haul',()=>{
  const {g}=setup();earn(g);g.tick(.12);g.press(2);g.tick(5)
  assert.equal(g.reason,'caught');assert.equal(g.saved,0);assert.equal(g.bank(),false)
  const {g:b}=setup();earn(b);b.tick(24)
  assert.equal(b.reason,'timeout');assert.equal(b.saved,0);assert.equal(b.bank(),false)
})
test('Releasing late enough to land a perfect earns 50% extra. Waiting too long triggers panic',()=>{
  for(const gap of [.1,-.03]){
    const {g}=setup()
    g.press(0);g.tick(g.remaining+.03);assert.equal(g.tier,3)
    g.tick(g.remaining-g.pullTime-gap);g.release();g.tick(g.pullTime)
    if(gap>0){
      assert.equal(g.score,450);assert.equal(g.perfects,1);assert.ok(g.items[0].perfect)
    }else{
      assert.equal(g.score,0);assert.equal(g.perfects,0);assert.equal(g.state,'panic')
    }
  }
})
test('Overloading the same side wobbles. Steady or rebalance with the middle dish to avoid losing the top item',()=>{
  for(const defense of ['steady','middle','none']){
    const {g,named}=setup()
    for(let i=0;i<3;i++)steal(g,0)
    assert.equal(g.wobbly,true);assert.equal(named('wobble').length,1)
    if(defense==='steady'){assert.ok(g.steady());assert.equal(g.steady(),false)}
    if(defense==='middle')steal(g,1)
    g.tick(3)
    assert.equal(g.wobbly,false);assert.equal(g.drops,defense==='none'?1:0)
    assert.equal(g.items.length,g.grabs-g.drops)
    assert.equal(g.score,g.items.reduce((a,b)=>a+b.points,0))
    if(g.drops){assert.equal(g.lostItem.points,50);assert.equal(named('drop').length,1)}
    assert.ok(g.bank());assert.equal(g.saved,g.score)
  }
})
test('Distraction cancels the current reach and clears suspicion. It is usable once per run',()=>{
  const {g,named}=setup()
  assert.equal(g.distract(),false)
  steal(g,1);steal(g,1)
  assert.equal(g.hot,1);g.tick(.12);g.press(1)
  assert.equal(named('alarm').at(-1),'Trap sprung!')
  assert.ok(g.distract());assert.equal(g.hot,-1);assert.equal(g.bait,0)
  assert.equal(g.release(),false);assert.equal(g.grabs,2)
  assert.equal(g.phase,'bait');assert.equal(named('toss').length,1)
  steal(g,2,1.52);assert.equal(g.items.at(-1).points,1000)
  assert.equal(g.distract(),false)
})
test('Chef personalities change actual timing and suspicion',()=>{
  for(let level=0;level<6;level++){
    const {g,named}=setup(level)
    steal(g,2,1.53)
    if(level===2)assert.ok(g.remaining<.21)
    if(level===3)assert.equal(named('alarm')[0],'Dinner bell!')
    if(level===4)assert.equal(g.hot,2)
    if(g.phase==='green')g.tick(g.remaining+.002)
    assert.equal(g.phase,'yellow');g.tick(g.remaining+.002)
    if(level===5)assert.ok(g.remaining>2.1)
    waitGreen(g)
    if(level===0)near(g.phaseLength,2.55+1.18*.5-.11)
    if(level===1){near(g.phaseLength,.72);assert.equal(named('notice')[0],'Double take!')}
  }
})
test('Seeded stress run: delayed frames and interrupted inputs preserve haul and one finish',()=>{
  for(let k=0;k<180;k++){
    let seed=k+1
    const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    const events=[]
    const g=new BiteRun(k%6,(key,d)=>events.push(key),r)
    g.press(k%3)
    for(let n=0;n<500&&!g.over;n++){
      const p=r()
      if(g.state==='idle'){
        if(p<.53)g.press(Math.floor(3*r()))
        else if(p<.58)g.steady()
        else if(p<.61)g.bank()
      }else if(g.state==='holding'){
        if(p<.24)g.release()
        else if(p<.27)g.release(true)
        else if(p<.28)g.distract()
      }else if(g.state==='panic'&&p<.27)g.dodge()
      const dt=r()<.05?r()*1.25:1/90+.15*r()
      g.tick(dt)
      assert.equal(g.items.length,g.grabs-g.drops)
      assert.equal(g.items.reduce((sum,a)=>sum+a.points,0),g.score)
      assert.ok(g.time>=0&&g.time<=24)
      assert.ok(Math.abs(g.lean)<=1)
      assert.ok(g.saves<=1)
    }
    g.tick(100)
    assert.equal(g.over,true)
    assert.equal(g.saved,g.winning?g.score:0)
    assert.equal(events.filter(e=>e==='finish').length,1)
  }
})
