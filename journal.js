'use strict'
const gear=[
  {id:'',name:'No hat',need:0},{id:'cap',name:'Ball cap',need:100},
  {id:'pirate',name:'Pirate',need:500},{id:'crown',name:'Crown',need:1800},
  {id:'donut',name:'Glazed',price:350},{id:'top',name:'Top hat',price:800},
  {id:'viking',name:'Viking',price:1500},{id:'wizard',name:'Wizard',price:3000}
]
const crew=[{name:'Bandit',price:0},{name:'Cinnamon',price:1000},{name:'Frost',price:4500}]
const dens=[{name:'Cardboard fort',cost:0},{name:'Treehouse',cost:500},{name:'Clubhouse',cost:3500},{name:'Treetop palace',cost:12000}]
const storage='trashpanda-save-6'
const natural=n=>Number.isSafeInteger(n)&&n>0?n:0
const cleanIDs=(list,valid)=>Array.isArray(list)?[...new Set(list.filter(valid))]:[]
function today(now=new Date()){
  return Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)
}
function dailyGoals(day){
  const count=6+day%4, perfect=2+day%2
  return [
    {key:'snacks',title:'Steal '+count+' snacks',goal:count,pay:250,img:'loot1'},
    {key:'perfects',title:'Land '+perfect+' perfect steals',goal:perfect,pay:500,img:'i-fire'},
    day%2?{key:'escapes',title:'Escape twice',goal:2,pay:750,img:'i-den'}:{key:'far',title:'Grab 5 far plates',goal:5,pay:750,img:'loot2'}
  ]
}
function readSave(){
  let data={}
  try{data=JSON.parse(localStorage.getItem(storage)||localStorage.getItem('trashpanda-save-5')||localStorage.getItem('trashpanda-save-4')||localStorage.getItem('trashpanda-save-3')||localStorage.getItem('trashpanda-save-2')||localStorage.getItem('trashpanda-save-1')||'{}')||{}}catch{}
  const s={
    best:natural(data.best),sound:data.sound!==false,bank:natural(data.bank),
    lifetime:natural(data.lifetime),level:natural(data.level),hero:natural(data.hero),
    characters:cleanIDs(data.characters,i=>!!crew[i]&&Number.isInteger(i)),hat:'',
    hats:cleanIDs(data.hats,id=>gear.some(x=>x.price&&x.id===id)),
    den:Math.min(3,natural(data.den)),foods:cleanIDs(data.foods,n=>Number.isInteger(n)&&!!foods[n]),
    day:data.day,daily:data.daily||{},claimed:data.claimed||[],wins:natural(data.wins),
    rewards:data.rewards||{},marketBest:natural(data.marketBest),marketRuns:natural(data.marketRuns),
    challengeDay:natural(data.challengeDay),challengeBest:natural(data.challengeBest),
    music:data.music!==false,voice:data.voice===true,
    room:data.room||{},gags:cleanIDs(data.gags,n=>Number.isInteger(n)&&n>=0&&n<6),
    city:Array.from({length:7},(_,i)=>natural(data.city?.[i])),
    dashBest:natural(data.dashBest),dashPerfect:natural(data.dashPerfect),bins:natural(data.bins),
    duels:Array.from({length:6},(_,i)=>natural(data.duels?.[i])),roofCache:data.roofCache===true,
    partner:data.partner||{},festival:data.festival||{},endlessBest:natural(data.endlessBest),wavesBest:natural(data.wavesBest),
    biteLevel:Math.min(5,natural(data.biteLevel)),
    biteBest:Array.from({length:6},(_,i)=>natural(data.biteBest?.[i])),
    biteCakes:natural(data.biteCakes),biteTables:natural(data.biteTables),
    route:null,pending:null
  }
  if(!venues[s.level]||venues[s.level].need>s.lifetime)s.level=0
  if(!s.characters.includes(s.hero))s.hero=0
  if(gear.some(g=>g.id===data.hat&&(s.hats.includes(g.id)||s.best>=g.need)))s.hat=data.hat
  const p=data.pending
  if(natural(p?.score)&&Number.isInteger(p.level)&&venues[p.level]?.need<=s.lifetime){
    s.pending={level:p.level,score:p.score,grabs:natural(p.grabs),perfects:natural(p.perfects)}
  }
  if(!Array.isArray(s.claimed)||typeof s.daily!=='object')s.day=-1
  const r=data.route
  if(!s.pending&&r&&[1,2].includes(r.stage)&&natural(r.pot)&&[1,2,3,4].includes(r.middle)
    && Array.isArray(r.cards)&&r.cards.length===3&&r.cards.every(k=>Object.hasOwn(boosts,k))){
    s.route={stage:r.stage,middle:r.middle,pot:r.pot,cards:r.cards,grabs:natural(r.grabs),perfects:natural(r.perfects),gems:natural(r.gems)}
  }
  return s
}
const save=readSave()
let volatileSave=false
function store(){
  try{localStorage.setItem(storage,JSON.stringify(save));volatileSave=false}
  catch{volatileSave=true}
}
function resetDaily(now=today()){
  if(save.day===now)return
  save.day=now;save.claimed=[];save.daily={};store()
}
function addStat(key){
  resetDaily()
  save.daily[key]=natural(save.daily[key])+1
}
function countGoal(g){return Math.min(g.goal,natural(save.daily[g.key]))}
function canCollect(g){return !save.claimed.includes(g.key)&&countGoal(g)>=g.goal}
function award(coins){save.bank+=coins;save.lifetime+=coins}
function claimGoal(i){
  resetDaily()
  const g=dailyGoals(save.day)[i]
  if(!g||!canCollect(g))return 0
  save.claimed.push(g.key);award(g.pay);store();return g.pay
}
function recordGrab(d){
  Festival.progress('grab',d)
  if(!save.foods.includes(d.food))save.foods.push(d.food)
  addStat('snacks')
  if(d.perfect)addStat('perfects')
  if(d.index===2)addStat('far')
  store()
}
function upgrade(){
  const next=dens[save.den+1]
  if(!next||next.cost>save.bank)return false
  save.bank-=next.cost;save.den++;store();return true
}
function ownHat(g){return g.need!==undefined?save.best>=g.need:save.hats.includes(g.id)}
function ownHero(i){return i===0||save.characters.includes(i)}
function equip(type,i){
  if(type==='hat'&&gear[i]){
    const g=gear[i]
    if(!ownHat(g)){
      if(!g.price||save.bank<g.price)return false
      save.hats.push(g.id);save.bank-=g.price
    }
    save.hat=g.id
  }else if(type==='hero'&&crew[i]){
    if(!ownHero(i)){
      if(save.bank<crew[i].price)return false
      save.characters.push(i);save.bank-=crew[i].price
    }
    save.hero=i
  }else return false
  store();return true
}
function markBest(amount){
  const old=save.best
  save.best=Math.max(old,amount)
  return gear.filter(g=>g.need>old&&g.need<=amount).map(g=>g.name)
}
function rememberWin(g){
  addStat('escapes');save.wins++
  if(!g.stake&&g.score>0)save.pending={score:g.score,grabs:g.grabs,level:g.level,perfects:g.perfects}
  store()
}
function payout(amount){return Math.round(amount*(100+save.den*5)/100)}
function bankWin(amount){
  const before=save.lifetime
  const net=payout(amount),record=net>save.best,extra=net-amount
  const hats=markBest(net)
  save.pending=null;award(net);store()
  const maps=venues.filter(v=>before<v.need&&save.lifetime>=v.need).map(v=>v.name)
  return {net,extra,record,hats,maps}
}
resetDaily()
