'use strict'
const Edition=(()=>{
  let prompt=null,installed=false
  const hosted=()=>location.protocol==='https:'
  const standalone=()=>installed||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true
  window.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault()
    prompt=event
    if(panel==='install')install()
  })
  window.addEventListener('appinstalled',()=>{
    installed=true;prompt=null
    if(panel==='install')install()
  })
  if(hosted()&&'serviceWorker' in navigator){
    navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{})
  }
  function install(){
    const already=standalone()
    const detail=!hosted()?'<p class="hint">This copy already works offline. Open the private game link in your phone’s browser for home screen installation and online scores.</p>':
      already?'<p class="hint">You’re playing from the home screen.</p>':
      '<div class="install-info"><p><b>iPhone · Safari</b> Open Share and tap Add to Home Screen. If prompted, enable Open as Web App and tap Add.</p><p><b>Android · Chrome</b> Tap the ⋮ menu, then Add to Home screen and Install.</p></div><p class="tiny">Open the game link directly in your browser. Allow it to finish loading online before testing offline play.</p>'
    openPanel('install','Install game','<img class="v5-icon" alt="Trash Panda icon" src="art/app192.png">'+detail+
      (prompt&&!already?button('installnow','Install game'):'')+button('modes','Back to modes','link'))
  }
  async function installNow(){
    if(!prompt)return install()
    const ev=prompt;prompt=null
    try{await ev.prompt();await ev.userChoice}catch{}
    if(panel==='install')install()
  }
  function more(){
    if(mode==='result')leave()
    const opts=[
      ['endless','bandit','Endless','Ranked waves'],
      ['arena','i-fire','Boss battles','Six kitchen duels'],
      ['escape','escape','Great Escape','Steal, then run'],
      ['play','loot1','Classic','Double or nothing'],
      ['night','gem','Night Market','Three stalls and a boss'],
      ['trial','clock','Daily Run','Challenge a friend'],
      ['chase','bolt','Chase practice','Ten-second dash'],
      ['map','i-map','Chefs','Pick a kitchen'],
      ['daily','i-daily','Rewards',Rewards.hasPrize()?'Prize ready!':'Check daily goals'],
      ['book','i-book','Album','Food and outtakes'],
      ['install','i-phone','Install','Add to home screen'],
      ['help','shield','How to play','Controls and audio']
    ]
    openPanel('wide v5-modes','More modes','<div class="v5-grid">'+opts.map(([act,pic,title,detail])=>
      button(act,art('art/'+pic+'.webp')+'<span><b>'+title+'</b><small>'+detail+'</small></span>','mode-choice')
    ).join('')+'</div>')
  }
  function pulse(p,d){
    if(reduce.matches)return
    const effect=document.createElement('div')
    effect.className='v5-pulse'
    effect.style.cssText='left:'+p.x+'px;top:'+p.y+'px;width:'+d+'px;height:'+d+'px'
    board.appendChild(effect)
    effect.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:1},{transform:'translate(-50%,-50%) scale(2)',opacity:0}],{duration:470,easing:'ease-out'}).onfinish=()=>effect.remove()
  }
  function action(act){
    if(act==='install')install()
    else if(act==='installnow')installNow()
    else return false
    return true
  }
  function link(){
    if(dialog.open)return
    switch(location.hash){
      case '#catches':Shame.gallery();break
      case '#bite':Bite.start();break
      case '#kitchens':Bite.kitchens();break
      case '#scores':Ladder.scores();break
      case '#endless':Ladder.launch();break
      case '#bosses':Arena.show();break
      case '#install':install();break
      case '#sidekicks':Crew.show();break
      case '#carnival':Festival.show();break
    }
  }
  return {link,more,action,pulse}
})()
