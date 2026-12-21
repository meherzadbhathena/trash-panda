'use strict'
// The only durable checkpoint is the choice between stalls. Claiming or risking it consumes it.
function startNight(){
  if(save.pending)return showOffer()
  if(save.route)return showFork()
  const middle=[3,2,1,4][save.marketRuns%4]
  save.marketRuns++;store()
  start(0,false,0,{kind:'night',stage:0,boost:'shield',trail:{middle}})
}
function initMission(g){
  const box=$('mission')
  box.hidden=!g.night&&!g.daily&&!g.city&&!g.endless
  if(box.hidden)return
  box.classList.toggle('boss',g.boss)
  const badge=box.querySelector('small')
  badge.innerHTML=g.endless?'<b>Wave '+g.wave+'</b>':art('art/'+g.boost+'.webp')+'<b>'+boosts[g.boost][0]+'</b>'
  g.lastPaint=''
}
function paintMission(g){
  const count=g.daily?g.score:Math.min(g.goal,g.progress)
  const key=count+'-'+g.shield+'-'+g.tokens+'-'+g.decoy
  if(key===g.lastPaint)return
  g.lastPaint=key
  const box=$('mission'),bar=box.querySelector('i')
  const target=g.daily?Math.max(1,g.previousBest||1000):g.goal
  const pct=Math.min(1,count/target)
  box.classList.toggle('cleared',pct>=1)
  changing(box.querySelector('strong'),g.daily?(g.friend?'Beat ':g.previousBest?'Best ':'Goal ')+money(target):
    g.qualified?'Survive!':(g.boss?'Boss ':'Steal ')+count+'/'+g.goal)
  bar.style.setProperty('width',(100*pct)+'%')
  if(g.city)box.querySelector('small').innerHTML=(g.shield?art('art/shield.webp'):'')+(g.decoy?'Decoy +1':'Wanted '+g.heat+'★')
  else if(g.boost==='shield'&&!g.shield)box.querySelector('small').textContent='Shield used'
}
function runBrief(g){
  const info=g.daily?'Daily Run · '+g.length+'s':g.boss?'Boss · Perfect steals count twice.':
    'Night Market · Stall '+(g.stage+1)+' of 3'
  const item=g.boost==='shield'&&!g.shield?'Shield used':boosts[g.boost][1]
  return '<p class="hint">'+info+'<br>'+item+'</p>'+
    (g.night?'<p class="tiny">'+Math.min(g.progress,g.goal)+'/'+g.goal+' steals · '+g.tokens+'/3 gems<br>Leaving loses this run’s haul.</p>':'')
}
function freshCards(stage){
  // One defensive item, one timing or speed item, one scoring item.
  const groups=[['shield','clock'],['bolt','i-fire'],['magnet','gem']]
  return groups.map(pair=>pair[Math.random()<.5?0:1])
}
function nextName(r){return venues[r.stage===1?r.middle:5].chef}
function showFork(){
  const r=save.route
  if(!r)return
  mode='result'
  const next=nextName(r),boss=r.stage===2
  const cards=r.cards.map((key,i)=>button('push:'+i,art('art/'+key+'.webp')+
    '<b>'+boosts[key][0]+'</b><small>'+boosts[key][1]+'</small>','perk-card')).join('')
  const risk=Math.round(r.pot*1.5)
  openPanel('route','Stall '+r.stage+' cleared',
    '<div class="cashline">'+art('art/chest.webp')+'<div><small>YOUR HAUL</small><strong>'+money(r.pot)+'</strong></div></div>'+
    '<div class="night-stats">'+steals(r.grabs)+' · '+r.perfects+' perfect · '+r.gems+' gems</div>'+
    button('bankroute','Bank '+money(payout(r.pot)),'action green-pay')+
    '<div class="fork-label">or risk it</div>'+
    '<div class="next-foe">'+art(cookSrc(boss?5:r.middle,2),'','foe')+'<div><strong>'+(boss?'Boss · ':'Next · ')+next+'</strong><span>Carry '+money(risk)+' into the next stall.<br>Get caught and lose the haul.</span></div></div>'+
    '<p class="pick">Pick a power to continue</p><div class="power-row">'+cards+'</div>',false)
}
function advanceRoute(i){
  const r=save.route
  if(!r||panel!=='route'||!Number.isInteger(i)||!r.cards[i])return
  save.route=null;store()
  start(r.stage===1?r.middle:5,false,0,{kind:'night',stage:r.stage,boost:r.cards[i],pot:Math.round(r.pot*1.5),trail:r})
}
function cashRoute(){
  if(!save.route||panel!=='route')return
  const r=save.route
  save.route=null
  payMarket(r,false)
}
function runFooter(retry){
  return button(retry,retry==='night'?'New market run':'Retry daily')+
    '<div class="result-links">'+button('home','Main menu','link')+
    button('prizes','Rewards','link')+'</div>'
}
function payMarket(r,boss){
  const earned=r.pot+(boss?1500:0)
  const newBest=payout(earned)>save.marketBest
  save.marketBest=Math.max(save.marketBest,payout(earned))
  const receipt=bankWin(earned)
  addStat('escapes');save.wins++;Rewards.win(boss?'boss':'night')
  const unlocked=receipt.maps.concat(receipt.hats)
  sound('unlock')
  openPanel('result market-finish',boss?'Market cleared!':'Clean getaway!',
    '<div class="cashline">'+art(boss?'art/loot24.webp':'art/chest.webp')+
    '<div><small>'+(newBest?'MARKET BEST':'BANKED')+'</small><strong>+'+money(receipt.net)+'</strong></div></div>'+
    '<div class="night-stats">'+(boss?'Includes $1,500 boss bonus<br>':'')+steals(r.grabs)+' · '+r.perfects+' perfect · '+r.gems+' gems</div>'+
    (unlocked.length?'<div class="unlock">Unlocked '+unlocked.join(' · ')+'</div>':'')+
    '<p class="xp">'+Rewards.xpLine()+'</p>'+bankLine()+runFooter('night'),false)
}
function finishRun(reason){
  if(game.daily)return finishTrial()
  if(reason==='short'){
    openPanel('result market-finish','Time’s up!',
      '<div class="fail-art">'+art(cookSrc(game.level,2))+'</div>'+
      '<p>'+game.venue.chef+' guarded the stall.<br>You got '+game.progress+' of '+game.goal+' required steals.</p>'+
      '<p class="hint">'+(game.boss?'Perfect steals count twice.':'Try a few quick grabs from the first plate.')+'</p>'+
      '<p class="xp">'+Rewards.xpLine()+'</p>'+runFooter('night'),false)
    return
  }
  const old=game.trail
  const r={pot:game.pot+game.score,stage:game.stage+1,middle:old.middle,
    grabs:(old.grabs||0)+game.grabs,perfects:(old.perfects||0)+game.perfects,gems:(old.gems||0)+game.tokens}
  if(game.boss)return payMarket(r,true)
  save.route={...r,cards:freshCards(r.stage)};store()
  showFork()
}
function showTrial(){
  const day=today(),{level,boost}=runOfDay(day)
  const best=save.challengeDay===day?save.challengeBest:0
  const v=venues[level]
  openPanel('trial-menu','Daily Run',
    '<div class="trial-banner">'+art(placeSrc(level))+art(cookSrc(level,2),'','trial-chef')+
    '<div><b>'+v.chef+'</b><span>'+v.name+'</span><span>20 seconds</span></div></div>'+
    '<div class="daily-power">'+art('art/'+boost+'.webp')+'<div><strong>'+boosts[boost][0]+'</strong><br>'+boosts[boost][1]+'</div></div>'+
    '<p class="hint">Same turns and power for every attempt today. Character skills and upgrades sit this one out.</p>'+
    '<div class="trial-score">'+(best?'Today’s best '+money(best):'Finish with loot for a $500 bonus')+'</div>'+
    button('dailyplay',best?'Beat your best':'Start daily')+
    '<p class="tiny">Bank improvements to your best. Resets at local midnight.</p>'+button('rival-open','Enter a challenge code','rival-open'))
}
function startTrial(){
  const day=today(),{level,boost}=runOfDay(day)
  start(level,false,0,{kind:'challenge',day,boost})
}
function finishTrial(){
  if(game.friend)return Rival.finish(game)
  const old=game.previousBest||0,score=game.score
  const bonus=!old&&score>0?500:0
  const reward=Math.max(0,score-old)+bonus
  save.challengeDay=game.day;save.challengeBest=Math.max(old,score)
  if(reward){award(reward);markBest(score)}
  if(score>0){save.wins++;addStat('escapes');Rewards.win('daily')}
  store()
  openPanel('result market-finish',score>old?'Daily best!':'Daily Run',
    '<div class="cashline">'+art('art/clock.webp')+'<div><small>YOUR SCORE</small><strong>'+money(score)+'</strong></div></div>'+
    '<div class="trial-score">Today’s best '+money(save.challengeBest)+'</div>'+
    '<p class="hint">'+(reward?'Banked '+money(reward)+(bonus?' including the $500 bonus.':'.'):'Beat your best to earn more coins.')+'</p>'+
    '<p class="xp">'+Rewards.xpLine()+'</p>'+Rival.result(game)+runFooter('dailyplay'),false)
}
