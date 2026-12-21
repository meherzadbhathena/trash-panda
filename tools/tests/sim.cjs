'use strict'
// Unit-test fixture for the actual game JavaScript. No renderer, network, real
// filesystem writes, browser, audio, cookies or hardware APIs are available.
const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs'), path=require('node:path')
const root=path.resolve(__dirname,'../../game')
const noop=()=>{},flush=()=>new Promise(r=>setImmediate(r))
const camel=s=>s.replace(/-([a-z])/g,(_,a)=>a.toUpperCase())
const attr=s=>Object.fromEntries([...s.matchAll(/([^\s="'>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)].map(m=>[m[1],m[2]??m[3]??m[4]??'']))
function sim({base=process.env.GAME_ROOT||root,filename='index.html',frameMs=40,w=390,h=844,save,saveData=new Map(),random=.6,reduce=false,
  protocol='file:',hash='',extras={},noSave=false,epoch=Date.UTC(2026,11,21,16),overrides={}}={}){
  const read=name=>fs.readFileSync(path.resolve(base,name.replace(/^\//,'').split(/[?#]/)[0]),'utf8')
  const page=read(filename),docScripts=[...page.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
  const scripts=docScripts.flatMap(([,meta,inline])=>{
    const attrs=attr(meta)
    if(attrs.type&&!['text/javascript','application/javascript'].includes(attrs.type))return []
    const file=(attrs.src||attrs['data-game']||'inline').split(/[?#]/)[0]
    return [[file,overrides[file]??(attrs.src?read(attrs.src):inline)]]
  })
  if(save){
    const storage=scripts.find(([n])=>n==='journal.js')?.[1].match(/storage\s*=\s*['"]([^'"]+)/)?.[1]
    assert(storage)
    saveData.set(storage,JSON.stringify(save))
  }
  const location=new URL((protocol==='file:'?'file:///':'https://playtest.invalid/')+filename+hash)
  const logs=[],calls=[],assets=new Set(),timers=new Map()
  let t=0,id=0,world,doc
  function check(url){
    if(!url||/^(?:#|data:|blob:)/.test(url))return
    const name=url.replace(/^\//,'').split(/[?#]/)[0]
    if(!assets.has(name)){
      assert.ok(fs.existsSync(path.resolve(base,name)),'Missing media '+url.slice(0,100))
      assets.add(name)
    }
  }
  const delay=(cb,d=0,interval=0)=>{timers.set(++id,{cb,at:t+Math.max(0,d),interval});return id}
  const cancel=id=>timers.delete(id)
  function step(ms){
    assert(ms>=0)
    const to=t+ms
    for(let i=0;i<100000;i++){
      let next,k
      for(const [key,timer] of timers)if(timer.at<=to&&(!next||timer.at<next.at)){next=timer;k=key}
      if(!next){t=to;return}
      t=next.at
      if(next.interval)next.at+=next.interval
      else timers.delete(k)
      next.cb()
    }
    throw Error('Runaway timers')
  }
  class Target{
    constructor(){this.listeners=new Map()}
    addEventListener(type,handler,opt){
      if(!this.listeners.has(type))this.listeners.set(type,new Map())
      this.listeners.get(type).set(handler,opt)
    }
    removeEventListener(type,handler){this.listeners.get(type)?.delete(handler)}
    dispatchEvent(ev){return !this.fire(ev.type,ev).defaultPrevented}
    fire(type,init={}){
      const path=[]
      for(let el=this;el;el=el.parentElement)path.push(el)
      let halt=false,stop=false
      const e={type,target:this,button:0,buttons:type==='pointerup'?0:1,pointerType:'touch',pointerId:1,isPrimary:true,
        clientX:w/2,clientY:h*.65,detail:1,timeStamp:t,repeat:false,bubbles:!['blur','focus'].includes(type),
        preventDefault(){e.defaultPrevented=true},stopPropagation(){halt=true},stopImmediatePropagation(){halt=stop=true},
        composedPath:()=>path,...init}
      for(const el of path){
        e.currentTarget=el
        for(const [fn,opt] of [...(el.listeners.get(type)||[])]){
          if(opt?.once)el.removeEventListener(type,fn)
          fn.call(el,e)
          if(stop)break
        }
        if(!stop)el['on'+type]?.(e)
        if(halt||!e.bubbles)break
      }
      return e
    }
  }
  function canvas(el){
    const gradient=()=>({addColorStop:noop})
    return new Proxy({canvas:el,createLinearGradient:gradient,createRadialGradient:gradient,createConicGradient:gradient,
      measureText:v=>({width:v.length*18}),fillText:v=>logs.push(v),createPattern:()=>({setTransform:noop})
    },{get:(o,k)=>o[k]??noop})
  }
  const voids=new Set('img link input br hr source meta area wbr track embed'.split(' '))
  function parse(root,s){
    let p=root
    for(const m of s.matchAll(/<!--[^]*?-->|<\/?[\w:-]+(?:[^>'"]|"[^"]*"|'[^']*')*>|[^<]+/g)){
      const token=m[0]
      if(token.startsWith('<!--'))continue
      if(token.startsWith('</')){if(p!==root)p=p.parentElement;continue}
      if(!token.startsWith('<')){p.own+=(token);continue}
      const [,tag,meta]=token.match(/^<([\w:-]+)([^]*)>/)
      const el=new Element(tag)
      for(const [k,v] of Object.entries(attr(meta)))el.setAttribute(k,v)
      p.appendChild(el)
      if(!voids.has(tag)&&!token.endsWith('/>'))p=el
    }
  }
  function simple(el,part){
    if(!el?.attrs)return false
    part=part.replace(/^>/,'')
    if(part.includes(':not(:disabled)')){if(el.disabled)return false;part=part.replace(':not(:disabled)','')}
    if(part.includes(':disabled')&&!el.disabled)return false
    const tag=part.match(/^([a-zA-Z][\w-]*)/)
    if(tag&&tag[1].toUpperCase()!==el.tagName)return false
    const id=part.match(/#([\w-]+)/)
    if(id&&el.id!==id[1])return false
    for(const [,c] of part.matchAll(/\.([\w-]+)/g))if(!el.classList.contains(c))return false
    for(const [,key,value] of part.matchAll(/\[([\w-]+)(?:=["']?([^"\]'\s]+)["']?)?\]/g)){
      const v=el.getAttribute(key)
      if(v==null||(value!==undefined&&v!==value))return false
    }
    const nth=part.match(/:nth-child\((\d+)\)/)
    return !(nth&&el.parentElement.children.indexOf(el)!==Number(nth[1])-1)
  }
  function match(el,q){
    for(const option of q.split(',')){
      const parts=option.trim().replace(/\s*>\s*/g,' ').split(/\s+/)
      let node=el
      if(!simple(node,parts.pop()))continue
      while(parts.length&&node){
        const ancestor=parts.pop()
        do{node=node.parentElement}while(node&&!simple(node,ancestor))
      }
      if(node)return true
    }
    return false
  }
  class Element extends Target{
    constructor(tag='div'){
      super()
      this.tagName=tag.toUpperCase()
      this.attrs={};this.dataset=new Proxy({},{set(o,k,v){o[k]=String(v);return true}});this.children=[];this.own='';this.html=''
      this.style={setProperty(k,v){this[k]=String(v)},removeProperty(k){delete this[k]},getPropertyValue(k){return this[k]??''}}
      this.classes=new Set()
      this.classList={add:(...arr)=>arr.forEach(x=>this.classes.add(x)),remove:(...arr)=>arr.forEach(x=>this.classes.delete(x)),
        contains:x=>this.classes.has(x),toggle:(x,on=!this.classes.has(x))=>{if(on)this.classes.add(x);else this.classes.delete(x);return on}}
      this.hidden=this.inert=this.disabled=this.open=false
      this.scrollTop=0;this.id='';this.value=''
      this.naturalWidth=this.naturalHeight=256;this.complete=true
    }
    setAttribute(k,v){
      v=String(v)
      this.attrs[k]=v
      if(k.startsWith('data-'))this.dataset[camel(k.slice(5))]=v
      else if(k==='class')this.className=v
      else if(['hidden','disabled','open','inert'].includes(k))this[k]=true
      else if(['id','value','src','width','height'].includes(k))this[k]=v
    }
    getAttribute(k){
      if(k.startsWith('data-'))return this.dataset[camel(k.slice(5))]??null
      if(k==='class')return this.className
      if(['hidden','disabled','open','inert'].includes(k))return this[k]?'':null
      return this.attrs[k]??null
    }
    hasAttribute(k){return this.getAttribute(k)!=null}
    removeAttribute(k){delete this.attrs[k];if(k.startsWith('data-'))delete this.dataset[camel(k.slice(5))];else if(k in this)this[k]=false}
    toggleAttribute(k,on=!this.hasAttribute(k)){if(on)this.setAttribute(k,'');else this.removeAttribute(k)}
    set className(s){this.classes=new Set(String(s).split(/\s+/).filter(Boolean))}
    get className(){return [...this.classes].join(' ')}
    set src(s){check(s);this.attrs.src=s;this.onload?.()}
    get src(){return this.attrs.src||''}
    set innerHTML(s){this.replaceChildren();this.html=String(s);parse(this,this.html)}
    get innerHTML(){return this.html}
    get textContent(){return this.own+this.children.map(el=>el.textContent).join('')}
    set textContent(v){this.replaceChildren();this.own=this.html=String(v??'')}
    replaceChildren(...args){for(const x of this.children)x.parentElement=null;this.children=[];this.own=this.html='';this.append(...args)}
    appendChild(c){this.children.push(c);c.parentElement=this;return c}
    append(...cs){for(const c of cs)this.appendChild(c)}
    remove(){if(this.parentElement)this.parentElement.children=this.parentElement.children.filter(c=>c!==this);this.parentElement=null}
    get parentNode(){return this.parentElement}
    get firstElementChild(){return this.children[0]}
    get lastElementChild(){return this.children.at(-1)}
    get isConnected(){return doc.contains(this)}
    contains(el){for(let p=el;p;p=p.parentElement)if(p===this)return true;return false}
    matches(q){return match(this,q)}
    closest(q){for(let p=this;p?.attrs;p=p.parentElement)if(match(p,q))return p;return null}
    querySelectorAll(q){
      const a=[]
      function visit(el){for(const c of el.children){if(match(c,q))a.push(c);visit(c)}}
      visit(this)
      return a
    }
    querySelector(q){return this.querySelectorAll(q)[0]||null}
    focus(){doc.activeElement=this}
    blur(){doc.activeElement=doc.body}
    select(){}
    showModal(){this.open=true}
    close(){this.open=false;this.blur()}
    click(){if(!this.disabled)this.fire('click')}
    setPointerCapture(id){this.captured=id}
    releasePointerCapture(){this.captured=null}
    hasPointerCapture(id){return this.captured===id}
    scrollIntoView(){}
    animate(_,opts){
      const a={cancel:()=>cancel(k)}
      const k=delay(()=>a.onfinish?.(),typeof opts==='number'?opts:(opts?.duration||300))
      return a
    }
    getContext(){return this.ctx??=canvas(this)}
    toBlob(fn){fn(new Blob(['image'],{type:'image/png'}))}
    toDataURL(){return 'data:image/png;base64,'}
    getBoundingClientRect(){
      const full=this.tagName==='SECTION'||['MAIN','BODY','HTML'].includes(this.tagName)||this.classList.contains('sp-road')
      const width=full?w:Math.min(130,w*.28),height=full?h:Math.min(150,h*.2)
      const i=this.parentElement?.children?.indexOf(this)??0
      const x=full?0:(.17+.33*(i%3))*w-width/2,y=full?0:h*.48
      return {x,y,width,height,left:x,right:x+width,top:y,bottom:y+height}
    }
    get clientWidth(){return this.getBoundingClientRect().width}
    get clientHeight(){return this.getBoundingClientRect().height}
    get offsetWidth(){return this.clientWidth}
    get offsetHeight(){return this.clientHeight}
    get offsetLeft(){return this.getBoundingClientRect().left}
    get offsetTop(){return this.getBoundingClientRect().top}
  }
  class Image extends Element{constructor(){super('img')} decode(){return Promise.resolve()}}
  doc=new Element('document')
  const byId=id=>doc.getElementById(id),all=q=>doc.querySelectorAll(q),node=q=>doc.querySelector(q)
  const idCache=new Map()
  doc.getElementById=id=>{
    const cached=idCache.get(id)
    if(cached?.id===id&&cached.isConnected)return cached
    const el=node('#'+id)
    if(el)idCache.set(id,el)
    return el
  }
  doc.createElement=k=>new Element(k);doc.createElementNS=(_,k)=>new Element(k)
  doc.documentElement=doc.appendChild(new Element('html'))
  doc.body=doc.documentElement.appendChild(new Element('body'));doc.activeElement=doc.body
  const body=page.replace(/<script\b[^>]*>[^]*?<\/script>/gi,'').split(/<body[^>]*>/i)[1].split(/<\/body>/)[0]
  doc.body.innerHTML=body
  const localStorage={
    getItem(k){if(noSave)throw Error('Storage denied');return saveData.get(k)??null},
    setItem(k,v){if(noSave)throw Error('Storage denied');saveData.set(k,v)},
    removeItem(k){saveData.delete(k)}
  }
  world=new Target()
  Object.assign(world,{
    console,document:doc,Image,HTMLImageElement:Image,HTMLElement:Element,HTMLCanvasElement:Element,Element,location,localStorage,
    devicePixelRatio:1,innerWidth:w,innerHeight:h,performance:{now:()=>t},
    Date:class extends Date{constructor(...args){super(...(args.length?args:[epoch+t]))}static now(){return epoch+t}},
    Math:Object.assign(Object.create(Math),{random:typeof random==='function'?random:()=>random}),
    setTimeout:delay,clearTimeout:cancel,setInterval:(f,d)=>delay(f,d,d),clearInterval:cancel,
    requestAnimationFrame:f=>delay(()=>f(t),frameMs),cancelAnimationFrame:cancel,
    matchMedia:q=>({matches:q.includes('reduced-motion')?reduce:q.includes('max-aspect-ratio')?w<=h:false,addEventListener:noop}),
    navigator:{onLine:true,vibrate:noop},fetch:async(...args)=>{calls.push(args);throw Error('Network disabled')},
    crypto:global.crypto,URL,URLSearchParams,Blob,File,AbortController,Response,Request,Headers,
    atob,btoa,TextEncoder,TextDecoder,structuredClone,queueMicrotask,getComputedStyle:el=>el.style,...extras
  })
  for(const k of ['addEventListener','removeEventListener','dispatchEvent','fire'])world[k]=world[k].bind(world)
  doc.parentElement=world;world.window=world;world.self=world
  const ctx=vm.createContext(world)
  const run=(src,filename='fixture.js')=>vm.runInContext(src,ctx,{filename})
  for(const [file,script] of scripts)run(script,file)
  const snap=run('()=>({mode,game,panel,save,volatileSave})')
  const popup=byId('popup'),board=byId('board')
  const buttons=()=> (popup.open?popup:doc).querySelectorAll('[data-do]').filter(el=>!el.disabled&&!el.closest('[hidden],[inert]'))
  const actions=()=>buttons().map(el=>el.dataset.do)
  function click(action,force=false){
    const el=buttons().find(b=>b.dataset.do===action)
    if(el)return el.click()
    if(force){const b=doc.createElement('button');b.dataset.do=action;doc.body.appendChild(b);b.click();b.remove();return}
    throw Error('Missing '+action+' in '+snap().mode+' / '+snap().panel+', choices '+actions().join(', '))
  }
  const key=(code,ms=0)=>{
    const opts={code,key:code==='Space'?' ':code.replace(/^(Digit|Numpad)([0-9])$/,'$2').replace(/^Key([A-Z])$/,(_,c)=>c.toLowerCase())}
    const target=doc.activeElement?.isConnected?doc.activeElement:doc.body
    const e=target.fire('keydown',opts)
    if(code==='Escape'&&popup.open&&!e.defaultPrevented)popup.fire('cancel')
    step(ms);doc.body.fire('keyup',opts)
  }
  function until(fn,timeout=50000){const end=t+timeout;while(!fn(snap())&&t<end)step(frameMs);assert.ok(fn(snap()),'Condition failed at '+snap().mode+' / '+snap().panel)}
  const down=()=>board.fire('pointerdown'),up=(name='pointerup')=>world.fire(name),hold=(ms,name)=>{down();step(ms);up(name)}
  return {world,doc,byId,all,node,click,actions,board,popup,key,step,until,down,up,hold,space:ms=>key('Space',ms),run,snap,saveData,assets,calls,logs,now:()=>t,flush}
}
module.exports={sim,flush}
