'use strict'
// Great Escape uses the same stop indices, unlocks and chef rotation as City.
const Atlas=(()=>{
  const panelId='atlas wide'
  // Pixel coordinates on the 500 × 350 route. Each curve ends at the next pin.
  const stops=[
    [65,270,'C125 288 144 223 210 238'],
    [210,238,'C267 250 283 298 345 273'],
    [345,273,'C396 253 442 234 435 168'],
    [435,168,'C429 108 407 70 345 63'],
    [345,63,'C285 54 264 110 210 102'],
    [210,102,'C146 94 137 41 65 63'],
    [65,63]
  ]
  const cleared=()=>save.city.filter(Boolean).length
  const pin=i=>'atlas-pin:'+i
  const status=i=>i>cleared()?'Locked':save.city[i]?'Cleared ×'+save.city[i]:'Up next'
  function trail(n){
    const paths=stops.slice(0,-1).map(([x,y,curve],i)=>{
      const d='M'+x+' '+y+curve
      return '<path d="'+d+'" class="at-shadow"/><path d="'+d+'" class="'+(i<n?'at-travelled':'at-dashes')+'"/>'
    })
    return '<svg class="at-trail" viewBox="0 0 500 350" preserveAspectRatio="none" fill="none" stroke-linecap="round" aria-hidden="true">'+paths.join('')+'</svg>'
  }
  function node(i,n,selected){
    const [x,y]=stops[i],locked=i>n
    const state=locked?'at-locked':save.city[i]?'at-cleared':'at-next'
    const mark=locked?icon('lock'):save.city[i]?'✓':''
    const face=i===6?art('art/crown.webp','','at-crown'):art(cookSrc(City.chef(i),2),'','at-face')
    return button(pin(i),
      '<span class="at-window">'+art(City.scenery(i),'','at-place')+face+'</span>'+
      '<b>'+(i+1)+mark+'</b>',
      'at-pin '+state,
      'aria-label="Stop '+(i+1)+', '+City.name(i)+', '+status(i)+'" aria-pressed="'+(i===selected)+'" aria-controls="at-file" style="left:'+x/5+'%;top:'+y/3.5+'%"')
  }
  function file(i){
    const locked=i>cleared(),id=City.chef(i)
    const goal=steals(City.goals[i])+' in '+City.times[i]+'s'
    const play=locked?
      '<div class="at-unlock">'+icon('lock')+'<span>Clear '+City.name(i-1)+' to unlock.</span></div>':
      button('stop:'+i,icon('paw')+(save.city[i]?'Replay heist':'Start heist'),'action at-go','aria-label="'+(save.city[i]?'Replay ':'Start ')+City.name(i)+' heist"')
    return '<div class="at-file-head"><span class="at-photo">'+art(City.scenery(i))+art(cookSrc(id,2))+'</span>'+
      '<div><small>Stop '+(i+1)+' · '+status(i)+'</small><strong>'+City.name(i)+'</strong>'+
      '<span>'+goal+' + chase</span></div></div>'+
      '<p>'+Chefs.guide[id]+(i===6?' Escape for an extra $1,500.':'')+'</p>'+play
  }
  function show(){
    if(mode==='result')leave()
    const n=cleared(),selected=City.next(),rank=City.heat()
    const cache=save.roofCache?'':button('atlas-cache',art('art/chest.webp'),'at-cache','aria-label="Open the secret rooftop chest"')
    const map='<div class="at-map" role="group" aria-label="Choose a stop">'+trail(n)+
      stops.map((_,i)=>node(i,n,selected)).join('')+cache+'</div>'
    const summary='<div class="at-progress">'+City.stars(rank)+'<span>'+n+'/7 cleared</span><b>'+compact(save.dashBest)+' best</b></div>'
    const wanted='<details class="at-wanted"><summary>'+City.rankNames[rank-1]+' · Wanted level '+rank+'</summary>'+
      '<p>Escape the chase to bank your haul. New stops raise your wanted level. Each extra star adds 15% to plate values. Cameras appear at three stars and guards at four.</p>'+
      '<b>'+save.dashPerfect+' flawless getaways · '+save.bins+' mystery cans opened</b></details>'
    openPanel(panelId,'City map',summary+'<div class="at-layout">'+map+
      '<div id="at-file" aria-live="polite" aria-atomic="true">'+file(selected)+'</div></div>'+wanted)
  }
  function action(act,i){
    if(act==='atlas'){show();return true}
    if(act!=='atlas-pin'&&act!=='atlas-cache')return false
    if(panel!==panelId)return true
    if(act==='atlas-pin'){
      if(!Number.isInteger(i)||!stops[i])return true
      for(const el of dialog.querySelectorAll('.at-pin'))el.setAttribute('aria-pressed',String(el.dataset.do===pin(i)))
      $('at-file').innerHTML=file(i)
    }else if(!save.roofCache){
      save.roofCache=true
      award(250);store();syncSettings();sound('unlock')
      const chest=dialog.querySelector('.at-cache')
      if(document.activeElement===chest)dialog.querySelector('.at-pin[aria-pressed="true"]').focus({preventScroll:true})
      chest.remove()
      toast('Secret stash! +$250 banked')
    }
    return true
  }
  return {show,action}
})()
