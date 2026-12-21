'use strict'
// Build a self-contained page while keeping the live source untouched.
// Run with the Acorn parser already installed from this game's lockfile.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const [input,output]=process.argv.slice(2)
assert(input&&output,'Usage: node tools/scripts/build.cjs game/index.html Trash-Panda-6.html')
const src=path.resolve(path.dirname(input)),acorn=require(require.resolve('acorn',{paths:[src]}))
assert.notEqual(path.resolve(input),path.resolve(output))
const read=file=>fs.readFileSync(path.join(src,file),'utf8')
const attrs=tag=>Object.fromEntries([...tag.matchAll(/([\w-]+)\s*=\s*(["'])(.*?)\2/g)].map(m=>[m[1],m[3]]))
const types={'.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.avif':'image/avif','.jpg':'image/jpeg','.jpeg':'image/jpeg','.gif':'image/gif','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.mp4':'video/mp4'}
const media=Object.create(null),cssVars=new Map(),cssDirect=new Set(),scripts=[]
const normalize=url=>url.replace(/^(?:\.\/|\/)/,'').split(/[?#]/,1)[0]
const local=url=>{
  const key=normalize(url)
  assert(/^[\w./-]+$/.test(key)&&!key.includes('..')&&!key.startsWith('/'), 'Expected a local resource: '+url)
  return key
}
function data(url){
  const key=local(url),mime=types[path.extname(key).toLowerCase()]
  assert(mime,'Missing MIME type for '+key)
  return media[key]||= 'data:'+mime+';base64,'+fs.readFileSync(path.join(src,key)).toString('base64')
}
for(const name of fs.readdirSync(path.join(src,'art'),{recursive:true}).sort())
  if(types[path.extname(name).toLowerCase()])data('art/'+name)

// All image paths, including names generated during play, resolve via one table.
// Rewriting the actual write sites avoids monkey-patching browser prototypes.
function bootstrap(files,vars){
  function src(value){
    if(typeof value!=='string'||!value||value.startsWith('data:')||value.startsWith('blob:')||value.startsWith('#'))return value
    const key=value.replace(/^(?:\.\/|\/)/,'').split(/[?#]/,1)[0]
    if(!Object.hasOwn(files,key))throw Error('No embedded asset for '+key)
    return files[key]
  }
  function markup(value){
    if(typeof value!=='string'||!value.includes('art/'))return value
    return value.replace(/(\b(?:src|poster|href)\s*=\s*["']|url\(\s*["']?)((?:\.\/|\/)?art\/[\w./-]+(?:\?[^"'\s)]*)?)(?=["'\s)])/gi,(_,prefix,url)=>prefix+src(url))
  }
  for(const [key,name] of vars)document.documentElement.style.setProperty(name,'url("'+src(key)+'")')
  for(const img of document.querySelectorAll('[data-offline]'))img.src=src(img.dataset.offline)
  return Object.freeze({src,markup})
}
let rewrites=0
function script(label){
  let code=read(label)
  // Enforce local mode even if the downloaded copy is opened from a web preview.
  code=code.replace(/(?:window\.)?location\?*\.protocol\s*===\s*['"](https:|file:)['"]/g,(_,protocol)=>protocol==='file:'?'true':'false')
  assert(!/<\/script\b/i.test(code),'Inline script terminator in '+label)
  const tree=acorn.parse(code,{ecmaVersion:'latest',sourceType:'script'})
  const patches=[]
  const wrap=(expression,method)=>{
    if(!expression)return
    patches.push([expression.start,expression.end,method])
  }
  const property=node=>node?.type==='MemberExpression'?(node.computed?node.property.value:node.property.name):null
  const wrapAttr=(key,expr)=>{
    if(['src','poster'].includes(key))wrap(expr,'src')
    if(['innerHTML','outerHTML','backgroundImage','background','cssText','style'].includes(key))wrap(expr,'markup')
  }
  function visit(node){
    if(node.type==='AssignmentExpression')wrapAttr(property(node.left),node.right)
    if(node.type==='CallExpression'){
      const method=property(node.callee)
      if(method==='insertAdjacentHTML')wrap(node.arguments[1],'markup')
      if(method==='setAttribute')wrapAttr(node.arguments[0]?.value,node.arguments[1])
      if(method==='setProperty')wrap(node.arguments[1],'markup')
    }
    for(const child of Object.values(node)){
      if(Array.isArray(child))for(const item of child){if(item?.type)visit(item)}
      else if(child?.type)visit(child)
    }
  }
  visit(tree)
  let boundary=code.length
  for(const [start,end,method] of patches.sort((a,b)=>b[0]-a[0])){
    assert(start<end&&end<=boundary,'Nested asset writes need review in '+label)
    code=code.slice(0,start)+'__tpOffline.'+method+'('+code.slice(start,end)+')'+code.slice(end)
    boundary=start;rewrites++
  }
  for(const [key] of code.matchAll(/\bart\/[\w./-]+\.(?:webp|png|jpe?g|gif|avif|svg|woff2?|ttf|mp3|mp4|wav|ogg)\b/g))data(key)
  new vm.Script(code,{filename:label})
  return '<script data-game="'+label+'">\n'+code+'\n</script>'
}
function style(file){
  const input=read(file)
  assert(!/@import\b|<\/style\b/i.test(input),'Unexpected import in '+file)
  const body=input.replace(/url\(\s*["']?([^\s"')]+)["']?\s*\)/gi,(token,url)=>{
    if(/^(?:#|data:)/i.test(url))return token
    const key=local(url),raw=data(key)
    if(/\.(?:svg|woff2?|ttf)$/i.test(key)){
      cssDirect.add(key)
      return 'url("'+raw+'")'
    }
    if(!cssVars.has(key))cssVars.set(key,'--tp-bg-'+cssVars.size)
    return 'var('+cssVars.get(key)+')'
  })
  return '<style data-style="'+file+'">\n'+body+'\n</style>'
}
let page=fs.readFileSync(input,'utf8').replace(/<script\b[^>]*>\s*<\/script\s*>/gi,tag=>{
  const label=local(attrs(tag).src)
  scripts.push(script(label))
  return ''
}).replace(/<link\b[^>]*>/gi,tag=>{
  const {rel,href}=attrs(tag)
  if(rel==='stylesheet')return style(local(href))
  if(['preload','prefetch','manifest','modulepreload','preconnect','canonical','dns-prefetch'].includes(rel))return ''
  if(rel.includes('icon'))return tag.replace(href,data(href))
  throw Error('Unexpected link '+tag)
}).replace(/<(?:img|audio|video|source)\b[^>]*>/gi,tag=>tag.replace(/\bsrc\s*=\s*(["'])(.*?)\1/ig,(token,_,url)=>{
  if(url.startsWith('data:'))return token
  const key=local(url)
  data(key)
  return 'data-offline="'+key+'"'
}))
assert(scripts.length>0)
assert(!/<script\b/i.test(page),'Unexpected remaining script or link')
assert(!/\bsrcset\s*=/i.test(page),'Responsive images need an offline transform')
const policy="default-src 'none'; img-src data: blob:; font-src data:; media-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'"
page=page.replace(/<meta\s+charset=[^>]+>/i,tag=>tag+'\n  <meta http-equiv="Content-Security-Policy" content="'+policy+'">')
const license=read('art/OFL.txt')
assert(!license.includes('<'))
for(const key of cssDirect)if(!cssVars.has(key))delete media[key]
const blocks=['<pre hidden id="nunito-license">'+license+'</pre>',
  '<script data-game="assets">\nconst __tpOffline=('+bootstrap.toString()+')('+JSON.stringify(media)+','+JSON.stringify([...cssVars])+')\n</script>',
  ...scripts].join('\n')
page=page.replace(/<\/body>/i,()=>blocks+'\n</body>')
assert(page.includes('data-game="assets"'))
fs.writeFileSync(output,page)
console.log('Bundled',output,Buffer.byteLength(page),'bytes,',Object.keys(media).length+cssDirect.size,'assets,',scripts.length,'scripts,',rewrites,'asset write sites')
