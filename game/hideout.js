'use strict'
// One slot per category. Previewing a decoration never changes the saved room.
const Hideout=(()=>{
  const slots=['Toys','Pals','Lights','Skills']
  const items=[
    ['noodles','Noodle cart',0],['arcade','Arcade',350],['tub','Hot tub',900],
    ['pup','Pickles',0],['buddy','Cinnamon',200],['frost','Frost',600],
    ['stars','Starlight',0],['lantern','Lanterns',100],['hearts','Hearts',450]
  ]
  const slot=i=>Math.floor(i/3)
  const old=save.room||{}
  const owned=cleanIDs(old.owned,key=>items.some(([name,,price])=>name===key&&price>0))
  const have=([key,,cost])=>!cost||owned.includes(key)
  const state=save.room={owned,equipped:[0,1,2].map(n=>{
    const key=old.equipped?.[n]
    if(key==='')return ''
    return items.some((item,i)=>slot(i)===n&&item[0]===key&&have(item))?key:items[3*n][0]
  })}
  let page=0,selected=-1
  const equipped=i=>state.equipped[slot(i)]===items[i][0]
  const picture=key=>art('art/'+key+'.webp')
  const svg=(bounds,body)=>'<svg viewBox="0 0 '+bounds+'" aria-hidden="true" fill="none" stroke="#1a1138" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>'
  const paint=(id,c1,c2,c3)=>'<linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+c1+'"/><stop offset=".5" stop-color="'+c2+'"/><stop offset="1" stop-color="'+c3+'"/></linearGradient>'
  const shadow='<ellipse cx="60" cy="119" rx="57" ry="10" stroke="none" fill="#17092399"/>'
  function furniture(key,prefix){
    const tint=id=>'url(#'+prefix+id+')'
    const colors='<defs>'+paint(prefix+'gold','#fff6a0','#ffbe25','#ed6913')+
      paint(prefix+'red','#ffac82','#fd4663','#a1105a')+
      paint(prefix+'blue','#7ffbff','#258bed','#4440bd')+
      paint(prefix+'wood','#ffc163','#b65021','#652038')+
      paint(prefix+'purple','#9c7cfa','#6946bf','#36217c')+'</defs>'
    if(key==='arcade')return svg('120 130',colors+shadow+`
      <path fill="#2a1457" d="M21 11 82 3 99 10 105 115 85 125 23 116Z"/>
      <path fill="${tint('purple')}" d="m82 5 18 6-1 29 7 24v15l-6 6 1 30-18 9Z"/>
      <path fill="${tint('blue')}" d="M15 5h70l-4 25 6 30 6 10-4 11v40H16V81l-6-11 8-12 3-27Z"/>
      <path fill="${tint('red')}" d="M14 4h73l-3 23H18Z"/>
      <path stroke="#ffdb88" d="M23 16h11m33 0h12"/>
      <path fill="#ffe478" d="m50 5 3 7 9 1-7 5 2 7-7-4-7 4 2-7-6-5 8-1Z"/>
      <path fill="#190e47" d="M25 30h50l6 30H19Z"/>
      <g fill="#59fff2" stroke="none" class="h-pixels"><path d="M35 41h4v-4h5v4h4v8h-4v-4h-5v4h-4Zm20 0h4v-4h5v4h4v8h-4v-4h-5v4h-4Z"/><rect x="46" y="53" width="11" height="3"/></g>
      <path fill="${tint('gold')}" d="M17 59h68l8 11H9Z"/><path d="M32 65V55"/>
      <circle cx="32" cy="55" r="6" fill="${tint('red')}"/><path stroke="#ac193b" stroke-width="5" d="M61 65h4m8 0h3"/>
      <path fill="${tint('purple')}" d="M20 81h64v35H20Z"/>
      <rect x="37" y="85" width="28" height="26" rx="4" fill="#302367"/>
      <path stroke="#ff7576" d="M45 92v6m11-6v6"/>
      <path stroke="#bfb7ff" stroke-width="2" d="M29 77h49m14-53v14l4 15"/>
    `)
    if(key==='tub')return svg('120 130',colors+shadow+`
      <path fill="${tint('wood')}" d="M5 69q51-18 109 0l-7 39c-4 23-89 23-95 0Z"/>
      <path stroke="#5f2237" stroke-width="2" d="m19 77 3 38m13-27 2 33m15-30v33m17-33v33m17-35-1 31m16-39-4 34"/>
      <path d="M11 96q51 25 99 0" stroke-width="9"/><path d="M11 96q51 25 99 0" stroke-width="5" stroke="#f8aa38"/>
      <ellipse cx="60" cy="71" rx="56" ry="19" fill="${tint('gold')}"/>
      <ellipse cx="60" cy="69" rx="49" ry="14" fill="${tint('blue')}"/>
      <g class="h-steam" stroke-width="3" stroke="#f7ffff" opacity=".77"><path d="M30 40q-6-6 0-12t0-12m15 19q-7-7 0-13t0-12m41 31q-6-6 0-12t0-12"/></g>
      <path fill="${tint('gold')}" d="M67 47C58 30 87 30 85 47q2 8-10 9c5 22-44 20-33-7q10 9 25 3Z"/>
      <path fill="#ff8750" stroke-width="2" d="m83 45 8 5-9 1"/><circle cx="78" cy="44" r="2.4" fill="#231144" stroke="none"/>
      <g stroke="#dbffff" fill="#baffff99" stroke-width="2"><circle cx="35" cy="61" r="5"/><circle cx="27" cy="69" r="6"/><circle cx="16" cy="58" r="4"/><circle cx="24" cy="51" r="2"/>
        <circle cx="84" cy="72" r="8"/><circle cx="97" cy="65" r="6"/><circle cx="61" cy="77" r="4"/></g>
    `)
    return svg('120 130',colors+shadow+`
      <path fill="${tint('wood')}" d="M14 33h7v53h-7Zm83 0h7v53h-7ZM8 77h103v35H8Z"/>
      <g fill="${tint('gold')}"><circle cx="24" cy="114" r="12"/><circle cx="94" cy="114" r="12"/><path d="M4 76h111v9H4Z"/></g>
      <g fill="#742335"><circle cx="24" cy="114" r="4"/><circle cx="94" cy="114" r="4"/></g>
      <rect x="39" y="89" width="40" height="20" rx="5" fill="${tint('red')}"/>
      <path stroke="#ffe378" stroke-width="4" d="M47 96h23m-18 6h14"/>
      <path fill="${tint('red')}" d="M5 25 17 8h87l11 17v10q-9 16-18 0-9 16-18 0-9 16-18 0-9 16-18 0-10 16-19 0-11 16-19 0Z"/>
      <path fill="#fff1b3" d="M24 35v-9l9-18h14l-4 18v9q-10 16-19 0Zm37 0V8h15l3 18v9q-9 16-18 0Zm36 0v-9L91 8h13l11 17v10q-9 16-18 0Z"/>
      <path d="M5 26h110M66 65l16-22m-10 22 17-18"/>
      <ellipse cx="56" cy="61" rx="21" ry="8" fill="${tint('gold')}"/><path d="M38 58q7-13 14-2t14-1" fill="none" stroke="#fff196" stroke-width="4"/>
      <path fill="${tint('blue')}" d="M33 60q22 6 46 0-6 20-23 16-17 4-23-16Z"/>
      <path stroke="#bbfaff" stroke-width="2" d="M40 66q16 4 32 0"/>
    `)
  }
  function lamps(key,small=false){
    const w=small?120:440,n=small?3:11,step=w/n,h=small?82:21
    let cord='M0 0',garland=''
    for(let i=0;i<n;i++){
      const x=step*(i+.5),y=(1-Math.pow(2*x/w-1,2))*h+7
      const hue=key==='stars'?(i%2?'#64f9ff':'#ffe54d'):key==='hearts'?'#ff538e':'#ff7144'
      cord+='L'+x+' '+y
      const shape=key==='stars'
        ?'<path d="m0 0 4 9 10 1-8 7 2 10-8-5-9 5 2-10-8-7 11-1Z"/>'
        :key==='hearts'
        ?'<path d="M0 27C-32 5-8-6 0 6 8-6 32 5 0 27Z"/>'
        :'<rect x="-12" y="3" width="24" height="29" rx="10"/><path d="M-8 2H8M-8 33H8M0 33v6" stroke="#ffda77"/><path stroke-width="1.6" stroke="#ffd06a" d="M-11 11h22m-22 6h22m-22 6h22"/>'
      garland+='<g transform="translate('+x+' '+y+')" fill="'+hue+'" stroke-width="2.2"><path d="M0 0v5"/><g class="h-glow" style="--lamp:'+hue+';animation-delay:-'+i*.35+'s" transform="translate(0 4)">'+shape+'<circle cx="-5" cy="8" r="2.5" fill="#fff9d7" stroke="none"/></g></g>'
    }
    return svg(w+' '+(small?130:78),'<path d="'+cord+'L'+w+' 0"/>'+garland)
  }
  function display(key,small=false){
    if(key==='pup')return picture('i-dog')
    if(key==='buddy'||key==='frost')return art(portraitSrc(key==='frost'?2:1,3))
    if(['stars','hearts','lantern'].includes(key))return lamps(key,small)
    return furniture(key,small?'h-card-'+key:'h-scene')
  }
  function scene(){
    const show=state.equipped.slice()
    if(selected>=0)show[page]=items[selected][0]
    const [toy,friend,lights]=show
    const label=show.filter(Boolean).map(key=>items.find(it=>it[0]===key)[1])
    const name=dens[save.den].name
    const panda=art(portraitSrc(save.hero,3))+(save.hat?'<img class="hat" data-hat="'+save.hat+'" src="art/'+save.hat+'.webp" alt="">':'')
    return '<div class="h-scene" role="img" aria-label="'+[name,...label].join(', ')+'">'+
      picture('den'+save.den)+(lights?'<div class="h-lights">'+display(lights)+'</div>':'')+
      '<div class="h-deck"></div>'+
      (toy?'<div class="h-toy">'+display(toy)+'</div>':'')+
      '<div class="h-resident wearer">'+panda+'</div>'+
      (friend?'<div class="h-friend h-'+friend+'">'+display(friend)+'</div>':'')+
      '<div class="h-rail"></div></div>'
  }
  function decor(){
    const cards=items.map((item,i)=>{
      if(slot(i)!==page)return ''
      const [key,label,cost]=item
      const status=equipped(i)?'Placed':have(item)?'Owned':money(cost)
      return button('room-pick:'+i,'<span>'+display(key,true)+'</span><b>'+label+'</b><small>'+status+'</small>',
        'h-card'+(equipped(i)?' h-placed':''),'aria-pressed="'+(selected===i)+'" aria-label="Preview '+label+', '+status+'"')
    }).join('')
    const item=items[selected]
    let controls='<p class="h-hint">Tap an item to preview it in your hideout.</p>'
    if(item){
      const [,label,cost]=item
      const active=equipped(selected),own=have(item)
      const desc=active?'In your hideout':own?'Preview':'Preview · '+money(cost)
      const buy=active?'Put away':own?'Place':'Buy &amp; place'
      controls='<div class="h-confirm"><div><b>'+label+'</b><small>'+desc+'</small></div>'+
        button('room-apply:'+selected,buy,'rw-pay'+(!own&&save.bank<cost?' rw-short':''))+'</div>'
    }
    return '<div class="h-cards">'+cards+'</div><div class="h-actions" aria-live="polite">'+controls+'</div>'
  }
  function show(retain=false){
    if(!retain){page=0;selected=-1}
    const next=dens[save.den+1]
    const header='<div class="h-info"><div><b>'+dens[save.den].name+(save.den?' · +'+(save.den*5)+'%':'')+'</b><small>'+
      (next?next.name+' · +'+(save.den+1)*5+'% payout':'Maximum payout bonus')+'</small></div>'+
      (next?button('upgrade','Build '+money(next.cost),'rw-pay'+(next.cost>save.bank?' rw-short':'')):'')+'</div>'
    const tabs=slots.map((label,i)=>button('room-page:'+i,label,'tab','aria-pressed="'+(page===i)+'"')).join('')
    openPanel('den workshop wide','Hideout',bankLine()+'<div class="h-layout"><div>'+scene()+header+
      '</div><div><div class="h-tabs">'+tabs+'</div>'+(page===3?Rewards.den():decor())+'</div></div>',true,retain)
    // Preserve a useful keyboard position as openPanel rebuilds the dialog.
    if(retain&&typeof dialog!=='undefined'){
      const target=selected>=0?'room-apply:'+selected:'room-page:'+page
      dialog.querySelector('[data-do="'+target+'"]')?.focus({preventScroll:true})
    }
  }
  function apply(i){
    const item=items[i]
    if(!item||selected!==i||slot(i)!==page)return
    const [key,label,cost]=item
    const active=equipped(i)
    if(!have(item)){
      if(cost>save.bank)return toast('Earn '+money(cost-save.bank)+' more for '+label+'.')
      save.bank-=cost
      owned.push(key)
    }
    state.equipped[page]=active?'':key
    selected=-1
    store();show(true)
    if(!active)sound('unlock')
    toast(label+(active?' put away.':' placed!'))
  }
  function action(act,i){
    if(act==='room-page'&&slots[i]){
      page=i;selected=-1;show(true)
    }else if(act==='room-pick'&&items[i]&&slot(i)===page){
      selected=selected===i?-1:i
      show(true)
    }else if(act==='room-apply')apply(i)
    else return false
    return true
  }
  return {show,action}
})()
