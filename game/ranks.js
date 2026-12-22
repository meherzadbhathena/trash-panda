'use strict'
// Only Endless runs can be posted. The server replays the timing of each
// gesture. Nicknames come from the game and no score is sent automatically.
const Ladder=(()=>{
  let run=null,serial=0
  const online=()=>location.protocol==='https:'&&typeof fetch==='function'&&navigator.onLine!==false
  const validName=s=>typeof s==='string'&&/^[A-Za-z]+ [A-Za-z]+ [0-9]{2}$/.test(s)
  const canRead=row=>row&&validName(row.alias)&&Number.isSafeInteger(row.score)&&Number.isInteger(row.waves)
  const read=async(body,limit=5500)=>{
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),limit)
    try{
      const opt={signal:controller.signal,credentials:'same-origin',cache:'no-store',redirect:'error'}
      if(body)Object.assign(opt,{method:'POST',body:JSON.stringify(body),headers:{'Content-Type':'application/json','X-Panda':'5'}})
      const res=await fetch('/api/ranks',opt)
      if(!res.ok)throw Object.assign(Error(),{status:res.status})
      return await res.json()
    }finally{clearTimeout(timer)}
  }
  function wave(n,pot){
    const {seed}=run
    start(Endless.chef(seed,n),false,0,{kind:'endless',seed,wave:n,pot})
  }
  async function launch(){
    if(mode==='result')leave()
    if(mode!=='home'||save.pending||save.route)return
    const key=++serial
    const local={seed:Math.floor(Math.random()*4294967296),logs:[],cleared:0}
    run=local
    if(online()){
      openPanel('starting','Endless',art('art/bandit.webp','','v5-spinner')+'<p class="hint">Setting up wave 1…</p>'+button('local','Play offline now','link'))
      try{
        const t=await read({op:'start'},2300)
        if(key!==serial||panel!=='starting')return
        if(validName(t.alias)&&Number.isInteger(t.seed)&&typeof t.ticket==='string')Object.assign(local,{seed:t.seed,ticket:t.ticket,alias:t.alias})
      }catch{}
      if(key!==serial||panel!=='starting')return
    }
    wave(1,0)
  }
  const breakdown=()=>'<div class="v5-haul">'+icon('cup')+'<div><small>'+(run.record?'New personal best':'Endless score')+'</small><b>'+money(run.total)+'</b></div></div>'
  const homeLinks=()=>'<div class="result-links">'+button('home','Main menu','link')+button('scores','Scores','link')+'</div>'
  const label=()=>run.ticket?'Online · Posting is optional':'Local run · Saved on this device'
  const won=()=>run.cleared+' wave'+(run.cleared===1?'':'s')+' cleared'
  function finish(g){
    if(!run||g!==game||g.tallied)return
    g.tallied=true
    if(!g.log||g.wave>Endless.maxWaves)run.ticket=null
    if(run.ticket){
      run.logs.push(g.log)
      if(JSON.stringify(run.logs).length>64800)run.ticket=null
    }
    run.total=g.pot+g.score
    run.record=run.total>save.endlessBest
    save.endlessBest=Math.max(save.endlessBest,run.total)
    if(g.reason!=='escaped'){
      store()
      return result(g.reason==='caught'?'Busted!':'So close!')
    }
    run.cleared=g.wave
    save.wavesBest=Math.max(save.wavesBest,run.cleared)
    const payout=bankWin(g.score)
    save.wins++;addStat('escapes');Rewards.win('endless');Festival.progress('wave')
    store()
    const upcoming=Endless.chef(run.seed,g.wave+1)
    const cap=run.ticket&&g.wave===Endless.maxWaves
    const line=['My grill. My rules.','Catch the second look!','Hands off my pizza!','I wired the lobster.','Try the same plate twice.','Lights out, Bandit.'][upcoming]
    openPanel('wave-clear','Wave '+g.wave+' clear!',
      '<div class="v5-comic">'+art(placeSrc(upcoming))+art('art/bandit.webp')+'<b>'+line+'</b>'+art(cookSrc(upcoming,2))+'</div>'+
      breakdown()+'<p class="v5-bank">+'+money(payout.net)+' banked · Includes $250 bonus</p>'+
      '<p class="hint">Up next · '+venues[upcoming].chef+' · '+Endless.quota(g.wave+1)+' steals</p>'+
      '<p class="tiny">'+Chefs.guide[upcoming]+'</p>'+
      button('nextwave',cap?'Continue locally':'Play wave '+(g.wave+1))+
      '<div class="result-links">'+button('retire','Finish run','link')+'</div>'+
      '<p class="tiny">'+(cap?'Finish now to post a score. Later waves are local only.':label())+'</p>',false)
  }
  function result(title='Run complete'){
    run.title=title
    const post=run.ticket&&run.total>0
    openPanel('wave-result',title,(game.reason==='caught'?Shame.still(game.level,save.hero):'')+breakdown()+
      '<p class="hint">'+won()+' · '+steals(game.grabs)+' this wave</p>'+
      (game.reason==='short'?'<p class="tiny">You needed '+game.goal+' steals. Try three quick grabs of the first dish.</p>':
       game.reason==='caught'?'<p class="tiny">Let go on yellow. Wait for green before reaching again.</p>':'')+
      (game.reason!=='escaped'?'<p class="tiny">Only completed waves pay coins. Every steal counts toward your score.</p>':'')+
      (post?button('post','Post as '+run.alias,'tune v5-post')+'<p class="tiny">Send your moves for replay verification. Your nickname, best score and waves will appear on this game’s leaderboard.</p>':'<p class="tiny">'+(run.ticket?'Score a point to post.':volatileSave?'Offline · Progress lasts for this visit.':label())+'</p>')+
      button('endless','Play again')+homeLinks(),false)
  }
  const localBlock=()=>'<div class="v5-record"><span>Best on this device</span><b>'+money(save.endlessBest)+'</b><small>Most waves cleared · '+save.wavesBest+'</small></div>'
  function draw(data,posted=false){
    const list=data.results.filter(canRead)
    let rank=0
    const rows=list.map((row,i)=>{
      if(!i||row.score!==list[i-1].score)rank=i+1
      return '<li class="'+(row.mine?'mine':'')+'"><b>#'+rank+'</b><span>'+row.alias+(row.mine?' · You':'')+'<small>'+row.waves+' cleared</small></span><strong>'+money(row.score)+'</strong></li>'
    }).join('')
    const me=canRead(data.me)&&Number.isSafeInteger(data.me.rank)?data.me:null
    openPanel('ladder','Top Bandits',localBlock()+
      (me?'<p class="v5-bank">'+(posted?'Posted! ':'')+'Your rank #'+me.rank+' · '+money(me.score)+'</p>':'')+
      (rows?'<ol class="v5-list">'+rows+'</ol>':'<p class="hint">No scores yet. Finish an Endless run to claim the first spot.</p>')+
      (!data.signedIn?'<p class="tiny"><a href="/signin-with-chatgpt?return_to=%2F%23scores" target="_top">Sign in</a> before a run to post your score.</p>':'')+
      '<p class="tiny">Top 25 Endless scores · Best run per player. Gear and sidekick bonuses are off.</p>'+button('endless','Play Endless'))
  }
  function offline(){
    openPanel('ladder','Endless scores',localBlock()+
      '<p class="hint">'+(location.protocol==='file:'?'Open the online game to see the leaderboard and post scores.':'Leaderboard unavailable. You can still play and set a personal best.')+'</p>'+
      button('endless','Play Endless')+(location.protocol==='file:'?'':button('scores','Reconnect','link')))
  }
  async function scores(){
    if(mode==='result')leave()
    const key=++serial
    if(!online())return offline()
    openPanel('ladder','Top Bandits',localBlock()+'<p class="hint">Checking scores…</p>')
    try{
      const data=await read()
      if(key===serial&&panel==='ladder')draw(data)
    }catch{if(key===serial&&panel==='ladder')offline()}
  }
  async function post(){
    if(panel!=='wave-result'||!run?.ticket||run.sending)return
    const r=run
    r.sending=true
    const b=dialog.querySelector('[data-do="post"]')
    b.disabled=true;b.textContent='Checking replay…'
    try{
      const data=await read({op:'post',ticket:r.ticket,logs:r.logs},8500)
      if(run!==r||panel!=='wave-result')return
      r.ticket=null;leave();draw(data,true);sound('unlock')
    }catch(e){
      if(run!==r||panel!=='wave-result')return
      r.sending=false
      if([401,403,409,413,422].includes(e.status)){
        r.ticket=null;result(r.title);toast(e.status===409?'Run expired or already posted. Check Scores.':'Couldn’t verify this run. Your local best is safe.')
      }else{b.disabled=false;b.textContent='Retry as '+r.alias;toast('Connection lost. Try posting again.')}
    }
  }
  function action(act){
    switch(act){
      case 'endless':launch();break
      case 'scores':scores();break
      case 'local':if(panel==='starting'){serial++;wave(1,0)}break
      case 'retire':if(panel==='wave-clear')result();break
      case 'nextwave':if(panel==='wave-clear')wave(run.cleared+1,run.total);break
      case 'post':post();break
      default:return false
    }
    return true
  }
  return {launch,finish,action,scores}
})()
