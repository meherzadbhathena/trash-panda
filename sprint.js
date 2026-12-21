'use strict'
// Chase props are drawn in units of one lane (100), facing the runner.
const SprintProps = (()=>{
  const ink='#190e37',white='#fffbdc',gold='#ffcf34'
  function draw(c,scene){
    c.save()
    c.lineCap='round';c.lineJoin='round'
    function paint(color,w,edge){
      if(color){c.fillStyle=color;c.fill()}
      if(w){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
    }
    function p(color,points,w=3,edge=ink){
      c.beginPath()
      for(let i=0;i<points.length;i++){
        const a=points[i]
        if(!i)c.moveTo(...a)
        else if(a.length===2)c.lineTo(...a)
        else if(a.length===4)c.quadraticCurveTo(...a)
        else c.bezierCurveTo(...a)
      }
      if(color)c.closePath()
      paint(color,w,edge)
    }
    function e(color,x,y,r,h,w=3,edge=ink,rotation=0){
      c.beginPath();c.ellipse(x,y,r,h,rotation,0,Math.PI*2)
      paint(color,w,edge)
    }
    function g(from,to,colors,horizontal=false){
      const grad=horizontal?c.createLinearGradient(from,0,to,0):c.createLinearGradient(0,from,0,to)
      colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v))
      return grad
    }
    function pair(fn){
      c.save();fn();c.scale(-1,1);fn();c.restore()
    }
    scene(p,e,g,pair)
    c.restore()
  }
  function can(c,t){
    draw(c,(p,e,g,pair)=>{
      const metal=g(-34,34,['#5554a3','#c0dcff','#fffefa','#9cc8ed','#6883bc','#514e93','#bbdeff'],true)
      pair(()=>p(metal,[[30,-48],[40,-47],[38,-35],[31,-35]],3))
      p(metal,[[-33,-58],[-26,-7],[-21,3,22,0,26,-7],[33,-58]],3.5)
      p('#47418480',[[-31,-54],[31,-56],[30,-47],[-31,-40]],0)
      for(let x=-2;x<=2;x++){
        p(null,[[x*11,-40],[x*9,-12]],4,'#353464b8')
        p(null,[[x*11+2,-38],[x*9+2,-13]],1.5,'#fffcea')
      }
      p(null,[[-26,-10],[-5,-4,26,-10]],3,ink)
      p(null,[[-26,-7],[0,-1,25,-7]],1.8,'#dcedff')
      e('#34315a',0,-56,34,7)
      c.save();c.translate(-33,-58);c.rotate(-.23+.065*Math.sin(11*t));c.translate(33,0)
      p(metal,[[-9,-8],[-8,-19],[8,-19],[9,-8]])
      p(metal,[[-35,1],[-29,-9],[0,-14,29,-9],[35,1]])
      p(metal,[[-37,0],[-28,-4,26,-4,37,0],[37,5],[-37,5]])
      p(null,[[-23,-6],[-14,-8,3,-8]],2.6,'#fff')
      c.restore()
      p(g(-81,-42,['#fff793','#ffde33','#ff9638']),[[14,-56],[25,-59,23,-74],[31,-73],[29,-60],[47,-53,41,-37],[36,-47,25,-48],[19,-29,8,-35],[14,-39,14,-50],[-4,-45,-10,-58],[1,-55,14,-56]],2.5)
      p(null,[[27,-75],[31,-74]],4,'#81452e')
      p(null,[[25,-64],[24,-54,19,-51]],2,white)
    })
  }
  function cart(c,t){
    draw(c,(p,e,g,pair)=>{
      const steel=g(-53,-14,['#97bfff','#f9ffff','#6d77b6'])
      pair(()=>{
        e('#312848',24,-8,7,8,2.5)
        e('#a8d7ff',24,-8,3,3,0)
        e(white,24+2*Math.sin(t*15),-8+2*Math.cos(t*15),1.5,1.5,0)
      })
      p(null,[[-22,-24],[-31,-17],[33,-17]],8)
      p(null,[[-22,-24],[-31,-17],[33,-17]],3,steel)
      p(g(-82,-34,['#ffe7a4','#ec8738']),[[-29,-40],[-40,-69],[-36,-84,-24,-79,-24,-72],[-15,-46]])
      for(let i=0;i<3;i++)p(null,[[-29+i*2,-73+i*7],[-36+i*2,-68+i*7]],2.6,'#a74424')
      p('#76be1c',[[12,-41],[0,-70,15,-63],[22,-83,30,-72],[44,-76,37,-56],[30,-42]])
      e('#ee4944',-6,-57,14,16)
      p(null,[[-6,-70],[-8,-78,-14,-79]],3.5)
      e('#96e94f',-2,-76,7,4,2,ink,-.54)
      p('#5368a7',[[-39,-54],[-29,-24],[29,-24],[39,-54]])
      for(let i=0;i<3;i++)p(null,[[-34+i*3,-47+i*10],[34-i*3,-47+i*10]],3,steel)
      for(let x=-3;x<=3;x++)p(null,[[x*11,-53],[x*8,-26]],3,steel)
      pair(()=>{p(null,[[28,-25],[41,-57]],7);p(null,[[28,-25],[41,-57]],2.8,steel)})
      p(null,[[-41,-56],[41,-56]],12)
      p(null,[[-41,-56],[41,-56]],7,'#f94051')
      p(null,[[-41,-58],[26,-58]],2,'#ffb18f')
    })
  }
  function dog(c,t,img){
    draw(c,(p,e,g,pair)=>{
      const fur=g(-70,-9,['#ffd86c','#e8781b','#923525'])
      pair(()=>e(fur,23,-10,12,9))
      c.translate(0,Math.sin(t*18)*1.9)
      e('#ec3546',0,-19,28,10);e(gold,0,-12,7,7,2)
      pair(()=>p(g(-74,-24,['#723237','#341339']),[[13,-64],[56,-78,53,-43,39,-30],[23,-18,14,-47]]))
      p(fur,[[-31,-45],[-34,-85,34,-85,31,-45],[50,-6,-50,-6,-31,-45]],3.5)
      p('#fff6cb',[[0,-73],[17,-72,2,-54,16,-38],[-16,-38],[-2,-54,-17,-72,0,-73]],0)
      pair(()=>{
        e(white,14,-48,10,10,2)
        e(ink,11,-47,5,7,0)
        e('#fff',13,-50,1.8,1.8,0)
        p(null,[[5,-52],[24,-60]],5)
      })
      e(ink,0,-29,21,10,2)
      e('#ff6480',0,-24,11,4,0)
      pair(()=>{
        p(white,[[12,-35],[21,-34],[16,-22]],1.7)
        e(g(-42,-25,['#fffbed','#ffdf9f']),10,-35,14,7,2)
      })
      e(ink,0,-40,9,6,1);e('#b9b2d6',-2,-42,4,1.8,0)
      pair(()=>p(white,[[41,-57],[45,-69],[48,-61]],1.4))
    })
  }
  function table(c,t){
    draw(c,(p,e,g,pair)=>{
      pair(()=>{
        p(g(124,146,['#9a3b24','#ffbb5e','#9a3b24'],true),[[127,-40],[133,-2],[148,-2],[142,-41]])
        p(null,[[132,-29],[136,-10]],2,'#ffd39a')
      })
      p(g(-66,-39,['#ffa663','#a12c20']),[[-148,-52],[-140,-37],[140,-37],[148,-52]])
      p('#ffebc4',[[-148,-55],[-130,-68],[130,-68],[148,-55]])
      p(g(-59,-42,['#ff7c70','#e21344','#a71846']),[[-148,-56],[148,-56],[148,-41],[-148,-41]])
      for(let i=-7;i<=7;i++){
        const x=i*20-5
        p('#ffe9b7',[[x-4,-55],[x+5,-55],[x+5,-48],[x-4,-48]],0)
        p('#ffe9b7',[[x+5,-48],[x+14,-48],[x+14,-42],[x+5,-42]],0)
      }
      p(null,[[-144,-55],[144,-55]],2,'#fff')
      for(const x of [-96,0,96]){
        c.save();c.translate(x,0)
        p('#211440',[[-21,-66],[21,-66],[21,-47],[0,-36],[-21,-47]],2.5)
        for(const y of [-64,-54])p(Math.sin(10*t)>0?gold:white,[[-16,y],[0,y+7],[16,y],[16,y+6],[0,y+13],[-16,y+6]],0)
        c.restore()
      }
    })
  }
  function camera(c,t){
    draw(c,(p,e,g,pair)=>{
      const light=g(-60,0,['#fff09499','#ff4c45a8','#ff145259'])
      e('#ff30567d',0,-9,44,8,2.5,'#ff8473')
      p(light,[[5,-51],[-42,-10],[0,1,42,-10],[21,-51]],2,'#ff7274')
      p(null,[[-15,-56],[-15,-77],[-34,-77]],10)
      p(null,[[-15,-56],[-15,-77],[-34,-77]],5,'#979ad6')
      c.translate(0,-59);c.rotate(.16+.09*Math.sin(t*9))
      p(g(-20,15,['#faf9ff','#8c96cc','#555090']),[[-39,-18],[12,-18],[12,15],[-34,15],[-39,6]])
      p(null,[[-32,-10],[-20,-10]],2,white)
      p('#465086',[[11,-18],[29,-14],[29,11],[12,15]])
      e(ink,21,0,15,14);e('#ca1247',21,0,10,10,1.8,'#ff8164')
      e('#fff8ac',21,0,6+Math.sin(18*t),6+Math.sin(18*t),0)
      e('#ff414b',-25,5,4,4,1.4)
    })
  }
  function guard(c,t){
    draw(c,(p,e,g,pair)=>{
      const blue=g(-44,-4,['#7aa7ff','#443c95','#292450'])
      pair(()=>e(ink,13,-6,11,5))
      c.translate(Math.sin(t*11)*1.8,0)
      e(blue,0,-22,32,17)
      p('#daeafa',[[-14,-37],[0,-11],[14,-37]],1.5)
      p('#221746',[[0,-24],[-5,-31],[5,-31],[0,-24],[4,-16],[0,-10],[-4,-16]],1.4)
      p(gold,[[13,-26],[22,-26],[21,-19],[17,-16],[13,-19]],1.4)
      const skin=g(-61,-25,['#ffc482','#d57544'])
      e(skin,0,-49,28,23)
      p(ink,[[-28,-55],[-1,-52],[28,-55],[23,-43],[10,-38,4,-45,2,-51],[-2,-51],[-4,-45,-10,-38,-23,-43]],1)
      pair(()=>p(null,[[10,-46],[16,-51]],2.3,'#8fbbfc'))
      pair(()=>p('#462536',[[0,-42],[13,-44,11,-34,21,-38],[14,-28,3,-32,0,-37]],1.8))
      e('#ee9058',0,-43,7,5,1.5)
      p(blue,[[-26,-58],[-35,-72],[0,-97,35,-72,35,-72],[26,-58]])
      e('#272350',0,-58,30,5,2.6)
      p(gold,[[-8,-76],[8,-76],[7,-68],[0,-63],[-7,-68]],1.8)
      p(null,[[-24,-61],[24,-61]],2,gold)
      c.translate(-32,-23+Math.sin(t*10)*2)
      e(skin,0,0,11,11)
      for(const x of [-8,-2,4,10])e('#ffbb80',x,-9,3.6,x===10?5:8,1.8)
      e(skin,10,1,6,4,1.7,ink,-.46)
    })
  }
  function bin(c,t,layer){
    draw(c,(p,e,g,pair)=>{
      if(layer==='back'){
        pair(()=>e('#433659',29,-5,6,5))
        p(g(-85,-63,['#40ebbc','#15736c']),[[-40,-63],[-44,-84],[44,-84],[40,-63]])
        for(let x=-30;x<=30;x+=12)p(null,[[x,-79],[x,-67]],3,'#137b78')
        p(null,[[-42,-81],[42,-81]],2,'#b8ffef')
        p('#0d1430',[[-47,-53],[-39,-66],[39,-66],[47,-53]],2.5,'#7efee6')
      }else{
        p(g(-55,-8,['#149294','#15ce94','#0e9883','#0d696e']),[[-44,-55],[44,-55],[39,-8],[-39,-8]])
        pair(()=>{
          p(null,[[35,-42],[33,-16]],4,'#086669')
          p(null,[[37,-42],[35,-16]],1.5,'#39f2cc')
        })
        p('#499d97',[[-48,-55],[48,-55],[48,-47],[-48,-47]])
        p(null,[[-45,-53],[46,-53]],2,'#98ffdb')
        c.rotate(-.12)
        p(g(-42,-17,['#fff295','#ffb834']),[[-15,-43],[23,-43],[23,-17],[-15,-17]],2)
        e(ink,4,-27,7,4,0)
        for(let i=-1;i<=1;i++)e(ink,4+6*i,-36+2*Math.abs(i),2.5,3.2,0)
      }
    })
  }
  return {can,cart,dog,table,camera,guard,bin}
})()
// Continuous-time lanes. A dodge changes the collision lane immediately, then
// the runner catches up in a few frames. Tables are the only slide obstacles.
const Sprint=(()=>{
  const clamp=(n,min,max)=>Math.max(min,Math.min(n,max))
  const patterns=[
    ['can','dog','table','cart','table','can'],
    ['can','dog','table','cart','dog','table','can'],
    ['cart','camera','table','dog','can','camera','table','cart'],
    ['can','camera','guard','table','cart','dog','camera','table','guard'],
    ['cart','guard','table','dog','camera','can','table','guard','camera','cart']
  ]
  class Chase{
    constructor(heat=1,random=Math.random){
      this.heat=clamp(Math.round(heat)||1,1,5)
      this.now=this.hits=this.snacks=this.duckUntil=this.next=0
      this.lane=1
      this.value=25+25*this.heat
      this.flash=null
      this.slideAt=-5
      this.arrival=1.72-.075*this.heat
      const list=patterns[this.heat-1]
      let last=1
      const sides=random()<.5?[0,2]:[2,0]
      const pick=arr=>arr[Math.floor(random()*arr.length)]
      this.waves=list.map((type,i)=>{
        // Always at least one safe path requiring at most one lane change per wave.
        const at=1.65+7.35*i/(list.length-1)
        const food=pick([0,1,3,6,7,10,13,14,16,25,28])
        if(type==='table')return {at,type,food,lane:last,blocks:[]}
        let lane=pick([0,1,2].filter(x=>x!==last&&Math.abs(x-last)<=1))
        const double=i>0&&(this.heat===5||this.heat===4&&i%3!==1||this.heat===3&&i%2===1||this.heat===2&&i===4)
        let blocks=double?[0,1,2].filter(x=>x!==lane):[last]
        if(this.heat===1){
          // Each static lane takes at least one hit in addition to the two tables.
          blocks=[[1],[sides[0]],null,[sides[1]],null,[sides[0]]][i]
          lane=[sides[0],1,1,sides[0],sides[0],1][i]
        }
        last=lane
        return {at,type,food,lane,blocks}
      })
    }
    get complete(){return this.hits>=3||this.now>=10}
    get sliding(){return this.duckUntil>this.now}
    get upcoming(){return this.waves[this.next]}
    get bonus(){return this.value*(this.snacks+(this.hits===0?4:2))}
    steer(cmd){
      if(this.complete)return false
      if(cmd==='slide'){
        if(!this.sliding)this.slideAt=this.now
        this.duckUntil=this.now+1.28
        return true
      }
      const n=cmd==='left'?this.lane-1:cmd==='right'?this.lane+1:cmd
      if(n===this.lane||!Number.isInteger(n)||n<0||n>2)return false
      this.lane=n
      return true
    }
    advance(dt,event=()=>{}){
      if(this.complete)return
      const end=Math.min(10,this.now+dt)
      while(this.upcoming&&this.upcoming.at<=end){
        const w=this.upcoming
        this.now=w.at
        this.next++
        const hit=w.type==='table'?!this.sliding:w.blocks.includes(this.lane)
        const got=!hit&&this.lane===w.lane
        this.hits+=+hit;this.snacks+=+got
        w.collected=got
        this.flash={at:this.now,lane:this.lane,hit,got,duck:w.type==='table'}
        event(this.flash)
        if(this.hits>=3)return
      }
      this.now=end
    }
    result(){
      const success=this.now>=10&&this.hits<3
      return {success,bonus:success?this.bonus:0,snacks:this.snacks,hits:this.hits}
    }
  }

  function sprite(c,img,x,y,w,h=w){
    if(!img?.naturalWidth)return
    const k=Math.min(w/img.naturalWidth,h/img.naturalHeight)
    const a=img.naturalWidth*k,b=img.naturalHeight*k
    c.drawImage(img,x-a/2,y-b,a,b)
  }
  function oval(c,x,y,w,h,fill,stroke,weight=2.5,rot=0){
    c.beginPath();c.ellipse(x,y,w,h,rot,0,Math.PI*2)
    c.fillStyle=fill;c.fill()
    if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()}
  }
  function fill(c,colors,x,y,X,Y){
    const g=c.createLinearGradient(x,y,X,Y)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
  }
  function ribbon(c,line,w,color){
    c.lineCap='round';c.lineJoin='round';c.lineWidth=w;c.strokeStyle=color;c.beginPath()
    c.moveTo(...line[0]);for(let i=1;i<line.length;i++)c.lineTo(...line[i])
    c.stroke()
  }
  function label(c,word,x,y,size,color='#fff9cb',tilt=0){
    c.save();c.translate(x,y);c.rotate(tilt);c.lineJoin='round'
    c.font='900 '+size+'px Snack, sans-serif';c.textAlign='center';c.textBaseline='middle'
    c.strokeStyle='#180e33';c.lineWidth=size*.205;c.strokeText(word,0,size*.052)
    c.strokeText(word,0,0);c.fillStyle=color;c.fillText(word,0,0);c.restore()
  }
  function bandit(c,t,hero,hat,duck,lean){
    const shades=[
      ['#ffe3c4','#b8a8cc','#69628a','#312340'],
      ['#ffdf91','#eb9260','#a74e41','#582741'],
      ['#fff','#eef7ff','#9bb8df','#474e86']
    ][hero]||[]
    const ink='#1c1234',dark=shades[3],fur=fill(c,[...shades,'#68bbff'],-32,-85,32,-32)
    const bounce=Math.abs(Math.sin(t*16))
    const step=Math.sin(t*16)
    c.save();c.scale(1-duck*.08,1-duck*.65);c.rotate(lean*.25)
    c.translate(0,-bounce*4*(1-duck))
    // Alternating footfalls, counter-swinging arms and a segmented ringtail.
    for(const side of [-1,1]){
      const foot=side*step
      oval(c,12*side,-14-foot*5,10,12,dark,ink,3,-side*.18)
      if(foot>.04){
        oval(c,side*12,-13-foot*3,5,4,'#ff9894')
        for(let i=-1;i<=1;i++)oval(c,side*12+i*4,-18-foot*3,1.7,2,'#ffaea1')
      }
      const x=side*(25+5*foot),y=-34+foot*12
      ribbon(c,[[side*12,-40],[x,y]],17,ink)
      ribbon(c,[[side*12,-40],[x,y]],12,fur)
      oval(c,x,y,7.6,8,dark,ink,2)
    }
    oval(c,0,-33,21,20,fur,ink,3)
    // Ears frame the head and stay above the red scarf during every stride.
    c.save();c.translate(step*1.5,0);c.rotate(.04*step)
    for(const side of [-1,1]){
      oval(c,side*23,-79,10,16,fur,ink,3,side*.68)
      oval(c,side*23,-79,6,12,dark,shades[0],2,side*.68)
    }
    oval(c,0,-64,32,24,fur,ink,3)
    for(const side of [-1,1]){
      oval(c,side*26,-58,8,11,shades[1],ink,2,side*1.15)
      oval(c,side*21,-62,8,12,shades[1])
    }
    oval(c,0,-44,21,6,'#d6173e',ink,2)
    ribbon(c,[[9,-43],[22,-37],[32,-41+step*3]],6,'#fe3345')
    ribbon(c,[[-17,-46],[-1,-43],[17,-45]],3,'#ff7359')
    if(hat)sprite(c,hat,0,-76,57,46)
    c.restore()
    for(let i=0;i<2;i++){
      for(let k=0;k<=15;k++){
        const u=k/15
        const x=6-39*u+step*9*u,y=-21+17*Math.sin(u*Math.PI)-14*u
        const r=6+5*Math.sin(u*Math.PI*.8)
        oval(c,x,y,r+(!i?2.4:0),r+(!i?2.4:0),!i?ink:(Math.floor(k/3)%2?dark:shades[1]))
        if(i)oval(c,x-.3*r,y-.48*r,r*.44,r*.3,'#fffffc30')
      }
    }
    c.restore()
  }
  // Project lanes from the horizon through the raccoon's footsteps. Every item
  // is evaluated against exactly the same clock as the collision engine.
  function paint(c,width,h,g,look){
    const {assets:A,runner,reduce}=look
    const W=width/2,H=h*.385,Y=h*.797
    const span=Math.min(width*.303,h*.27)
    const unit=Math.min(span*.79,h*.158)
    const time=g.now, t=reduce?0:time
    const run=look.finale||0
    const won=g.complete&&g.hits<3
    const f=g.flash,dt=f?time-f.at+run*1.1:9
    c.clearRect(0,0,width,h)
    c.save()
    if(f?.hit&&dt<.26&&!reduce)c.translate(Math.sin(dt*100)*unit*.056*(1-dt/.26),0)
    c.translate(W,0)
    const X=(lane,z)=>(lane-1)*span*(.18+.82*z),y=z=>H+z*(Y-H)
    const road=fill(c,['#0b00300a','#0b00304f','#140b37d9'],0,H,0,h)
    c.fillStyle=road;c.fillRect(-W,H,width,h-H)
    for(const lane of [-.5,.5,1.5,2.5]){
      const side=lane<0||lane>2
      ribbon(c,[[X(lane,0),H],[X(lane,1.55),y(1.55)]],side?3:1,side?'#9aeaff7a':'#cee4ff52')
      for(let i=0;i<9;i++){
        const p=(i+t*5.7)%9/9,z=1.55*p*p
        ribbon(c,[[X(lane,z),y(z)],[X(lane,z+.08*z+.009),y(z+.08*z+.009)]],1+3*z,side?'#79fffa':'#fff8c9be')
      }
    }
    if(!reduce)for(let k=0;k<16;k++){
      const lane=(k%2?1:-1)*(1.6+.25*(k%5))+1
      const z=((k*.27+t*.58)%1)**2*1.65
      ribbon(c,[[X(lane,z),y(z)],[X(lane,z+.1),y(z+.1)]],1.2+z,k%3?'#fffffd49':'#ffc0538c')
    }
    const hero=unit*.99
    let lane=runner
    if(won)lane+=(1-runner)*Math.min(1,run*3)
    const x=X(lane,1)
    if(!won)oval(c,x,Y,hero*.46,hero*.1,'#130d3999','#56f4ff',2.4)
    const active=g.upcoming
    const slideNow=active?.type==='table'&&active.at-time<=1.18
    if(active&&active.at-time<1.22){
      for(const i of active.blocks){
        const z=.91,dx=X(i,z)
        oval(c,dx,y(z),span*.38,unit*.134,'#ff386aaa','#ff8a8e',2.3)
        for(const s of [-1,1])ribbon(c,[[dx+unit*.10,y(z)+s*unit*.043],[dx-unit*.10,y(z)-s*unit*.043]],unit*.035,'#ffe9d0')
      }
    }
    function wave(item){
      const p=1-(item.at-time)/g.arrival
      if(p<0||p>1.22)return
      const z=p*(.34+.66*p)
      const size=unit*(.20+.8*z)
      const b=y(z)
      c.save();c.globalAlpha=clamp(p*8,0,1)*clamp((1.22-p)*6,0,1)
      if(item.type==='table'){
        c.save();c.translate(0,b);c.scale(span*(.18+.82*z)/100,size/100)
        SprintProps.table(c,t);c.restore()
      }
      for(const i of item.blocks){
        const a=X(i,z)
        oval(c,a,b,size*.43,size*.109,'#31032c88','#ff5564',size*.055)
        c.save();c.translate(a,b);c.scale(size/100,size/100)
        SprintProps[item.type](c,t,A.dog);c.restore()
      }
      if(!item.collected&&p<=1.01){
        const a=X(item.lane,z),scale=size*(item.type==='table'?.4:.64)
        const center=b-scale*(item.type==='table'?.45:.69)-Math.sin(6*t)*scale*.067
        oval(c,a,b,scale*.6,scale*.145,'#ffe3656a')
        oval(c,a,center,scale*.575,scale*.575,'#ffd6446e','#ffe74c',scale*.062)
        sprite(c,A['snack'+item.food],a,center+scale*.45,scale*.95)
        for(let j=0;j<2;j++){
          const dx=a+scale*(j?.495:-.52),dy=center+scale*(j?.26:-.35)
          oval(c,dx,dy,.03*scale,.145*scale,'#fffada')
          oval(c,dx,dy,.12*scale,.03*scale,'#fffada')
        }
      }
      c.restore()
    }
    for(let i=g.waves.length-1;i>=0;i--)if(g.waves[i].at>time)wave(g.waves[i])
    const dumpster=won||time>9.17
    const binZ=won?.80:clamp((time-9.17)/.83,0,1)*.8
    function bin(layer){
      c.save();c.translate(0,y(binZ));c.scale(unit*(.29+1.29*binZ)/100,unit*(.29+1.29*binZ)/100)
      SprintProps.bin(c,t,layer);c.restore()
    }
    if(dumpster)bin('back')
    if(!reduce&&!g.complete){
      for(let i=0;i<6;i++){
        const p=(t*3.5+i*.195)%1
        oval(c,x+hero*(i%2?1:-1)*(.13+p*.3),Y+hero*(.18*p-.08*Math.sin(p*3.14)),hero*.066*(1-p),hero*.038*(1-p),'#fff7cfb3')
      }
    }
    const dive=Math.min(1,run*1.6)
    if(!won||dive<1){
      c.save();c.translate(x,Y-(won?(Y-y(binZ)+unit*.23)*dive+unit*1.04*Math.sin(dive*Math.PI):0))
      c.scale(hero/100,hero/100)
      if((!won&&g.complete)||(f?.hit&&dt<.41)){
        sprite(c,A.panic,0,0,103)
      }else{
        if(won){c.rotate(dive*3.1);c.scale(1-dive*.34,1-dive*.34);c.translate(0,47*dive)}
        const duck=g.sliding&&!won?clamp(Math.min(time-g.slideAt,g.duckUntil-time)*13,0,1):0
        bandit(c,t,look.hero,A.hat,duck,runner-g.lane)
      }
      c.restore()
    }
    if(dumpster)bin('front')
    for(let i=g.waves.length-1;i>=0;i--)if(g.waves[i].at<=time&&g.waves[i].at>time-.45)wave(g.waves[i])
    if(f&&dt<.56){
      c.save();const a=X(f.lane,1),p=dt/.56
      c.globalAlpha=1-p*p
      if(!reduce)for(let k=0;k<12;k++){
        const angle=k*Math.PI/6
        oval(c,a+Math.sin(angle)*unit*(.21+p*.52),Y-unit*(.64+Math.cos(angle)*p*.64),unit*.028,unit*.048,k%2?'#fffadc':f.hit?'#ff5574':'#ffd224',null,0,angle)
      }
      label(c,f.hit?'OUCH!':f.got?'+$'+g.value:f.duck?'SLICK!':'CLEAR!',a,Y-unit*(1.16+.38*p),Math.min(span*.336,h*.046),f.hit?'#ff8296':f.got?'#ffdd3a':'#66ffdd',-.085)
      c.restore()
    }
    if(won&&run>.47)label(c,g.hits?'ESCAPED!':'FLAWLESS!',0,H+h*.1,Math.min(width*.106,h*.076),'#ffeb47',-.078)
    c.restore()
    return slideNow
  }
  let live=null
  function start({level=0,hero=0,hat='',heat=1,haul=0,practice=false,done,cancel}){
    if(live)live.close()
    const root=document.getElementById('sprint')
    const g=new Chase(heat)
    const cue=name=>SFX.play(name)
    const amount=n=>'$'+n.toLocaleString('en-US')
    const assets={panic:preload(portraitSrc(hero,1))}
    if(hat)assets.hat=preload('art/'+hat+'.webp')
    g.waves.forEach(w=>{assets['snack'+w.food]=preload(lootSrc(w.food))})
    const look={hero,assets,runner:1,reduce:matchMedia('(prefers-reduced-motion:reduce)').matches,finale:0}
    const heart='<svg viewBox="0 0 38 36" aria-hidden="true"><path fill="currentColor" stroke="#200b32" stroke-width="3" d="M19 34C14 29 2 21 2 12C2 2 13-1 19 7C25-1 36 2 36 12C36 21 24 29 19 34Z"/><path d="M7 13Q7 8 12 8" fill="none" stroke="#fffc" stroke-width="3" stroke-linecap="round"/></svg>'
    const tip=(dir)=>'<svg viewBox="0 0 32 32" aria-hidden="true" style="transform:rotate('+dir+'deg)"><path d="M10 5L22 16L10 27" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'
    const goButton=(cmd,contents,aria='',cls='action')=>'<button data-sprint="'+cmd+'" class="'+cls+'"'+(aria?' aria-label="'+aria+'"':'')+'>'+contents+'</button>'
    root.innerHTML='<div class="sp-view"><canvas class="sp-road" aria-label="Three lanes. Move to the snacks and slide under tables."></canvas>'+
      '<div class="sp-mirror"><img src="'+cookSrc(level,2)+'" alt="Chef '+venues[level].chef+' in pursuit"></div>'+
      '<div class="sp-hud"><div class="sp-lives">'+heart.repeat(3)+'</div><div class="sp-clock">'+icon('clock')+'<b>10.0</b></div>'+
      '<div class="sp-points">'+icon('cash')+'<b>$0</b></div>'+goButton('pause',icon('break'),'Pause chase','orb')+'</div>'+
      '<div class="sp-cue" role="status"></div>'+
      '<div class="sp-controls">'+goButton('left',tip(180),'Move left')+goButton('slide',tip(90)+'Slide','Slide under table')+goButton('right',tip(0),'Move right')+'</div></div>'+
      '<div class="sp-shade"><div class="sp-ready" role="dialog" aria-labelledby="sp-title">'+
      '<div class="sp-duo"><img src="'+cookSrc(level,2)+'" alt=""><img src="art/escape.webp" alt=""></div>'+
      '<div class="sp-card"><h2 id="sp-title">The Great Escape</h2><p class="sp-stake"></p>'+
      '<div class="sp-guide"><div><i>'+tip(180)+tip(0)+'</i><p><b>Swipe to dodge.</b> Aim for snacks worth '+amount(g.value)+' each.</p></div>'+
      '<div><i>'+tip(90)+'</i><p><b>Slide under tables.</b> Swipe down or tap Slide.</p></div></div>'+
      goButton('go','Run!')+'<p class="sp-note">Tap a lane or use the arrow keys</p>'+
      goButton('quit','End run','','link')+'</div></div></div>'
    const q=s=>root.querySelector(s)
    const shade=q('.sp-shade'),title=q('#sp-title'),go=q('[data-sprint="go"]'),quit=q('[data-sprint="quit"]')
    const lives=q('.sp-lives'),clock=q('.sp-clock b'),points=q('.sp-points b'),mirror=q('.sp-mirror img'),hint=q('.sp-cue')
    const controls=q('.sp-controls'),slideBtn=q('[data-sprint="slide"]'),pauseBtn=q('[data-sprint="pause"]')
    const canvas=q('.sp-road'),c=canvas.getContext('2d')
    let state='ready',last=0,raf=0,drag=null,w=0,h=0,notified=-1
    root.hidden=false;root.setAttribute('aria-label','The Great Escape')
    function draw(){
      const slideNow=paint(c,w,h,g,look)
      const remaining=(Math.ceil((10-g.now)*10)/10).toFixed(1)
      if(clock.textContent!==remaining)clock.textContent=remaining
      if(points.dataset.count!==String(g.snacks)){
        points.dataset.count=g.snacks;points.textContent=amount(g.snacks*g.value)
      }
      if(lives.dataset.lost!==String(g.hits)){
        lives.dataset.lost=g.hits
        if(g.hits&&!look.reduce)lives.animate([{scale:1},{scale:1.16},{scale:1}],{duration:280})
        lives.setAttribute('aria-label',(3-g.hits)+' lives left')
      }
      if(!look.reduce)mirror.style.transform='translate('+((look.runner-1)*10)+'%,'+(Math.sin(g.now*22)*2)+'%) scale('+(1+g.hits*.12)+')'
      const wave=g.upcoming
      const imminent=wave&&wave.at-g.now<=1.15
      if(slideNow&&notified!==g.next){cue('warn');notified=g.next}
      const cueText=g.complete?g.hits>=3?'Caught!':'':!wave?'Dive!':slideNow?(g.duckUntil>wave.at?'Low!':'Slide!'):
        imminent&&wave.blocks.includes(g.lane)?'Dodge!':g.now<.55?'Go!':''
      if(hint.textContent!==cueText)hint.textContent=cueText
      hint.classList.toggle('sp-duck',slideNow)
      slideBtn.classList.toggle('sp-lit',slideNow&&g.duckUntil<=wave.at)
    }
    function resize(){
      const bounds=canvas.getBoundingClientRect()
      w=bounds.width||innerWidth;h=bounds.height||innerHeight
      const ratio=Math.min(window.devicePixelRatio||1,2)
      canvas.width=Math.ceil(w*ratio);canvas.height=Math.ceil(h*ratio)
      c.setTransform(ratio,0,0,ratio,0,0);draw()
    }
    function screen(next){
      state=next;drag=null
      const start=state==='ready',play=state==='run'
      shade.hidden=play;controls.hidden=pauseBtn.hidden=!play
      if(play)return
      title.textContent=start?'The Great Escape':'Chase paused'
      go.textContent=start?'Run! · 10s':'Resume'
      quit.hidden=start&&!practice
      quit.textContent=practice?'End practice':'Give up '+amount(haul)
      q('.sp-note').textContent=start?'Tap a lane or use the arrow keys':Math.ceil(10-g.now)+' seconds to safety'
      q('.sp-stake').textContent=(practice?'Practice':'Lose '+amount(haul)+' if caught')+' · '+(3-g.hits)+' '+(g.hits===2?'heart':'hearts')
      q('.sp-duo').hidden=!start
      go.focus({preventScroll:true})
    }
    function run(){
      if(state!=='ready'&&state!=='pause')return
      SFX.unlock();SFX.scene?.('sprint');cue('go')
      screen('run');last=performance.now()
      raf=requestAnimationFrame(frame)
    }
    function pause(){
      if(state!=='run'||g.complete)return
      cancelAnimationFrame(raf)
      screen('pause');SFX.scene?.('pause')
    }
    function close(){
      if(state==='closed')return
      cancelAnimationFrame(raf)
      for(const [el,key,fn] of events)el.removeEventListener?.(key,fn)
      live=null;state='closed';root.hidden=true;root.innerHTML=''
    }
    function frame(){
      if(state!=='run')return
      const now=performance.now(),dt=Math.max(0,(now-last)/1000)
      last=now
      if(!g.complete){
        if(dt>.55){pause();return}
        g.advance(dt,evt=>cue(evt.hit?'hit':evt.got?'snack':'swipe'))
        look.runner+=(g.lane-look.runner)*(look.reduce?1:1-Math.exp(-dt*24))
        if(g.complete){
          controls.hidden=pauseBtn.hidden=true
          cue(g.hits===3?'caught':'dive')
        }
      }else{
        look.finale+=dt/(g.hits===3?.52:1.12)
        if(look.finale>=1){close();done(g.result());return}
      }
      draw()
      raf=requestAnimationFrame(frame)
    }
    function act(cmd){
      if(cmd==='go')return run()
      if(cmd==='pause')return pause()
      if(cmd==='quit'&&(state==='pause'||state==='ready'&&practice)){close();cancel();return}
      if(state==='run'&&!g.complete&&g.steer(cmd))cue(cmd==='slide'?'slide':'dodge')
    }
    function onkey(e){
      const cmd=({ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyS:'slide',ArrowDown:'slide',Space:'slide'})[e.code]
      if(state==='closed')return
      if(e.key==='Escape'||e.code==='Escape'){
        e.preventDefault()
        if(!e.repeat){if(state==='pause')run();else if(state==='ready'&&practice)act('quit');else pause()}
      }else if(state==='run'&&cmd){
        e.preventDefault()
        if(!e.repeat)act(cmd)
      }else if(state!=='run'&&(e.code==='Space'||e.code==='Enter')&&e.target!==quit){
        e.preventDefault()
        if(!e.repeat)run()
      }
    }
    function touch(e){
      if(state!=='run'||g.complete||drag||e.button!==0||!e.isPrimary)return
      drag={x:e.clientX,y:e.clientY,id:e.pointerId}
      e.preventDefault()
      try{canvas.setPointerCapture(e.pointerId)}catch{}
    }
    function move(e){
      if(!drag||e.pointerId!==drag.id)return
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y
      if(Math.max(Math.abs(dx),Math.abs(dy))<Math.min(26,w*.055))return
      if(dy>Math.abs(dx))act('slide')
      else if(Math.abs(dx)>Math.abs(dy))act(dx>0?'right':'left')
      drag=null
    }
    function up(e){
      if(!drag||e.pointerId!==drag.id)return
      move(e)
      if(!drag)return
      const box=canvas.getBoundingClientRect()
      const x=e.clientX-(box.left??box.x??0)-w*.5
      const z=clamp((e.clientY-(box.top??box.y??0)-h*.385)/(h*.412),.30,1)
      const mid=Math.min(w*.303,h*.27)*(.18+.82*z)/2
      act(x<-mid?0:x>mid?2:1)
      drag=null
    }
    const events=[
      [window,'resize',resize],[window,'blur',pause],[document,'visibilitychange',()=>{if(document.hidden)pause()}],
      [document,'keydown',onkey],[root,'click',e=>{const b=e.target.closest('[data-sprint]');if(b)act(b.dataset.sprint)}],
      [canvas,'pointerdown',touch],[canvas,'pointermove',move],[canvas,'pointerup',up],
      [canvas,'pointercancel',()=>{drag=null}],[canvas,'lostpointercapture',()=>{drag=null}]
    ]
    for(const [el,key,fn] of events)el.addEventListener(key,fn)
    live={close}
    resize();screen('ready')
  }
  if(typeof module!=='undefined')module.exports={Chase,paint}
  return {start}
})()
