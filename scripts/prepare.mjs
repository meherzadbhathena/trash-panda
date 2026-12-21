// Use one copy of the game rules for browser play and score verification.
// The deployment directories intentionally exclude tests, promo and developer tools.
import {createHash} from 'node:crypto'
import {copyFileSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const text=path=>readFileSync(join(root,path),'utf8')
const shell='index.html'
const template='scripts/sw-template.js'

export function serviceWorker(files){
  const digest=createHash('sha256')
  for(const file of [...files,shell,template])digest.update(readFileSync(join(root,file)))
  return "const cacheName='bandit-"+digest.digest('hex').slice(0,14)+"',staticFiles="+JSON.stringify(files.map(f=>'/'+f))+";\n"+text(template)
}

export function prepare(out=join(root,'dist')){
  const client=join(out,'client'),server=join(out,'server')
  const files=[
    ...readdirSync(root).filter(file=>file==='manifest.webmanifest'||(file!=='sw.js'&&/\.(css|js)$/.test(file))),
    ...readdirSync(join(root,'art')).filter(file=>file!=='OFL.txt').map(file=>'art/'+file)
  ].sort()
  for(const file of [...files,shell,'art/OFL.txt']){
    const dest=join(client,file)
    mkdirSync(dirname(dest),{recursive:true})
    copyFileSync(join(root,file),dest)
  }
  const sw=serviceWorker(files)
  writeFileSync(join(client,'sw.js'),sw)
  mkdirSync(server,{recursive:true})
  for(const file of ['leaderboard.mjs','worker.mjs']){
    copyFileSync(join(root,'server',file),join(server,file))
  }
  const engine=text('heist.js').replace(/if\(typeof module.*$/m,'')
  writeFileSync(join(server,'replay.mjs'),engine+'\n'+text('endless.js')+'\nexport { Endless }\n')
  return {sw,client,server}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {sw}=prepare()
  writeFileSync(join(root,'sw.js'),sw)
  console.log('Built dist/client, dist/server and refreshed sw.js')
}
