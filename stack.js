'use strict'
// Food art is shared with the three dishes. Each layer is a damped pendulum,
// driven by the tray below, with a short vertical impulse on landing.
const BiteStack=(()=>{
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),ink='#180f35'
  function oval(c,x,y,w,h,color,line=0,edge=ink,angle=0){
    c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2)
    c.fillStyle=color;c.fill()
    if(line){c.lineWidth=line;c.strokeStyle=edge;c.stroke()}
  }
  function fade(c,y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function sparkle(c,x,y,r){
    c.save();c.translate(x,y);c.scale(r,r)
    c.beginPath()
    c.moveTo(0,-1.25)
    for(const [a,b] of [[.25,-.26],[1,0],[.25,.26],[0,1.25],[-.25,.26],[-1,0],[-.25,-.26]])c.lineTo(a,b)
    c.closePath();c.fillStyle='#fffbd9';c.fill();c.restore()
  }
  function tray(c){
    oval(c,-34,11,21,9,fade(c,0,18,'#c6bcd0','#76678c','#342946'),2.5,ink,-.3)
    oval(c,0,5,42,10,'#5b51a6',3)
    oval(c,0,3,47,10,fade(c,-3,16,'#fef6d7','#d37e36','#ffcb60'),2.8)
    oval(c,0,0,48,11,fade(c,-11,23,'#e8faff','#91acfd','#5a79df','#dffcff'),2.6)
    oval(c,0,0,41,8,fade(c,-8,13,'#5866b5','#c6dfff','#ffffff'),1.3,'#f4f3ff')
    oval(c,15,8,9,.8,'#fff',0,ink,-.075)
  }
  function grip(c){
    oval(c,-33,10,12,7,'#302245',2)
    for(let i=0;i<3;i++){
      const x=-41+i*7,y=5+i*1.5
      oval(c,x,y,4.5,7.5,fade(c,y-6,12,'#9a8da1','#5d526e','#302345'),1.8,ink,.36)
      oval(c,x+1.3,y-4,1.9,.95,'#ccc5d5',0,ink,.3)
    }
  }
  function setting(c){
    c.save()
    c.translate(0,.39)
    // Ceramic plate with a gold foot, fork and teaspoon.
    oval(c,0,.055,.57,.127,'#ffa944',.065)
    oval(c,0,-.01,.62,.124,'#eafaff',.052)
    oval(c,0,-.01,.49,.076,'#a8b7ef')
    c.lineCap='round'
    for(const dir of [-1,1]){
      c.save();c.translate(dir*.39,-.02);c.rotate(dir*.48)
      for(const [width,color] of [[.12,ink],[.065,'#fff7df']]){
        c.beginPath();c.moveTo(0,0);c.lineTo(0,-.36)
        if(dir<0){
          for(const t of [-1,0,1]){
            c.moveTo(0,-.35);c.lineTo(t*.083,-.42);c.lineTo(t*.083,-.56)
          }
        }
        c.strokeStyle=color;c.lineWidth=width;c.stroke()
      }
      if(dir>0)oval(c,0,-.47,.114,.15,'#f4fbff',.049)
      c.restore()
    }
    c.restore()
  }
  return class BiteStack{
    constructor(canvas,load){
      this.canvas=canvas
      this.c=canvas.getContext('2d')
      this.load=load
      this.sprites=new Map()
      this.reset()
    }
    reset(){
      this.layers=[];this.last=undefined;this.sway=0;this.speed=0
      this.bounce=0;this.kick=0;this.age=0;this.spill=0
      this.c.clearRect(0,0,this.canvas.width,this.canvas.height)
    }
    draw(items,time,{lean=0,panic=false,reduce=false,spill=false}={}){
      const c=this.c,canvas=this.canvas,n=items.length
      const {width:w,height:h}=canvas.getBoundingClientRect()
      if(!(w>0&&h>0))return
      const ratio=Math.min(2.5,window.devicePixelRatio||1)
      const W=Math.round(ratio*w),H=Math.round(ratio*h)
      if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
      const scale=Math.min(W/120,H/125),room=H/scale-35
      const dt=this.last===undefined?0:Math.min(.1,Math.abs(time-this.last))
      this.last=time;this.age+=dt
      if(spill&&!reduce)this.spill+=dt
      else this.spill=0
      const layers=this.layers
      for(let i=0;i<n;i++){
        const f=items[i]
        if(layers[i]&&layers[i].food===f.food&&layers[i].tier===f.tier)continue
        if(!this.sprites.has(f.food))this.sprites.set(f.food,this.load('art/loot'+f.food+'.webp'))
        layers[i]={food:f.food,tier:f.tier,img:this.sprites.get(f.food),angle:this.sway,v:0,life:0,hit:false}
      }
      layers.length=n
      const t=this.age
      const swing=clamp(lean,-1,1)
      const target=clamp(swing*.82+Math.sin(3.4*t)*Math.min(n*.06,.42)+(panic?.43*Math.sin(17*t):0),-1,1)
      for(let remain=dt;remain>1e-6;){
        const d=Math.min(remain,1/100)
        remain-=d
        this.speed+=((target-this.sway)*165-this.speed*16)*d
        this.sway+=this.speed*d
        this.kick+=(-this.bounce*340-this.kick*15)*d
        this.bounce+=this.kick*d
        let previous=this.sway
        for(let i=0;i<n;i++){
          const a=layers[i]
          a.life+=d
          if(!a.hit&&a.life>=.14){
            this.kick+=23+20*a.tier
            this.speed+=(i%2?1:-1)*(1.6+a.tier)
            a.hit=true
          }
          const torque=(previous*.57+this.sway*.43-a.angle)*(195-a.tier*18)
          a.v+=(torque-13*a.v)*d
          a.angle=clamp(a.angle+a.v*d,-1.2,1.2)
          previous=a.angle
        }
      }
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H)
      c.save();c.translate(W/2,H-23*scale);c.scale(scale,scale)
      if(!reduce){
        c.translate(0,this.bounce+.95*Math.sin(3*t))
        c.rotate(this.sway*.074+Math.min(.32,this.spill*.93))
      }
      tray(c)
      const density=clamp((n-3)/8,0,1)
      const gap=.74-.39*density
      const weight=a=>a.tier===1?.8:a.tier===3?1.12:1
      const total=layers.reduce((s,a,i)=>s+weight(a)*(i===n-1?1:gap),0)
      const size=Math.min(52,room/Math.max(total,1))
      let base=0
      for(let i=0;i<n;i++){
        const a=layers[i],p=(i+1)/n,sign=i%2?-1:1
        const w=size*weight(a)
        const sway=reduce?0:a.angle
        const spread=sign*(.105+density*.255)*w
        const rise=reduce?0:Math.max(0,1-a.life/.145)
        const fall=clamp(this.spill-(1-p)*.12,0,.9)
        const bounce=reduce?0:Math.sin(35*a.life)*Math.exp(-10*a.life)*.1
        const x=spread+sway*p*(8+Math.min(n,8)*.97)+sign*fall*(83+16*(i%4))
        const y=-base-w*.43-rise*rise*17+fall*(500*fall-64-p*36)
        c.save();c.translate(x,y)
        c.rotate(sign*.077+sway*p*.19+sign*(rise*.57+fall*5.8))
        const k=w*(1-.55*rise)
        c.scale(k*(1-bounce),k*(1+bounce))
        oval(c,0,.36,.43,.106,'#14092973')
        if(a.tier===3)setting(c)
        const img=a.img
        if(img?.complete&&img.naturalWidth){
          const factor=Math.max(img.naturalWidth,img.naturalHeight||img.naturalWidth)
          const vw=img.naturalWidth/factor,vh=(img.naturalHeight||img.naturalWidth)/factor
          c.drawImage(img,-vw/2,.46-vh,vw,vh)
        }else oval(c,0,0,.43,.38,'#ffc739',.05)
        if(a.tier===3&&(!reduce||i===n-1)){
          const shine=reduce?.75:Math.max(0,Math.sin(5*t+i*4))
          if(shine>.02)sparkle(c,.46,-.18,.155*shine)
        }
        c.restore()
        base+=w*gap
      }
      grip(c)
      if(!n&&!reduce)sparkle(c,32,-6,4+1.3*Math.sin(4*t))
      c.restore()
    }
  }
})()
