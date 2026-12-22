'use strict'
const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q))
const board=$('board'),home=$('home'),dialog=$('popup')
const plates=all('.plate'),reach=$('reach'),arm=$('arm'),ctx=arm.getContext('2d')
const portrait=matchMedia('(max-aspect-ratio: 1/1)'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
const icon=id=>'<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>'
const button=(act,text,cls='action',attrs='')=>'<button class="'+cls+'" data-do="'+act+'" '+attrs+'>'+text+'</button>'
const steals=n=>n+(n===1?' steal':' steals')
const money=n=>'$'+n.toLocaleString('en-US')
const compact=n=>n>=1000000?'$'+(n/1000000).toFixed(1)+'M':money(n)
const art=(url,alt='',cls='')=>'<img src="'+url+'" class="'+cls+'" alt="'+alt+'">'
const sound=name=>SFX.play(name)
const changing=(el,str)=>{if(el.textContent!==str)el.textContent=str}
const preloaded=new Map()
function preload(url){
  if(!preloaded.has(url)){const img=new Image();img.src=url;preloaded.set(url,img)}
  return preloaded.get(url)
}
const images=foods.map((_,i)=>preload(lootSrc(i)))
const portraitImg=$('thief').querySelector('.portrait'),hatImg=$('thief').querySelector('.hat')
const signal=$('signal'),mainText=reach.querySelector('span'),auxText=$('tip'),heat=$('heat').querySelector('strong'),pips=all('#pips i')
const totalUI=$('score').querySelector('strong'),clockUI=$('time').querySelector('strong')
let game,mode='home',panel='',activePointer=null,keyHeld=false,shopTab='hat',currentPose=0
let lastFrame=0,raf=0,hintUntil=0,gainAnimation=null,pull=null,resultTimer,geometry=null
let lastAlert,armFrame=null
const endGesture=()=>{activePointer=null;keyHeld=false}
function syncSettings(){
  resetDaily()
  $('best').querySelector('strong').textContent=compact(save.best)
  $('wallet').querySelector('strong').textContent=compact(save.bank)
  $('daily').classList.toggle('new',Rewards.hasPrize())
  $('carnival').classList.toggle('ready',Festival.ready())
  $('pal-icon').innerHTML=Crew.badge()
  SFX.setEnabled(save.sound)
  SFX.music(save.music)
  City.update()
  for(const b of all('[data-do="sound"]')){
    b.innerHTML=icon(save.sound?'speaker':'muted')
    b.setAttribute('aria-label',save.sound?'Mute sound':'Turn sound on')
  }
  hatImg.hidden=!save.hat
  if(save.hat){hatImg.dataset.hat=save.hat;hatImg.src='art/'+save.hat+'.webp'}
  if(mode==='home')backdrop(-1)
}
function backdrop(level){
  $('yard').style.backgroundImage='url("'+(level===-1?'art/roofs.webp':level===-2?'art/night.webp':placeSrc(level))+'")'
  $('stage').dataset.place=level
}
for(let i=0;i<25;i++){
  const dot=document.createElement('i')
  dot.style.cssText='left:'+Math.random()*99+'%;top:'+(21+Math.random()*76)+'%;--delay:-'+Math.random()*7+'s;--size:'+(1.4+Math.random()*3)+'px;--speed:'+(2.4+Math.random()*4)+'s'
  $('motes').appendChild(dot)
}
function setMode(next){
  mode=next
  SFX.scene(next==='sprint'?'result':next)
  const title=mode==='home'
  board.hidden=title
  for(const el of [home,$('stats'),$('actions')])el.hidden=!title
  $('stage').classList.toggle('onboard',!title)
}
function closePanel(){
  if(dialog.open)dialog.close()
  dialog.innerHTML=''
  panel=''
}
function openPanel(id,title,content,close=true,retain=false){
  const y=retain?dialog.scrollTop:0
  panel=id
  if(mode==='result')SFX.scene('result')
  dialog.className=id
  dialog.innerHTML=(close?button('close',icon('cross'),'orb close','aria-label="Close"'):'')+'<h2 id="heading">'+title+'</h2>'+content+'<div id="message" role="status"></div>'
  if(!dialog.open)dialog.showModal()
  const focus=dialog.querySelector('.action:not(:disabled)')||dialog.querySelector('.close')
  if(focus)focus.focus({preventScroll:true})
  dialog.scrollTop=y
  syncSettings()
}
function toast(msg){
  const n=dialog.open?$('message'):$('notice')
  if(!n)return
  clearTimeout(lastAlert);n.textContent=msg;n.classList.add('show')
  lastAlert=setTimeout(()=>{n.classList.remove('show');n.textContent=''},2300)
}
function showHelp(){
  const row=(ico,title,text)=>'<div><i>'+icon(ico)+'</i><p><b>'+title+'</b> '+text+'</p></div>'
  const opt=(act,label,value)=>button(act,label+' '+(value?'on':'off'),'tune','aria-pressed="'+value+'"')
  openPanel('help','How to play','<div class="steps">'+
    row('paw','One More Bite.','Hold any dish for a bite, a meal or the whole platter. Bigger steals take longer to bring back. Yellow means let go!')+
    row('clock','Get out in 24 seconds.','After three steals, tap the dumpster to keep your haul. Stay for the birthday cake and you could even steal the table.')+
    row('watch','Dodge once.','When caught, swipe down. Flick up while holding to distract the chef once per round. Visit different dishes to avoid traps. Tap '+crew[save.hero].name+' to steady the stack.')+
    '<p class="tiny">Keyboard · Hold 1, 2 or 3 to steal. ↑ distracts, ↓ dodges, Space steadies and Enter escapes.</p>'+
    '<h3>Other modes</h3>'+
    row('paw','Hold to reach.','Let go when a plate glows. Hold longer to reach bigger prizes. A sparkling can hides a surprise.')+
    row('alert','Release on yellow.','Chain steals up to 5×. Release in the pink for double. Three perfect steals start Fever. Hold to sweep!')+
    row('watch','Freeze on red.','Wait for green. Make your quota and survive the clock. Your shield blocks one catch in Great Escape.')+
    row('cup','Endless.','Meet the quota and survive 15 seconds. Clear a wave to bank the loot and earn a $250 bonus. Retire between waves to post a score.')+
    row('clock','Great Escape.','Swipe sideways or tap a lane. Swipe down under tables. Three hits and you lose your haul!')+
    '</div><p class="tiny">Keyboard · Hold Space to steal. Use Left and Right to dodge and Down to slide. Esc pauses.</p>'+
    '<div class="tunes">'+opt('music','Music',save.music)+('speechSynthesis' in window&&'SpeechSynthesisUtterance' in window?opt('voice','Chef voices',save.voice):'')+'</div>'+
    (!save.sound?'<p class="tiny">Sound is muted. Use the speaker on the main menu to turn it on.</p>':'')+
    button('bite','Play heist')+button('install','Install on phone','link practice-link'),true,panel==='help')
}
function showMap(){
  const intro=mode==='pause'?'Picking a chef ends this run. Close to resume.':'<b>'+money(save.lifetime)+'</b> earned all time. Practice runs give no rewards.'
  openPanel('locations wide','Heist map','<p class="hint">'+intro+'</p><div class="venues">'+
    venues.map((v,i)=>{
      const locked=v.need>save.lifetime
      const mark=locked?icon('lock')+' '+money(v.need):i===save.level?'Selected':'Unlocked'
      return button((locked?'practice:':'mapplay:')+i,
        '<span class="scenery">'+art(placeSrc(i))+art(cookSrc(i,2),'','map-cook')+
        '<b class="chef-name">'+v.chef+'</b><em>'+mark+'</em></span><strong>'+v.name+'</strong><small>'+v.tier+' · '+v.rate+'× loot</small><span class="trait">'+v.trait+'</span><b class="choose">'+(locked?'Practice':'Play')+'</b>',
        'venue '+(locked?'locked':i===save.level?'chosen':''))}).join('')+'</div><p class="tiny">Spending coins never locks a location.</p>')
}
const bankLine=()=>'<div class="balance">'+icon('cash')+money(save.bank)+'</div>'
function showShop(tab=shopTab,retain=false){
  shopTab=tab
  const hats=tab==='hat'
  const tabs=button('tab:hat','Hats','tab','aria-pressed="'+hats+'"')+button('tab:hero','Raccoons','tab','aria-pressed="'+(!hats)+'"')
  const choices=(hats?gear:crew).map((item,i)=>{
    const owned=hats?ownHat(item):ownHero(i),worn=hats?save.hat===item.id:save.hero===i
    const hat=hats?item.id:save.hat,hero=hats?save.hero:i
    const pay=owned?(worn?'Wearing':'Equip'):item.price?icon('cash')+money(item.price):icon('cup')+money(item.need)+' best'
    const pic=art(portraitSrc(hero,0))+(hat?'<img class="hat" data-hat="'+hat+'" src="art/'+hat+'.webp" alt="">':'')
    return button('buy:'+i,'<span class="preview wearer">'+pic+'</span><b>'+item.name+'</b>'+(hats?'':'<small class="ability">'+['Classic timing','10% faster reach','0.14s more warning'][i]+'</small>')+'<span class="need">'+pay+'</span>','choice','aria-pressed="'+worn+'"')
  }).join('')
  openPanel('shop wide','Shop',bankLine()+'<div class="tabs">'+tabs+'</div><div class="choices '+(hats?'hats':'heroes')+'">'+choices+'</div><p class="tiny">Tap to buy and equip. Skills apply in Great Escape, Classic and Night Market.</p>',true,retain)
}
function buy(i){
  const hat=shopTab==='hat',item=(hat?gear:crew)[i]
  const owned=hat?ownHat(item):ownHero(i)
  if(!equip(shopTab,i))return toast(item.price?'Earn '+money(item.price-save.bank)+' more to buy this.':'Get a best haul of '+money(item.need)+' to unlock.')
  sound(owned?'tap':'unlock');showShop(shopTab,true)
  toast(item.name+(owned?' equipped':' unlocked!'))
}
function showDen(){Hideout.show(panel==='den workshop wide')}
function showBook(){
  const entries=foods.map((name,i)=>{
    const got=save.foods.includes(i)
    const seen=venues.find(v=>v.special.includes(i)||v.mix.includes(i))
    return '<div class="item '+(got?'found':'missing')+'">'+art(lootSrc(i))+'<strong>'+name+'</strong><small>'+(got?'Collected':seen?seen.name:i>=25?'Night Market':'Any location')+'</small></div>'
  })
  openPanel('book wide','Food book',button('catches','Caught on camera · 18','tune album-btn')+button('shame','Wall of Shame · '+save.gags.length+'/6','tune album-btn')+'<p class="hint">'+save.foods.length+' of '+foods.length+' found · Keep every discovery, even if caught.</p><div class="collection">'+entries.join('')+'</div>')
}
function showDaily(){Rewards.show()}
function pause(){
  if(mode!=='play')return
  mode='pause';SFX.scene('pause');Chefs.stop();endGesture();game.release(true);pull=null
  cancelAnimationFrame(raf);render()
  openPanel('pause-menu','Paused',
    '<p>'+game.venue.chef+' · '+(game.night?'Night Market':game.venue.name)+(game.practice?' · Practice':'')+'</p><p class="pause-score">'+icon('cash')+money(game.score+game.pot)+' &nbsp; '+icon('clock')+Math.ceil(game.time)+'s</p>'+
    '<p class="tiny">'+Chefs.guide[game.level]+'</p>'+
    (game.partnerName?'<p class="tiny">'+Crew.summary(game)+'</p>':'')+
    (game.endless?'<p class="hint">Wave '+game.wave+' · Steal '+game.goal+' snacks and survive. Earlier waves are banked. Leaving ends this run.</p>':game.city?'<p class="hint">Get '+game.goal+' steals and survive, then escape the chase. Steal the plate with the mystery can for a surprise.</p>':game.night||game.daily?runBrief(game):game.stake?'<p class="hint">Leaving forfeits your '+money(game.stake)+' haul.</p>':'')+
    button('resume','Resume')+(game.stake||game.night||game.daily||game.city||game.endless?'':button('map','Switch chef','link switch-chef'))+
    '<div class="foot">'+button('home','End run','link')+button('sound','','orb')+'</div>')
}
function resume(){
  if(mode!=='pause')return
  closePanel();mode='play';SFX.scene('play');lastFrame=performance.now();frame()
}
function leave(){
  closePanel();endGesture();clearTimeout(resultTimer);cancelAnimationFrame(raf)
  Bite.clear();Chefs.stop();setMode('home');game=null;syncSettings()
}
function start(level=save.level,practice=false,stake=0,run={}){
  if(save.route)return showFork()
  const special=run.kind==='endless'||run.kind==='escape'||run.kind==='night'||run.kind==='challenge'
  if(save.pending)return showOffer()
  if(!venues[level]||(!special&&!practice&&venues[level].need>save.lifetime))return
  closePanel();endGesture();clearTimeout(resultTimer);cancelAnimationFrame(raf)
  if(!practice&&!special){save.level=level;store()}
  const perks=practice||run.kind==='challenge'?{}:{mods:Rewards.mods(),hero:save.hero}
  const Engine=run.kind==='endless'?Endless:run.kind==='escape'?City.Escape:Heist
  game=new Engine(onGame,{level,practice,stake,...perks,...run},run.kind==='challenge'?seededRun(run.day):Math.random)
  game.trail=run.trail||{}
  game.friend=run.friend
  game.previousBest=game.friend?game.friend.score:game.daily&&save.challengeDay===game.day?save.challengeBest:0
  board.dataset.run=game.boss?'boss':game.kind
  backdrop(game.night?-2:level)
  board.dataset.effect=Festival.effect()
  Crew.init(game);initMission(game);Chefs.init(game);City.setup(game)
  board.setAttribute('aria-label',(game.night?'Night Market':game.venue.name)+' with Chef '+game.venue.chef)
  for(const [i,img] of all('#chef img').entries())img.src=cookSrc(level,i)
  preload(Shame.photo(game.level,save.hero))
  for(let i=0;i<4;i++)preload(portraitSrc(save.hero,i))
  sound('start')
  pull=null;hintUntil=0;currentPose=-1
  $('gain').hidden=true;gainAnimation?.cancel()
  setMode('play');syncSettings()
  plates.forEach((p,i)=>{p.className='plate';putFood(i)})
  updateSignal('away')
  layout();lastFrame=performance.now();frame()
}
function putFood(index){
  const el=plates[index],img=el.querySelector('img'),id=game.food[index]
  img.src=images[id].src;img.alt=foods[id]
  el.querySelector('span').textContent=money(game.price(index))
  el.classList.toggle('golden',id===24)
  el.classList.toggle('jewel',index===game.gemPlate)
  el.classList.toggle('has-bin',index===game.bin)
}
function updateSignal(phase){
  const prev=board.dataset.phase
  const [id,label]=({away:['sleep','Safe'],turn:['alert','Let go!'],watch:['watch','Freeze!'],distract:['sleep','Go!'],fever:['paw','Fever!']})[phase]
  board.dataset.phase=phase
  signal.querySelector('use').setAttribute('href','#'+id)
  signal.querySelector('b').textContent=label
  if(prev!==phase&&!reduce.matches){
    $('chef').animate([{transform:'perspective(800px) rotateY(-24deg) translateY(2%)'},{transform:'perspective(800px) rotateY(6deg) translateY(-2%)',offset:.62},{transform:'none'}],{duration:215,easing:'ease-out'})
  }
  const twist=$('twist'),mood=$('mood')
  twist.hidden=phase!=='distract'
  if(!twist.hidden){
    twist.querySelector('img').src='art/i-'+game.disturbance+'.webp'
    twist.querySelector('span').textContent=({phone:'Ring ring!',dog:'Woof!',grill:'Flare-up!'})[game.disturbance]
    sound(game.disturbance)
  }
  mood.hidden=!['turn','watch'].includes(phase)
  mood.textContent=game.over?'GOTCHA!':phase==='turn'?'?':game.grabs>=6?'!!!':game.grabs>=3?'!!':'!'
  $('chef').style.setProperty('--anger',Math.min(1,game.grabs/8))
  if(phase==='turn')signal.style.setProperty('--sweet',100*game.perfectWindow/game.duration+'%')
}
function pop(text,sub,x,y){
  const gain=$('gain')
  gainAnimation?.cancel()
  gain.innerHTML='<b>'+text+'</b>'+(sub?'<small>'+sub+'</small>':'')
  gain.hidden=false
  gain.style.left=Math.max(80,Math.min(innerWidth-80,x))+'px'
  gain.style.top=y+'px'
  gainAnimation=gain.animate([
    {transform:'translate(-50%,-10%) rotate(-9deg) scale(.5)',opacity:0},
    {transform:'translate(-50%,-90%) rotate(4deg) scale(1.2)',opacity:1,offset:.18},
    {transform:'translate(-50%,-115%) rotate(-6deg)',opacity:1,offset:.72},
    {transform:'translate(-50%,-170%) rotate(-6deg)',opacity:0}
  ],{duration:920,fill:'forwards'})
}
function sparks(x,y,n=10){
  if(reduce.matches)return
  for(let i=0;i<n;i++){
    const spark=document.createElement('i')
    spark.className='spark'
    spark.style.left=x+'px';spark.style.top=y+'px'
    spark.style.background=['#ffe650','#ff7545','#fff5c6','#51ffd8'][i%4]
    board.appendChild(spark)
    const dx=(Math.random()-.5)*innerWidth*.32,dy=Math.random()*innerHeight*.19
    spark.animate([{transform:'scale(.3) rotate(0deg)'},{transform:'translate('+dx*.64+'px,-'+dy+'px) scale(1) rotate(145deg)',opacity:1,offset:.47},{transform:'translate('+dx+'px,20px) scale(.58) rotate(315deg)',opacity:0}],{duration:560+Math.random()*270}).onfinish=()=>spark.remove()
  }
}
function onGame(event,d){
  Crew.event(game,event,d);Chefs.event(game,event,d);City.event(event,d)
  switch(event){
    case 'block':
      pull=null;endGesture()
      sound('unlock');sparks(innerWidth*.4,innerHeight*.46,16)
      pop('Saved!',game.usedDecoy?'Decoy used':'Shield used',innerWidth*.5,innerHeight*.49)
      break
    case 'phase':
      updateSignal(d)
      if(d==='turn')sound('warn')
      if(d==='watch')sound('peek')
      break
    case 'fake':pop('Fake-out!','',innerWidth*.34,innerHeight*.34);break
    case 'gold':{
      putFood(d);const p=geometry.spots[d]
      sparks(p.x,p.y);sound('unlock')
      pop('Golden!',money(game.price(d)),p.x,p.y-geometry.size*.26);break
    }
    case 'fever':
      sparks(innerWidth*.5,innerHeight*.45,22);sound('unlock')
      pop('FEVER!','Hold to sweep',innerWidth*.5,innerHeight*.44)
      break
    case 'reach':sound('reach');hintUntil=0;break
    case 'select':sound('pickup');break
    case 'miss':
      hintUntil=game.time-1.4
      pull={from:point(game.reach),food:null}
      break
    case 'grab':{
      if(!game.practice){recordGrab(d);Rewards.grab(d)}
      if(d.gem&&game.gemPlate>=0)plates[game.gemPlate].classList.add('jewel')
      const p=geometry.spots[d.index]
      pull={from:d.frenzy?p:point(game.reach),food:d.food,source:p}
      putFood(d.index)
      const plate=plates[d.index]
      plate.classList.remove('refill');void plate.offsetWidth;plate.classList.add('refill')
      sound(d.combo>1?'perfect':'bank')
      if(!d.frenzy)sound('swipe')
      if(d.perfect)Edition.pulse(p,geometry.size)
      if(d.gem||d.perfect||d.food===24||d.frenzy)sparks(p.x,p.y,d.frenzy?4:11)
      pop('+'+money(d.points),d.chest?'CHEST +$500':d.perfect?'PERFECT · '+d.combo+'×':d.gem?'GEM '+game.tokens+'/3':d.combo>1&&!d.frenzy?d.combo+'× combo!':'',p.x,p.y-geometry.size*.38)
      if(!reduce.matches)$('score').animate([{scale:1},{scale:1.15},{scale:1}],{duration:275})
      break
    }
    case 'finish':end(d);break
  }
}
const pick=list=>list[Math.floor(Math.random()*list.length)]
function end({reason,evidence}){
  mode='ending';endGesture();pull=null;SFX.scene('result')
  const caught=reason==='caught'
  let banked
  if(caught){
    updateSignal('watch');sound('caught')
    if(!reduce.matches)board.animate([{transform:'translateX(-5px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:95,iterations:3})
  }else if((game.city||game.night||game.daily||game.endless)&&reason==='escaped'){
    sound('perfect')
  }else if(reason==='escaped'){
    sound('perfect')
    if(!game.practice){
      rememberWin(game);Rewards.win('classic')
      if(game.stake||game.score===0)banked=bankWin(game.stake*2+game.score)
    }
  }
  resultTimer=setTimeout(()=>{
    if(caught){
      sound('camera')
      if(!reduce.matches)$('flash').animate([{opacity:.66},{opacity:0}],{duration:410})
      Shame.bust({level:game.level,hero:save.hero,hat:save.hat,practice:game.practice,done:()=>{
        mode='result';if(game.endless)Ladder.finish(game);else showBusted(evidence)
      }})
      return
    }
    mode='result'
    if(game.endless)return Ladder.finish(game)
    if(game.city){
      if(reason==='escaped')return City.begin()
      openPanel('result dash','Just short!',art(portraitSrc(save.hero,1),'','winner')+
        '<p class="hint">You stole '+game.grabs+' of '+game.goal+' snacks. Try a few quick grabs from the first plate.</p>'+
        button('again','Try again')+'<div class="result-links">'+button('home','Main menu','link')+button('chase','Chase practice','link')+'</div>',false)
    }else if(game.night||game.daily)finishRun(reason)
    else if(reason==='short'){
      openPanel('result','Too slow!','<p>You needed 3 steals in the second round. You got '+game.grabs+' and lost '+money(game.stake)+'.</p>'+replay(),false)
    }else if(game.practice)showPractice()
    else if(save.pending)showOffer()
    else showReceipt(banked)
  },caught?460:160)
}
function replay(){
  return button('again','Play again')+'<div class="result-links">'+button('home','Main menu','link')+button('map','Switch chef','link')+'</div>'
}
function showBusted(evidence){
  const id=evidence??game.food[0]
  const lost=game.pot+game.stake+game.score
  const data={shot:Shame.photo(game.level,save.hero),pair:Shame.pair(game.level,save.hero),
    hero:portraitSrc(save.hero,1),hat:save.hat?'art/'+save.hat+'.webp':'',
    food:lootSrc(id),foodName:foods[id],location:game.night?"Night Market":game.venue.name,haul:lost,
    alias:pick(['Big Snacks','The Crumb Boss','Sir Steals-a-Lot','Sticky Paws','Bin Diesel','Captain Crunchy']),
    sentence:pick(['30 days without garbage','Six weeks on dish duty','One month of kale','A year of cold leftovers','200 hours of sweeping','Two weeks without snacks'])}
  const note=game.practice?'Practice · No coins at stake':lost?'Lost '+money(lost)+' · Bank safe at '+money(save.bank):'Wait for green. Let go on yellow.'
  openPanel('result busted','Busted!',
    '<canvas id="poster" width="1320" height="800"></canvas><p class="poster-note">'+note+'</p>'+
    (game.practice?'':'<div class="xp">'+Rewards.xpLine()+'</div>')+
    button('again',game.city?'Retry heist':game.friend?'Rematch':game.night?'Retry market':game.daily?'Retry daily':'Play again')+'<div class="result-links">'+button('home','Main menu','link')+button('shame','Outtakes','link')+
    button('share','Share poster','link','disabled')+'</div>',false)
  const canvas=$('poster'),share=dialog.querySelector('[data-do="share"]')
  Wanted.paint(canvas,data).then(()=>{share.disabled=false}).catch(()=>{
    canvas.hidden=true;toast('Poster unavailable on this device.')
  })
}
async function sendPoster(){
  const result=await Wanted.share($('poster'))
  if(panel!=='result busted')return
  if(result==='downloaded')toast('Poster downloaded')
  if(result==='error')toast('This browser couldn’t save the poster.')
}
function showOffer(){
  const p=save.pending
  if(!p)return
  mode='result'
  openPanel('offer','Double or nothing',
    '<div class="loot-total">'+art(lootSrc(24))+'<div><small>YOUR HAUL</small><strong>'+money(p.score)+'</strong></div></div>'+
    '<div class="statline">'+steals(p.grabs)+' · '+p.perfects+' perfect · '+venues[p.level].name+'</div>'+
    button('cash','Cash out '+money(payout(p.score)))+
    '<div class="risk-note"><b>Feeling lucky?</b> Survive 30 harder seconds and steal at least 3 more snacks. Win <b>'+money(p.score*2)+'</b> plus your new loot, or lose this haul.</div>'+
    button('risk','Risk it','action risk-btn')+'<p class="tiny">Your bank stays safe.</p>',false)
}
function cashOut(){
  if(!save.pending||panel!=='offer')return
  const receipt=bankWin(save.pending.score)
  sound('bank');showReceipt(receipt)
}
function doubleOrNothing(){
  if(!save.pending||panel!=='offer')return
  const p=save.pending
  save.pending=null;store()
  start(p.level,false,p.score)
}
function showReceipt(r){
  const unlocked=r.maps.concat(r.hats)
  const extras=r.extra?'Includes '+money(r.extra)+' hideout bonus':''
  openPanel('result receipt',game?.stake?'Doubled!':'Cashed out!',
    '<div class="loot-total">'+icon('cup')+'<div><small>'+(r.record?'NEW BEST':'BANKED')+'</small><strong>+'+money(r.net)+'</strong></div></div>'+
    '<p class="hint">'+extras+'</p>'+bankLine()+
    (unlocked.length?'<p class="unlock">Unlocked '+unlocked.join(' · ')+'</p>':'')+
    (volatileSave?'<p class="tiny">Storage is off. Progress lasts for this visit.</p>':'')+replay(),false)
  if(unlocked.length)sound('unlock')
}
function showPractice(){
  openPanel('result receipt','Got away!',
    '<div class="loot-total">'+icon('cup')+'<div><small>PRACTICE</small><strong>'+money(game.score)+'</strong></div></div>'+
    '<p class="hint">'+game.venue.name+' · '+steals(game.grabs)+' · '+game.perfects+' perfect</p><p class="tiny">Practice runs don’t add coins or unlocks.</p>'+replay(),false)
}
function layout(){
  if(board.hidden)return
  const ratio=Math.min(window.devicePixelRatio||1,2)
  armFrame=null
  arm.width=Math.ceil(innerWidth*ratio);arm.height=Math.ceil(innerHeight*ratio)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  const mobile=portrait.matches
  const size=plates[0].getBoundingClientRect().width
  const thief=$('thief')
  geometry={size,mobile,
    start:{x:thief.offsetLeft+thief.offsetWidth*.245,y:thief.offsetTop+thief.offsetHeight*(mobile?.81:.79)},
    spots:plates.map(p=>{const b=p.getBoundingClientRect();return{x:b.x+b.width/2,y:b.y+b.height*.55}})
  }
  render()
}
window.addEventListener('resize',layout)
function lerp(a,b,f){return a+(b-a)*f}
function blend(a,b,f){return{x:lerp(a.x,b.x,f),y:lerp(a.y,b.y,f)}}
function point(t){
  const {start,spots}=geometry
  const times=Heist.reachTimes
  if(t<=times[0])return blend(start,spots[0],t/times[0])
  const i=t<times[1]?1:2
  return blend(spots[i-1],spots[i],(t-times[i-1])/(times[i]-times[i-1]))
}
function drawArm(){
  // A stationary paw only needs to be drawn once between gestures.
  const key=game.over?'over':game.cooldown>0?null:game.down?game.reach:'home'
  if(key!==null&&key===armFrame)return
  armFrame=key
  ctx.clearRect(0,0,innerWidth,innerHeight)
  if(!geometry||game.over)return
  const {size,start,mobile}=geometry
  let p=start, food=null
  if(pull && game.cooldown>0){
    const n=Math.pow(game.cooldown/.2,1.7)
    p=blend(start,pull.from,n)
    if(pull.food!==null)food={img:images[pull.food],pos:blend(start,pull.source,n),w:size*(.35+.42*n)}
  }else if(game.down){
    p=game.fever?blend(start,geometry.spots[game.sweepPlate],game.reach/Heist.reachTimes[2]):point(game.reach)
  }
  const dx=p.x-start.x,dy=p.y-start.y, distance=Math.hypot(dx,dy)
  const w=size*(mobile?.34:.31)
  const angle=distance>1?Math.atan2(dy,dx):-.52
  ctx.save()
  ctx.translate(start.x,start.y);ctx.rotate(angle);ctx.scale(w,w)
  const len=distance/w
  if(len>.05){
    ctx.lineCap='round'
    ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len*.5,Math.min(len*.12,1.6),len,0)
    const tone=ctx.createLinearGradient(0,-.38,0,.81)
    tone.addColorStop(0,'#e5c7b1');tone.addColorStop(.3,'#958aaa');tone.addColorStop(.72,'#615d82');tone.addColorStop(1,'#363157')
    for(const [color,width] of [['#110d2b',1.09],[tone,.91]]){
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
    }
  }
  ctx.translate(len,0)
  const toe=(x,y,rx,ry,rot)=>{
    const grad=ctx.createLinearGradient(0,y-ry,0,y+ry)
    grad.addColorStop(0,'#827797');grad.addColorStop(.28,'#433c60');grad.addColorStop(.8,'#221d40')
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,Math.PI*2);ctx.lineWidth=.075
    ctx.strokeStyle='#130e2d';ctx.fillStyle=grad;ctx.fill();ctx.stroke()
  }
  toe(-.21,0,.66,.57,0);toe(.08,-.42,.42,.24,-.19);toe(.24,-.09,.46,.25,-.055);toe(.2,.25,.42,.24,.1);toe(0,.5,.32,.21,.28)
  ctx.restore()
  if(food&&food.img.complete&&food.img.naturalWidth){
    const {img,pos,w}=food
    ctx.drawImage(img,pos.x-w/2,pos.y-w*.66,w,w)
  }
}
function animateBandit(red,amber){
  const pose=game.over?(red?1:3):amber&&game.down?1:red?2:game.satisfied>0&&!game.down?3:0
  if(currentPose!==pose){
    currentPose=pose;portraitImg.src=portraitSrc(save.hero,pose)
    $('thief').dataset.pose=pose
  }
  const size=1+Math.min(.155,.012*game.grabs)
  if($('thief').dataset.fullness!==String(size)){
    $('thief').dataset.fullness=String(size);$('thief').style.setProperty('--fullness',size)
  }
  $('thief').classList.toggle('reaching',game.down)
  $('thief').classList.toggle('panic',pose===1)
}
function render(){
  if(!game||board.hidden)return
  Chefs.render(game);City.paint(game)
  changing(totalUI,money(game.pot+game.score));changing(clockUI,String(Math.ceil(game.time)))
  $('time').classList.toggle('urgent',game.time<=5&&!game.fever)
  const red=game.over?game.time>0:game.phase==='watch'
  const amber=game.phase==='turn'&&!game.over
  const selected=game.fever&&game.down&&game.reach>.4?game.sweepPlate:game.target,perfect=game.perfect
  if(amber){
    signal.querySelector('i').style.setProperty('--left',100*game.remaining/game.duration+'%')
    changing(signal.querySelector('b'),perfect?'Now!':'Let go!')
  }
  board.classList.toggle('perfect',amber&&perfect)
  plates.forEach((p,i)=>p.classList.toggle('active',selected===i&&game.down))
  animateBandit(red,amber)
  reach.classList.toggle('pressed',game.down)
  changing(heat,game.fever?'Fever '+(Math.ceil(game.remaining*10)/10).toFixed(1)+'s':'Fever')
  pips.forEach((el,i)=>el.classList.toggle('hot',game.fever||i<game.charge))
  const ribbon=$('ribbon')
  if(ribbon.hidden)ribbon.hidden=false
  changing(ribbon,game.city?(game.stop+1)+'/7 · '+game.venue.chef:game.night?(game.boss?'Boss':(game.stage+1)+'/3')+' · '+game.venue.chef:game.daily?'Daily · '+game.venue.chef:game.stake?'Double · '+Math.min(3,game.grabs)+'/3':game.venue.chef+(game.practice?' · Practice':''))
  let label='Hold to reach',hint='Release to steal. Stay still on red!'
  if(game.over){label=red?'Busted!':'Time’s up!';hint=''}
  else if(game.fever){label=game.down?'Fever sweep!':'Hold for Fever!';hint='Keep holding for unlimited steals!'}
  else if(red){label='Freeze!';hint='Wait for the chef to turn away.'}
  else if(amber){
    label=game.down?(perfect?'Perfect!':'Let go!'):'Stay hidden'
    hint=game.down?(perfect?'Release now for a perfect steal!':'Release before the bar runs out!'):'Wait for green to reach again.'
  }else if(game.down){
    label=selected<0?'Reaching…':'Grab '+money(game.price(selected))
    hint=selected===2?'Release to grab or risk it for a combo!':'Hold longer for a bigger snack!'
  }else if(game.stake&&!game.qualified)hint='Steal 3 snacks and survive to double!'
  else if(hintUntil&&game.time>hintUntil)hint='Hold until a plate lights up!'
  else if(game.phase==='distract')hint='Distracted! Time for an extra steal.'
  else if(game.charge>0)hint=(3-game.charge)+' more perfect '+(game.charge===2?'steal':'steals')+' for Fever!'
  else if(game.grabs>0)hint='Release in the pink zone for a perfect!'
  if(game.city||game.night||game.daily){
    paintMission(game)
    if(!game.started)hint=game.daily?boosts[game.boost][1]+' · 20 seconds':game.boss?'Perfect steals count twice. Survive!':game.stage?'Steal 4 snacks and survive!':'Let go to steal. Freeze on red!'
    else if(!red&&!amber&&!game.down&&!game.over&&!game.fever&&game.night&&game.tokens<3&&game.phase==='away'&&!hintUntil)
      hint='Follow the gems for a $500 chest · '+game.tokens+'/3'
  }
  if(game.endless){
    paintMission(game)
    if(!game.started)hint='Steal '+game.goal+' snacks in 15s. Release on a lit plate!'
    else if(!game.over&&!red&&!amber&&!game.fever&&!game.down&&!hintUntil&&game.qualified)hint='Quota met! Stay hidden or risk another steal.'
  }
  if(game.city&&!game.over){
    if(!game.started)hint='Release on a glowing plate. Freeze on red!'
    else if(!red&&!amber&&!game.fever){
      if(game.invisible)hint='Invisible · Safe for '+Math.ceil(game.remaining)+'s'
      else if(game.down&&selected===game.bin&&selected>=0)hint='Release for a mystery can!'
      else if(!game.down&&!hintUntil)hint=game.qualified?'Chase at zero! Risk another steal?':game.bin>=0?'Steal the can for a surprise!':'Grab '+(game.goal-game.grabs)+' more to start the chase!'
    }
  }
  changing(mainText,label);changing(auxText,hint)
  drawArm()
}
function advance(){
  const now=performance.now()
  const elapsed=Math.max(0,(now-lastFrame)/1000)
  lastFrame=now
  // Track wall time even on a slow display. Freeze on a full browser stall.
  if(elapsed>2&&game.started){pause();return}
  game.tick(elapsed)
}
function frame(){
  if(mode!=='play')return
  advance()
  render()
  if(mode==='play')raf=requestAnimationFrame(frame)
}
function press(){
  if(mode!=='play')return
  SFX.unlock();advance()
  if(mode==='play')game.press()
  render()
}
function release(cancel=false){
  if(mode!=='play')return
  advance()
  if(mode==='play')game.release(cancel)
  render()
}
board.addEventListener('pointerdown',e=>{
  if(e.target.closest('[data-do]')||mode!=='play'||activePointer!==null||keyHeld||e.button!==0||!e.isPrimary)return
  e.preventDefault();activePointer=e.pointerId
  try{board.setPointerCapture(e.pointerId)}catch{}
  press()
})
function pointerEnd(e){
  if(activePointer!==e.pointerId)return
  activePointer=null
  release(e.type!=='pointerup')
}
for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,pointerEnd)
document.addEventListener('contextmenu',e=>{if(!e.target.closest?.('input,textarea'))e.preventDefault()})
function space(e){return e.code==='Space'||e.key===' '}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mode==='play'&&!e.repeat){e.preventDefault();pause();return}
  if(mode==='play'&&space(e)){
    e.preventDefault()
    if(!e.repeat&&activePointer===null&&!keyHeld){keyHeld=true;press()}
  }
  else if(!e.repeat && !dialog.open && mode==='home' && (space(e)||e.key==='Enter') && !e.target.closest('button')){
    e.preventDefault();SFX.unlock();Bite.start()
  }
})
document.addEventListener('keyup',e=>{if(space(e)&&keyHeld){e.preventDefault();keyHeld=false;release()}})
window.addEventListener('blur',()=>{if(mode==='play')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()})
dialog.addEventListener('cancel',e=>{
  e.preventDefault()
  if(Shame.closeGallery())return
  if(mode==='bite-paused')return Bite.resume()
  if(panel==='offer'||panel==='route'||panel==='wave-clear')return
  if(mode==='pause')resume()
  else if(mode==='result')leave()
  else closePanel()
})
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled||!b.dataset.do)return
  SFX.unlock()
  const [act,arg]=b.dataset.do.split(':'),i=Number(arg)
  if(!['play','again','sound','mapplay','practice','buy'].includes(act))sound('tap')
  if(Bite.action(act,i,arg)||Arena.action(act,i,arg)||Crew.action(act,i,arg)||Festival.action(act,i,arg)||Atlas.action(act,i,arg)||Ladder.action(act,i,arg)||Edition.action(act,i,arg))return
  if(Shame.action(act,i,arg)||Hideout.action(act,i,arg)||City.action(act,i,arg,b)||Rival.action(act,i,arg)||Rewards.action(act,i))return
  switch(act){
    case 'night':startNight();break
    case 'trial':showTrial();break
    case 'prizes':leave();showDaily();break
    case 'dailyplay':startTrial();break
    case 'bankroute':cashRoute();break
    case 'push':advanceRoute(i);break
    case 'play':start();break
    case 'again':if(game?.city)City.launch(game.stop);else if(game?.friend)Rival.retry(game.friend);else if(game?.night)startNight();else if(game?.daily)startTrial();else start(game?.level??save.level,game?.practice||false);break
    case 'practice':start(i,true);break
    case 'mapplay':start(i);break
    case 'map':if(mode==='result')leave();showMap();break
    case 'pause':pause();break
    case 'home':leave();break
    case 'resume':resume();break
    case 'close':if(mode==='pause')resume();else closePanel();break
    case 'help':showHelp();break
    case 'shop':showShop();break
    case 'tab':showShop(arg);break
    case 'buy':buy(i);break
    case 'book':showBook();break
    case 'daily':showDaily();break
    case 'den':showDen();break
    case 'upgrade':
      if(upgrade()){sound('unlock');showDen();toast('Hideout upgraded!')}
      else if(dens[save.den+1])toast('Earn '+money(dens[save.den+1].cost-save.bank)+' more to upgrade.')
      break
    case 'cash':cashOut();break
    case 'risk':doubleOrNothing();break
    case 'share':sendPoster();break
    case 'music':case 'voice':
      save[act]=!save[act];store()
      if(!save.voice)Chefs.stop()
      showHelp();break
    case 'sound':
      save.sound=!save.sound;store();syncSettings()
      if(save.sound){SFX.unlock();sound('tap')}
      break
  }
})
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&mode==='home'){syncSettings();if(panel==='rewards wide')Rewards.show(true)}
})
syncSettings()
if(window.location?.hash==='#catches')Shame.gallery()
else if(save.route)showFork()
else if(save.pending)showOffer()
else {
  Rival.init()
  Edition.link()
  if(window.location?.hash==='#daily')showTrial()
  if(window.location?.hash==='#city')City.map()
  if(window.location?.hash==='#chase')City.begin(true)
  if(window.location?.hash==='#escape')City.launch()
  if(window.location?.hash==='#map')showMap()
  if(volatileSave)toast('Storage off · Progress lasts for this visit.')
}
