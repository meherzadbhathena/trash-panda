'use strict'
// The crew have their own inventory, independent of playable raccoons and outfits.
const Crew=(()=>{
  const pals=[
    {id:'pip',name:'Pip',animal:'Owl',cost:0,perk:'0.15s longer warnings',tint:'#af95ff',
      apply(g){g.extraWarning+=.15}},
    {id:'zip',name:'Zip',animal:'Hare',cost:350,perk:'15% faster reach',tint:'#52f3d6',
      apply(g){g.reachSpeed*=1.15}},
    {id:'maple',name:'Maple',animal:'Fox',cost:750,perk:'20% more per plate',tint:'#ffb851',
      apply(g){g.bonus*=1.2}},
    {id:'echo',name:'Echo',animal:'Bat',cost:1200,perk:'Start with 1 Fever spark',tint:'#ff90c8',
      apply(g){
        if(g.charge<2)g.charge++
        else {g.duration+=1.5;g.remaining+=1.5;return '1.5s extra on the first reach'}
      }}
  ]
  const saved=save.partner||{}
  const owned=cleanIDs(saved.owned,key=>pals.some(p=>p.id===key))
  const state=save.partner={owned,active:owned.includes(saved.active)?saved.active:''}
  const equipped=()=>pals.find(p=>p.id===state.active)
  const ink='#211137'
  const pair=part=>part+'<g transform="translate(160 0) scale(-1 1)">'+part+'</g>'
  const grad=(name,a,b,c)=>'<linearGradient id="'+name+'" x2=".18" y2="1"><stop stop-color="'+a+'"/><stop offset=".56" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>'
  const faces={
    pip:['#dddbff','#9f83fe','#6742a9','#ffdc50','#e47212'],
    zip:['#9bfff7','#34dccc','#187896','#ff929f','#d93e75'],
    maple:['#ffdc5f','#fe8e29','#bd361a','#7cf7ff','#208ec2'],
    echo:['#ffb7da','#f861af','#962080','#cb9dff','#6a54d8']
  }
  // Complete vector sprites. Namespaced fills allow one partner in a heist,
  // a second in the menu and four portraits in the selection dialog.
  function draw(id,slot){
    const key='cp-'+slot+'-'+id
    const tone=c=>'url(#'+key+c+')'
    const [a,b,c,d,e]=faces[id],fur=tone('f'),trim=tone('t'),cream=tone('c')
    const defs=grad(key+'f',a,b,c)+grad(key+'t','#fffaac',d,e)+grad(key+'c','#fffefa','#fff9de','#ffcdab')
    const path=(fill,shape,edge=ink,w=4)=>'<path fill="'+fill+'" d="'+shape+'" stroke="'+edge+'" stroke-width="'+w+'"/>'
    const line=(edge,shape,w=3)=>path('none',shape,edge,w)
    const oval=(x,y,rx,ry,fill,edge='none',w=3)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+w+'"/>'
    const star=(x,y,size)=>'<g transform="translate('+x+' '+y+') scale('+size+')">'+path('#ffec79','M0-10 3-3 10 0 3 3 0 10-3 3-10 0-3-3Z','#ffe488',1)+'</g>'
    const eye=(x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r+')"><g class="cp-eyes">'+
      oval(0,0,12,15,ink)+oval(0,7,7,5,'#6a4260')+oval(-4,-6,4.9,5.2,'white')+oval(4,1,2.5,2.6,'white')+'</g></g>'
    const blush=pair(oval(37,98,9,4.8,'#ff9e97')+line('#ffd4ab','m32 99 3-3m2 3 3-3',1.6))
    const grin=path(ink,'M73 92Q80 89 87 92Q84 100 80 100T73 92Z',ink,2)+
      oval(78,93,3,1,'#bea0c1')+line(ink,'M80 100Q73 109 67 100M80 100Q87 109 93 100',3)
    const scarf=path(trim,'M51 127Q46 139 42 143L60 142 65 153 79 133Z')+
      path(trim,'M42 115Q74 126 116 114L110 134Q82 146 49 135Z')+
      line('#fff5b8','M51 124Q64 132 87 131',3)+oval(64,135,10,9,trim,ink,3)
    const paws=pair(path(fur,'M21 148C15 130 40 121 51 135Q61 149 43 151H31Z')+line(c,'M32 147v-6m9 6v-5',3))
    let back='',head='',features='',extras=''
    if(id==='pip'){
      back=pair(path(fur,'M25 108Q4 103 8 83Q12 87 19 85Z'))
      head=path(fur,'M21 62Q13 43 15 24Q35 24 48 38Q80 25 112 38Q125 24 145 24Q147 43 139 62C159 107 131 137 80 137S1 107 21 62Z')+
        pair(path(c,'M23 34Q34 35 42 43L26 52Z','none'))+
        path(cream,'M80 67C46 29 7 66 25 101Q34 120 61 118L80 132 99 118Q126 120 135 101C153 66 114 29 80 67Z','none')
      features=pair(oval(51,82,25,26,'#ffce50','#4f2650',3.5)+oval(51,82,19.4,20,'#592d62',ink,3)+line('#fff9c1','M34 72q6-11 18-10',2.8))+
        eye(52,81,1.2)+eye(108,81,1.2)+line(ink,'M76 82q4-5 8 0',3)+
        path(trim,'M68 96Q80 84 92 96L80 111Z',ink,3)+line('#fff7c3','M75 96 81 94',2.5)+
        pair(path('#e39c9b','M41 111q8-2 16-2-3 10-16 2','none'))
      extras=path(fur,'M60 39Q52 31 58 19Q68 28 76 29Q75 18 91 12Q91 20 101 25L96 38','#34134c',3)+
        line('#fff2c2','M66 43l6 6m6-8 5 6m4-9 5 4',3.5)
    }else if(id==='zip'){
      back=pair(path(fur,'M36 72C-5 11 39-30 61 50L64 68Z')+
        path('#ff94a6','M39 59Q19 8 38 18Q49 25 51 56Z','none')+
        line('#e7fff6','M27 21q0-8 7-9',3))
      head=path(fur,'M9 98Q7 93 17 84C16 60 44 42 68 44L65 36 80 43Q87 34 99 35L96 44C126 46 145 64 143 84Q153 93 151 98Q149 115 136 118C124 141 36 141 24 118Q11 115 9 98Z')+
        path(cream,'M24 105Q28 88 61 94Q80 74 99 94Q132 88 136 105Q137 128 80 131T24 105Z','none')+
        pair(line('#bcfff5','M30 70q7-11 21-12',4))
      features=eye(51,83,.88)+eye(109,83,.88)+blush+path('white','M73 101H87L85 115H75Z',ink,2.4)+grin
      extras=path(trim,'M100 47Q128 26 135 32L132 46 140 57Q127 65 102 54Z')+oval(104,50,8,8,trim,ink)
    }else if(id==='maple'){
      head=path(fur,'M21 74C13 45 14 14 18 11Q28 7 57 39Q80 32 103 39Q132 7 142 11C146 14 147 45 139 74Q139 85 154 89L144 96 150 104Q142 121 110 126Q80 143 50 126Q18 121 10 104L16 96 6 89Q21 85 21 74Z')+
        pair(path('#542035','M24 22Q45 34 48 46L27 60Z','none')+path('#ffb27a','M25 36L40 50 27 60Z','none'))+
        path(cream,'M15 104Q48 82 68 96L80 80 92 96Q112 82 145 104C114 140 46 140 15 104Z','none')+
        pair(line('#ffe7a4','M40 67q9-8 18-7',4.5))
      features=eye(51,82,.92)+eye(109,82,.92)+blush+grin
      extras=path(fur,'M63 41Q75 29 94 27L89 35 102 39','#442038',3)+
        path('#ffdc38','M89 119Q105 109 120 114L116 126 104 131Z',ink,3)+
        oval(110,119,14,15,'#ffa930',ink,3)+oval(110,119,10,11,'#ffdf59','#d67412',2)+star(110,119,.83)
    }else{
      back=pair(path(c,'M36 97Q18 85 5 71L5 105Q14 99 14 116Q25 108 33 126Z')+
        path(fur,'M24 76Q3 55 15 19Q42 19 54 51Z')+
        path('#6742a9','M28 63Q18 51 20 31Q39 36 41 50Z','none'))
      head=path(fur,'M18 89Q17 56 51 43L45 34Q66 32 75 39Q91 26 103 29L96 40Q140 51 142 89C150 148 10 148 18 89Z')+
        path(cream,'M29 99C24 70 50 48 80 72C110 48 136 70 131 99Q125 129 80 129T29 99Z','none')
      features=eye(52,86,.93)+eye(108,86,.93)+blush+path('#70365d','M62 103Q79 108 98 103Q95 121 80 121T62 103Z',ink,2.5)+
        pair(path('white','M63 103L72 105 68 114Z',ink,1.7))+oval(80,116,6,3,'#ff919e')+
        path(ink,'M74 93Q80 91 86 93L80 100Z',ink,1.7)
      extras=path('#ffea78','M88 46Q76 51 85 58Q71 61 72 49Q76 40 88 46Z',ink,1.8)
    }
    return '<svg class="cp-portrait cp-'+id+'" viewBox="0 0 160 160" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round"><defs>'+
      defs+'</defs>'+back+scarf+head+features+extras+paws+star(13,60,.69)+star(148,40,.7)+'</svg>'
  }
  const usable=g=>['classic','night','escape'].includes(g.kind)&&!g.boss&&!g.practice&&!g.daily&&!g.friend&&!g.endless
  function init(g){
    const spot=$('partner')
    if(g.partnerReady)return
    g.partnerReady=true
    const pal=usable(g)?equipped():null
    spot.hidden=!pal
    spot.innerHTML=''
    if(!pal)return
    g.partnerName=pal.name
    g.partnerPerk=pal.apply(g)||pal.perk
    spot.dataset.mood='ready'
    spot.setAttribute('role','img')
    spot.setAttribute('aria-label',summary(g))
    spot.innerHTML=draw(pal.id,'play')
  }
  function summary(g){return g?.partnerName?g.partnerName+' · '+g.partnerPerk:''}
  function event(g,type,d){
    if(!g?.partnerName)return
    const spot=$('partner')
    if(type==='phase')spot.dataset.mood=d
    else if(type==='grab'){
      spot.dataset.mood=d.perfect?'perfect':'cheer'
      if(!reduce.matches)spot.animate([{translate:'0 0'},{translate:'0 -10%',offset:.38},{translate:'0 0'}],{duration:275,easing:'ease-out'})
    }else if(type==='finish')spot.dataset.mood=d.reason==='caught'?'watch':'perfect'
  }
  function show(retain=false){
    if(mode==='result')leave()
    const cards=pals.map(({id,name,animal,perk,cost},i)=>{
      const hired=owned.includes(id),active=state.active===id
      const label=active?'Rest':hired?'Team up':cost?'Recruit '+money(cost):'Recruit free'
      return '<div class="cp-pal" style="--cp-glow:'+pals[i].tint+'">'+
        '<div class="cp-stage">'+draw(id,'menu')+'</div><div class="cp-name"><b>'+name+'</b> · '+animal+'</div><div class="cp-power">'+perk+'</div>'+
        button('crew-hire:'+i,label,'cp-hire','aria-label="'+label+' '+name+'" aria-pressed="'+active+'"')+(active?'<span class="cp-on">Active</span>':'')+'</div>'
    }).join('')
    openPanel('cp-team wide','Sidekicks','<div class="cp-funds">'+bankLine()+'<span>'+owned.length+' / '+pals.length+' recruited</span></div>'+
      '<div class="cp-grid">'+cards+'</div><p class="tiny">One sidekick can join Classic, Great Escape and regular Night Market stalls. With Hot start, Echo adds 1.5s to the first opening instead.</p>',true,retain)
  }
  function action(act,i){
    if(act==='crew'){show();return true}
    if(act!=='crew-hire')return false
    if(panel!=='cp-team wide'||!Number.isInteger(i)||!pals[i])return true
    const {name,id,cost}=pals[i]
    if(!owned.includes(id)){
      if(save.bank<cost){toast('Earn '+money(cost-save.bank)+' more for '+name+'.');return true}
      save.bank-=cost
      owned.push(id)
      sound('unlock')
    }
    state.active=state.active===id?'':id
    store()
    show(true)
    dialog.querySelector('[data-do="crew-hire:'+i+'"]')?.focus({preventScroll:true})
    toast(name+(state.active?' joined the crew!':' is resting.'))
    return true
  }
  return {show,action,init,event,summary,badge:()=>draw(equipped()?.id||'pip','badge')}
})()
