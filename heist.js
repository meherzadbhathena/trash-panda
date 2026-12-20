'use strict'
// Each food column rotates independently, with a signature starter in every venue.
const venues = [
  {name:'Backyard BBQ',chef:'Ruby',tier:'Easy',need:0,rate:1,special:[0,1,2],mix:[3,4,5],trait:'Long warnings',event:'grill'},
  {name:'Beach Party',chef:'Sunny',tier:'Easy',need:2500,rate:1.5,special:[9,10,11],mix:[6,4,8],trait:'Long distractions',event:'dog'},
  {name:'Pizza Restaurant',chef:'Gia',tier:'Medium',need:10000,rate:2,special:[12,13,14],mix:[3,1,7],trait:'Rapid turns',event:'phone'},
  {name:'Luxury Yacht',chef:'Nia',tier:'Hard',need:25000,rate:3,special:[15,16,17],mix:[9,10,2],trait:'Extra fake-outs',event:'dog'},
  {name:'Five-Star Restaurant',chef:'Rei',tier:'Expert',need:50000,rate:4,special:[18,19,20],mix:[0,7,5],trait:'Shorter warnings',event:'phone'},
  {name:'Casino Buffet',chef:'Vesper',tier:'Extreme',need:100000,rate:5,special:[21,22,23],mix:[6,13,8],trait:'Unpredictable turns',event:'grill'}
]
const foods=['Drumstick','Cheeseburger','Lobster','Fries','Hot dog','Roast turkey','Donut','Chocolate cake','Sundae','Watermelon','Taco','Pineapple cooler','Garlic bread','Pizza slice','Lasagna','Shrimp','Sushi rolls','Seafood platter','Croissant','Steak','Celebration cake','Soft pretzel','Pancakes','Prime rib','Golden burger']
const portraitSrc=(hero,pose)=>'art/'+(!hero&&pose<2?'panda'+pose:'r'+hero+'-'+pose)+'.webp'
const placeSrc=id=>'art/'+(id?'level'+id:'yard')+'.webp'
const cookSrc=(id,pose)=>'art/'+(id?'c'+id+'-'+pose:'chef'+pose)+'.webp?v=3'
const lootSrc=id=>'art/loot'+id+'.webp'
class Heist {
  static reachTimes = [.44,1.13,1.90]
  static prices = [20,60,140]
  constructor(event,options={},random=Math.random){
    this.event=event;this.random=random
    this.level=options.level||0;this.venue=venues[this.level]
    this.stake=options.stake||0;this.practice=!!options.practice
    this.time=30
    this.score=this.combo=this.grabs=this.bestCombo=this.perfects=this.charge=this.golds=0
    this.cycle=0;this.food=this.venue.special.slice()
    this.last=null;this.started=this.down=this.over=this.faked=false
    this.target=-1;this.reach=this.cooldown=0
    this.phase='away';this.remaining=this.duration=this.stake?1.68:2.46-this.level*.103
    this.distraction=1+Math.floor(random()*3)
    this.disturbance=random()<.68?this.venue.event:['phone','dog','grill'][Math.floor(random()*3)]
    this.goldCycle=random()<.68?(random()<.55?this.distraction:2+Math.floor(random()*3)):-1
    this.satisfied=0
  }
  get challenge(){return this.level+(this.stake?2.5:0)}
  get speed(){return Math.min(1,(30-this.time)/26)}
  get perfectWindow(){return Math.min(this.duration*.51,.345-this.challenge*.013)}
  get perfect(){return this.phase==='turn' && this.remaining<=this.perfectWindow}
  get sweepPlate(){return this.food.includes(24)?this.food.indexOf(24):[2,1,0][this.grabs%3]}
  get fever(){return this.phase==='fever'}
  get qualified(){return !this.stake || this.grabs>=3}
  price(i){return this.food[i]===24?1000:Heist.prices[i]*this.venue.rate}
  setPhase(name,duration){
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
      const r=this.level===3?.43:.14+this.challenge*.017
      if(!this.faked&&this.cycle>=1&&this.random()<r){
        this.faked=true
        this.setPhase('away',.94+this.random()*.86)
        return this.event('fake')
      }
      if(this.down)return this.finish('caught')
      return this.setPhase('watch',.86+this.random()*.62+this.challenge*.035)
    }
    const warning=.98-this.speed*.28-this.challenge*.057-(this.level===4?.06:0)
    this.setPhase('turn',Math.max(.41,warning))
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
    const points=this.price(index)*combo
    this.score+=points;this.grabs++;this.bestCombo=Math.max(this.bestCombo,combo)
    if(perfect){this.perfects++;this.charge++}
    if(food===24)this.golds++
    this.satisfied=frenzy?.16:.63
    this.food[index]=(food===this.venue.special[index])?this.venue.mix[index]:this.venue.special[index]
    this.event('grab',{index,food,points,combo,perfect,frenzy})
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
      const dt=Math.min(this.remaining,this.fever?Infinity:this.time,seconds,.035)
      if(!this.fever)this.time-=dt
      this.remaining-=dt;seconds-=dt
      this.satisfied=Math.max(0,this.satisfied-dt)
      const ready=Math.max(0,dt-this.cooldown)
      this.cooldown=Math.max(0,this.cooldown-dt)
      if(this.down){
        this.reach=Math.min(Heist.reachTimes[2],this.reach+ready*(this.fever?8.2:1))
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
    this.over=true;this.down=false
    this.event('finish',{reason,evidence:this.target>=0?this.food[this.target]:this.last})
  }
}
if(typeof module!=='undefined')module.exports={Heist,venues,foods}
