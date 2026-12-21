'use strict'
const Festival=(()=>{
  // Aura ID, event, aura, calendar hint, foil symbol, three objectives
  const seasons=[
    ['frost','Christmas caper','Snowflake','Dec – Feb','snow',[['grab',12,'Steal 12 snacks','loot28'],['wave',1,'Clear an Endless wave','bolt'],['boss',1,'Beat a chef in a boss fight','crown']]],
    ['bloom','Blossom picnic','Cherry glow','Mar – May','flower',[['grab',15,'Steal 15 snacks','loot1'],['far',3,'Grab 3 far plates','loot2'],['chase',1,'Win a Great Escape chase','bolt']]],
    ['tide','High tide heist','Sea glass','Jun – Aug','shell',[['grab',20,'Steal 20 snacks','loot9'],['win',2,'Win 2 runs','crown'],['perfect',1,'Land a perfect steal','i-fire']]],
    ['spook','Halloween haul','Night flight','Sep – Nov','bat',[['grab',13,'Steal 13 snacks','loot7'],['wave',2,'Clear 2 Endless waves','bolt'],['chase',1,'Win a Great Escape chase','shield']]]
  ]
  const effects=seasons.concat([['comet','','Star power','Prize wheel','star'],['gold','','Gold rush','5 golden burgers','coin']])
  const old=save.festival||{}
  const owned=cleanIDs(old.owned,k=>effects.some(row=>row[0]===k))
  const s=save.festival={
    owned,equipped:owned.includes(old.equipped)?old.equipped:'',
    day:natural(old.day),slot:Math.min(7,natural(old.slot)),rare:old.rare===true,
    season:natural(old.season),goals:[0,1,2].map(i=>natural(old.goals?.[i])),
    gold:Math.min(5,natural(old.gold)),finished:old.finished===true,
    fresh:cleanIDs(old.fresh,k=>owned.includes(k))
  }
  let tab=0,chosen=0
  const indexOf=k=>effects.findIndex(row=>row[0]===k)
  function calendar(){
    const date=new Date(today()*86400000)
    const m=date.getUTCMonth(),idx=Math.floor((m+1)%12/3)
    const key=(date.getUTCFullYear()+(m===11?1:0))*4+idx
    if(key!==s.season){s.season=key;s.goals=[0,0,0];s.finished=false}
    return idx
  }
  function unlock(k){
    if(!owned.includes(k)){owned.push(k);s.fresh.push(k)}
  }
  function progress(type,d){
    const [k,,,,,quests]=seasons[calendar()]
    let changed=false
    if(type==='grab'&&d?.food===24&&s.gold<5){
      changed=true
      if(++s.gold===5)unlock('gold')
    }
    if(!s.finished){
      quests.forEach(([kind,n],i)=>{
        const match=kind===type||type==='grab'&&(kind==='far'&&d?.index===2||kind==='perfect'&&d?.perfect)
        if(match&&s.goals[i]<n){s.goals[i]++;changed=true}
      })
      if(changed&&quests.every(([,n],i)=>s.goals[i]>=n)){
        s.finished=true
        unlock(k)
        award(750)
      }
    }
    if(changed)store()
  }
  const ready=()=>today()>s.day||s.fresh.length>0
  const effect=()=>s.equipped
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const symbol=kind=>{
    const rays=(count,body)=>repeat(count,i=>'<g transform="rotate('+360/count*i+')">'+body+'</g>')
    const shapes={
      snow:rays(6,'<path d="M0-38V0M-10-29 0-20 10-29" fill="none" stroke="#defbff" stroke-width="7"/>')+'<circle r="10" fill="#7aefff" stroke="#fff"/>',
      flower:rays(5,'<path d="M0 5C-25-10-17-51 0-33 17-51 25-10 0 5Z" fill="#ff8aba" stroke="#ffddfa"/>')+'<circle r="9" fill="#ffcc38" stroke="#ffe7a6"/>',
      shell:'<path d="M-17 28C-53-8-34-22-23-21Q-21-37-9-31Q0-45 10-31Q22-37 23-21C39-22 47-6 17 28Z" fill="#89fff3" stroke="#e5fff7"/><path d="M-23-21L-8 20 M-10-31L-3 20 M10-31L3 20 M23-21L8 20" stroke="#05a8bd"/><path d="M-15 19H15L21 32H-21Z" fill="#ffd0c9" stroke="#fff6df"/>',
      bat:'<path d="M-41-17Q-23-25-12-9L-11-26-4-16H4L11-26 12-9Q23-25 41-17Q29-9 37 9Q21 2 19 18Q7 12 0 31Q-7 12-19 18Q-21 2-37 9Q-29-9-41-17Z" fill="#341646" stroke="#ffa946"/><path d="M-7-4-3-1m10-3-4 3" stroke="#ffca53"/>',
      star:'<path d="M0-40 12-14 41-11 20 10 26 39 0 24-26 39-20 10-41-11-12-14Z" fill="#ffca27" stroke="#fffab6"/><path d="M0-20 7-5 22-4 11 7-1 3-15-3-6-6Z" fill="#ffec93" stroke="none"/>',
      coin:'<circle r="36" fill="#ffb51f" stroke="#ffee92"/><circle r="27" fill="#ffde43" stroke="#db7223"/><path d="M-13-14V14H0Q16 14 8 0Q14-14 1-14ZM-13 0H7M-5-20V20" fill="none" stroke="#bf6011" stroke-width="6"/>'
    }
    return '<svg viewBox="-48 -48 96 96" aria-hidden="true" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+shapes[kind]+'</svg>'
  }
  // Sector 0 is centered at 12 o’clock. The marker sits outside the rotor.
  function prizes(rare){return [250,500,200,rare?0:1000,300,750,150,400]}
  function wheel(){
    const free=today()>s.day,rare=free?!owned.includes('comet'):s.rare
    const amounts=prizes(rare)
    const slot=free?0:s.slot
    const segment=amounts.map((amount,i)=>'<g transform="rotate('+45*i+')">'+
      '<path d="M0 0-44.01-106.25 A115 115 0 0 1 44.01-106.25Z" stroke="#ffeb9f" stroke-width="2" fill="'+['#1b74bf','#bf2468','#5336b1','#088286','#c3422f','#2946bb','#8c359a','#065797'][i]+'"/>'+
      (amount?'<use href="#cash" x="-12" y="-73" width="24" height="24"/>':'<g transform="translate(-12 -75) scale(.25)">'+symbol('star').replace('<svg ','<svg width="96" height="96" ')+'</g>')+
      '<text y="-84" font-size="19" font-weight="900" text-anchor="middle" fill="#fff9e6" stroke="#270e54" stroke-width="3" paint-order="stroke">'+(amount?money(amount):'Rare')+'</text></g>').join('')
    const bulbs=repeat(24,i=>'<circle transform="rotate('+i*15+')" cy="-124" r="4.2" fill="'+(i%2?'#fffde1':'#ffd043')+'"/>')
    const result=amounts[slot]?'Banked '+money(amounts[slot]):'Star power unlocked!'
    return '<div class="fv-wheel"><div class="fv-rotor" style="transform:rotate('+(-45*slot)+'deg)">'+
      '<svg viewBox="-140 -140 280 280" aria-hidden="true"><circle r="135" fill="#21103a"/><circle r="131" fill="#ad3d28" stroke="#ffca44" stroke-width="5"/>'+segment+bulbs+
      '<circle r="39" fill="#230f51" stroke="#ffd048" stroke-width="5"/><circle r="32" fill="#6e45aa" stroke="#fb9950" stroke-width="2"/><use href="#paw" x="-22" y="-23" width="44" height="44" color="#fff7bb"/></svg></div>'+
      '<svg class="fv-pointer" viewBox="0 0 60 65"><path d="M5 6H55V25L30 60 5 25Z" fill="#ff476b" stroke="#261034" stroke-width="6" stroke-linejoin="round"/><path d="M10 11H50L30 43Z" fill="#ff995b"/><circle cx="30" cy="19" r="6" fill="#fff2aa"/></svg></div>'+
      '<div class="fv-foot">'+(free?
        '<p class="fv-result" role="status">'+(rare?'Win cash or the Star power aura':'Win up to $1,000')+'</p>'+button('fv-spin','Free spin','action fv-go'):
        '<p class="fv-result" role="status">'+result+'</p>'+bankLine())+
      '<p class="tiny">One free spin per day. Resets at local midnight.</p></div>'
  }
  function spin(){
    if(tab!==0||panel!=='festival wide'||s.day>=today())return
    // Commit before the animation. Closing or reloading cannot duplicate a prize.
    s.slot=Math.floor(Math.random()*8)
    s.day=today()
    s.rare=!owned.includes('comet')
    const amount=prizes(s.rare)[s.slot]
    if(amount)award(amount)
    else unlock('comet')
    store()
    const rotor=dialog.querySelector('.fv-rotor')
    const btn=dialog.querySelector('.fv-go')
    btn.disabled=true;btn.textContent='Spinning…'
    dialog.querySelector('.fv-result').textContent='Round and round…'
    const finish=()=>{
      if(panel!=='festival wide'||tab!==0||dialog.querySelector('.fv-rotor')!==rotor)return
      sound(amount?'bank':'unlock');show(0)
    }
    sound('roll')
    if(reduce.matches||!rotor.animate){finish();return}
    const angle=1800-45*s.slot
    const anim=rotor.animate([{transform:'rotate(0deg)'},{transform:'rotate('+angle+'deg)'}],{duration:2600,easing:'cubic-bezier(.13,.67,.15,1)',fill:'forwards'})
    anim.onfinish=finish
    setTimeout(finish,2780)
  }
  function event(){
    const i=calendar(),[key,title,prize,when,shape,quests]=seasons[i]
    const bg=['night','yard','level1','alley'][i]
    const tasks=quests.map(([kind,n,name,img],j)=>{
      const value=Math.min(s.goals[j],n)
      return '<div class="rw-row'+(value===n?' rw-ready':'')+'">'+art('art/'+img+'.webp')+
        '<div class="rw-info"><strong>'+name+'</strong><div><progress max="'+n+'" value="'+value+'" aria-label="'+name+'"></progress><small>'+value+'/'+n+'</small></div></div></div>'
    }).join('')
    return '<div class="fv-banner" data-fv="'+key+'">'+art('art/'+bg+'.webp')+
      '<span class="fv-weather">'+repeat(6,()=>symbol(shape))+'</span><div><small>'+when+'</small><b>'+title+'</b></div>'+
      art(portraitSrc(save.hero,3),'','fv-chief')+'</div><div class="rw-list">'+tasks+'</div>'+
      '<div class="fv-prize" data-fv="'+key+'">'+symbol(shape)+'<div><b>'+prize+' · $750</b><small>'+(s.finished?'Unlocked and banked':'Finish all three to unlock automatically')+'</small></div>'+
      button('fv-look:'+i,'View','rw-pay')+'</div><p class="tiny">Seasonal goals refresh every three months. Practice runs don’t count.</p>'
  }
  function collection(){
    const [k,,name,source,shape]=effects[chosen],worn=k===s.equipped
    const tiles=effects.map(([key,,label,,sigil],i)=>button('fv-look:'+i,
      symbol(sigil)+'<span>'+label+'</span>'+(!owned.includes(key)?'<i>'+icon('lock')+'</i>':key===s.equipped?'<i>'+icon('paw')+'</i>':''),
      'fv-tile','data-fv="'+key+'" aria-pressed="'+(i===chosen)+'"')).join('')
    const unavailable=k==='gold'?s.gold+' / 5 golden burgers stolen':k==='comet'?'Find the rare wedge on the daily wheel':seasons[chosen][1]+' · '+source
    return '<div class="fv-stage" data-fv="'+k+'">'+art(portraitSrc(save.hero,0),'','fv-star')+
      '<i>'+symbol(shape)+'</i><div><small>Rare aura</small><b>'+name+'</b><span>'+(owned.includes(k)?(worn?'Equipped':'Collected'):unavailable)+'</span></div></div>'+
      '<div class="fv-grid">'+tiles+'</div>'+
      (owned.includes(k)?button('fv-wear:'+chosen,worn?'Remove aura':'Equip aura','action fv-go'):chosen===calendar()?button('fv-page:1','Season goals','action fv-go'):k==='comet'?button('fv-page:0','Prize wheel','action fv-go'):'')+
      '<p class="tiny">'+owned.length+' of 6 collected · Auras light up your raccoon and your steals.</p>'
  }
  function show(page=0){
    tab=page
    if(tab===2&&s.fresh.length){s.fresh=[];store()}
    const tabs=['Wheel','Season','Auras'].map((label,i)=>{
      const dot=(i===0&&s.day<today())||(i===2&&s.fresh.length>0)
      return button('fv-page:'+i,label,'tab'+(dot?' rw-dot':''),'aria-pressed="'+(tab===i)+'"')
    }).join('')
    openPanel('festival wide','Carnival','<div class="rw-tabs">'+tabs+'</div><div class="fv-body fv-page-'+tab+'">'+[wheel,event,collection][tab]()+'</div>')
  }
  function action(act,i){
    if(act==='festival'){show();return true}
    if(!act.startsWith('fv-'))return false
    if(panel!=='festival wide')return true
    if(act==='fv-page'&&[0,1,2].includes(i)){
      if(i===2)chosen=s.fresh.length?indexOf(s.fresh[0]):s.equipped?indexOf(s.equipped):calendar()
      show(i)
    }
    if(act==='fv-spin')spin()
    if(act==='fv-look'&&Number.isInteger(i)&&effects[i]){
      chosen=i
      show(2)
    }
    if(act==='fv-wear'&&tab===2&&i===chosen&&owned.includes(effects[i][0])){
      const k=effects[i][0]
      s.equipped=k===s.equipped?'':k
      store();sound('unlock');show(2)
    }
    return true
  }
  return {show,action,progress,effect,ready}
})()
