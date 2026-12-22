'use strict'
const Bite=(()=>{
  const bin='<svg class="bt-bin" viewBox="0 0 150 121" fill="none" stroke="#151335" stroke-width="5" stroke-linejoin="round"><g fill="#2b2347"><circle cx="31" cy="107" r="10"/><circle cx="119" cy="107" r="10"/></g><path d="M8 31H142L130 101H20Z" fill="#17b895"/><path d="M122 34H143L130 101H112Z" fill="#067967"/><path d="M12 34H120L116 45H14Z" fill="#8af9ae" stroke="none"/><path d="M30 52L34 86M100 52L96 86" stroke="#08745e" stroke-width="7" stroke-linecap="round"/><path d="M45 66h21V53l23 18-23 19V77H45Z" fill="#fff0a1" stroke-width="3"/><g class="bt-lid"><path d="M49 21V9h34v12" stroke-width="8"/><path d="M4 35L10 18H138L146 35Z" fill="#239f93"/><path d="M11 26H126" stroke="#7af6c0" stroke-width="5"/></g></svg>'
  const table='<svg class="bt-special" viewBox="0 0 146 100" stroke="#241137" stroke-linejoin="round" stroke-width="5"><path fill="#a55b3b" d="M21 31H125V94H111L106 55H40L35 94H21Z"/><path fill="#f54d4b" d="M5 58L16 19H130L141 58Q124 71 106 58Q90 71 73 58Q57 71 40 58Q22 71 5 58Z"/><path fill="#fff5d9" d="M33 30 44 4H104L115 30Z"/><path fill="#ffb73e" d="M4 41L16 19H130L142 41Z"/><path stroke="#fff" d="M25 46V57M56 46V57M90 46V57M122 46V57"/></svg>'
  let root,stack,run,layer,ctx,pads,chef,pal,call,hand,raf,prev,fxTime=0,ending=0
  let pointer=null,touch=null,heldKey='',shown='',pose=-1,posted=false,lastOffers,stamp,pointsTime
  let crumbs=[]
  const controls=['1','2','3']
  const by=id=>document.getElementById('bt-'+id)
  const labels=['','Bite','Meal','Platter']
  const kitchen=i=>venues[i].chef
  const isActive=()=>mode==='bite'&&run&&!run.over
  const face=(i,p)=>cookSrc(i,p)
  function mount(){
    if(root)return
    root=$('bite')
    root.innerHTML='<div class="bt-sky"></div><div class="bt-field" id="bt-field">'+
      '<div id="bt-chef">'+[0,1,2].map(i=>art(face(0,i))).join('')+'</div>'+
      '<div class="bt-hud"><div class="bt-loot">'+icon('cash')+'<b id="bt-loot">$0</b></div><div id="bt-clock">'+icon('clock')+'<b id="bt-time">24</b></div>'+button('pause-bite',icon('break'),'orb bt-pause','aria-label="Pause"')+'</div>'+
      '<div id="bt-signal"><span id="bt-name"></span><b id="bt-look"></b><div><i id="bt-bar"></i></div></div>'+
      '<button id="bt-lure" data-do="lure-bite" aria-label="Distract the chef once">'+art('art/i-dog.webp')+'<b>Distract</b></button>'+
      '<div class="bt-counter" id="bt-counter"><div class="bt-plaid"></div><div class="bt-wood"></div></div>'+
      '<div class="bt-plates">'+controls.map((k,i)=>'<button class="bt-pad" data-dish="'+i+'" aria-label="Dish '+k+'"><i></i><img alt="">'+(i===2?table:'')+'<span></span><strong></strong><em>'+icon('watch')+' Trap</em></button>').join('')+'</div>'+
      '<div id="bt-meter"><div id="bt-prompt"></div><div id="bt-track">'+[1,2,3].map(i=>'<div id="bt-step'+i+'"><i></i><span></span></div>').join('')+'</div></div>'+
      '<button data-do="steady-bite" id="bt-pal" class="wearer" aria-label="Steady the food stack">'+art(portraitSrc(0,0),'Bandit','bt-face')+'<img class="hat" alt="" hidden></button>'+
      '<canvas id="bt-stack" aria-hidden="true"></canvas>'+
      '<button id="bt-steady" data-do="steady-bite" hidden>Tap to steady!</button>'+
      '<button data-do="escape-bite" id="bt-escape">'+bin+'<span id="bt-go"></span></button>'+
      '<div class="bt-note" id="bt-note"></div><canvas id="bt-arm"></canvas>'+
      '<div id="bt-call" role="status"></div><div id="bt-pay"></div>'+
      '<div id="bt-gag" hidden></div></div>'+
      '<div id="bt-panic" hidden><div><img id="bt-caught" alt=""><b>CAUGHT!</b><strong>Swipe down</strong><svg viewBox="0 0 68 55"><path d="M8 6 34 29 60 6M8 25 34 48 60 25" stroke="#ffe051" fill="none" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg><span><i id="bt-rescue"></i></span>'+button('dodge-bite','Dodge!','action')+'<small>One save per heist</small></div></div>'
    stack=new BiteStack(by('stack'),url=>preload(url))
    layer=by('arm');ctx=layer.getContext('2d')
    pads=all('#bite .bt-pad');chef=by('chef');pal=by('pal');call=by('call')
    root.addEventListener('pointerdown',down)
    window.addEventListener('pointermove',move)
    for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,up)
    window.addEventListener('resize',()=>{if(isActive())geometry()})
  }
  function geometry(){
    const r=layer.getBoundingClientRect(),ratio=Math.min(2,window.devicePixelRatio||1)
    layer.width=Math.max(1,Math.round(r.width*ratio));layer.height=Math.max(1,Math.round(r.height*ratio))
    ctx.setTransform(ratio,0,0,ratio,0,0)
    const spot=(button,x,y)=>{
      const b=button.getBoundingClientRect()
      return {x:b.left-r.left+b.width*x,y:b.top-r.top+b.height*y}
    }
    hand={root:r,w:Math.min(r.width*.125,r.height*.076),start:spot(pal,.78,.74),end:pads.map(b=>spot(b,.5,.48)),tray:spot(by('stack'),.48,.42)}
  }
  function animate(el,frames,duration=320){
    if(!reduce.matches)el.animate(frames,{duration,easing:'ease-out'})
  }
  function pop(el){
    animate(el,[{scale:.86},{scale:1.12,offset:.48},{scale:1}],260)
  }
  function message(text,seconds=1.12){
    changing(call,text);stamp=fxTime+seconds
    animate(call,[{scale:.65,rotate:'-9deg'},{scale:1.12,rotate:'3deg'},{scale:1}],260)
  }
  function gag(food,caption,kind){
    const g=by('gag')
    g.hidden=false;g.className='bt-'+kind
    g.innerHTML=art('art/'+food+'.webp')+'<b>'+caption+'</b>'
    g.dataset.until=String(fxTime+1.14)
    animate(g,[{scale:.38,rotate:'-21deg'},{scale:1.12,rotate:'6deg'},{scale:1}],350)
  }
  function setFood(){
    if(run.offers===lastOffers)return
    lastOffers=run.offers
    pads.forEach((el,i)=>{
      const item=run.offers[i],img=el.querySelector('img')
      const name=item.title||foods[item.food],target=item.values[2]
      const type=item===BiteRun.specials[2]?'table':item===BiteRun.specials[1]?'cake':i===2?'gold':'food'
      if(el.dataset.type!==type||el.dataset.food!==String(item.food)){
        el.dataset.type=type;el.dataset.food=item.food
        img.src=lootSrc(item.food)
        animate(img,[{transform:'translateY(-28%) scale(.45)',opacity:0},{transform:'translateY(0) scale(1.12)',opacity:1,offset:.72},{transform:'none',opacity:1}],290)
      }
      changing(el.querySelector('span'),name)
      changing(el.querySelector('strong'),'Max '+money(target))
      el.setAttribute('aria-label',name+' · hold for up to '+money(target)+' · key '+(i+1))
    })
  }
  function event(type,data){
    switch(type){
      case 'phase':
        if(data==='yellow')sound('warn')
        if(data==='red')sound('peek')
        animate(chef,[{rotate:'-4deg',scale:.9},{rotate:'3deg',scale:1.06},{rotate:'0deg',scale:1}],250)
        break
      case 'reach':sound('reach');break
      case 'tier':sound(data===3?'perfect':'pickup');pop(by('step'+data));break
      case 'pull':sound('swipe');break
      case 'grab':{
        recordGrab(data);Rewards.grab(data)
        if(!reduce.matches){
          const start=hand.end[data.index]
          for(let j=0;j<4+data.tier*3;j++){
            const u=Math.random()*2-1
            crumbs.push({x:start.x,y:start.y,t:fxTime,u,v:.55+Math.random()*1.35,color:['#fff79a','#ffb924','#fff','#6bffdd'][j%4]})
          }
        }
        sound(data.perfect?'perfect':data.tier===3?'unlock':'bank')
        pointsTime=fxTime+.89
        const pay=by('pay')
        changing(pay,(data.perfect?'Perfect! ':'')+'+'+money(data.points))
        animate(pay,[{transform:'translate(-50%,18%) scale(.5)',opacity:0},{transform:'translate(-50%,-15%) scale(1.16)',opacity:1,offset:.32},{transform:'translate(-50%,-74%) scale(1)',opacity:1}],800)
        pop(by('loot'));pop(pal)
        if(data.food===20&&data.tier===3)message('Now steal the table!',1.6)
        break
      }
      case 'unlock':sound('unlock');message('Dumpster open!');pop(by('escape'));break
      case 'notice':message(data);break
      case 'alarm':sound('trap');message(data,.72);break
      case 'panic':if(touch?.last)touch=touch.last;sound('siren');break
      case 'dodge':sound('dive');message('Close shave!');pop(pal);break
      case 'steady':sound('pickup');message('Balanced!',.62);break
      case 'wobble':sound('roll');break
      case 'toss':{
        sound('bark');gag('i-dog','Fetch!','dog')
        const f=document.createElement('img')
        f.src=lootSrc(data);f.className='bt-flying';by('field').appendChild(f)
        const flight=f.animate([{transform:'translate(-50%,0) scale(1)'},{transform:'translate(-110%,-175%) scale(1.1) rotate(121deg)',offset:.5},{transform:'translate(-250%,-105%) scale(.45) rotate(290deg)',opacity:.25}],{duration:reduce.matches?1:545})
        flight.onfinish=()=>f.remove()
        break
      }
      case 'spicy':gag('i-fire','HOT!','hot');sound('grill');break
      case 'burp':gag('loot11','BURP!','burp');sound('slidewhistle');break
      case 'drop':{
        message('Dropped '+money(data.points));sound('bonk')
        if(!reduce.matches){
          const f=document.createElement('img')
          f.src=lootSrc(data.food);f.className='bt-tumble';by('field').appendChild(f)
          const side=data.index===0?-1:1
          const fall=f.animate([{transform:'translate(-50%,0)'},{transform:'translate('+side*92+'%,-78%) rotate('+side*110+'deg)',offset:.32},{transform:'translate('+side*216+'%,360%) rotate('+side*365+'deg)'}],{duration:720,easing:'ease-in'})
          fall.onfinish=()=>f.remove()
        }
        break
      }
      case 'finish':finish();break
    }
  }
  function paintArm(){
    const g=run
    ctx.clearRect(0,0,hand.root.width,hand.root.height)
    if(crumbs.length){
      crumbs=crumbs.filter(c=>fxTime-c.t<.52)
      for(const c of crumbs){
        const p=(fxTime-c.t)/.52
        ctx.save()
        ctx.translate(c.x+c.u*hand.w*1.65*p,c.y+hand.w*(4*p*p-3.1*c.v*p))
        ctx.rotate(5*p+c.u*2)
        ctx.globalAlpha=Math.max(0,1-p*p)
        ctx.fillStyle=c.color
        const d=hand.w*.075
        ctx.fillRect(-d,-d,2*d,2.5*d)
        ctx.restore()
      }
    }
    if(g.index<0||g.over)return
    const a=hand.start,b=hand.end[g.index],w=hand.w
    let t=g.state==='pull'?Math.pow(g.pullLeft/g.travel,.9):Math.min(1,g.hold/.145)
    if(g.state==='panic')t=.94
    const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t
    const delivery=g.pending
    const bend=Math.sin(t*Math.PI)*w*.8
    const dx=delivery?(hand.tray.x-a.x)*(1-t):0
    ctx.save()
    ctx.lineCap='round';ctx.lineJoin='round'
    const cx=x+dx,cy=y+bend
    for(const [color,line] of [['#1a1031',.84],['#65537c',.67],['#a496b0',.42]]){
      ctx.beginPath();ctx.moveTo(a.x,a.y)
      ctx.quadraticCurveTo((a.x+cx)*.5-w*.6,(a.y+cy)*.5+w*.74,cx,cy)
      ctx.strokeStyle=color;ctx.lineWidth=w*line;ctx.stroke()
    }
    ctx.translate(cx,cy);ctx.rotate(Math.atan2(cy-a.y,cx-a.x)+Math.PI/2)
    for(const [u,v,r] of [[0,0,.53],[-.4,-.31,.21],[-.12,-.49,.23],[.2,-.46,.22],[.44,-.22,.2]]){
      ctx.beginPath();ctx.arc(u*w,v*w,r*w,0,Math.PI*2)
      ctx.fillStyle=v?'#786180':'#524467';ctx.fill();ctx.lineWidth=.064*w;ctx.strokeStyle='#22142e';ctx.stroke()
    }
    ctx.restore()
    if(delivery){
      const pic=images[delivery.food],s=w*(.8+.28*delivery.tier)
      if(pic.complete&&pic.naturalWidth)ctx.drawImage(pic,cx-s*.5,cy-s*.74,s,s)
    }
  }
  function advice(){
    const g=run
    if(g.over)return g.winning?'Dinner is served!':'Your bank is safe.'
    if(g.state==='panic')return 'Swipe down now!'
    if(g.wobbly)return 'Tap '+crew[save.hero].name+' to steady your stack!'
    if(g.time<5)return g.unlocked?'Tap the dumpster before time runs out!':'Grab '+(3-g.grabs)+' more and get out!'
    if(g.state==='holding')return g.phase==='yellow'?'Let go before the chef looks!':g.tier===3?'Release to pull it back!':g.bait?'Flick up to distract the chef once.':'Big steals take longer to pull back.'
    if(g.phase==='red')return g.canBank?'You can escape while the chef watches.':'Hands off the dishes. Wait for green.'
    if(!g.started)return 'Hold a dish for more. Let go on yellow!'
    if(g.cake)return 'Try for the whole table or escape now!'
    if(g.hot>=0)return 'The chef is watching that dish. Switch plates!'
    if(g.unlocked)return 'Escape now or risk it for the cake!'
    return 'The longer you hold, the bigger the haul.'
  }
  function paint(){
    const g=run,waiting=g.state==='idle',pull=g.state==='pull',panic=g.state==='panic'
    root.dataset.look=g.phase
    root.dataset.state=g.state
    root.dataset.end=g.reason
    root.classList.toggle('bt-urgent',g.time<5)
    changing(by('loot'),money(g.score))
    changing(by('time'),String(Math.ceil(g.time)))
    changing(by('look'),({green:'Safe',yellow:pull?'Quick!':g.state==='holding'?'Let go!':'Hide!',red:'Freeze!',bait:'Fetch!'})[g.phase])
    by('bar').style.transform='scaleX('+Math.max(0,g.timer)+')'
    by('panic').hidden=!panic
    if(panic)by('rescue').style.transform='scaleX('+g.panic/g.panicLength+')'
    setFood()
    pads.forEach((pad,i)=>{
      pad.classList.toggle('bt-select',g.index===i&&!g.over)
      pad.classList.toggle('bt-hot',g.hot===i&&g.phase!=='bait')
    })
    const track=by('track'),prompt=by('prompt')
    const active=g.state==='holding'||pull
    const name=g.cake?'Table':g.unlocked?'Cake':'Platter'
    let msg=''
    if(g.over)msg=g.winning?(g.table?'You stole the table!':'Clean getaway!'):g.caught?'Busted!':'Time’s up!'
    else if(pull)msg='Pulling back…'
    else if(g.phase==='red')msg='Freeze!'
    else if(g.state==='holding')msg=(g.phase==='yellow'?'Let go! · ':g.tier===3?'Release! · ':'')+(g.tier===3&&g.index===2?name:labels[g.tier])+' '+money(g.cost)
    else if(g.phase==='yellow')msg='Hands back!'
    else if(g.unlocked)msg=g.cake?'Take the table?':'One more bite?'
    else msg='Steal 3 snacks · '+g.grabs+'/3'
    changing(prompt,msg)
    track.hidden=g.over
    track.dataset.active=active?'yes':'no'
    for(let i=1;i<=3;i++){
      const el=by('step'+i)
      const lo=i===3&&active?g.spot.hold[0]:0,hi=active&&i>1?g.spot.hold[i-2]:1
      const f=active?i===1?1:Math.min(1,Math.max(0,(g.hold-lo)/(hi-lo))):i<=g.grabs?1:0
      el.querySelector('i').style.transform='scaleX('+f+')'
      changing(el.querySelector('span'),active?money(g.spot.values[i-1]):g.unlocked?'★':g.grabs>=i?'✓':String(i))
      el.classList.toggle('bt-max',active&&g.tier===i)
    }
    const p=g.caught||g.wobbly||panic||g.state==='holding'&&g.phase==='yellow'?1:g.phase==='red'&&!g.over?2:g.winning||fxTime<pointsTime?3:0
    if(p!==pose){pal.querySelector('.bt-face').src=portraitSrc(save.hero,p);pose=p}
    const wobble=g.wobbly&&!g.over
    by('steady').hidden=!wobble
    if(wobble)by('steady').style.setProperty('--leftover',Math.max(0,1-g.tilt/2.55)*100+'%')
    pal.disabled=!waiting||Math.abs(g.lean)<.1
    const door=by('escape')
    door.disabled=!g.canBank
    door.classList.toggle('bt-open',g.unlocked)
    changing(by('go'),g.unlocked?'Escape':'Get '+(3-g.grabs)+' more')
    by('lure').disabled=!g.bait||!g.started||g.phase==='red'||g.over||panic||pull
    changing(by('lure').querySelector('b'),!g.bait?'Used':'Distract')
    changing(by('note'),advice())
    call.hidden=fxTime>=stamp||panic||g.over
    by('pay').hidden=fxTime>=pointsTime||panic
    if(fxTime>=Number(by('gag').dataset.until))by('gag').hidden=true
    stack.draw(g.items,fxTime,{lean:g.lean,panic:panic||wobble,reduce:reduce.matches,spill:g.over&&!g.winning})
    paintArm()
  }
  function kitchens(){
    if(mode==='result')leave()
    const cards=BiteRun.chefs.map(([trait],i)=>button('bite:'+i,'<span class="aa-scene">'+art(placeSrc(i))+art(face(i,2))+'<em>'+(save.biteBest[i]?money(save.biteBest[i]):'Play')+'</em></span><b>'+kitchen(i)+'</b><small>'+trait+'</small>','aa-pick'+(save.biteBest[i]?' aa-won':''))).join('')
    openPanel('aa-roster wide','Pick a chef','<p class="hint">One More Bite · Steal three snacks and get out in 24 seconds.</p><div class="aa-grid">'+cards+'</div><p class="tiny">'+save.biteBest.filter(Boolean).length+'/6 kitchens raided · '+save.biteCakes+' cakes · '+save.biteTables+' tables</p>')
  }
  function start(level=save.biteLevel){
    if(!Number.isInteger(level)||!venues[level]||save.pending||save.route||!['home','result'].includes(mode))return
    if(mode==='result')leave()
    mount();closePanel();clear();endGesture()
    game=run=new BiteRun(level,event)
    save.biteLevel=level;store()
    fxTime=ending=pointsTime=stamp=0
    pose=-1;lastOffers=null;posted=false;crumbs=[]
    shown=kitchen(level)
    setMode('bite');board.hidden=true;root.hidden=false;backdrop(level)
    root.dataset.look='green';root.dataset.end=''
    SFX.scene('play');sound('start')
    stack.reset()
    by('gag').hidden=true
    changing(by('name'),shown)
    by('caught').src=Shame.photo(level,save.hero)
    by('caught').alt=Shame.pair(level,save.hero)
    pal.querySelector('.bt-face').alt=crew[save.hero].name
    for(const [i,img] of all('#bt-chef img').entries())img.src=face(level,i)
    for(let i=0;i<4;i++)preload(portraitSrc(save.hero,i))
    const hat=pal.querySelector('.hat')
    hat.hidden=!save.hat
    if(save.hat){hat.dataset.hat=save.hat;hat.src='art/'+save.hat+'.webp'}
    geometry();prev=performance.now();frame()
  }
  function releaseGesture(){pointer=null;heldKey='';touch=null}
  function clear(){
    cancelAnimationFrame(raf)
    if(root)root.hidden=true
    releaseGesture();run=null
  }
  function finish(){
    if(posted)return
    posted=true
    releaseGesture()
    const g=run
    mode='bite-ending'
    SFX.scene('result')
    if(g.winning){
      g.record=g.saved>save.biteBest[g.level]
      save.biteBest[g.level]=Math.max(save.biteBest[g.level],g.saved)
      if(g.hasCake)save.biteCakes++
      if(g.table)save.biteTables++
      addStat('escapes');save.wins++
      g.receipt=bankWin(g.saved)
      Rewards.win('bite');store()
      sound(g.table?'unlock':'dive')
      animate(by('escape'),[{scale:1},{scale:1.23},{scale:.95}],620)
    }else{
      sound(g.caught?'caught':'siren')
      animate(by('field'),[{transform:'translateX(-6px)'},{transform:'translateX(7px)'},{transform:'none'}],190)
    }
  }
  function summary(g){
    if(run!==g)return
    mode='result'
    const win=g.winning,next=(g.level+1)%6
    const title=g.table?'Table thief!':win?g.hasCake?'Cake getaway!':'Got away!':g.caught?'Busted!':'Time’s up!'
    const pic=win?g.hasCake?'art/dinner.webp':portraitSrc(save.hero,3):face(g.level,2)
    const loot=win?'+'+money(g.receipt.net):money(g.score)
    const hint=g.caught?'Let go on yellow. A full platter needs extra time to come back.':g.reason==='timeout'?(g.unlocked?'Tap the dumpster before the clock runs out. You can escape even on red.':'Three quick taps on different dishes will open the dumpster.'):g.table?'Somewhere, a chef is eating on the floor.':g.cake?'Next time, go for the $10,000 table!':'Hold the cake through the last mark to steal all three tiers.'
    const unlock=win?g.receipt.hats.concat(g.receipt.maps):[]
    openPanel('bt-result',title,
      (g.caught?Shame.still(g.level,save.hero):'')+
      '<div class="bt-receipt">'+(g.caught?'':art(pic))+'<div><small>'+(win?(g.record?'Kitchen best':'Banked'):'Loot lost')+'</small><b>'+loot+'</b></div></div>'+
      '<p class="hint">'+steals(g.grabs)+' · '+g.perfects+' perfect · '+g.saves+' dodged</p>'+
      '<p class="tiny">'+hint+'</p>'+
      (unlock.length?'<p class="v5-bank">Unlocked '+unlock.join(' · ')+'</p>':'')+
      (win&&g.receipt.extra?'<p class="tiny">Includes '+money(g.receipt.extra)+' hideout bonus</p>':'')+
      button('bite:'+g.level,win?'One more heist':'Try again')+
      (win?button('bite:'+next,'Next chef · '+kitchen(next),'tune bt-next'):'')+
      '<div class="result-links">'+button('home','Main menu','link')+(g.caught?button('shame','Outtakes','link'):'')+button('kitchens','Pick chef','link')+'</div>',false)
  }
  function pause(){
    if(!isActive())return
    mode='bite-paused'
    cancelAnimationFrame(raf)
    // Pause cancels a held reach without awarding a snack. In-flight steals
    // and the slow-motion rescue keep their exact timing until resumed.
    if(run.state==='holding')run.release(true)
    releaseGesture();SFX.scene('pause')
    const [trait,rule]=BiteRun.chefs[run.level]
    openPanel('bt-paused','Paused','<p class="hint"><b>'+shown+' · '+trait+'</b><br>'+rule+'</p>'+
      '<div class="bt-rules"><p><b>Hold a dish.</b> Release for a bite, meal or platter. Prices under dishes show a full platter. Let go on yellow. Freeze on red.</p>'+
      '<p><b>Swipe up</b> to distract once. If caught, <b>swipe down</b> for one rescue. Switch plates to avoid traps.</p>'+
      '<p>Tap '+crew[save.hero].name+' to steady a tilting stack. After three grabs, <b>tap the dumpster before 24s</b> or lose the haul.</p></div>'+
      '<p class="tiny">1 / 2 / 3 · Hold a dish &nbsp; ↑ · Distract &nbsp; ↓ · Dodge<br>Space · Steady &nbsp; Enter · Escape</p>'+
      button('resume-bite','Resume')+'<div class="foot">'+button('home','End run','link')+button('sound','','orb')+'</div>',false)
  }
  function resume(){
    if(mode!=='bite-paused')return
    closePanel();mode='bite';SFX.scene('play');prev=performance.now();frame()
  }
  function advance(){
    const now=performance.now(),dt=Math.max(0,(now-prev)*.001)
    prev=now
    if(dt>1.5&&isActive()&&run.started){pause();return}
    fxTime+=dt
    if(isActive())run.tick(dt)
    else if(mode==='bite-ending')ending+=dt
  }
  function frame(){
    if(!run||mode!=='bite'&&mode!=='bite-ending')return
    advance()
    if(mode==='bite-paused')return
    paint()
    if(run.over&&ending>=(reduce.matches?.24:.83)){
      const g=run
      if(g.caught&&!reduce.matches)Shame.bust({level:g.level,hero:save.hero,hat:save.hat,practice:false,done:()=>summary(g)})
      else summary(g)
    }else raf=requestAnimationFrame(frame)
  }
  function update(fn){
    if(!isActive())return
    SFX.unlock()
    advance()
    if(!isActive())return
    fn();paint()
  }
  function down(e){
    if(!isActive()||pointer!==null||e.button!==0||e.isPrimary===false)return
    const el=e.target.closest('[data-dish]')
    if(run.state!=='panic'&&(!el||heldKey))return
    if(e.target.closest('[data-do="dodge-bite"]'))return
    e.preventDefault()
    pointer=e.pointerId;touch={x:e.clientX,y:e.clientY}
    try{root.setPointerCapture(pointer)}catch{}
    update(()=>{if(el&&run.state!=='panic')run.press(Number(el.dataset.dish))})
  }
  function swipe(e){
    if(!touch)return false
    const x=Math.abs(e.clientX-touch.x),y=e.clientY-touch.y
    const min=Math.max(30,Math.min(62,innerHeight*.053))
    if(Math.abs(y)<min||Math.abs(y)<x*.85)return false
    if(y>0&&run.state==='panic')return run.dodge()
    if(y<0&&run.state==='holding')return run.distract()
    return false
  }
  function move(e){
    if(pointer===null||pointer!==e.pointerId||!isActive())return
    update(()=>{if(swipe(e))releaseGesture();else if(touch)touch.last={x:e.clientX,y:e.clientY}})
  }
  function up(e){
    if(pointer===null||pointer!==e.pointerId)return
    update(()=>{
      if(e.type==='pointerup')swipe(e)
      run.release(e.type!=='pointerup')
    })
    releaseGesture()
  }
  const keys=['Digit1','Digit2','Digit3','KeyA','KeyS','KeyD','Numpad1','Numpad2','Numpad3']
  document.addEventListener('keydown',e=>{
    if(!isActive()||e.repeat)return
    const i=keys.indexOf(e.code)
    if(i===-1&&!['Escape','Space','ArrowUp','ArrowDown','Enter'].includes(e.code))return
    e.preventDefault()
    if(e.code==='Escape'){pause();return}
    update(()=>{
      if(i>=0){
        if(!heldKey&&pointer===null&&run.press(i%3))heldKey=e.code
      }else if(e.code==='ArrowDown'){if(run.dodge())releaseGesture()}
      else if(e.code==='ArrowUp'){if(run.distract())releaseGesture()}
      else if(e.code==='Space')run.steady()
      else if(e.code==='Enter')run.bank()
    })
  })
  document.addEventListener('keyup',e=>{
    if(!heldKey||e.code!==heldKey)return
    heldKey='';update(()=>run.release())
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  window.addEventListener('blur',pause)
  function action(act,i,arg){
    switch(act){
      case 'bite':start(arg===undefined?save.biteLevel:i);break
      case 'kitchens':kitchens();break
      case 'pause-bite':pause();break
      case 'resume-bite':resume();break
      case 'lure-bite':update(()=>{if(run.distract())releaseGesture()});break
      case 'steady-bite':update(()=>run.steady());break
      case 'dodge-bite':update(()=>{if(run.dodge())releaseGesture()});break
      case 'escape-bite':update(()=>run.bank());break
      default:return false
    }
    return true
  }
  return {action,start,kitchens,clear,resume}
})()
