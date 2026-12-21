// Adapter for /api/ranks. The host owns login and session validation.
// Anonymous callers can see the board. Only verified players can post.
import {handle} from './leaderboard.mjs'

export async function ranks(request,db,viewerId=null){
  if(new URL(request.url).pathname!=='/api/ranks')return new Response('Not found',{status:404})
  if(!['GET','POST'].includes(request.method)){
    return new Response(null,{status:405,headers:{Allow:'GET, POST'}})
  }
  const player=typeof viewerId==='string'&&viewerId.length>0?viewerId:null
  return handle(db,player,request)
}

export default {
  async fetch(request,env){
    const url=new URL(request.url)
    if(url.pathname!=='/api/ranks')return new Response('Not found',{status:404})
    const cookie=request.headers.get('Cookie')
    // AUTH is an optional trusted session service binding. Never accept a
    // player ID supplied by a public request header, query string or body.
    let viewerId=null
    if(cookie&&env.AUTH){
      const response=await env.AUTH.fetch('https://session.invalid/viewer',{
        headers:{Cookie:cookie},redirect:'error'
      })
      if(response.ok)viewerId=(await response.json()).playerId
    }
    return ranks(request,env.DB,viewerId)
  }
}
