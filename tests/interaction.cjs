'use strict';
// Simulated UI and timing smoke tests for the game's actual classic scripts, in HTML order.
// Run with node tests/interaction.cjs. This is a small DOM stub, not a live browser or renderer.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),test=require('node:test');
const base=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(base,name),'utf8');
const markup=read('index.html');
const scripts=[...markup.matchAll(/<script src="([^"?]+)/g)].map(m=>m[1]);
const noop=()=>{},flush=()=>new Promise(r=>setImmediate(r));
const keyName='trashpanda-save-2';
const storeFrom=data=>new Map([[keyName,JSON.stringify(data)]]);
function sim({w=390,h=844,saveData=new Map(),noSave=false,random=.95,native=false,hash=""}={}){
  const listeners={},controls={},timers=new Map(),frames=new Map(),els={},flags={posted:[],download:[],drawn:[]};
  const listener=key=>(ev,fn)=>(listeners[key+ev]??=[]).push(fn);
  const emit=(key,event={})=>{assert.ok(listeners[key],key);for(const fn of listeners[key])fn(event)};
  const clock={t:0,now(){return this.t}};
  let id=0;
  const style=()=>({setProperty(k,v){this[k]=v}});
  function imageURL(s){if(!s)return;const f=path.join(base,s.split('?')[0]);assert.ok(fs.existsSync(f),'missing asset: '+s)}
  function node(name=''){
    const children={},cls=new Set();
    let html='',src='';
    const brush=new Proxy({createLinearGradient:()=>({addColorStop:noop}),fillText:s=>flags.drawn.push(s)},{get:(o,k)=>o[k]??noop});
    const n={
      classList:{add:c=>cls.add(c),remove:c=>cls.delete(c),toggle:(c,b)=>b?cls.add(c):cls.delete(c),contains:c=>cls.has(c)},
      set className(s){cls.clear();s.split(' ').forEach(c=>cls.add(c))},
      get className(){return [...cls].join(' ')},
      style:style(),dataset:{},hidden:false,textContent:'',open:false,scrollTop:0,
      get src(){return src},set src(s){imageURL(s);src=s},
      get innerHTML(){return html},set innerHTML(s){
        html=s;for(const key of Object.keys(children))delete children[key];
        for(const m of s.matchAll(/src="([^"]+)"/g)) imageURL(m[1]);
        if(name==='popup') {
          for(const k of ['message','poster','heading'])delete els[k];
          for(const m of s.matchAll(/id="([^"]+)"/g))els[m[1]]=node(m[1]);
        }
      },
      setAttribute:(k,v)=>{n[k]=v},getAttribute:k=>n[k],appendChild:noop,remove:noop,
      offsetWidth:w*.25,offsetHeight:w*.25,offsetTop:h*.7,offsetLeft:w*.21,
      getBoundingClientRect:()=>({x:w*.35,y:h*.5,width:w*.2,height:w*.2}),
      setPointerCapture:noop,focus:noop,animate:()=>({cancel:noop}),addEventListener:listener(name),
      getContext:()=>brush,toBlob:fn=>fn(new Blob(['placeholder'],{type:'image/png'})),toDataURL:()=>null,
      click(){if(name==='a')flags.download.push(this.download)},
      showModal(){this.open=true},close(){this.open=false},
      querySelector(q){
        if(q==='[data-do="share"]')return children[q]??=Object.assign(node('share'),{disabled:true});
        if(name==='popup'&&q.includes('.action')&&!html.includes('class="action'))return null;
        if(name==='popup'&&q.includes('.close')&&!html.includes('orb close'))return null;
        return children[q]??=node(name+q)
      }
    };
    return n;
  }
  for(const m of markup.matchAll(/id="([^"]+)"/g))els[m[1]]=node(m[1]);
  els.board.hidden=true;
  const queryLists={'.plate':[node(),node(),node()],'#chef img':[node(),node(),node()],'#pips i':[node(),node(),node()],'[data-do="sound"]':[node()]};
  const doc={hidden:false,body:node(),fonts:{load:()=>Promise.resolve()},addEventListener:listener('doc'),createElement:node,
    getElementById(k){assert.ok(els[k],'missing id '+k);return els[k]},
    querySelectorAll(q){assert.ok(queryLists[q],'unhandled selector '+q);return queryLists[q]}
  };
  const sandbox={
    console,location:{hash},performance:clock,document:doc,innerWidth:w,innerHeight:h,devicePixelRatio:2,addEventListener:listener('window'),Blob,URL,File,
    navigator:native?{share:async data=>{flags.posted.push(data.files[0].name)},canShare:()=>true}:{},
    Image:class {complete=true;naturalWidth=420;naturalHeight=425;set src(s){imageURL(s);this.url=s;if(this.onload)queueMicrotask(this.onload)}get src(){return this.url}},
    matchMedia:q=>({matches:q.includes('aspect-ratio')&&w<=h}),
    localStorage:{getItem:k=>{if(noSave)throw new Error('Storage blocked');return saveData.get(k)??null},setItem:(k,v)=>{if(noSave)throw new Error('Storage blocked');saveData.set(k,v)}},
    requestAnimationFrame:f=>{frames.set(++id,f);return id},cancelAnimationFrame:i=>frames.delete(i),
    setTimeout:(f,ms)=>{timers.set(++id,{f,t:clock.t+ms});return id},clearTimeout:i=>timers.delete(i)
  };
  sandbox.window=sandbox;
  const ctx=vm.createContext(sandbox);
  vm.runInContext('Math.random=()=>'+random,ctx);
  for(const script of scripts)vm.runInContext(read(script),ctx,{filename:script});
  const snap=vm.runInContext('()=>({save,game,mode,panel,shopTab,volatileSave,currentPose})',ctx);
  const step=ms=>{const end=clock.t+ms;while(clock.t<end){
      clock.t=Math.min(clock.t+(global.slowStep||20),end);
      const work=[...frames];frames.clear();for(const [,f] of work)f(clock.t);
      for(const [k,{f,t}] of [...timers])if(t<=clock.t){timers.delete(k);f()}
    }};
  const click=(act,force=false)=>{
    const visible=els.popup.open?els.popup.innerHTML:markup;
    if(!force)assert.ok(visible.includes('data-do="'+act+'"'),'action '+act+' missing in '+snap().panel);
    const b={dataset:{do:act}};emit('docclick',{target:{closest:()=>b}});
  };
  const down=(pointerId=30)=>emit('boardpointerdown',{pointerId,isPrimary:true,button:0,target:{closest:()=>null},preventDefault:noop});
  const up=(type='pointerup',pointerId=30)=>emit('window'+type,{pointerId,type});
  const hold=(ms,kind='pointerup')=>{down();step(ms);up(kind)};
  const key=(code='Space',dir='down')=>emit('dockey'+dir,{key:code,code,preventDefault:noop,target:{closest:()=>null}});
  const space=ms=>{key();step(ms);key('Space','up')};
  const until=predicate=>{for(let i=0;i<2400&&!predicate(snap());i++)step(20);assert.ok(predicate(snap()),'condition not met in '+snap().mode)};
  return {step,click,down,up,hold,key,space,snap,until,els,doc,emit,flags,saveData,queryLists};
}
for(const [w,h] of [[390,844],[844,390],[1440,900]]){
  test(w+'×'+h+' pointer, keyboard, cancel, red warning, poster, replay and pause', async()=>{
    const {snap,els,step,click,down,up,hold,key,space,emit,flags}=sim({w,h,native:w===844});
    click('help');assert.match(els.popup.innerHTML,/How to play/);click('play');step(4500);
    assert.equal(snap().game.time,30);assert.equal(snap().mode,'play');
    hold(2600);assert.equal(snap().game.score,280);assert.equal(snap().game.phase,'turn');
    assert.equal(snap().currentPose,3);step(900);assert.equal(snap().game.phase,'watch');
    assert.equal(snap().currentPose,2);down();assert.equal(snap().mode,'ending');up();step(600);await flush();
    assert.equal(snap().panel,'result busted');assert.match(els.poster['aria-label'],/Grand theft Lobster at Backyard BBQ\. Haul \$280/);
    assert.equal(els.poster.width,1320);assert.equal(els.poster.height,800);assert.equal(els.popup.querySelector('[data-do="share"]').disabled,false);
    assert.ok(flags.drawn.includes('WANTED'));click('share');await flush();
    assert.deepEqual(w===844?flags.posted:flags.download,['trash-panda-wanted.png']);
    assert.equal(snap().save.bank,0);assert.ok(snap().save.foods.includes(2));
    click('again');hold(660,'pointercancel');assert.equal(snap().game.grabs,0);
    space(1450);assert.equal(snap().game.score,60);key('Escape');assert.equal(snap().mode,'pause');
    const t=snap().game.time;step(3500);assert.equal(snap().game.time,t);click('resume');
    emit('windowblur');assert.equal(snap().mode,'pause');click('resume');step(31000);
    assert.equal(snap().panel,'offer');click('cash');assert.equal(snap().save.bank,60);
    click('home');assert.equal(snap().mode,'home');
  });
}
test('all five locked practice venues: poses, menus, replay, no bank or unlocks',()=>{
  const {snap,els,step,click,hold,queryLists}=sim();
  for(let i=1;i<6;i++){
    click('map');assert.match(els.popup.innerHTML,/Heist map/);click('practice:'+i);
    assert.equal(snap().game.practice,true);assert.equal(snap().game.level,i);
    assert.equal(els.ribbon.textContent,snap().game.venue.chef+' · Practice');
    assert.equal(queryLists['#chef img'][2].src.split('?')[0],'art/c'+i+'-2.webp');
    hold(900);step(31000);assert.match(els.popup.innerHTML,/PRACTICE/);
    assert.equal(snap().save.pending,null);assert.equal(snap().save.bank,0);
    assert.equal(snap().save.foods.length,0);assert.equal(snap().save.wins,0);
    click('again');assert.equal(snap().game.practice,true);click('pause');click('home');
    assert.equal(snap().save.level,0);
  }
});
test('pending offer survives reload, cash out exactly once with hideout boost',()=>{
  const saveData=storeFrom({den:2,bank:55});let app=sim({saveData});
  app.click('play');app.hold(2750);app.step(31000);assert.equal(app.snap().save.pending.score,280);
  app=sim({saveData,hash:'#map'});assert.equal(app.snap().panel,'offer');app.emit('popupcancel',{preventDefault:noop});
  assert.equal(app.snap().panel,'offer');app.click('cash');app.click('cash',true);assert.equal(app.snap().save.bank,363);
  app=sim({saveData});assert.equal(app.snap().mode,'home');assert.equal(app.snap().save.bank,363);assert.equal(app.snap().save.best,308);
});
test('double or nothing success pays double plus loot while failure never spends bank',async()=>{
  for(const kind of ['success','short','busted','quit']){
    const {click,hold,snap,step,els}=sim({saveData:storeFrom({bank:55})});
    click('play');hold(2750);step(31000);click('risk');assert.equal(snap().game.stake,280);
    assert.equal(snap().save.pending,null);assert.equal(els.ribbon.textContent,'Double · 0/3');
    if(kind==='quit'){click('pause');assert.doesNotMatch(els.popup.innerHTML,/Switch chef/);click('home')}
    else if(kind==='busted'){hold(3300);step(700);await flush();assert.match(els.poster['aria-label'],/Haul \$280/)}
    else if(kind==='short'){hold(580);step(31000);assert.match(els.popup.innerHTML,/Too slow/)}
    else {
      hold(480);hold(680);hold(680);assert.equal(snap().game.grabs,3);
      const amount=2*280+snap().game.score;
      step(31000);assert.match(els.popup.innerHTML,/Doubled!/);assert.equal(snap().save.bank,55+amount);continue;
    }
    assert.equal(snap().save.bank,55);assert.equal(snap().save.pending,null);
  }
});
test('complete fever chain, bonus sweeps, daily claim exactly once, collection',()=>{
  const {snap,els,step,click,down,up,until}=sim();
  click('play');
  for(let n=1;n<=3;n++){
    until(({game:g})=>['away','distract'].includes(g.phase));down();
    until(({game:g})=>g.perfect);assert.equal(els.signal.querySelector('b').textContent,'Now!');
    up();assert.equal(snap().game.perfects,n);
  }
  assert.equal(snap().game.fever,true);const time=snap().game.time;down();step(4600);
  assert.equal(snap().game.time,time);assert.ok(snap().game.grabs>10);
  step(500);up();step(31000);click('cash');click('home');
  click('book');assert.match(els.popup.innerHTML,/Collected/);click('close');
  const before=snap().save.bank;click('daily');assert.match(els.popup.innerHTML,/Claim/);
  click('claim:0');click('claim:0',true);assert.equal(snap().save.bank,before+250);assert.match(els.popup.innerHTML,/Paid/);
});
test('shop tabs, owned items, unlocks, hideout, map, persistent hero art, sound',()=>{
  const saveData=storeFrom({lifetime:110000,bank:50000,best:2000});
  let a=sim({saveData});
  a.click('shop');a.click('buy:3');assert.equal(a.snap().save.hat,'crown');
  a.click('buy:4');a.click('buy:4');assert.equal(a.snap().save.hat,'donut');assert.equal(a.snap().save.bank,49650);
  a.click('tab:hero');a.click('buy:2');assert.equal(a.snap().save.hero,2);a.click('tab:hat');a.click('close');
  a.click('den');a.click('upgrade');assert.equal(a.snap().save.den,1);a.click('close');a.click('sound');
  a.click('map');a.click('mapplay:5');assert.equal(a.snap().save.level,5);assert.equal(a.snap().game.practice,false);
  a=sim({saveData});assert.equal(a.snap().save.sound,false);assert.equal(a.snap().save.bank,44650);
  assert.equal(a.snap().save.lifetime,110000);assert.equal(a.snap().save.hero,2);assert.equal(a.snap().save.hat,'donut');
  a.click('play');assert.equal(a.els.thief.querySelector('.portrait').src,'art/r2-0.webp');
  assert.equal(a.els.thief.querySelector('.hat').src,'art/donut.webp');
});
test('legacy best & hat migration, blocked storage fallback, unavailable purchases',()=>{
  const old=new Map([['trashpanda-save-1',JSON.stringify({best:850,hat:'pirate',sound:false})]]);
  const a=sim({saveData:old});assert.equal(a.snap().save.best,850);assert.equal(a.snap().save.hat,'pirate');assert.equal(a.snap().save.sound,false);
  const b=sim({noSave:true});assert.equal(b.snap().volatileSave,true);b.click('shop');b.click('buy:4');
  assert.equal(b.snap().save.bank,0);assert.equal(b.snap().save.hat,'');b.click('close');b.click('play');b.hold(499);b.step(31500);b.click('cash');
  assert.equal(b.snap().save.bank,20);assert.match(b.els.popup.innerHTML,/Storage is off/);
});
test('slow display honors real holds, bonus window and full round duration',()=>{
  for(const delay of [100,220,340,460]){
    global.slowStep=delay
    const a=sim()
    a.click('map');a.click('practice:1');a.hold(3120)
    assert.equal(a.snap().game.perfects,1)
    assert.equal(a.snap().game.score,840)
    assert.ok(Math.abs(a.snap().game.time-26.88)<.001)
    a.step(26881);assert.equal(a.snap().game.over,true);a.step(201);assert.equal(a.snap().panel,'result receipt')
  }
  global.slowStep=20
})

test('the map, all six chefs and the three turn cues agree on every level',()=>{
  const a=sim({hash:'#map',saveData:storeFrom({lifetime:105000,bank:1234})});
  const chefs=['Ruby','Sunny','Gia','Nia','Rei','Vesper'];
  const sprites=new Set();
  assert.equal(a.snap().panel,'locations wide');
  const map=a.els.popup.innerHTML;
  for(const [id,chef] of chefs.entries()){
    assert.ok(map.includes('class="chef-name">'+chef+'</b>'));
    a.click('mapplay:'+id);
    const venue=a.snap().game.venue;
    assert.equal(venue.chef,chef);
    assert.equal(a.els.ribbon.textContent,chef);
    assert.equal(a.els.board['aria-label'],venue.name+' with Chef '+chef);
    for(const [pose,img] of a.queryLists['#chef img'].entries()){
      const p=img.src.split('?')[0];
      assert.equal(p,'art/'+(id?'c'+id+'-':'chef')+pose+'.webp');
      if(pose===2)assert.ok(map.includes('src="'+img.src+'"'));
      const bytes=fs.readFileSync(path.join(base,p));
      assert.equal(bytes.toString('ascii',8,12),'WEBP');
      sprites.add(require('node:crypto').createHash('sha256').update(bytes).digest('hex'));
    }
    assert.equal(a.els.board.dataset.phase,'away');
    a.hold(600);
    a.until(s=>s.game.phase==='turn');
    assert.equal(a.els.board.dataset.phase,'turn');
    a.until(s=>s.game.phase==='watch');
    assert.equal(a.els.board.dataset.phase,'watch');
    a.click('pause');a.click('map');
  }
  assert.equal(sprites.size,18);
  assert.equal(a.snap().save.bank,1234);
});

test('switch chef keeps a paused run intact until a new chef is chosen',()=>{
  const a=sim();
  a.click('play');a.hold(670);a.click('pause');a.click('map');
  const previous=a.snap().game,time=previous.time;
  a.step(10000);a.click('close');
  assert.equal(a.snap().mode,'play');
  assert.equal(a.snap().game,previous);
  assert.equal(previous.time,time);
  assert.equal(previous.score,20);
  a.click('pause');a.click('map');a.click('practice:5');
  assert.equal(a.snap().game.venue.chef,'Vesper');
  assert.equal(a.snap().game.score,0);
  assert.equal(a.els.ribbon.textContent,'Vesper · Practice');
  assert.equal(a.snap().save.level,0);
  a.hold(4000);a.step(700);
  assert.equal(a.snap().panel,'result busted');
  a.click('map');a.click('mapplay:0');
  assert.equal(a.els.ribbon.textContent,'Ruby');
  assert.equal(a.snap().game.practice,false);
});
