'use strict'
// Persistent progress belongs to the player even when a chef catches them.
// The round controller owns daily counters. This module owns lifetime totals.
const Rewards=(()=>{
  const talents=[
    {key:'quick',name:'Fast paws',img:'bolt',detail:'+5% reach speed'},
    {key:'focus',name:'Focus',img:'clock',detail:'+0.04s warning'},
    {key:'lucky',name:'Lucky',img:'magnet',detail:'+5% score'}
  ]
  const prices=[300,950,2600]
  const medals=[
    {id:'scout',title:'Steal 5 snacks',stat:'grabs',target:5,pay:150,img:'loot1'},
    {id:'timing',title:'Land a perfect steal',stat:'perfects',target:1,pay:200,img:'i-fire'},
    {id:'escape',title:'Win 3 runs',stat:'wins',target:3,pay:350,img:'shield'},
    {id:'loot',title:'Find 12 different foods',stat:'foods',target:12,pay:500,img:'i-book'},
    {id:'boss',title:'Beat the market boss',stat:'bosses',target:1,pay:750,img:'crown'},
    {id:'pro',title:'Reach rank 5',stat:'rank',target:5,pay:900,img:'gem'},
    {id:'silver',title:'Land 25 perfect steals',stat:'perfects',target:25,pay:1200,img:'clock'},
    {id:'century',title:'Steal 100 snacks',stat:'grabs',target:100,pay:1400,img:'loot24'},
    {id:'full',title:'Fill the food book',stat:'foods',target:foods.length,pay:2500,img:'i-book'},
    {id:'master',title:'Beat the boss 10 times',stat:'bosses',target:10,pay:3500,img:'gem'}
  ]
  const old=save.rewards||{}
  const state=save.rewards={
    grabs:natural(old.grabs),perfects:natural(old.perfects),wins:natural(old.wins),bosses:natural(old.bosses),
    lastChest:natural(old.lastChest),streak:natural(old.streak),
    claimed:cleanIDs(old.claimed,id=>medals.some(m=>m.id===id)),
    skills:Object.fromEntries(talents.map(({key})=>[key,Math.min(3,natural(old.skills?.[key]))]))
  }
  // Raise the next threshold by 40 XP per rank. Rank 2 takes 60 XP.
  const xp=()=>state.grabs*5+state.perfects*10+state.wins*20+state.bosses*40
  const rank=()=>Math.floor(Math.sqrt(1+xp()/20))
  const floor=r=>20*(r*r-1)
  const xpLine=()=> 'Rank '+rank()+' · '+(floor(rank()+1)-xp())+' XP to rank '+(rank()+1)
  const dailyStreak=()=>state.lastChest>=today()-1?state.streak:0
  function chest(){
    const day=today(),ready=day>state.lastChest
    const streak=dailyStreak()+(ready?1:0)
    return {day,streak,ready,pay:150+50*Math.min(6,Math.max(0,streak-1))}
  }
  function grab(d){
    state.grabs++
    if(d.perfect)state.perfects++
    store()
  }
  function win(kind){
    Festival.progress('win')
    state.wins++
    if(kind==='boss')state.bosses++
    store()
  }
  function progress(m){
    return Math.min(m.target,m.stat==='rank'?rank():m.stat==='foods'?save.foods.length:state[m.stat])
  }
  function earned(m){return !state.claimed.includes(m.id)&&progress(m)>=m.target}
  function hasPrize(){
    resetDaily()
    return chest().ready||dailyGoals(save.day).some(canCollect)||medals.some(earned)
  }
  const picture=name=>art('art/'+name+'.webp')
  const meter=(label,n,max)=>'<progress aria-label="'+label+'" value="'+n+'" max="'+max+'"></progress>'
  function profile(){
    const r=rank(),now=xp()-floor(r),next=floor(r+1)-floor(r)
    const line=[['Steals',state.grabs],['Perfects',state.perfects],['Wins',state.wins],['Bosses',state.bosses]]
    return '<div class="rw-head">'+picture('gem')+'<div><strong>Rank '+r+'</strong><span>'+now+' / '+next+' XP</span>'+
      meter('Experience to next rank',now,next)+'</div>'+bankLine()+'</div>'+
      '<div class="rw-stats">'+line.map(([label,n])=>'<div><strong>'+n.toLocaleString('en-US')+'</strong>'+label+'</div>').join('')+'</div>'
  }
  function task(act,img,title,have,want,amount,paid){
    const ready=have===want&&!paid
    return '<div class="rw-row'+(ready?' rw-ready':'')+'">'+picture(img)+
      '<div class="rw-info"><strong>'+title+'</strong><div>'+meter(title,have,want)+'<small>'+have+'/'+want+'</small></div></div>'+
      button(act,paid?'Paid':(ready?'Claim ':'')+money(amount),'rw-pay',ready?'':'disabled')+'</div>'
  }
  function dailyPane(){
    const {streak,ready,pay}=chest()
    const bonus=pay>=450?'Top bonus reached':'Each day in a row adds $50, up to $450.'
    return '<div class="rw-chest'+(ready?' rw-open':'')+'">'+picture('chest')+
      '<div><strong>Daily chest</strong><span>'+(ready?'Day '+streak:streak+'-day streak')+'</span><small>'+bonus+'</small></div>'+
      button('reward-chest',ready?'Open '+money(pay):'Opened','rw-pay',ready?'':'disabled')+'</div>'+
      dailyGoals(save.day).map((g,i)=>task('reward-job:'+i,g.img,g.title,countGoal(g),g.goal,g.pay,save.claimed.includes(g.key))).join('')+
      '<p class="tiny">Daily jobs and the chest refresh at local midnight.</p>'
  }
  function medalPane(){
    return medals.map((m,i)=>({m,i,paid:state.claimed.includes(m.id)}))
      .sort((a,b)=>Number(a.paid)-Number(b.paid)||Number(earned(b.m))-Number(earned(a.m)))
      .map(({m,i,paid})=>task('reward-badge:'+i,m.img,m.title,progress(m),m.target,m.pay,paid)).join('')+
      '<p class="tiny">Earn 5 XP per steal, 10 extra per perfect and 20 per win. Beating the boss adds another 40 XP. You keep XP even if caught.</p>'
  }
  let page=0
  function show(retain=false){
    resetDaily()
    if(!retain)page=0
    const tabs=['Today','Milestones'].map((name,i)=>{
      const dot=i?medals.some(earned):chest().ready||dailyGoals(save.day).some(canCollect)
      return button('reward-page:'+i,name,'tab'+(dot?' rw-dot':''),'aria-pressed="'+(i===page)+'"')
    }).join('')
    openPanel('rewards wide','Rewards',profile()+'<div class="rw-tabs">'+tabs+'</div>'+
      '<div class="rw-list">'+(page?medalPane():dailyPane())+'</div>',true,retain)
  }
  function den(){
    const rows=talents.map((item,i)=>{
      const n=state.skills[item.key],price=prices[n]
      const bars=[0,1,2].map(j=>'<i'+(j<n?' class="filled"':'')+'></i>').join('')
      return '<div class="rw-row">'+picture(item.img)+'<div class="rw-info"><strong>'+item.name+
        '<span class="rw-tiers" aria-label="Level '+n+' of 3">'+bars+'</span></strong><small>'+item.detail+' per level</small></div>'+
        button('reward-up:'+i,price?money(price):'Max','rw-pay'+(price>save.bank?' rw-short':''),price?
          'aria-label="Upgrade '+item.name+' for '+money(price)+'"':'disabled')+'</div>'
    }).join('')
    return '<div class="rw-skills"><h3>Permanent upgrades</h3><div class="rw-list">'+rows+
      '</div><p class="tiny">Active in Great Escape, Classic and Night Market.</p></div>'
  }
  function buySkill(i){
    const item=talents[i]
    if(!item)return
    const price=prices[state.skills[item.key]]
    if(!price)return
    if(price>save.bank)return toast('Earn '+money(price-save.bank)+' more for '+item.name+'.')
    const scroll=dialog.scrollTop
    save.bank-=price
    state.skills[item.key]++
    store()
    showDen()
    dialog.scrollTop=scroll
    sound('unlock')
    toast(item.name+' · Level '+state.skills[item.key])
  }
  function payoutClaim(act,i){
    resetDaily()
    if(act==='reward-job')return claimGoal(i)
    let pay=0
    if(act==='reward-chest'){
      const c=chest()
      if(!c.ready)return 0
      state.lastChest=c.day
      state.streak=c.streak
      pay=c.pay
    }
    if(act==='reward-badge'){
      const m=medals[i]
      if(!m||!earned(m))return 0
      state.claimed.push(m.id)
      pay=m.pay
    }
    if(pay){award(pay);store()}
    return pay
  }
  function action(act,i){
    if(!act.startsWith('reward-'))return false
    if(act==='reward-up')buySkill(i)
    else if(act==='reward-page'){
      page=i===1?1:0
      show(true)
      dialog.scrollTop=0
    }else{
      const amount=payoutClaim(act,i)
      show(true)
      if(amount){sound('unlock');toast('Banked '+money(amount)+'!')}
    }
    return true
  }
  return {show,den,action,hasPrize,mods:()=>({...state.skills}),grab,win,rank,xpLine,dailyStreak}
})()
