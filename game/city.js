'use strict'
// A heist and a chase form one transaction. The street is the only payout point.
const City=(()=>{
  const rankNames=['Local Nuisance','Snack Bandit','Public Enemy','Most Wanted','International Food Criminal']
  const times=[12,12,13,14,14,15,16]
  const goals=[3,3,4,4,5,5,6]
  const cleared=()=>save.city.filter(Boolean).length
  const heat=()=>1+[1,3,5,6].filter(n=>cleared()>=n).length
  const next=()=>cleared()<7?cleared():save.city.reduce((a,b)=>a+b,0)%7
  const chef=i=>i===6?[5,4,3,2,1,0][save.city[6]%6]:i
  const name=i=>i===6?'Chef’s Mansion':venues[i].name
  const scenery=i=>i===6?'art/mansion.webp':placeSrc(i)
  const star=(on)=>'<svg viewBox="0 0 48 48" aria-hidden="true"><path stroke="'+(on?'#ffe88a':'#8485ba')+'" stroke-linejoin="round" stroke-width="2.5" fill="'+(on?'url(#gold)':'#272054')+'" d="M24 3 31 16 46 19 35 29 37 44 24 37 11 44 13 29 2 19 17 16Z"/></svg>'
  const stars=n=>'<span class="stars" aria-label="'+n+' out of 5 stars">'+[1,2,3,4,5].map(i=>star(i<=n)).join('')+'</span>'
  const prizes=[
    ['Invisible panda','5 seconds of safety'],['Decoy','Block one extra catch'],
    ['Food vacuum','Scooped the other plates'],['Disguise','Longer warnings'],
    ['Mega panda','Hold for a buffet sweep'],['Jackpot','Extra $500'],
    ['Sleeping dog','You woke him up!'],['Pickpocket','Lost half this steal'],
    ['Wizard hat','Yours to keep']
  ]
  const bin='<svg viewBox="0 0 88 98"><defs><linearGradient id="dustbin" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="#b2ffff"/><stop offset=".47" stop-color="#7d9fe8"/><stop offset=".99" stop-color="#8056a5"/></linearGradient></defs><g stroke="#201042" stroke-width="5" stroke-linejoin="round"><path d="M8 34H78L70 90H19Z" fill="url(#dustbin)"/><path d="M8 34v-8q0-4 6-4h58q6 0 6 5v7Z" fill="#dedfff"/><path d="M31 23v-9h24v9" fill="none"/><path d="M19 52l3 28m46-28-3 28" fill="none" stroke="#43417e"/><path d="M43 40l8 14 16 2-12 11 3 15-15-8-14 8 2-16-11-11 16-1Z" fill="#ffce31" stroke-width="3"/></g><path fill="white" d="M70 0l4 11 11 4-11 4-4 11-4-11-10-4 10-4Z"/></svg>'
  class Escape extends Heist {
    constructor(event,options,random=Math.random){
      super(event,options,random)
      this.city=true
      this.stop=options.stop
      this.heat=options.heat
      this.time=this.length=times[this.stop]
      this.goal=goals[this.stop]
      this.bin=this.stop===0&&this.heat===1?1:Math.floor(random()*3)
      this.prize=this.stop===0&&this.heat===1?5:Math.floor(random()*prizes.length)
      this.bonus*=1+(this.heat-1)*.15
      this.distraction=this.stop===6?-1:1
      if(this.stop===6){
        this.venue={...this.venue,name:name(6),rate:6,special:[18,27,30],mix:[25,19,23]}
        this.food=this.venue.special.slice()
        this.goldCycle=1
      }
    }
    get qualified(){return this.grabs>=this.goal}
    get invisible(){return this.invisCycle===this.cycle&&this.phase==='away'}
    react(index,perfect){
      if(!this.invisible)super.react(index,perfect)
    }
    finish(reason){
      if(this.over)return
      const spent=reason==='caught'&&this.decoy
      if(spent){this.decoy=false;this.usedDecoy=true}
      super.finish(reason)
      if(spent){this.shield=true;this.usedDecoy=false}
    }
    take(i){
      const loot=this.bin===i
      if(loot)this.bin=-1
      const before=this.score
      super.take(i)
      if(!loot)return
      let id=this.prize
      if((id===8&&save.hats.includes('wizard'))||(this.fever&&[0,4,6].includes(id)))id=5
      switch(id){
        case 0:
          this.invisCycle=this.cycle;this.faked=true
          this.setPhase('away',5)
          break
        case 1:
          if(this.shield)this.decoy=true
          this.shield=true
          break
        case 2:
          for(const j of [0,1,2])if(j!==i){
            const food=this.food[j],points=this.price(j)
            this.grabs++;this.score+=points
            if(food===24)this.golds++
            this.food[j]=food===this.venue.special[j]?this.venue.mix[j]:this.venue.special[j]
            this.event('scoop',{index:j,food,points})
          }
          break
        case 3:
          this.extraWarning+=.55
          this.disguise=true
          break
        case 4:
          this.mega=true;this.setPhase('fever',5);break
        case 5:this.score+=500;break
        case 6:
          this.alarm=true
          if(this.phase!=='turn')this.turn()
          break
        case 7:this.score-=Math.floor((this.score-before)/2);break
        case 8:save.hats.push('wizard');break
      }
      this.event('bin',id)
    }
  }
  function update(){
    $('wanted-stars').innerHTML=stars(heat())
    $('wanted-map').setAttribute('aria-label','City map · Wanted level '+heat()+' of 5 · '+name(next()))
  }
  function map(){Atlas.show()}
  function launch(stop=next()){
    if(!Number.isInteger(stop)||stop<0||stop>6||stop>cleared())return
    start(chef(stop),false,0,{kind:'escape',stop,heat:heat(),boost:'shield'})
  }
  function more(){Edition.more()}
  function begin(practice=false,rank=heat()){
    if(!Number.isInteger(rank)||rank<1||rank>5)return
    if(practice){leave();game=null}
    const g=game
    if(!practice&&(!g?.city||!g.qualified||!g.over||g.launched))return
    if(g)g.launched=true
    closePanel();endGesture();setMode('sprint');board.hidden=true
    const level=g?.level??chef(next())
    if(practice)preload(Shame.photo(level,save.hero))
    let active=true
    const done=({success,bonus,snacks,hits})=>{
      if(!active||mode!=='sprint')return
      active=false;SFX.scene('result')
      if(practice){
        mode='result'
        openPanel('result dash','Chase practice',(success?art(portraitSrc(save.hero,3),'','winner'):Shame.still(level,save.hero))+
          '<p class="xp">'+(success?'Made it!':'Caught!')+' · '+snacks+' snacks · '+hits+' hits</p>'+
          '<p class="tiny">Choose a wanted level to practice. No coins at stake.</p>'+
          '<div class="practice-levels">'+[1,2,3,4,5].map(i=>button('drill:'+i,i+'★','drill','aria-pressed="'+(i===rank)+'"')).join('')+'</div>'+
          button('escape','Great Escape')+'<div class="result-links">'+button('home','Main menu','link')+button('chase','Retry','link','data-rank="'+rank+'"')+'</div>',false)
        return
      }
      if(!success){
        mode='ending'
        Shame.bust({level,hero:save.hero,hat:save.hat,practice:false,done:()=>{mode='result';showBusted(g.last)}})
        return
      }
      mode='result'
      const first=!save.city[g.stop],extra=g.stop===6?1500:0
      const earned=g.score+bonus+extra
      const newBest=payout(earned)>save.dashBest
      save.dashBest=Math.max(payout(earned),save.dashBest)
      save.city[g.stop]++;save.wins++
      if(hits===0)save.dashPerfect++
      addStat('escapes')
      const r=bankWin(earned)
      Festival.progress('chase');Rewards.win('escape')
      const newRank=heat()>rank
      const heading=first&&g.stop===6?'City cleared!':hits===0?'Flawless escape!':'Got away!'
      const unlocked=r.maps.concat(r.hats)
      sound('unlock')
      openPanel('result dash',heading,
        '<div class="cashline">'+art('art/escape.webp')+'<div><small>'+(newBest?'NEW BEST':'BANKED')+'</small><strong>+'+money(r.net)+'</strong></div></div>'+
        '<p class="tiny">'+steals(g.grabs)+' · '+money(g.score)+'<br>Chase · '+snacks+' snacks · '+hits+' hits · +'+money(bonus)+
        (extra?'<br>Mansion bonus · +$1,500':'')+(r.extra?'<br>Hideout · +'+money(r.extra):'')+'</p>'+
        '<div class="police">'+stars(heat())+'<strong>'+(newRank?'Wanted up! · ':'')+rankNames[heat()-1]+'</strong></div>'+
        (unlocked.length?'<p class="tiny">Unlocked '+unlocked.join(' · ')+'</p>':'')+
        '<p class="xp">'+(first&&g.stop<6?'Unlocked ':'Next stop · ')+name(next())+'</p>'+
        button('escape','Next heist')+'<div class="result-links">'+button('home','Main menu','link')+button('city','City map','link')+button('denhome','Hideout','link')+'</div>',false)
    }
    Sprint.start({level,hero:save.hero,hat:save.hat,heat:rank,practice,haul:g?.score||0,done,cancel:()=>{if(active){active=false;leave()}}})
  }
  function event(type,d){
    if(!game?.city)return
    if(type==='scoop'){
      putFood(d.index);recordGrab(d);Rewards.grab(d)
      const p=geometry.spots[d.index];sparks(p.x,p.y,10)
    }
    if(type==='bin'){
      save.bins++;store()
      pop(prizes[d][0],prizes[d][1],innerWidth*.5,innerHeight*.44)
      sound(d===6?'dog':d===7?'mischief':'unlock')
    }
  }
  function setup(g){
    for(const plate of plates)plate.querySelector('.mystery').innerHTML=''
    if(g.city){
      $('yard').style.backgroundImage='url("'+scenery(g.stop)+'")'
      plates[g.bin].querySelector('.mystery').innerHTML=bin
    }
    preload('art/alley.webp')
  }
  function paint(g){
    board.classList.toggle('invisible',!!g.invisible)
    board.classList.toggle('giant',!!g.mega&&g.fever)
    board.classList.toggle('incognito',!!g.disguise)
  }
  function action(act,i,arg,b){
    switch(act){
      case 'city':map();break
      case 'stop':launch(i);break
      case 'escape':launch();break
      case 'chase':begin(true,Number(b.dataset.rank)||heat());break
      case 'drill':begin(true,i);break
      case 'modes':more();break
      case 'denhome':leave();showDen();break
      default:return false
    }
    return true
  }
  return {next,chef,scenery,goals,times,heat,rankNames,stars,Escape,launch,map,update,more,begin,event,setup,paint,action,name}
})()
