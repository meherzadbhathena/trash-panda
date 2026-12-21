'use strict'
// Exercise the shipped D1 queries against SQLite, using a test-only session.
const test=require('node:test')
const assert=require('node:assert/strict')
const {DatabaseSync}=require('node:sqlite')
const {mkdirSync,mkdtempSync,readFileSync,rmSync}=require('node:fs')
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const root=join(__dirname,'../..')
let fixture,worker,handle,Endless,db,sql

test.before(async()=>{
  mkdirSync(join(root,'dist'),{recursive:true})
  fixture=mkdtempSync(join(root,'dist','test-'))
  const {prepare}=await import('../scripts/prepare.mjs')
  const {server}=prepare(fixture)
  worker=(await import(pathToFileURL(join(server,'worker.mjs')))).default
  ;({handle}=await import(pathToFileURL(join(server,'leaderboard.mjs'))))
  ;({Endless}=await import(pathToFileURL(join(server,'replay.mjs'))))
  sql=new DatabaseSync(':memory:')
  sql.exec(readFileSync(join(root,'server/migrations/0001_endless.sql'),'utf8'))
  db={prepare(query){
    const stmt=sql.prepare(query)
    return {bind(...args){
      return {first:async()=>stmt.get(...args)??null,all:async()=>({results:stmt.all(...args)})}
    }}
  }}
})
test.after(()=>{
  sql?.close()
  if(fixture)rmSync(fixture,{recursive:true,force:true})
})

const site='https://game.invalid/api/ranks'
const request=(body,extra={})=>new Request(site,{
  method:body?'POST':'GET',
  headers:{'content-type':'application/json','x-panda':'5',...extra},
  body:body?JSON.stringify(body):undefined
})
const json=async response=>{
  assert.equal(response.status,200)
  assert.equal(response.headers.get('cache-control'),'no-store')
  return response.json()
}

test('Worker ignores client IDs and restricts posting to a trusted session',async()=>{
  const identity={'x-player-id':'stranger',Cookie:'test=user'}
  const req=()=>request({op:'start',player:'other'},identity)
  assert.equal((await worker.fetch(req(),{DB:db})).status,401)
  const AUTH={async fetch(url,init){
    assert.equal(init.headers.Cookie,'test=user')
    return Response.json({playerId:'trusted-player'})
  }}
  const session=await json(await worker.fetch(req(),{DB:db,AUTH}))
  assert.ok(session.ticket)
  assert.equal(sql.prepare('SELECT player FROM endless WHERE ticket=?').get(session.ticket).player,'trusted-player')
  assert.equal((await worker.fetch(new Request(site+'/else'),{DB:db})).status,404)
})

test('Endless scores are replayed, ticketed and shown without player IDs',async()=>{
  const player='private-test-player'
  const call=(data,t)=>handle(db,player,request(data),t)
  const start=await json(await call({op:'start'},100000))
  const game=new Endless(()=>{},{seed:start.seed,wave:1,pot:0})
  for(const duration of [.525,.75,.75]){
    game.press();game.tick(duration);game.release();game.tick(.2)
  }
  game.tick(20)
  assert.equal(game.reason,'escaped')
  const post={op:'post',ticket:start.ticket,logs:[game.log],score:9999999}
  assert.equal((await call(post,100100)).status,422)
  assert.equal((await call({...post,logs:[[1,2,3]]},121000)).status,422)
  const board=await json(await call(post,122000))
  assert.equal(board.me.score,game.score)
  assert.equal(board.me.waves,1)
  assert.equal(board.me.alias,start.alias)
  assert.equal((await call(post,123000)).status,409)
  const publicBoard=await json(await worker.fetch(request(),{DB:db}))
  assert.equal(publicBoard.results[0].score,game.score)
  assert.equal(publicBoard.signedIn,false)
  assert.equal(publicBoard.me,null)
  assert.ok(!JSON.stringify(publicBoard).includes(player))
})
