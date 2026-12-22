'use strict'
const Shame=(()=>{
  // A catch always belongs to the current kitchen and equipped raccoon.
  // The album preview deliberately has its own selection, separate from save.
  const photo=(level,hero)=>'art/caught-'+venues[level].chef.toLowerCase()+'-'+crew[hero].name.toLowerCase()+'.webp'
  const pair=(level,hero)=>venues[level].chef+' caught '+crew[hero].name
  const shot=(level,hero)=>art(photo(level,hero),pair(level,hero),'sh-shot')
  const still=(level,hero)=>'<figure class="sh-still">'+shot(level,hero)+'<figcaption>'+pair(level,hero)+'</figcaption></figure>'
  const captions=[
    ['You said I could have one burger!','What mustard?','Let go. I saw it first!'],
    ['Those seeds were already there.','One sip. Very long straw.','So much for my taco hideout.'],
    ['I only asked for a slice!','I was letting the dough rise.','How long is this cheese?!'],
    ['How did you find me?','Wait! That roll is mine!','Your lobster caught me first!'],
    ['I ordered this to go.','Surprise! I’m the filling.','A little flaky, I admit.'],
    ['You like my new hat?','I’m in a bit of a twist.','There goes my jackpot!']
  ]
  let previewLevel,previewHero
  const overviewPanel='sh-overview wide',detailPanel='sh-gallery wide'
  function gallery(focus=-1){
    if(mode==='result')leave()
    const photos=venues.map((v,level)=>crew.map((p,hero)=>{
      const i=level*crew.length+hero
      return button('shopen:'+i,shot(level,hero)+'<span>'+v.chef+' · '+p.name+'</span>',
        'sh-thumb','aria-label="View '+pair(level,hero)+'"')
    }).join('')).join('')
    openPanel(overviewPanel,'Caught on camera',
      '<p class="hint">All 18 scenes · Tap a picture to enlarge</p>'+
      '<div class="sh-contact">'+photos+'</div>')
    if(focus>=0){
      const tile=dialog.querySelector('[data-do="shopen:'+focus+'"]')
      tile?.focus({preventScroll:true})
      tile?.scrollIntoView?.({block:'nearest'})
    }
  }
  function closeGallery(){
    if(panel!==detailPanel&&panel!==overviewPanel)return false
    if(save.route)showFork()
    else if(save.pending)showOffer()
    else closePanel()
    return true
  }
  function detail(level,hero){
    previewLevel=level
    previewHero=hero
    const cooks=venues.map((v,i)=>button('shchef:'+i,art(cookSrc(i,2))+'<span>'+v.chef+'</span>',
      'sh-option','aria-pressed="'+(i===level)+'"')).join('')
    const thieves=crew.map((p,i)=>button('shhero:'+i,art(portraitSrc(i,1))+'<span>'+p.name+'</span>',
      'sh-option','aria-pressed="'+(i===hero)+'"')).join('')
    openPanel(detailPanel,'Caught on camera',
      '<div class="sh-lineup" role="group" aria-label="Choose a chef">'+cooks+'</div>'+
      '<figure class="sh-print" aria-live="polite">'+shot(level,hero)+
        '<figcaption><b>'+pair(level,hero)+'</b><span>“'+captions[level][hero]+'”</span></figcaption></figure>'+
      '<div class="sh-lineup sh-heroes" role="group" aria-label="Choose a raccoon to preview">'+thieves+'</div>'+
      button('shback','All 18 pictures','tune sh-back'))
  }
  const reel=[
    ['Hot pursuit','Out of the frying pan…','CLANG!','swipe','bonk'],
    ['Curbside pickup','Is this the express bin?','BEEP!','thud','siren'],
    ['Undercover chef','I work here. Obviously.','POOF!','mischief','flash'],
    ['Playing possum','No pulse. Try a burger.','YUM!','thud','snack'],
    ['Animal control','I prefer a window seat.','YOINK!','siren','slidewhistle'],
    ['Just desserts','Save room for cake.','SPLAT!','swipe','hit']
  ]
  const svg=(cls,box,parts)=>'<svg aria-hidden="true" class="sh-'+cls+'" viewBox="0 0 '+box+'" stroke="#20133c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">'+parts+'</svg>'
  const pan=svg('pan','200 116',
    '<rect x="4" y="48" width="103" height="22" rx="10" fill="#dc6339"/><path d="M24 55h43" stroke="#ffbd67"/><circle cx="16" cy="59" r="4" fill="#41234c"/><path fill="#8b88bf" d="M68 48h33v22H68z"/><circle cx="141" cy="58" r="55" fill="#deeaff"/><circle cx="141" cy="58" r="48" fill="#504d85"/><path d="M109 66q10-47 53-42" stroke="#8e8bc5" fill="none" stroke-width="8"/><path d="M104 23l-6 8m18-18-6 4" stroke="#fff"/>')
  const truck=svg('truck','320 154',
    '<path fill="#3e4268" d="M9 104h292v25H9z"/><path d="M20 82L42 24q3-6 16-6h40v93H16z" fill="#ffae25"/><path d="M29 79L47 33h36v46z" fill="#6be5ff"/><path d="M40 73l30-38h9L49 73z" fill="#b1faff" stroke="none"/><path d="M21 83h75v13H21z" fill="#ff7631" stroke="none"/><path d="M73 87h12" stroke="#793036"/><rect x="12" y="86" width="21" height="17" rx="6" fill="#fff8a3"/><path d="M104 7h174q18 0 18 20v48l-12 36H104z" fill="#2eb895"/><path d="M112 49h156l-3 51H112z" fill="#14778a" stroke="none"/><path d="M118 17h124" stroke="#7ffbcb" stroke-width="8"/><path d="M260 8l14 16v78l-9 8m-134-73v57m120-58v58" fill="none"/><path d="M284 60h30l-4 40-16 15h-13z" fill="#7f97b3"/>'+
    [58,201,257].map(x=>'<g transform="translate('+x+' 123)"><circle r="28" fill="#363454"/><circle r="17" fill="#a6b9d7"/><circle r="6" fill="#505177"/><path d="M-21 -3l3 -9m38 13l-2 9" stroke="#706890"/></g>').join('')+
    '<path d="M168 74l15-30 9 10-12 20zm48-12h-14l-6-13h-10l9-14h10zm-28 6h28l-6 14h-22v5l-10-12 10-12z" fill="#e0ffac" stroke="none"/>')
  const toque=svg('toque','144 112','<path d="M28 59C-7 59-4 9 31 13L47 17C63-4 92 0 101 19 144 2 155 62 115 61L117 102Q70 90 26 108Z" fill="#fff9e3"/><path d="M27 59Q42 59 43 39M93 12L86 26M104 46Q104 61 116 61" fill="none"/><path d="M28 74Q71 63 116 73L117 102Q71 90 26 108z" fill="#bbc6e3"/><path d="M36 81q27-8 62-3" stroke="#fcffff"/>')
  const net=svg('net','216 270',
    '<path d="M145 96l33-87q7-13 21 0l-39 101z" fill="#ffa23f"/><path d="M11 97Q4 235 108 262Q213 240 205 97Z" fill="#78bdd94d"/>'+
    Array.from({length:5},(_,i)=>'<path d="M'+(15+i*42)+' 96 Q'+(10+i*43)+' 192 109 260" stroke="#302247" fill="none"/>').join('')+
    '<path d="M12 140Q118 175 204 140M22 181Q110 217 194 181M43 220Q110 250 174 220" fill="none"/><rect x="3" y="78" width="210" height="21" rx="10" fill="#879cd4"/><path d="M14 86h129" stroke="#fff"/>')
  const cream=svg('cream','180 190',
    '<path fill="#fff6dc" d="M45 48Q5 36 19 69Q-6 90 27 95Q20 131 39 115Q31 178 50 163Q62 159 60 119Q72 128 79 112Q98 143 112 102Q119 159 134 146L140 113Q169 125 156 93Q190 84 162 62Q173 26 134 47Q105 6 84 37Q65 16 45 48Z"/><path d="M40 93Q19 66 55 66Q61 45 76 53M81 96Q90 75 112 88M129 74Q136 56 151 70" stroke="#f1bb84" stroke-width="7" fill="none"/><circle cx="94" cy="45" r="18" fill="#fd3655"/><path d="M96 34Q107 7 130 6" stroke="#802445" fill="none"/><path d="M85 42l4-4" stroke="#fff"/><path d="M134 156q-14 24-1 26q11-2 1-26" fill="#fff6dc"/>')
  function scene(i,level,hero,hat){
    const cook=art(cookSrc(level,2),'','sh-cook')
    const panda=extra=>'<span class="sh-thief">'+art(portraitSrc(hero,[1,1,2,1,1,3][i]))+
      (i===3?art(portraitSrc(hero,3),'','sh-grin'):'')+
      (hat&&i!==2?'<img class="hat" data-hat="'+hat+'" src="art/'+hat+'.webp" alt="">':'')+(extra||'')+'</span>'
    const shots=[
      cook+pan+panda()+'<span class="sh-dust"></span>',
      '<span class="sh-hauler">'+panda()+truck+'</span>',
      cook+panda(art(lootSrc(0),'','sh-loot')+toque),
      cook+panda('<b class="sh-eyes">× &nbsp; ×</b>')+art(lootSrc(1),'','sh-bait'),
      '<span class="sh-rescue">'+panda()+net+'</span>'+art('art/i-dog.webp','','sh-dog'),
      cook+panda(cream)+art(lootSrc(7),'','sh-cake')
    ]
    return '<span class="sh-frame sh-'+i+'" aria-hidden="true">'+shots[i]+'<b class="sh-pow">'+reel[i][2]+'</b></span>'
  }
  let current=null,last=-1
  function finish(){
    if(!current)return
    const {done,timers,rest}=current
    current=null
    timers.forEach(clearTimeout)
    const screen=$('outtake')
    screen.hidden=true
    screen.innerHTML=''
    for(const sibling of rest)sibling.inert=false
    done()
  }
  function play(i,{level,hero,hat,done},tag){
    const screen=$('outtake')
    const replay=tag==='Replay'
    const clip=replay?reel[i]:[pair(level,hero),captions[level][hero],'','camera','mischief']
    const rest=Array.from(screen.parentElement?.children||[]).filter(el=>el!==screen&&!el.inert)
    for(const sibling of rest)sibling.inert=true
    screen.setAttribute('role','dialog')
    screen.setAttribute('aria-modal','true')
    screen.setAttribute('aria-label',clip[0]+'. '+clip[1])
    const skip=button('shskip','<span>Skip</span>','sh-skip','aria-label="Skip outtake"')
    const label=replay?'Replay · 0'+(i+1):clip[0]
    const image=replay?scene(i,level,hero,hat):shot(level,hero)
    const bonus=tag==='New outtake'?'<small class="sh-bonus">Outtake unlocked · '+reel[i][0]+'</small>':''
    screen.innerHTML='<div class="sh-card"><div class="sh-label">'+label+'</div>'+image+
      '<b class="sh-caption">'+clip[1]+'</b>'+bonus+'</div>'+skip
    screen.hidden=false
    screen.querySelector('button').focus({preventScroll:true})
    current={done,rest,timers:[setTimeout(()=>sound(clip[3]),325),setTimeout(()=>sound(clip[4]),835),setTimeout(finish,2150)]}
  }
  function bust(params){
    if(current)return
    const fresh=reel.map((_,i)=>i).filter(i=>!save.gags.includes(i))
    const pool=fresh.length?fresh:reel.map((_,i)=>i).filter(i=>i!==last)
    const i=last=pool[Math.floor(Math.random()*pool.length)]
    const unlock=!params.practice&&!save.gags.includes(i)
    if(unlock){save.gags.push(i);store()}
    play(i,params,unlock?'New outtake':'Outtake')
  }
  function show(){
    if(mode==='result')leave()
    const cards=reel.map(([title],i)=>{
      const seen=save.gags.includes(i)
      const content=seen?scene(i,save.level,save.hero,save.hat):'<span class="sh-lock">'+icon('lock')+'</span>'
      return button('shreplay:'+i,content+'<strong>'+(seen?title:'Outtake 0'+(i+1))+'</strong><small>'+(seen?'Replay':'Locked')+'</small>',
        'sh-snap',seen?'aria-label="Replay '+title+'"':'disabled')
    }).join('')
    openPanel('shame wide','Wall of Shame','<p class="hint"><b>'+save.gags.length+' / '+reel.length+'</b> outtakes collected</p><div class="sh-grid">'+cards+'</div>'+
      '<p class="tiny">'+(save.gags.length===reel.length?'A flawless record of terrible decisions.':'Every catch outside practice adds a new outtake.')+'</p>')
  }
  function action(act,i){
    if(current){if(act==='shskip')finish();return true}
    if(act==='catches'){gallery();return true}
    if(act==='close'&&closeGallery())return true
    if(panel===overviewPanel&&act==='shopen'&&Number.isInteger(i)&&i>=0&&i<venues.length*crew.length){
      detail(Math.floor(i/crew.length),i%crew.length)
      return true
    }
    if(panel===detailPanel&&act==='shback'){
      gallery(previewLevel*crew.length+previewHero)
      return true
    }
    if(panel===detailPanel&&((act==='shchef'&&venues[i])||(act==='shhero'&&crew[i]))){
      detail(act==='shchef'?i:previewLevel,act==='shhero'?i:previewHero)
      dialog.querySelector('[data-do="'+act+':'+i+'"]')?.focus({preventScroll:true})
      return true
    }
    if(act==='shame'){show();return true}
    if(act==='shreplay'){
      if(panel==='shame wide'&&reel[i]&&save.gags.includes(i)){
        closePanel()
        play(i,{level:save.level,hero:save.hero,hat:save.hat,done:show},'Replay')
      }
      return true
    }
    return act==='shskip'
  }
  document.addEventListener('keydown',e=>{
    if(!current)return
    e.stopImmediatePropagation?.()
    if(['Escape','Enter',' ','Space'].includes(e.key)){
      e.preventDefault()
      if(!e.repeat)finish()
    }
  },true)
  return {photo,pair,still,gallery,closeGallery,bust,show,action,active:()=>!!current}
})()
