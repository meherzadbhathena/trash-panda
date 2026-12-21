'use strict'
// Each food column rotates independently, with a signature starter in every venue.
const venues = [
  {name:'Backyard BBQ',chef:'Ruby',tier:'Easy',need:0,rate:1,special:[0,1,2],mix:[3,4,5],trait:'Angry spin',event:'grill'},
  {name:'Beach Party',chef:'Sunny',tier:'Easy',need:2500,rate:1.5,special:[9,10,11],mix:[6,4,8],trait:'Double back',event:'dog'},
  {name:'Pizza Restaurant',chef:'Gia',tier:'Medium',need:10000,rate:2,special:[12,13,14],mix:[3,1,7],trait:'Rolling pin',event:'phone'},
  {name:'Luxury Yacht',chef:'Nia',tier:'Hard',need:25000,rate:3,special:[15,16,17],mix:[9,10,2],trait:'Plate alarm',event:'dog'},
  {name:'Five-Star Restaurant',chef:'Rei',tier:'Expert',need:50000,rate:4,special:[18,19,20],mix:[0,7,5],trait:'Mirror watch',event:'phone'},
  {name:'Casino Buffet',chef:'Vesper',tier:'Extreme',need:100000,rate:5,special:[21,22,23],mix:[6,13,8],trait:'Lights out',event:'grill'}
]
const foods=['Drumstick','Cheeseburger','Lobster','Fries','Hot dog','Roast turkey','Donut','Chocolate cake','Sundae','Watermelon','Taco','Pineapple cooler','Garlic bread','Pizza slice','Lasagna','Shrimp','Sushi rolls','Seafood platter','Croissant','Steak','Celebration cake','Soft pretzel','Pancakes','Prime rib','Golden burger','Bubble tea','Ramen','Dragon roll','Rainbow donut','Lava fries','Diamond cake']
const portraitSrc=(hero,pose)=>'art/'+(!hero&&pose<2?'panda'+pose:'r'+hero+'-'+pose)+'.webp'
const placeSrc=id=>'art/'+(id?'level'+id:'yard')+'.webp'
const cookSrc=(id,pose)=>'art/'+(id?'c'+id+'-'+pose:'chef'+pose)+'.webp?v=3'
const lootSrc=id=>'art/loot'+id+'.webp'
// Market rounds have their own menu and rotating challenges.
const stalls=[
  {seconds:15,goal:3,menu:[25,26,27],refill:[28,29,30],rate:1.5},
  {seconds:16,goal:4,menu:[28,29,27],refill:[25,26,30],rate:2},
  {seconds:18,goal:6,menu:[25,29,30],refill:[28,26,27],rate:3}
]
const boosts={
  shield:['Safety net','Block one catch'],
  clock:['Slow motion','0.5s longer warnings'],
  bolt:['Quick paws','Reach 40% faster'],
  magnet:['Coin magnet','Double middle plate'],
  'i-fire':['Hot start','Start with 2 Fever sparks'],
  gem:['High roller','50% more on every plate']
}
function seededRun(day){
  let state=(day*1103515245+12345)>>>0
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
}
const dailyRules=['magnet','bolt','clock','i-fire','gem','shield']
function runOfDay(day){
  return {level:day%6,boost:dailyRules[(day+Math.floor(day/6))%6]}
}
class Heist {
  static reachTimes = [.44,1.13,1.90]
  static prices = [20,60,140]
  constructor(event,options={},random=Math.random){
    this.event=event;this.random=random
    this.kind=options.kind||'classic'
    this.night=this.kind==='night'
    this.daily=this.kind==='challenge'
    this.day=options.day
    this.stage=options.stage||0
    this.stall=this.night?stalls[this.stage]:null
    this.boss=this.night&&this.stage===2
    this.goal=this.stall?.goal||0
    this.pot=this.night?options.pot||0:0
    this.boost=options.boost||''
    this.shield=this.boost==='shield'
    this.tokens=0
    this.treasure=0
    const mods=options.mods||{}
    const hero=options.hero||0
    this.reachSpeed=1+(mods.quick||0)*.05+(this.boost==='bolt'?.40:0)+(hero===1?.1:0)
    this.extraWarning=(mods.focus||0)*.04+(this.boost==='clock'?.5:0)+(hero===2?.14:0)
    this.bonus=1+(mods.lucky||0)*.05+(this.boost==='gem'?.50:0)
    this.level=options.level||0;this.venue=venues[this.level]
    this.stake=options.stake||0;this.practice=!!options.practice
    this.time=this.length=this.stall?.seconds||(this.daily?20:30)
    this.score=this.combo=this.grabs=this.bestCombo=this.perfects=this.charge=this.golds=0
    if(this.boost==='i-fire')this.charge=2
    this.cycle=0;this.food=(this.stall?.menu||this.venue.special).slice()
    this.last=null;this.started=this.down=this.over=this.faked=false
    this.target=-1;this.reach=this.cooldown=0
    this.phase='away';this.remaining=this.duration=this.stake?1.68:2.46-this.level*.103
    this.distraction=1+Math.floor(random()*3)
    this.disturbance=random()<.68?this.venue.event:['phone','dog','grill'][Math.floor(random()*3)]
    this.goldCycle=random()<.68?(random()<.55?this.distraction:2+Math.floor(random()*3)):-1
    if(this.night){
      // The first stall introduces the rhythm. The boss has a shorter windup and no interruption.
      this.distraction=this.boss?-1:1
      this.goldCycle=this.stage===1?2:-1
      this.remaining=this.duration=[2.7,2.25,2.05][this.stage]
    }
    this.satisfied=0
    this.reflection=-1
    this.alarm=this.deflected=this.spotted=false
  }
  get angry(){return this.level===0&&this.grabs>=3}
  get litPlate(){return this.level===5&&!this.fever?[1,2,0][this.cycle%3]:-1}
  get challenge(){return this.level+(this.stake?2.5:0)}
  get speed(){return Math.min(1,(this.length-this.time)/(this.length-4))}
  get perfectWindow(){return Math.min(this.duration*.51,.345-this.challenge*.013)}
  get perfect(){return this.phase==='turn' && this.remaining<=this.perfectWindow}
  get sweepPlate(){return this.food.includes(24)?this.food.indexOf(24):[2,1,0][this.grabs%3]}
  get fever(){return this.phase==='fever'}
  get progress(){return this.grabs+(this.boss?this.perfects:0)}
  get qualified(){return this.night?this.progress>=this.goal:!this.stake || this.grabs>=3}
  get gemPlate(){return this.night&&this.tokens<3?[0,1,2][this.tokens]:-1}
  price(i){
    const base=this.food[i]===24?1000:Heist.prices[i]*(this.stall?.rate||this.venue.rate)
    return Math.round(base*this.bonus*(this.boost==='magnet'&&i===1?2:1))
  }
  setPhase(name,duration){
    if(name==='away'||name==='distract'){
      this.alarm=this.spotted=false
      if(this.deflected){duration+=.75;this.deflected=false}
    }
    if(name==='fever'){this.reflection=-1;this.alarm=this.spotted=false}
    this.phase=name;this.remaining=this.duration=duration
    this.event('phase',name)
  }
  next(){
    this.cycle++;this.faked=false
    if(this.cycle===this.goldCycle){
      const i=this.random()<.60?2:1
      this.food[i]=24
      this.event('gold',i)
    }
    if(this.cycle===this.distraction)return this.setPhase('distract',this.level===1?4.6:3.55)
    const jitter=this.level===5?this.random()*1.85:this.random()*1.35
    const safe=1.49+jitter-.26*this.speed-.063*this.challenge-(this.level===2?.24:0)
    this.setPhase('away',Math.max(.76,safe))
  }
  turn(){
    if(this.fever){this.reach=0;this.target=-1;this.cooldown=.15;return this.setPhase('away',2.05)}
    if(this.phase==='watch')return this.next()
    if(this.phase==='turn'){
      const r=this.boss?.4:this.level===3?.43:.14+this.challenge*.017
      const doubleBack=this.level===1&&this.cycle%2===1
      if(!this.faked&&!this.alarm&&!this.spotted&&this.cycle>=1&&(doubleBack||this.random()<r)){
        this.faked=true
        this.setPhase('away',this.level===1?.94:.94+this.random()*.86)
        return this.event('fake')
      }
      if(this.down)return this.finish('caught')
      return this.setPhase('watch',.86+this.random()*.62+this.challenge*.035+(this.spotted?.65:0))
    }
    const warning=this.boss?.76-this.speed*.26:.98-this.speed*.28-this.challenge*.057-(this.level===4?.06:0)-(this.angry?.14:0)
    this.setPhase('turn',Math.max(.41,warning)+this.extraWarning)
  }
  react(index,perfect){
    if(this.level===2&&perfect)this.deflected=true
    if(this.level===5&&index===this.litPlate&&!perfect)this.spotted=true
    const repeated=this.level===4&&index===this.reflection
    if(this.level===4)this.reflection=index
    // Alarms accelerate the next look only. The steal is already safe, and
    // starting a normal yellow window preserves both shield and warning perks.
    if((this.level===3&&index===2)||repeated){
      this.alarm=true
      if(this.phase!=='turn')this.turn()
    }
  }
  press(){
    if(this.over||this.down)return
    if(this.phase==='watch')return this.finish('caught')
    this.started=this.down=true;this.reach=0;this.target=-1
    this.event('reach')
  }
  take(index){
    const food=this.last=this.food[index]
    const perfect=this.perfect
    const frenzy=this.fever
    if(!frenzy)this.combo=this.phase==='turn'?Math.min(5,Math.max(2,this.combo+1)):1
    const combo=frenzy?2:this.combo*(perfect?2:1)
    const gem=index===this.gemPlate
    if(gem)this.tokens++
    const chest=gem&&this.tokens===3?500:0
    this.treasure+=chest
    const points=this.price(index)*combo+chest
    this.score+=points;this.grabs++;this.bestCombo=Math.max(this.bestCombo,combo)
    if(perfect){this.perfects++;this.charge++}
    if(food===24)this.golds++
    this.satisfied=frenzy?.16:.63
    const menu=this.stall?.menu||this.venue.special,refill=this.stall?.refill||this.venue.mix
    this.food[index]=food===menu[index]?refill[index]:menu[index]
    this.event('grab',{index,food,points,combo,perfect,frenzy,gem,chest})
    if(!frenzy)this.react(index,perfect)
    if(this.charge===3){this.charge=0;this.setPhase('fever',5);this.event('fever')}
  }
  release(cancel=false){
    if(!this.down||this.over)return
    this.down=false
    if(!cancel&&this.target>=0)this.take(this.fever?this.sweepPlate:this.target)
    else if(!cancel&&!this.fever)this.event('miss')
    this.target=-1;this.cooldown=.2;this.reach=0
  }
  tick(seconds){
    if(!this.started||this.over)return
    while(seconds>0&&!this.over){
      // Fever is five bonus seconds, even if the last perfect lands at the buzzer.
      // Split exactly at a Fever pickup. Rounding to the next frame loses swipes on slow screens.
      const sweep=this.down&&this.fever?this.cooldown+Math.max(0,Heist.reachTimes[2]-this.reach)/8.2:Infinity
      const dt=Math.min(this.remaining,this.fever?Infinity:this.time,seconds,.035,sweep)
      // Extra warning time is free. Otherwise Slow Motion can cost a boss attempt.
      const credit=this.phase==='turn'?Math.min(dt,Math.max(0,this.remaining-this.duration+this.extraWarning)):0
      if(!this.fever)this.time-=dt-credit
      this.remaining-=dt;seconds-=dt
      this.satisfied=Math.max(0,this.satisfied-dt)
      const ready=Math.max(0,dt-this.cooldown)
      this.cooldown=Math.max(0,this.cooldown-dt)
      if(this.down){
        this.reach=Math.min(Heist.reachTimes[2],this.reach+ready*(this.fever?8.2:this.reachSpeed))
        while(this.target<2&&this.reach+1e-9>=Heist.reachTimes[this.target+1]){
          this.target++
          if(!this.fever)this.event('select',this.target)
        }
        if(this.fever&&this.target===2){
          // Sweep all three plates in turn, prioritizing a golden burger.
          this.take(this.sweepPlate)
          this.target=-1;this.reach=0;this.cooldown=.2
        }
      }
      if(this.time<=0)this.finish(this.qualified?'escaped':'short')
      else if(this.remaining<=0)this.turn()
    }
  }
  finish(reason){
    if(this.over)return
    if(reason==='caught'&&this.shield){
      this.shield=false;this.down=false;this.target=-1;this.reach=0
      this.cooldown=.16;this.combo=0;this.satisfied=0
      this.setPhase('watch',1.1)
      this.event('block')
      return
    }
    this.over=true;this.down=false
    this.event('finish',{reason,evidence:this.target>=0?this.food[this.target]:this.last})
  }
}
if(typeof module!=='undefined')module.exports={Heist,venues,foods,stalls,boosts,runOfDay,seededRun}
