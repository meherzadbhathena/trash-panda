'use strict'
// A code stores only a daily seed and target. Treat scores as friendly wagers on
// the honor system. Replays use practice rules and never pay out.
const Rival=(()=>{
  const valid=({day,score}={})=>Number.isInteger(day)&&day>0&&day<=99999&&Number.isInteger(score)&&score>0&&score<=9999999
  const encode=({day,score})=>{
    const body=day.toString(36)+'-'+score.toString(36)
    // A check character catches typing mistakes.
    let n=0
    for(const c of body)n=(n*17+c.charCodeAt(0))%36
    return ('TP4-'+body+'-'+n.toString(36)).toUpperCase()
  }
  function parse(value){
    if(typeof value!=='string'||value.length>1024)return null
    const code=value.trim().replace(/^(?:https:\/\/[^\s#]+)?#race=/i,'').toUpperCase()
    const parts=/^TP4-([A-Z0-9]{1,4})-([A-Z0-9]{1,5})-[A-Z0-9]$/.exec(code)
    if(!parts)return null
    const data={day:parseInt(parts[1],36),score:parseInt(parts[2],36)}
    return valid(data)&&encode(data)===code?data:null
  }
  let target=null
  function open(){
    openPanel('rival-entry','Join a race',
      '<label for="rival-code">Paste a challenge link or enter the code your friend sent.</label>'+
      '<input type="text" id="rival-code" maxlength="1024" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="characters" placeholder="TP4-…" />'+
      button('rival-check','Check code')+
      '<p class="tiny">Each code brings back the same chef and power, even after midnight.</p>')
    const input=$('rival-code')
    input.addEventListener('keydown',e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();check()}
    })
    input.focus()
  }
  function check(){
    if(panel!=='rival-entry')return
    const data=parse($('rival-code').value)
    if(data)invite(data)
    else toast('Check the full TP4 code and try again.')
  }
  function invite(data){
    target=data
    const {level,boost}=runOfDay(data.day),v=venues[level]
    openPanel('trial-menu rival-invite','Beat a friend',
      '<div class="trial-banner">'+art(placeSrc(level))+art(cookSrc(level,2),'','trial-chef')+
      '<div><b>'+v.chef+'</b><span>'+v.name+'</span><span>20 seconds</span></div></div>'+
      '<div class="daily-power">'+art('art/'+boost+'.webp')+'<div><strong>'+boosts[boost][0]+'</strong><br>'+boosts[boost][1]+'</div></div>'+
      '<p class="hint">Survive the same Daily Run and steal more than your friend.</p>'+
      button('rival-start','Beat '+money(data.score))+
      '<p class="tiny">Practice only. Your bank and daily best stay safe.</p>')
  }
  function init(){
    const hash=window.location?.hash||''
    if(!hash.startsWith('#race='))return false
    const data=parse(hash)
    if(data)invite(data)
    else {open();toast('That link looks incomplete. Enter the code.')}
    return true
  }
  function retry(friend){
    if(!valid(friend))return
    const {day,score}=friend,{level,boost}=runOfDay(day)
    target={day,score}
    start(level,true,0,{kind:'challenge',friend:target,day,boost})
  }
  function result(g){
    if(!valid(g))return ''
    return '<div class="rival-send">'+
      button('rival-share','Challenge a friend','rival-open')+
      '<div class="rival-tools" hidden><label for="rival-copy">Challenge code</label>'+
      '<input type="text" id="rival-copy" readonly aria-label="Challenge code" value="'+encode(g)+'">'+
      '<div>'+button('rival-code','Copy code','rv-copy')+
      (secure()?button('rival-link','Copy link','rv-copy'):'')+
      (typeof navigator.share==='function'?button('rival-send','Share','rv-copy'):'')+'</div>'+
      '<small>Enter the code in Daily Run. A link requires access to this game.</small></div></div>'
  }
  const secure=()=>window.location?.protocol==='https:'&&!!window.location.origin
  async function send(act){
    const container=dialog.querySelector('.rival-tools')
    if(!container||!valid(game))return
    const code=encode(game),input=$('rival-copy')
    const url=secure()?window.location.origin+window.location.pathname+'#race='+code:''
    const link=act==='rival-link'&&url
    if(act==='rival-share'){
      container.hidden=!container.hidden
      if(!container.hidden)container.scrollIntoView?.({block:'nearest'})
      return
    }
    if(container.hidden)return
    if(act==='rival-send'&&typeof navigator.share==='function'){
      try {
        await navigator.share({title:'Trash Panda 4',text:'I stole '+money(game.score)+' from Chef '+game.venue.chef+'! Can you beat it? Enter '+code+' in Daily Run.',...(url?{url}:{})})
        return
      } catch(err){if(err?.name==='AbortError')return}
    }
    const value=link||code
    try{
      await navigator.clipboard.writeText(value)
      if(input.isConnected)toast(link?'Challenge link copied!':'Challenge code copied!')
    } catch {
      if(!input.isConnected)return
      input.value=value
      input.setAttribute('aria-label',link?'Challenge link':'Challenge code')
      container.querySelector('label').textContent=link?'Challenge link':'Challenge code'
      input.focus()
      input.select()
      toast('Copy the selected '+(link?'link':'code')+' to send it.')
    }
  }
  function finish(g){
    const diff=g.score-g.friend.score
    target=g.friend
    openPanel('result market-finish',diff>0?'You win!':diff===0?'Dead heat!':'So close!',
      '<div class="cashline">'+art(diff>0?'art/crown.webp':'art/clock.webp')+
      '<div><small>YOUR SCORE</small><strong>'+money(g.score)+'</strong></div></div>'+
      '<div class="trial-score">Friend · '+money(target.score)+'</div>'+
      '<p class="hint">'+(diff>0?'You won by '+money(diff)+'!':diff===0?'One more snack would do it.':'You fell short by '+money(-diff)+'.')+'</p>'+
      result(g)+button('rival-start','Rematch')+
      '<div class="result-links">'+button('home','Main menu','link')+'</div>',false)
  }
  function action(act){
    if(act==='rival-open')open()
    else if(act==='rival-check')check()
    else if(act==='rival-start'&&target)retry(target)
    else if(['rival-share','rival-code','rival-link','rival-send'].includes(act))send(act)
    else return false
    return true
  }
  return {action,open,init,retry,result,finish}
})()
