'use strict'
// Ranked waves and score replay share this file and heist.js. A log contains
// only input times and gestures. The server supplies its own seed, wave and pot.
class Endless extends Heist {
  static maxWaves=120
  static maxActions=256
  static clearBonus=250
  static random(seed,n){
    let state=(seed+Math.imul(n,0x9e3779b9))>>>0
    return ()=>{
      state=(Math.imul(1664525,state)+1013904223)>>>0
      return state/4294967296
    }
  }
  static chef(seed=0,wave=1){
    // Each district opens with Ruby and closes with Vesper. Mix the four
    // other chefs without replacement so every six waves have all six tricks.
    const slot=(wave-1)%6
    if(!slot||slot===5)return slot
    const random=Endless.random(seed,-1-Math.floor((wave-1)/6))
    const order=[1,2,3,4]
    for(let i=3;i>0;i--){
      const j=Math.floor(random()*(i+1)),x=order[j]
      order[j]=order[i];order[i]=x
    }
    return order[slot-1]
  }
  static quota(wave){return Math.min(6,3+Math.floor((wave-1)/3))}
  #steps=0
  #fraction=0
  #actions=[]
  constructor(event,{seed=0,wave=1,pot=0}={}){
    const level=Endless.chef(seed,wave)
    // Rebuild all rules here. Equipped perks, character skills and shields
    // must never change the score on an online course.
    super(event,{kind:'endless',level},Endless.random(seed,wave))
    this.endless=true
    this.seed=seed
    this.wave=wave
    this.pot=pot
    this.goal=Endless.quota(wave)
    this.length=this.time=15
    this.reason=null
    this.duration=this.remaining=2.65-.075*Math.min(10,wave-1)
    this.distraction=1+Math.floor(this.random()*2)
    // A consistent wave multiplier means that an early visit from Rei or
    // Nia does not inflate a rookie's score just because of the chef order.
    this.venue={...this.venue,rate:1+.25*Math.min(20,wave-1)}
  }
  get challenge(){return Math.min(7,(this.wave-1)*.52+this.level*.25)}
  get qualified(){return this.grabs>=this.goal}
  get log(){return this.over?this.#actions:null}
  get elapsedMs(){return this.#steps*10}
  #record(type){
    if(!this.#actions)return
    // One extra slot for the finish. After excessive tapping a player can
    // keep playing locally, without sending a partial score for validation.
    if(type!==3&&this.#actions.length>=Endless.maxActions){this.#actions=null;return}
    this.#actions.push(this.#steps*4+type)
  }
  press(){
    if(this.over||this.down)return
    this.#record(0)
    super.press()
  }
  release(cancel=false){
    if(this.over||!this.down)return
    this.#record(cancel?2:1)
    super.release(cancel)
  }
  finish(reason){
    if(this.over)return
    this.reason=reason
    if(reason==='escaped')this.score+=Endless.clearBonus
    this.#record(3)
    if(this.#actions)Object.freeze(this.#actions)
    super.finish(reason)
  }
  tick(seconds){
    if(!this.started||this.over||!Number.isFinite(seconds)||seconds<=0)return
    // A 10 ms fixed simulation step makes the exact perfect/guard boundary
    // identical at 60 Hz, 120 Hz and when a server replays sparse inputs.
    const delta=this.#fraction+seconds*100
    const steps=Math.floor(delta+1e-8)
    this.#fraction=delta-steps
    this.#advance(this.#steps+steps)
  }
  #advance(until){
    while(!this.over&&this.#steps<until){
      this.#steps++
      super.tick(.01)
      if(this.time<1e-8&&!this.over&&!this.fever)super.tick(1e-8)
    }
  }
  static verify(seed,logs){
    if(!Number.isInteger(seed)||seed<0||seed>4294967295||
       !Array.isArray(logs)||logs.length<1||logs.length>Endless.maxWaves)return null
    let score=0,grabs=0,perfects=0,elapsedMs=0,cleared=0,reason=null
    for(let wave=1;wave<=logs.length;wave++){
      const log=logs[wave-1]
      if(!Array.isArray(log)||log.length<2||log.length>Endless.maxActions+1||log[0]!==0)return null
      const g=new Endless(()=>{},{seed,wave,pot:score})
      for(let j=0;j<log.length;j++){
        const value=log[j]
        if(!Number.isSafeInteger(value)||value<0||value>24003)return null
        const type=value%4,tick=Math.floor(value/4)
        if(tick<g.#steps)return null
        g.#advance(tick)
        if(type===3){
          // A finish must actually occur at the recorded time, through the
          // ordinary game rules. An unfinished wave cannot be submitted.
          if(!g.over||tick!==g.#steps||j!==log.length-1)return null
        }else{
          if(g.over||j===log.length-1||g.down!==(type!==0))return null
          if(type===0)g.press()
          else g.release(type===2)
        }
      }
      if(!g.over||!g.log||g.log.length!==log.length)return null
      if(g.reason==='escaped')cleared++
      else if(wave!==logs.length)return null
      reason=g.reason
      score+=g.score;grabs+=g.grabs;perfects+=g.perfects;elapsedMs+=g.elapsedMs
    }
    return {score,grabs,perfects,cleared,wave:logs.length,reason,elapsedMs}
  }
}
