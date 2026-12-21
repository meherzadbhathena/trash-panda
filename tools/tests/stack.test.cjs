const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const Stack=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../game/stack.js'),'utf8')+'\nBiteStack',{window:{devicePixelRatio:3}})
const items=Array.from({length:24},(_,i)=>({food:i%5,tier:i%3+1,points:i*50}))
function fixture(){
  let w=115,h=162
  let depth=0
  const requests=[],images=[],calls=[]
  const c=new Proxy({}, {get:(target,key)=>(...args)=>{
    for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n))
    if(key==='save')depth++
    if(key==='restore')depth--
    if(key==='createLinearGradient')return {addColorStop(){}}
    if(key==='drawImage')images.push(args[0].src)
    calls.push([key,...args])
  }})
  const canvas={getContext:()=>c,getBoundingClientRect:()=>({width:w,height:h})}
  const stack=new Stack(canvas,url=>{requests.push(url);return {complete:true,naturalWidth:241,naturalHeight:260,src:url}})
  function draw(items,t,options){
    calls.length=images.length=0
    stack.draw(items,t,options)
    assert.equal(depth,0)
    assert.equal(images.length,items.length)
    assert.deepEqual(images,items.map(it=>'art/loot'+it.food+'.webp'))
    return calls.slice()
  }
  return {draw,requests,stack,canvas,resize:(x,y)=>{w=x;h=y}}
}
test('New stack shows accurate food order through 24 layers at changing sizes, then collapses',()=>{
  const {draw,resize,requests,stack,canvas}=fixture()
  for(let i=0;i<=24;i++){
    draw(items.slice(0,i),i*.08,{lean:Math.sin(i),panic:i>12})
    if(i===7)resize(165,131)
  }
  assert.equal(requests.length,5)
  assert.equal(canvas.width,413);assert.equal(canvas.height,328)
  for(let i=0;i<90;i++)draw(items,2+i/60,{spill:true})
  assert.ok(stack.spill>1);stack.reset();draw([],0)
  assert.equal(stack.layers.length,0);assert.equal(stack.spill,0)
})
test('Identical times freeze motion, reduced mode remains static even with panic or spill',()=>{
  const {draw}=fixture()
  assert.deepEqual(draw(items,0),draw(items,0))
  const a=draw(items,1,{reduce:true})
  assert.deepEqual(a,draw(items,2,{reduce:true,lean:-1,panic:true,spill:true}))
})
