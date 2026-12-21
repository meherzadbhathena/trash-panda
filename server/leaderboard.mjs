import { Endless } from './replay.mjs'
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
const issue=(msg,status=400)=>reply({error:msg},status)
const names=['Velvet','Rocket','Maple','Pixel','Starlit','Sneaky','Crispy','Midnight','Spicy','Lucky','Silver','Neon']
const tags=['Bandit','Biscuit','Mochi','Panda','Pickle','Shadow','Noodle','Waffle','Muffin','Rocket','Sprout','Nacho']
export const aliasFor=n=>names[n%12]+' '+tags[Math.floor(n/12)%12]+' '+(10+Math.floor(n/144)%90)
export async function handle(db,user,request,now=Date.now()){
  const run=(sql,...args)=>db.prepare(sql).bind(...args)
  async function standings(){
    const columns='alias,score,waves, player = ? AS mine'
    const {results}=await run('SELECT '+columns+' FROM endless WHERE score>0 ORDER BY score DESC, posted, player LIMIT 25',user||'').all()
    const me=user?await run('SELECT alias,score,waves, (SELECT count(*)+1 FROM endless WHERE score > me.score) AS rank FROM endless me WHERE player=? AND score>0',user).first():null
    return reply({results,me,signedIn:!!user})
  }
  if(request.method==='GET')return standings()
  if(request.method!=='POST'||!user)return issue('Sign in to post a score.',401)
  if(!request.headers.get('content-type')?.startsWith('application/json')||
      request.headers.get('X-Panda')!=='5'||request.headers.get('sec-fetch-site')==='cross-site')return issue('Open the game to play.',403)
  if(Number(request.headers.get('content-length'))>65536)return issue('Run too long.',413)
  let data
  try{
    const reader=request.body.getReader(),bytes=new Uint8Array(65536)
    let pos=0
    for(;;){
      const {done,value}=await reader.read()
      if(done)break
      if(pos+value.length>bytes.length){reader.cancel();return issue('Run too long.',413)}
      bytes.set(value,pos);pos+=value.length
    }
    data=JSON.parse(new TextDecoder().decode(bytes.subarray(0,pos)))
  }catch{return issue('Missing moves.')}
  if(data?.op==='start'){
    const ticket=crypto.randomUUID(),seed=crypto.getRandomValues(new Uint32Array(1))[0]
    const session=await run(`INSERT INTO endless(player,ticket,seed,opened) VALUES (?,?,?,?)
      ON CONFLICT(player) DO UPDATE SET ticket=excluded.ticket, seed=excluded.seed, opened=excluded.opened
      WHERE opened < excluded.opened-750 RETURNING alias`,user,ticket,seed,now).first()
    return session?reply({ticket,seed,alias:session.alias||aliasFor(seed)}):issue('Wait a moment before starting another run.',429)
  }
  if(data?.op!=='post'||typeof data.ticket!=='string'||data.ticket.length!==36)return issue('No run to post.')
  const session=await run('SELECT opened,seed,alias FROM endless WHERE player=? AND ticket=?',user,data.ticket).first()
  if(!session||now-session.opened>7200000)return issue('Run expired. Your local best is safe.',409)
  const result=Endless.verify(session.seed,data.logs)
  if(!result||result.score<1||result.elapsedMs>now-session.opened+500)return issue('Could not verify these moves.',422)
  // One atomic compare-and-update consumes the ticket, even on a lower score.
  const changed=await run(`UPDATE endless SET ticket=NULL,alias=COALESCE(alias,?),
    posted=CASE WHEN score<? THEN ? ELSE posted END,
    waves=CASE WHEN score<? THEN ? ELSE waves END,score=MAX(score,?)
    WHERE player=? AND ticket=? RETURNING score`,aliasFor(session.seed),result.score,now,result.score,result.cleared,result.score,user,data.ticket).first()
  if(!changed)return issue('This run was already submitted.',409)
  return standings()
}
