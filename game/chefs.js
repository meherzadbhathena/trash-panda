'use strict'
// Chef cues use the same clock and phase as the one-button heist.
// No animation, sound, or speech callback changes a game's outcome.
const Chefs=(()=>{
  const guide=[
    'Ruby spins faster after three steals.',
    'Sunny sometimes doubles back. Expect a very short green light after her fake-out.',
    'A perfect steal deflects Gia’s rolling pin and extends the next opening by 0.75s.',
    'Steal from the right plate and Nia’s bell brings her straight back.',
    'Rei checks her mirror. Two steals from the same plate in a row alert her.',
    'Vesper watches 0.65s longer if you steal a lit dish. A perfect steal avoids the beam.'
  ]
  const voices=[
    ['Hands off!', 'What was that?', 'I smell trouble!', 'Not again!', 'My last bite!'],
    ['Just a sec!', 'Still there?', 'Nice try!', 'I’m back!', 'You little sneak!'],
    ['Let’s roll!', 'Aha!', 'My kitchen!', 'Mamma mia!', 'Where’s my pin?'],
    ['Bell is set!', 'Who rang?', 'Paws up!', 'All hands on deck!', 'Man overboard!'],
    ['I see double.', 'A reflection?', 'No hiding.', 'Nice disguise!', 'How did you…'],
    ['Lights out!', 'In my sights!', 'Feeling lucky?', 'House wins!', 'You win this one!']
  ]
  const svg=(box,content)=>'<svg viewBox="'+box+'" fill="none" stroke="#241438" stroke-linecap="round" stroke-linejoin="round" stroke-width="4" aria-hidden="true">'+content+'</svg>'
  const props=[
    svg('0 0 80 80','<path fill="#ff5a50" d="M8 31Q28 30 27 9L42 5Q40 35 8 45Zm61 14Q47 49 46 68L32 74Q35 43 68 33ZM14 53Q26 53 27 68L15 71Q16 63 8 63Zm37-44Q51 21 69 16L66 29Q42 32 43 9Z"/><path d="m31 15-2 8-7 6M58 41l-9 4-6 7" stroke-width="3" stroke="#ffe794"/>'),
    svg('0 0 90 90','<path d="M17 31h30c39 0 39 44 1 44H20V58h29c14 0 14-12-2-12H17v14L3 38l14-22Z" fill="#34dad4"/><path d="M19 35h28c15 0 20 9 20 14" stroke="#bdffef"/><path d="m58 6 4 9 10 1-8 6 2 8-8-5-8 5 2-8-7-6 9-1Z" fill="#ffce4b"/>'),
    svg('0 0 176 60','<defs><linearGradient id="pinwood" x2="0" y2="1"><stop stop-color="#fff2be"/><stop offset=".3" stop-color="#ffc776"/><stop offset=".74" stop-color="#e58b3e"/><stop offset="1" stop-color="#a64a32"/></linearGradient></defs><rect x="3" y="22" width="170" height="16" rx="7" fill="#c85427"/><rect x="31" y="7" width="114" height="46" rx="13" fill="url(#pinwood)"/><path d="M43 15h84m-113 13h11m128 0h8" stroke="#fff2c7"/><path d="M126 47q11-2 11-9M38 24v11" stroke="#a34c22" stroke-width="3"/>'),
    svg('0 0 84 80','<path fill="#f29c26" d="M34 16Q34 4 42 4t8 12M32 61a10 11 0 1 0 20 0"/><path d="M12 62q11-10 10-21-1-26 20-26t20 26q0 12 10 21Z" fill="#ffd44b"/><path d="M23 56h38" stroke="#ef8326" stroke-width="6"/><path d="M32 38q0-12 9-13" stroke="#fffbd1" stroke-width="6"/><path d="M14 14 6 6m6 20-8-1m66-11 8-8m-6 20 8-1" stroke="#fff"/>'),
    svg('0 0 70 94','<rect x="27" y="54" width="16" height="37" rx="8" fill="#ffc752"/><ellipse cx="35" cy="34" rx="31" ry="32" fill="#ffb72a"/><ellipse cx="35" cy="34" rx="24" ry="25" fill="#76d7fa"/><path d="m16 32 16-17m-9 27 22-23" stroke="#ceffff"/><path d="M15 36Q35 17 55 36 35 55 15 36Z" fill="#fff"/><ellipse cx="35" cy="36" rx="6" ry="7" fill="#492046"/>'),
    svg('0 0 70 100','<rect x="18" y="5" width="34" height="59" rx="9" fill="#816fcf"/><path d="M18 45 7 56v22h56V56L52 45Z" fill="#b49afc"/><path d="M16 61h39m-26-48v14" stroke="#ebdbff"/><ellipse cx="35" cy="79" rx="28" ry="14" fill="#ffb94c"/><ellipse cx="35" cy="79" rx="19" ry="9" fill="#fff9bd"/><path d="M40 31h6" stroke="#e44363" stroke-width="6"/>')
  ]
  let root,line,gear,lit,previous,spoken,owned,bat
  function stop(){
    if(owned)try{window.speechSynthesis.cancel()}catch{}
    owned=false
  }
  // Some mobile browsers expose the API with no installed voices.
  // Spoken lines are strictly opt-in, and every line also appears on screen.
  function say(g,text){
    if(!save.voice||!save.sound||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return
    try{
      const voice=window.speechSynthesis
      if(voice.speaking||voice.pending)return
      const phrase=new window.SpeechSynthesisUtterance(text)
      phrase.lang='en-US'
      phrase.pitch=[1.15,1.38,1.20,.95,1.05,.88][g.level]
      phrase.rate=[1.15,1.20,1.18,1.04,.98,1][g.level]
      phrase.volume=.65
      phrase.onend=phrase.onerror=()=>{if(owned===phrase)owned=false}
      owned=phrase
      voice.speak(phrase)
    }catch{owned=false}
  }
  function caption(g,text,talk=false){
    if(line.textContent!==text){
      line.textContent=text
      if(!reduce.matches)line.animate([{scale:.84},{scale:1.07},{scale:1}],{duration:180})
    }
    if(talk&&text)say(g,text)
  }
  function init(g){
    stop()
    previous='';spoken=false;bat=false
    root=$('trick')
    board.dataset.cook=String(g.level)
    board.dataset.spin=board.dataset.retreat=board.dataset.dark='0'
    root.innerHTML='<div class="chef-light" aria-hidden="true"></div><div class="chef-prop">'+props[g.level]+'</div><div class="chef-quote"></div>'
    line=root.querySelector('.chef-quote')
    gear=root.querySelector('.chef-prop')
    lit=root.querySelector('.chef-light')
    gear.hidden=lit.hidden=true
    caption(g,voices[g.level][0])
  }
  function event(g,type,d){
    if(!g||!root)return
    const script=voices[g.level]
    if(type==='finish'){stop();return}
    if(type==='reach'&&!spoken){if(g.level===5)sound('lights');spoken=true;if(g.level===5)sound('lights');say(g,line.textContent)}
    if(type==='phase'){
      if(d==='turn'){
        if(g.angry)sound('spin')
        if(g.level===2){bat=false;sound('roll')}
        if(g.alarm)sound('trap')
        caption(g,g.alarm?(g.level===3?'Ding ding!':'Twice!'):g.angry?'That’s it!':g.faked&&g.level===1?'I’m back!':script[1])
      }
      if(d==='watch')caption(g,g.spotted?'Extra watch!':script[Math.min(3,2+Math.floor(g.grabs/4))],true)
      if(d==='away'){
        if(g.level===5)sound('lights')
        if(g.level===1&&g.faked)sound('mischief')
        const lines=[g.angry?'Quick spin!':'All clear?',g.faked?'Just kidding!':'Be right back!',bat?'+0.75s safe!':'Let’s roll!','Alarm set!',g.reflection>=0?'Try another!':'I see double.','Lights out!']
        caption(g,lines[g.level],g.level===1&&g.faked)
      }
    }
    if(type==='fever')caption(g,script[4],true)
    if(type==='grab'&&!d.frenzy){
      if(g.level===0&&g.grabs===3)caption(g,'Quick spin!')
      if(g.level===2&&d.perfect){bat=true;sound('bonk');caption(g,'Deflected!')}
      if(g.level===4)caption(g,d.index===g.reflection?'Twice!':'Try another!')
      if(g.level===5&&g.litPlate===d.index)caption(g,d.perfect?'Too quick!':'Extra watch!')
    }
  }
  function render(g){
    if(!root)return
    const phase=g.phase,id=g.level,seen=phase==='watch',amber=phase==='turn'
    const active=!g.fever&&!g.over
    const spot=id===3?2:id===4?g.reflection:g.litPlate
    const key=[phase,g.over,g.angry,g.faked,g.alarm,g.spotted,spot,bat,innerWidth,innerHeight].join('/')
    if(previous!==key){
      previous=key
      board.dataset.spin=active&&g.angry?'1':'0'
      board.dataset.retreat=active&&g.faked&&id===1?'1':'0'
      board.dataset.dark=active&&id===5&&!seen?'1':'0'
      const visible=[g.angry,g.faked,amber,true,spot>=0,!seen][id]&&active
      line.hidden=g.over||phase==='distract'
      lit.hidden=!(id===5&&visible)
      gear.hidden=!visible
      root.dataset.hit=bat||g.alarm||g.spotted?'1':'0'
      plates.forEach((p,i)=>p.classList.toggle('chef-mark',visible&&spot===i))
      if(visible&&spot>=0&&geometry){
        const p=geometry.spots[spot]
        root.style.setProperty('--dish-x',p.x+'px')
        root.style.setProperty('--dish-y',p.y+'px')
      }
    }
    if(id===2&&amber&&!reduce.matches){
      const progress=1-g.remaining/g.duration
      root.style.setProperty('--pin-x',(50-progress*(portrait.matches?40:33))+'%')
      root.style.setProperty('--pin-turn',(-progress*365)+'deg')
    }
  }
  return {init,event,render,stop,guide}
})()
