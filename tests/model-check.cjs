'use strict';
// Run with: node tests/model-check.cjs
// Use SIM=1 node tests/model-check.cjs for optional progression estimates.
const assert=require('node:assert/strict');
const test=require('node:test');
const {Heist,venues,foods}=require('../heist.js');
const EPS=1e-6;
function build(opts={},rng=()=>.95) {
  const events=[];
  const h=new Heist((type,data)=>events.push({type,data}),opts,rng);
  const get=type=>events.filter(ev=>ev.type===type).map(ev=>ev.data);
  return {h,events,get};
}
function advance(h,t) {h.tick(t+EPS);}
function ordinary(h,t) {h.press();h.tick(t);h.release();}
function perfect(h) {
  assert.ok(['away','distract'].includes(h.phase));
  h.press();
  advance(h,h.remaining);
  assert.equal(h.phase,'turn');
  assert.ok(!h.perfect);
  h.tick(h.remaining-h.perfectWindow-.001);
  assert.ok(!h.perfect);
  h.tick(.002);
  assert.ok(h.perfect);
  h.release();
}
function waitSafe(h) {
  for(let i=0;i<3&&!h.over&&!['away','distract'].includes(h.phase);i++)advance(h,h.remaining);
}
function seeded(n){
  let x=n>>>0;
  return ()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
}
test('venue thresholds, starting plates, price scaling, every food reachable',()=>{
  assert.deepEqual(venues.map(v=>v.need),[0,2500,10000,25000,50000,100000]);
  assert.equal(foods.length,25);
  const all=new Set();
  venues.forEach((v,level)=>{
    const {h}=build({level});assert.equal(h.venue,v);assert.deepEqual(h.food,v.special);
    assert.notStrictEqual(h.food,v.special);
    for(let i=0;i<3;i++){
      assert.equal(h.price(i),Heist.prices[i]*v.rate);
      for(const idx of [v.mix[i],v.special[i]]){assert.ok(foods[idx]);all.add(idx);}
    }
  });
  assert.equal(all.size,24);
});
test('idle, tiny tap, canceled gesture, cooldown and terminal idempotence',()=>{
  const {h,get}=build();h.tick(180);assert.equal(h.time,30);assert.equal(h.started,false);
  ordinary(h,.04);assert.equal(h.score,0);assert.equal(get('miss').length,1);
  h.press();h.tick(.5);assert.equal(h.target,-1);
  h.tick(.15);assert.equal(h.target,0);h.release(true);
  assert.equal(h.score,0);assert.equal(get('miss').length,1);
  ordinary(h,.68);assert.equal(h.score,20);assert.equal(h.food[0],3);
  h.tick(90);assert.equal(h.over,true);assert.equal(h.time,0);
  h.press();h.tick(20);h.release();h.finish('caught');
  assert.deepEqual(get('finish'),[{reason:'escaped',evidence:0}]);
});
test('just below or above each reach threshold',()=>{
  for(const [i,t] of Heist.reachTimes.entries()){
    const {h}=build();h.press();h.tick(t-EPS);assert.equal(h.target,i-1);
    h.tick(2*EPS);assert.equal(h.target,i);h.release();
    assert.equal(h.score,Heist.prices[i]);assert.equal(h.grabs,1);
  }
});
test('watch catches both held and new input, never input released in time',()=>{
  for(let level=0;level<6;level++){
    for(const [hold,during] of [[true,false],[false,true],[false,false]]){
      const {h,get}=build({level});
      h.press();advance(h,h.remaining);assert.equal(h.phase,'turn');
      h.tick(h.remaining-.001);assert.equal(h.over,false);
      if(!hold)h.release();
      h.tick(.002);
      if(during){assert.equal(h.phase,'watch');h.press();}
      if(!hold&&!during){assert.equal(h.over,false);continue;}
      assert.equal(h.over,true);assert.equal(get('finish')[0].reason,'caught');
      assert.equal(get('finish')[0].evidence,venues[level].special[2]);
    }
  }
});
test('ordinary warning combo builds to 5 and safe grab resets it',()=>{
  const {h,get}=build();
  for(const expected of [2,3,4,5,5]){
    h.press();advance(h,h.remaining);assert.equal(h.phase,'turn');
    const price=h.price(h.target);h.release();
    const last=get('grab').at(-1);assert.equal(last.points,price*expected);assert.equal(last.combo,expected);
    assert.equal(last.perfect,false);waitSafe(h);
  }
  ordinary(h,.55);assert.equal(h.combo,1);assert.equal(h.bestCombo,5);
});
test('third perfect activates exactly five bonus seconds, normal timer frozen, rapid auto steals',()=>{
  for(const level of [0,1,2,3,4,5]){
    const {h,get}=build({level});
    for(let i=1;i<=3;i++){
      perfect(h);assert.equal(h.perfects,i);
      const last=get('grab').at(-1);assert.equal(last.combo,2*(i+1));assert.equal(last.perfect,true);
      assert.equal(last.points,Heist.prices[last.index]*venues[level].rate*last.combo);
      if(i<3){assert.equal(h.charge,i);waitSafe(h);}
    }
    assert.equal(h.fever,true);assert.equal(get('fever').length,1);assert.equal(h.charge,0);
    assert.equal(h.remaining,5);
    const t=h.time;
    h.press();h.tick(5-.001);assert.equal(h.time,t);assert.ok(h.grabs>12);
    assert.equal(h.phase,'fever');h.tick(.002);assert.equal(h.phase,'away');
    assert.ok(Math.abs(t-.001-h.time)<EPS);
    for(const grab of get('grab').slice(3)){assert.equal(grab.frenzy,true);assert.equal(grab.combo,2);}
  }
});
test('fake turn continuity and rare burger eat, price, rotation, mixed menu',()=>{
  const {h,get}=build({},()=>0);
  ordinary(h,.5);waitSafeAfterFirst(h);
  assert.equal(h.phase,'distract');assert.equal(h.food[2],24);
  assert.equal(h.price(2),1000);assert.equal(get('gold').length,1);
  ordinary(h,2);assert.equal(h.golds,1);assert.equal(h.food[2],2);assert.equal(h.score,1020);
  advance(h,h.remaining);h.press();advance(h,h.remaining);
  assert.equal(h.phase,'away');assert.equal(get('fake').length,1);assert.equal(h.down,true);
  advance(h,h.remaining);advance(h,h.remaining);
  assert.equal(get('finish')[0].reason,'caught');
});
function waitSafeAfterFirst(h){advance(h,h.remaining);waitSafe(h);}
test('all three distractions can occur, Beach distraction lasts longer',()=>{
  const types=new Set(),duration=[];
  for(let level=0;level<6;level++){
    const {h}=build({level},()=>0);
    ordinary(h,.5);waitSafeAfterFirst(h);
    assert.equal(h.phase,'distract');types.add(h.disturbance);duration.push(h.duration);
  }
  assert.deepEqual(types,new Set(['phone','dog','grill']));
  assert.equal(Math.max(...duration),duration[1]);assert.ok(duration[1]>duration[0]);
});
test('double-or-nothing raises difficulty, requires three grabs and catches as expected',()=>{
  for(const n of [0,1,2,3]){
    const {h,get}=build({stake:900});
    assert.equal(h.stake,900);assert.ok(h.challenge>build().h.challenge);
    if(n===0)ordinary(h,.01);
    for(let i=0;i<n;i++)ordinary(h,i?.66:.46);
    assert.equal(h.grabs,n);
    h.tick(40);assert.ok(h.over);
    assert.equal(get('finish')[0].reason,n<3?'short':'escaped');assert.equal(h.qualified,n>=3);
  }
  const {h,get}=build({stake:900});h.press();h.tick(5);assert.equal(get('finish')[0].reason,'caught');
});
test('practice flag and one-time finish at timeout with no grabs',()=>{
  const {h,get}=build({practice:true});assert.equal(h.practice,true);
  h.press();h.release();h.tick(30.01);assert.equal(get('finish').length,1);
  assert.equal(get('finish')[0].reason,'escaped');assert.equal(h.score,0);
});
test('500 deterministic sessions have coherent points, food IDs, counters and terminal events',()=>{
  for(let seed=0;seed<500;seed++){
    const rng=seeded(seed+23);const {h,get}=build({level:seed%6,stake:seed%3===0?20:0},rng);
    for(let step=0;!h.over && step<3000;step++) {
      if(h.down){if((h.phase==='turn'&&rng()<.28)||rng()<.035)h.release();}
      else if(h.phase!=='watch'&&rng()<.7)h.press();
      h.tick(.008+rng()*.082);
      assert.ok(h.remaining>=0&&h.time>=0&&h.time<=30);
      assert.ok(h.charge>=0&&h.charge<3);
      assert.ok(h.food.every(i=>foods[i]));assert.ok(h.combo>=0&&h.combo<=5);
    }
    const all=get('grab');
    assert.equal(h.over,true);assert.equal(get('finish').length,1);
    assert.equal(h.grabs,all.length);assert.equal(h.score,all.reduce((s,g)=>s+g.points,0));
    assert.equal(h.perfects,all.filter(g=>g.perfect).length);
    assert.equal(h.golds,all.filter(g=>g.food===24).length);
    assert.equal(get('fever').length,Math.floor(h.perfects/3));
  }
});
if(process.env.SIM){
  function run(level,strategy,reps=200){
    let scores=[],fevers=0,golds=0,escaped=0;
    for(let i=0;i<reps;i++){
      const rng=seeded(12345+173*i);
      const {h,get}=build({level},rng);
      let wait=0,phase='';
      for(let n=0;n<5000&&!h.over;n++){
        if(h.phase!==phase){
          phase=h.phase;
          wait=phase==='turn'?(strategy==='perfect'?h.duration-h.perfectWindow*.60:.18+rng()*.27):.15+rng()*.2;
        }
        wait-=1/60;
        if(h.fever&&!h.down)h.press();
        else if(phase==='turn'&&wait<=0&&h.down)h.release();
        else if((phase==='away'||phase==='distract')&&!h.down && wait<=0)h.press();
        h.tick(1/60);
      }
      if(get('finish')[0]?.reason==='escaped')escaped++;
      scores.push(h.score);fevers+=get('fever').length;golds+=h.golds;
    }
    return [strategy,venues[level].name,'mean',Math.round(scores.reduce((s,x)=>s+x,0)/reps),'survival',escaped/reps,'fever',fevers/reps,'gold',golds/reps].join(' ');
  }
  for(let i=0;i<6;i++)for(const s of ['normal','perfect'])console.log(run(i,s));
}
