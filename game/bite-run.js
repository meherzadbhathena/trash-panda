'use strict'
// A round is 24 seconds of kitchen time. The rescue window has a separate
// real-time clock, so it works the same on a 30 Hz phone and a fast display.
class BiteRun {
  static chefs=[
    ['Hot temper','Ruby turns faster as your stack grows.'],
    ['Double take','Sunny sometimes sneaks a quick second look.'],
    ['Rolling pin','A whole platter makes Gia turn early.'],
    ['Dinner bell','Nia hears you reach for the right plate.'],
    ['Mirror trick','Rei sets a trap after just one visit.'],
    ['Spotlight','Vesper watches longer after a big steal.']
  ]
  static specials=[
    {food:2,title:'Gold lobster',values:[150,450,1000],hold:[.84,1.51]},
    {food:20,title:'Birthday cake',values:[200,850,5000],hold:[1.08,2.04]},
    {food:5,title:'Whole table',values:[250,1250,10000],hold:[1.22,2.56]}
  ]
  constructor(level=0,emit=()=>{},random=Math.random){
    this.level=level
    this.emit=emit
    this.random=random
    this.time=24
    this.elapsed=0
    this.state='idle'
    this.phase='green'
    this.remaining=this.phaseLength=3.46
    this.started=false
    this.reason=''
    this.items=[]
    this.grabs=0
    this.score=0
    this.saved=0
    this.perfects=0
    this.visits=[0,0,0]
    this.index=-1
    this.hold=0
    this.tier=0
    this.spot=null
    this.cool=0
    this.cycles=0
    this.bait=1
    this.dodges=1
    this.saves=0
    this.meals=0
    this.cake=false
    this.table=false
    this.lean=0
    this.tilt=0
    this.drops=0
    this.streak=0
    this.last=-1
    this.hot=-1
    this.lastCall=false
    this.previousTier=0
    this.lostItem=null
    this.pending=null
    this.ready()
  }
  ready(){
    const [a,b]=this.visits
    const left=[[1,29,3,0,6,12,4,24],[9,29,10,8,11],[13,29,12,14,1],[15,29,16,9,3],[18,29,19,6,14],[21,29,22,23,7]][this.level]
    const mid=[[19,11,13,5,28,8],[10,11,16,14,5],[14,11,27,4,13],[17,11,19,16,27],[19,11,27,24,23],[23,11,30,24,25]][this.level]
    this.offers=[
      {food:left[a%left.length],values:[50,120,300],hold:[.54,1.03]},
      {food:mid[b%mid.length],values:[100,200,550],hold:[.72,1.32]},
      BiteRun.specials[this.cake?2:this.unlocked?1:0]
    ]
  }
  get unlocked(){return this.grabs>=3}
  get hasCake(){return this.items.some(item=>item.food===20&&item.tier===3)}
  get over(){return this.state==='over'}
  get caught(){return this.reason==='caught'}
  get winning(){return this.reason==='escape'||this.reason==='table'}
  get canBank(){return this.unlocked&&this.state==='idle'&&this.score>0}
  get wobbly(){return Math.abs(this.lean)>=.74}
  get timer(){return this.remaining/this.phaseLength}
  get need(){return this.spot?.hold[this.tier-1]||0}
  get cost(){return this.spot?.values[this.tier-1]||0}
  get pullTime(){return [0,.115,.238,.393][this.tier]+Math.min(.069,this.items.length*.008)}
  get endangered(){return this.phase==='yellow'&&this.remaining<=this.pullTime+.035}
  phaseTo(name,duration){
    this.phase=name;this.remaining=this.phaseLength=duration
    this.emit('phase',name)
  }
  nextPhase(){
    if(this.phase==='yellow'){
      this.phaseTo('red',1.13+this.random()*.6+(this.level===5&&this.previousTier===3?.84:0))
      if(this.state==='holding'||this.state==='pull')this.catch()
    }else if(this.phase==='red'){
      this.cycles++
      const feint=this.level===1&&this.cycles%2===1
      const pace=this.level===0?Math.min(.95,this.grabs*.11):this.level*.115
      const next=this.cake&&!this.lastCall?2.87:feint?.72:2.55+1.18*this.random()-pace
      this.phaseTo('green',next)
      if(this.cake&&!this.lastCall)this.lastCall=true;else if(feint)this.emit('notice','Double take!')
    }else{
      this.phaseTo('yellow',.84-.03*this.level)
    }
  }
  press(i){
    if(!Number.isInteger(i)||i<0||i>2||this.cool>0||this.state!=='idle')return false
    this.started=true
    this.index=i;this.spot=this.offers[i]
    this.hold=0;this.tier=1
    if(this.phase==='red'){this.catch();return true}
    this.state='holding'
    if(this.phase!=='bait'&&(this.hot===i||this.level===3&&i===2&&!this.cake)){
      const trap=this.hot===i
      if(this.phase==='green')this.remaining=Math.min(this.remaining,trap?.22:1.89)
      this.emit('alarm',trap?'Trap sprung!':'Dinner bell!')
    }
    this.emit('reach',i)
    return true
  }
  release(cancel=false){
    if(this.state!=='holding')return false
    if(cancel){this.clear();return true}
    this.state='pull'
    this.pullLeft=this.travel=this.pullTime
    this.pending={index:this.index,food:this.spot.food,tier:this.tier,points:this.cost}
    this.emit('pull',this.pending)
    return true
  }
  clear(){
    this.index=-1;this.spot=null;this.pending=null
    this.hold=0;this.tier=0
    this.state='idle'
  }
  distract(){
    if(!this.bait||this.over||this.state==='panic'||this.state==='pull'||this.phase==='red')return false
    if(this.state!=='holding'&&!this.started)return false
    this.bait--
    const snack=this.spot?.food??4
    this.clear()
    this.last=this.hot=-1;this.streak=0
    this.phaseTo('bait',3.85)
    this.emit('toss',snack)
    return true
  }
  catch(){
    if(this.dodges===0){this.finish('caught');return}
    this.state='panic'
    this.panic=this.panicLength=1.15
    this.emit('panic')
  }
  dodge(){
    if(this.state!=='panic')return false
    this.dodges--;this.saves++
    this.clear()
    this.phaseTo('red',.82)
    this.emit('dodge')
    return true
  }
  steady(){
    if(this.state!=='idle'||Math.abs(this.lean)<.1)return false
    this.lean=0;this.tilt=0
    this.emit('steady')
    return true
  }
  land(){
    const d=this.pending,i=d.index,t=d.tier
    d.perfect=this.phase==='yellow'&&this.remaining<.195
    if(d.perfect){this.perfects++;d.points+=Math.round(d.points*.5)}
    this.score+=d.points;this.grabs++
    this.items.push(d);this.visits[i]++
    this.previousTier=t
    this.streak=this.last===i?this.streak+1:1;this.last=i
    this.hot=this.streak>=(this.level===4?1:2)?i:-1
    if(t===3)this.meals++
    if(this.unlocked&&i===2&&t===3&&this.spot===BiteRun.specials[1])this.cake=true
    if(i===2&&t===3&&this.spot===BiteRun.specials[2])this.table=true
    this.lean=i===1?this.lean*.25:Math.max(-1,Math.min(1,this.lean*.91+(i-1)*(.265+t*.087)))
    if(!this.wobbly||this.items.length<3){this.lean=Math.sign(this.lean)*Math.min(.7,Math.abs(this.lean));this.tilt=0}
    this.clear()
    this.cool=.105
    this.ready()
    this.emit('grab',d)
    if(this.table){this.finish('table');return}
    if(this.phase==='green'){
      this.remaining=Math.max(.03,this.remaining-(t===3&&this.level===2?1.4:.13*t))
      if(d.food===11&&t>1)this.remaining=Math.min(.12,this.remaining)
    }
    if(d.food===29)this.emit('spicy')
    else if(d.food===11&&t>1)this.emit('burp')
    if(this.grabs===3)this.emit('unlock')
    if(this.wobbly)this.emit('wobble')
  }
  bank(){
    if(!this.canBank)return false
    this.finish('escape')
    return true
  }
  finish(reason){
    if(this.over)return
    this.reason=reason;this.state='over'
    if(this.winning)this.saved=this.score
    this.emit('finish',reason)
  }
  tick(dt){
    if(!this.started||this.over||!Number.isFinite(dt)||dt<=0)return
    // Split long frames to resolve a landing, a look and expiration in order.
    while(dt>1e-8&&!this.over){
      if(this.state==='panic'){
        const d=Math.min(dt,this.panic)
        this.panic-=d;dt-=d
        if(this.panic<1e-8)this.finish('caught')
        continue
      }
      const pulling=this.state==='pull'
      const d=Math.min(dt,.02,this.remaining,this.time,pulling?this.pullLeft:1)
      dt-=d
      this.time-=d;this.elapsed+=d;this.remaining-=d
      this.cool=Math.max(0,this.cool-d)
      if(this.state==='holding'){
        this.hold+=d
        if(this.tier<3&&this.hold+1e-8>=this.need){this.tier++;this.emit('tier',this.tier)}
      }
      if(pulling){
        this.pullLeft-=d
        if(this.pullLeft<1e-8)this.land()
      }
      if(this.over)return
      if(this.time<1e-8){this.time=0;this.finish('timeout');return}
      if(this.remaining<1e-8)this.nextPhase()
      if(this.wobbly&&this.state!=='panic'&&!this.over){
        this.tilt+=d
        if(this.tilt>=2.55){
          this.lostItem=this.items.pop()
          this.score-=this.lostItem.points;this.drops++
          this.tilt=this.lean=0
          // Losing the cake forfeits its value but never changes a table
          // already offered, including one currently in the player's paw.
          this.emit('drop',this.lostItem)
        }
      }
    }
  }
}
if(typeof module!=='undefined')module.exports={BiteRun}
