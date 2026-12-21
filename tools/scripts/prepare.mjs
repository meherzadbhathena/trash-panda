// Use one copy of the game rules for browser play and score verification.
// The deployment directories intentionally exclude tests, promo and developer tools.
import {createHash} from 'node:crypto'
import {copyFileSync,mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'

const root=fileURLToPath(new URL('../../',import.meta.url))
const game=join(root,'game')
const text=path=>readFileSync(join(game,path),'utf8')
const shell='index.html'
const template=join(root,'tools/scripts/sw-template.js')

export function serviceWorker(files){
  const digest=createHash('sha256')
  for(const file of [...files,shell])digest.update(readFileSync(join(game,file)))
  digest.update(readFileSync(template))
  return "const cacheName='bandit-"+digest.digest('hex').slice(0,14)+"',staticFiles="+JSON.stringify(files.map(f=>'/'+f))+";\n"+readFileSync(template,'utf8')
}

export function prepare(out=join(root,'dist')){
  const client=join(out,'client'),server=join(out,'server')
  const files=[
    ...readdirSync(game).filter(file=>file==='manifest.webmanifest'||(file!=='sw.js'&&/\.(css|js)$/.test(file))),
    ...readdirSync(join(game,'art')).filter(file=>file!=='OFL.txt').map(file=>'art/'+file)
  ].sort()
  for(const file of [...files,shell,'art/OFL.txt']){
    const dest=join(client,file)
    mkdirSync(dirname(dest),{recursive:true})
    copyFileSync(join(game,file),dest)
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
  writeFileSync(join(game,'sw.js'),sw)
  console.log('Built dist/client, dist/server and refreshed game/sw.js')
}
