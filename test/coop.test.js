import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createAtlasServer } from '../server.js'

test('Three authenticated seats, one clock, vote, takeover, recovery and expiry', async t => {
  let now = 0
  const server = createAtlasServer({now:()=>now,automatic:false})
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  async function api(data,status=200,origin={}) {
    const result = await fetch('http://127.0.0.1:'+server.address().port+'/api/coop',{
      method:'POST',headers:{'Content-Type':'application/json',...origin},body:JSON.stringify(data)})
    assert.equal(result.status,status,data.op+' '+data.role)
    return result.json()
  }
  const create = {op:'create',role:'government',difficulty:'hard'}
  await api(create,403,{Origin:'https://example.com'})
  const {room,token,world} = await api(create)
  assert.equal(world.config.mode,'coop')
  assert.equal(world.config.difficulty,'hard')
  const g = {room,token,role:'government',op:'poll'}
  const c = {room,role:'consumer',op:'join'}
  c.token = (await api(c)).token
  await api(c,409)
  c.op = 'poll'
  const e = {room,role:'enterprise',op:'join'}
  e.token = (await api(e)).token
  e.op = 'poll'
  await api({...g,token:c.token},403)
  const pause = {op:'pause',seq:1,paused:true}
  await api({...g,...pause})
  await api({...e,...pause})
  now += 1000
  server.advance()
  assert.equal((await api(g)).world.day,0)
  assert.equal((await api({...c,...pause})).paused,false)
  now += 100
  const act = {op:'act',action:{key:'incomeTax',value:0.25},seq:2}
  await api({...c,...act},400)
  await api({...g,...act,action:{key:'__proto__',value:0}},400)
  await api({...g,...act,action:{key:'rate',value:10}},400)
  await api({...g,...act})
  await api({...g,...act},409)
  await api({...c,op:'speed',rate:3,seq:2})
  now += 1000
  server.advance()
  const state = await api(e)
  assert.deepEqual(state.world,(await api(c)).world)
  assert.equal(state.world.day,7)
  assert.equal(state.rate,3)
  assert.equal((await api({...e,revision:state.revision})).world,undefined)
  now += 5000
  await api(g)
  await api(c)
  now += 3100
  server.advance()
  assert.deepEqual((await api(c)).world.ai,['enterprise'])
  assert.deepEqual((await api(e)).world.ai,[])
  await api({...e,op:'leave',seq:2})
  await api(e,403)
  await api({...e,op:'join'})
  now += 1800001
  server.advance()
  await api(g,404)
})

test('Private service exposes game assets only and returns only the requesting seat credential',async t=>{
 const server=createAtlasServer({automatic:false})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const root='http://127.0.0.1:'+server.address().port
 for(const file of ['teacher-zh.html','teacher-en.html','teacher.js','student.html','engine.js']){
  const response=await fetch(root+'/'+file)
  assert.equal(response.status,404)
  assert.equal(response.headers.get('cache-control'),'no-store')
 }
 const api=async body=>{
  const r=await fetch(root+'/api/coop',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
  assert.equal(r.status,200)
  assert.equal(r.headers.get('cache-control'),'no-store')
  return r.json()
 }
 const host=await api({op:'create',role:'enterprise',difficulty:'easy'})
 const other=await api({op:'join',role:'consumer',room:host.room})
 assert.ok(!JSON.stringify(other).includes(host.token))
 assert.ok(!JSON.stringify(host.world).includes(host.token))
 assert.ok(!JSON.stringify(other.world).includes(other.token))
})
