'use strict'
// The combat clock is independent of layout, audio, and animation callbacks.
const Arena=(()=>{
  const kits=[
    ['Hot potato','Dodge Ruby’s red-hot pans. Let them fly past.','Too hot to handle!'],
    ['Curveball','Sunny bends each throw sideways. Wait for it to land.','Catch this wave!'],
    ['Double crust','Double-tap a pad marked ×2 to send both slices back.','Double the dough!'],
    ['Spiked platter','One plate is a decoy. Avoid the red X.','Take the bait!'],
    ['Mirror match','When two pads light up, tap both in either order.','Two of a kind!'],
    ['Lights out','Vesper hides her throws. Watch the spotlight and skip the red X.','Feeling lucky?']
  ]
  const price=id=>500+150*id
  const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  const stageNames=['Warm-up','Signature move','Final volley']
  class Duel{
    constructor(id,rng=Math.random){
      this.id=id;this.rng=rng
      this.hearts=3;this.round=this.hits=this.saves=this.streak=this.best=0
      this.shift('intro',.86)
    }
    get phase(){return Math.min(2,Math.floor(this.hits/2))}
    get won(){return this.hits===6}
    get over(){return this.won||this.hearts===0}
    get fraction(){return Math.min(1,this.t/this.length)}
    get bounty(){return price(this.id)+(this.hearts===3?250:0)}
    shift(state,duration){
      this.t=0;this.state=state;this.length=duration
    }
    serve(){
      const id=this.id,phase=this.phase
      this.round++
      const lead=this.round===1?1:(this.lead+1+Math.floor(this.rng()*2))%3
      const other=(lead+1+Math.floor(this.rng()*2))%3
      this.lead=lead;this.other=other;this.last=-1
      // A danger throw takes one turn, never a point. It cannot repeat forever.
      const special=this.round>1&&(phase>0||this.round%2===0)
      const danger=(id===0||id===5)&&special&&!this.danger&&(this.round===2||this.round%3===2||phase===2)
      this.danger=danger
      this.double=id===2&&special
      this.pair=id===4&&special
      this.decoy=id===3&&special
      this.hook=id===1&&special
      this.dark=id===5&&special
      this.todo=danger?[]:this.pair?[lead,other]:this.double?[lead,lead]:[lead]
      this.menu=[lead]
      if(this.decoy||this.pair)this.menu.push(other)
      this.window=1.15-phase*.14-id*.04+(this.pair?.47:this.double?.26:0)
      this.shift('serve',.64-phase*.07+(this.hook?.13:0))
    }
    resolve(outcome){
      this.outcome=outcome
      this.before=this.phase
      if(outcome==='hit'){this.hits++;this.streak++;this.best=Math.max(this.best,this.streak)}
      else if(outcome==='skip')this.saves++
      else{this.hearts--;this.streak=0}
      this.shift('bounce',this.over?.87:.6)
    }
    tap(lane){
      if(![0,1,2].includes(lane)||this.over)return
      if(this.state==='serve'&&this.danger)return this.resolve('trap')
      if(this.state!=='tap')return
      const i=this.todo.indexOf(lane)
      if(i<0)return this.resolve(this.danger||this.decoy&&lane===this.other?'trap':'wrong')
      this.last=lane
      this.todo.splice(i,1)
      if(!this.todo.length)this.resolve('hit')
    }
    advance(dt){
      if(!Number.isFinite(dt)||dt<=0)return
      while(this.state!=='done'&&dt>0){
        const take=Math.min(dt,this.length-this.t)
        this.t+=take;dt-=take
        if(this.t+1e-8<this.length)break
        if(this.state==='intro')this.serve()
        else if(this.state==='serve')this.shift('tap',this.window)
        else if(this.state==='tap')this.resolve(this.danger?'skip':'late')
        else if(this.over)this.shift('done',1)
        else if(this.before!==this.phase)this.shift('intro',.96)
        else this.serve()
      }
    }
  }
  const heart='<svg viewBox="0 0 42 38" aria-hidden="true"><path stroke="#481638" stroke-width="3" stroke-linejoin="round" fill="#ff3d70" d="M21 35Q-4 18 4 7Q10-3 21 7Q32-3 38 7Q46 18 21 35Z"/><path stroke-linecap="round" stroke="#ffcadc" fill="none" stroke-width="4" d="M9 13Q9 8 14 9"/></svg>'
  const pan='<svg class="aa-pan" viewBox="0 0 120 120" aria-hidden="true"><g stroke="#2c1543" stroke-width="5"><path fill="#d04837" d="M50 59L97 7Q110-3 115 17L65 70Z"/><circle fill="#ff8541" cx="48" cy="70" r="44"/><circle fill="#622849" cx="48" cy="70" r="34"/></g><path stroke-width="10" stroke="#fff" stroke-linecap="round" d="M34 56l28 28M62 56L34 84"/></svg>'
  const root=()=>$('arena')
  const valid=i=>Number.isInteger(i)&&i>=0&&i<6
  const earned=()=>save.duels.filter(x=>x>0).length
  function show(){
    if(live||save.pending||save.route||!['home','result'].includes(mode))return
    if(mode==='result')leave()
    const roster=kits.map(([move],i)=>{
      const wins=save.duels[i]
      const badge=wins?icon('cup')+' '+wins:money(price(i))
      return button('duel:'+i,
        '<span class="aa-scene">'+art(placeSrc(i))+art(cookSrc(i,2))+'<em>'+badge+'</em></span>'+
        '<b>'+venues[i].chef+'</b><small>'+move+'</small>','aa-pick'+(wins?' aa-won':''))
    }).join('')
    openPanel('aa-roster wide','Boss battles',
      '<p class="hint">Return six snacks before you lose three hearts.</p>'+
      '<div class="aa-grid">'+roster+'</div><div class="aa-total">'+icon('cup')+' '+earned()+' / 6 chefs beaten</div>'+
      '<p class="tiny">Any chef, any order. Win with all three hearts for an extra $250.</p>')
  }
  let live=null
  const keymap={Digit1:0,Digit2:1,Digit3:2,Numpad1:0,Numpad2:1,Numpad3:2,KeyA:0,KeyS:1,KeyD:2,ArrowLeft:0,ArrowDown:1,ArrowRight:2}
  function start(id){
    if(!valid(id)||live||save.pending||save.route||!['home','result'].includes(mode))return
    if(mode==='result')leave()
    closePanel();setMode('arena');board.hidden=true
    backdrop(id);SFX.scene('play');preload(Shame.photo(id,save.hero))
    const g=new Duel(id),host=root(),chef=venues[id].chef,kit=kits[id]
    const food=venues[id].special
    const hats=save.hat?'<img class="hat" data-hat="'+save.hat+'" src="art/'+save.hat+'.webp" alt="">':''
    const ctl=(verb,label,cls,extra='')=>'<button type="button" data-duel="'+verb+'" class="'+cls+'" '+extra+'>'+label+'</button>'
    host.hidden=false
    host.setAttribute('aria-label','Boss battle with '+chef)
    host.dataset.boss=id
    host.innerHTML='<div class="aa-burst"></div><div class="aa-field">'+
      '<div class="aa-bar"><div class="aa-life">'+heart.repeat(3)+'</div>'+
      '<div class="aa-boss"><b>'+chef+'</b><span class="aa-meter">'+times(6,()=>'<i></i>')+'</span></div>'+
      ctl('pause',icon('break'),'orb aa-pause','aria-label="Pause battle"')+'</div>'+
      '<div class="aa-cook">'+art(cookSrc(id,2))+'<div class="aa-bang">WHAM!</div></div>'+
      '<div class="aa-msg" role="status"><small></small><strong></strong><div class="aa-fuse"><i></i></div></div>'+
      '<div class="aa-saucers">'+times(3,i=>ctl('pad'+i,'<span class="aa-halo"></span><b>'+(i+1)+'</b><strong></strong>','aa-pad','aria-label="Pad '+(i+1)+'"'))+'</div>'+
      times(2,i=>'<div class="aa-dish aa-dish'+i+'" aria-hidden="true"><img alt="">'+pan+'<b></b></div>')+
      '<div class="aa-rail"><div class="aa-player wearer">'+art(portraitSrc(save.hero,0))+hats+'</div>'+
      '<div class="aa-caption"><b></b><small>Tap a pad · Keys 1, 2, 3</small></div></div></div>'+
      '<div class="aa-screen"><div class="aa-modal" role="dialog" aria-modal="true" aria-labelledby="aa-head">'+
      '<div class="aa-actors">'+art(cookSrc(id,2))+art(portraitSrc(save.hero,1))+'<b>VS</b></div>'+
      '<div class="aa-instruct"><h2 id="aa-head"></h2><p class="aa-lesson"></p><p class="aa-tip"></p>'+
      ctl('go','Fight!','action')+ctl('quit','Choose a boss','link')+'</div></div></div>'
    const q=s=>host.querySelector(s)
    const cover=q('.aa-screen'),field=q('.aa-field'),head=q('#aa-head'),go=q('[data-duel="go"]'),quit=q('[data-duel="quit"]')
    const pads=[0,1,2].map(i=>q('[data-duel="pad'+i+'"]'))
    const throws=[0,1].map(i=>q('.aa-dish'+i))
    const sub=q('.aa-msg small'),cue=q('.aa-msg strong'),bar=q('.aa-fuse i'),life=q('.aa-life')
    const counter=q('.aa-meter'),actor=q('.aa-player img'),cap=q('.aa-caption b')
    let state='ready',last=0,handle,prior=''
    function sheet(which){
      state=which
      const intro=which==='ready'
      host.dataset.play='hold';field.inert=true;cover.hidden=false
      q('.aa-actors').hidden=!intro
      head.textContent=intro?chef+' · '+kit[0]:'Paused'
      q('.aa-lesson').textContent=intro?'Tap the green pad when a snack lands. Send six back to win. Red X? Don’t tap it!':g.hits+' / 6 returns · '+g.hearts+' hearts left'
      q('.aa-tip').textContent=kit[1]
      go.textContent=intro?'Fight for '+money(price(id)):'Resume'
      quit.textContent=intro?'Choose a boss':'Quit battle'
      go.focus({preventScroll:true})
    }
    function run(){
      if(!['ready','paused'].includes(state))return
      SFX.unlock();SFX.scene('sprint')
      state='live';host.dataset.play='live';cover.hidden=true;field.inert=false
      last=performance.now();draw()
      handle=requestAnimationFrame(frame)
    }
    function pause(){
      if(state!=='live'||g.over)return
      cancelAnimationFrame(handle);SFX.scene('pause');sheet('paused')
    }
    function close(){
      state='closed';cancelAnimationFrame(handle)
      for(const [el,key,fn] of listeners)el.removeEventListener(key,fn)
      host.hidden=true;host.innerHTML='';live=null
      leave()
    }
    function result(){
      if(state!=='live')return
      close()
      const win=g.won
      let prize='',title=chef+' wins!'
      if(win){
        save.duels[id]++;save.wins++;Festival.progress('boss',id)
        const r=bankWin(g.bounty)
        Rewards.win('boss')
        title=g.hearts===3?'Flawless!':'Boss beaten!'
        prize='<div class="aa-total">'+icon('cash')+' +'+money(r.net)+' banked</div>'+
          (g.hearts===3?'<p class="tiny">Includes the $250 perfect fight bonus.</p>':'')+
          (r.hats.length||r.maps.length?'<p class="tiny">Unlocked '+r.hats.concat(r.maps).join(' · ')+'</p>':'')
      }
      sound(win?'unlock':'caught')
      mode='result'
      const next=save.duels.findIndex(x=>!x)
      const replay=win?(next<0?(id+1)%6:next):id
      openPanel('aa-result',title,
        (win?'<div class="aa-medal">'+art(portraitSrc(save.hero,3))+art('art/crown.webp')+'</div>':Shame.still(id,save.hero))+
        '<div class="aa-count">'+g.hits+' / 6 returns · '+g.best+' best streak</div>'+
        (win?prize+'<p class="xp">'+(earned()===6?'All six bosses beaten!':earned()+' of 6 bosses beaten')+'</p>':'<p class="tiny">'+kit[1]+'</p>')+
        button('duel:'+replay,win?'Fight '+venues[replay].chef:'Try again')+
        '<div class="result-links">'+button('home','Main menu','link')+button('arena','All bosses','link')+'</div>',false)
    }
    function draw(){
      const st=g.state,t=g.fraction,intro=st==='intro',serve=st==='serve',bounce=st==='bounce'
      const hit=bounce&&g.outcome==='hit'
      const key=[st,g.hits,g.hearts,g.round,g.todo?.length].join(':')
      if(prior!==key){
        prior=key
        host.dataset.phase=st
        host.dataset.jolt=bounce?g.outcome:''
        host.dataset.dark=!intro&&!bounce&&g.dark?'1':'0'
        host.dataset.stage=String(g.phase+1)
        life.dataset.hearts=g.hearts;life.setAttribute('aria-label',g.hearts+' hearts left')
        counter.setAttribute('aria-label',(6-g.hits)+' returns left')
        counter.style.setProperty('--health',((6-g.hits)/6*100)+'%')
        sub.textContent='Stage '+(g.phase+1)+'/3 · '+g.hits+'/6 returned'
        cap.textContent=intro&&g.phase===1?kit[2]:g.streak>1?g.streak+' in a row!':kit[0]
        actor.src=portraitSrc(save.hero,bounce?(hit?3:g.outcome==='skip'?2:1):0)
        if(intro){
          cue.textContent=stageNames[g.phase]
          sound('go')
        }else if(bounce){
          cue.textContent=({hit:['Nice!','Splat!','Gotcha!','Pow!'][g.hits%4],skip:'Dodged!',trap:'Red X!',wrong:'Wrong pad!',late:'Too slow!'})[g.outcome]
          sound(hit?'perfect':g.outcome==='skip'?'dodge':'hit')
        }else{
          cue.textContent=g.danger?'Hands off!':serve?(g.hook?'Curveball!':g.dark?'Lights out!':'Get ready!'):
            g.todo.length===2?(g.pair?'Tap both!':'Double tap!'):'Tap '+(g.todo[0]+1)+'!'
          sound(g.danger?'warn':serve?'swipe':'pickup')
        }
        host.dataset.danger=g.danger&&!intro&&!bounce?'1':'0'
        pads.forEach((p,i)=>{
          const active=st==='tap'&&g.todo.includes(i)
          const trap=!intro&&!bounce&&(g.danger||g.decoy&&i===g.other)
          p.dataset.mark=trap?'trap':active?'hit':''
          p.querySelector('strong').textContent=trap?'×':active?(g.double&&g.todo.length===2?'×2':'TAP'):''
          p.setAttribute('aria-label','Pad '+(i+1)+(trap?', avoid':active?', tap now':''))
        })
        throws.forEach((el,i)=>{
          const lane=g.menu?.[i]
          const bad=g.danger||g.decoy&&i===1
          el.hidden=intro||lane===undefined||(!bounce&&!bad&&!g.todo.includes(lane))||bounce&&!hit
          if(el.hidden)return
          el.dataset.trap=bad?'1':'0'
          el.querySelector('img').src=lootSrc(food[(g.round+i)%3])
          el.querySelector('b').textContent=g.double&&g.todo.length===2?'×2':''
          if(hit&&bad)el.hidden=true
        })
      }
      bar.style.transform='scaleX('+(st==='tap'?1-t:0)+')'
      if(intro)return
      throws.forEach((el,i)=>{
        if(el.hidden)return
        const lane=g.menu[i]
        const progress=serve?t:bounce?Math.max(0,1-t*1.62):1
        const a=reduce.matches?1:progress
        const curve=g.hook&&serve?Math.sin(a*Math.PI)*(lane===2?-25:25):0
        const x=50+(lane-1)*31*a+curve
        const y=30+36*a-9*Math.sin(a*Math.PI)
        const turn=reduce.matches?0:(1-a)*(lane===2?-1:1)*235
        const opacity=g.dark&&serve?Math.max(0,t*4-2.5):hit?Math.min(1,progress*3):1
        el.style.opacity=opacity
        el.style.left=x+'%'
        el.style.top=y+'%'
        el.style.transform='translate(-50%,-50%) rotate('+turn+'deg) scale('+(.43+.57*a)+')'
      })
    }
    function tick(){
      const t=performance.now(),dt=Math.max(0,(t-last)/1000)
      last=t
      if(dt>.55&&!g.over){pause();return}
      g.advance(dt)
      if(g.state==='done')result()
    }
    function frame(){
      if(state!=='live')return
      tick()
      if(state==='live'){draw();handle=requestAnimationFrame(frame)}
    }
    function strike(i){
      if(state!=='live')return
      tick()
      if(state==='live'){g.tap(i);draw()}
    }
    function key(e){
      if(e.code==='Escape'){
        e.preventDefault()
        if(!e.repeat){if(state==='live')pause();else if(state==='ready'){close();show()}else run()}
      }else if(state==='live'&&Object.hasOwn(keymap,e.code)){
        e.preventDefault();if(!e.repeat)strike(keymap[e.code])
      }else if((e.code==='Space'||e.code==='Enter')&&state!=='live'&&e.target!==quit){
        e.preventDefault();if(!e.repeat)run()
      }
    }
    function input(e){
      const b=e.target.closest('[data-duel]')
      if(!b)return
      const cmd=b.dataset.duel
      if(/^pad[012]$/.test(cmd)){
        if(e.type==='pointerdown'){
          if(!e.isPrimary||e.button!==0)return
          e.preventDefault();strike(Number(cmd[3]))
        }else if(!e.detail)strike(Number(cmd[3]))
      }else if(e.type==='click'){
        if(cmd==='go')run()
        if(cmd==='pause')pause()
        if(cmd==='quit'&&state!=='live'){close();show()}
      }
    }
    const listeners=[[host,'pointerdown',input],[host,'click',input],[window,'blur',pause],
      [document,'visibilitychange',()=>{if(document.hidden)pause()}],[document,'keydown',key]]
    for(const [el,event,fn] of listeners)el.addEventListener(event,fn)
    live={pause};sheet('ready')
  }
  function action(act,i){
    if(act==='arena')show()
    else if(act==='duel')start(i)
    else return false
    return true
  }
  if(typeof module!=='undefined')module.exports={Duel}
  return {show,action,start}
})()
