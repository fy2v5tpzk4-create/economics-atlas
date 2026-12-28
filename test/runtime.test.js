import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,act,step} from '../engine.js'
import {advance,ranking,encode,decode,speeds} from '../runtime.js'
test('Five rates, same timed decisions and shock path, crisis clock frozen on pause',()=>{
 const run=rate=>{
 const w=createWorld({mode:'sandbox',seed:175})
 const c={paused:false,rate,credit:0}
 for(let i=0;i<210000/speeds[rate-1];i+=100){
 advance(c,100,()=>{
 if(w.day===21)act(w,'government',{key:'rate',value:.04})
 if(w.day===38)act(w,'consumer',{key:'hours',value:9})
 if(w.day===65)act(w,'enterprise',{key:'production',value:1.2,firm:0})
 step(w)
 })
 }
 assert.equal(w.day,210)
 return w
 }
 const ref=run(1)
 for(let i=2;i<=5;i++)assert.deepEqual(run(i),ref)
 const w=createWorld({targets:[1e9,1e9,1e9]})
 step(w)
 advance({paused:true,rate:5,credit:0},60000,()=>step(w))
 assert.equal(w.crisis,30)
 assert.equal(w.day,1)
})
test('Legacy migration, integrity check and subsequent replay',()=>{
 const w=createWorld()
 for(let i=0;i<35;i++)step(w)
 const legacy=JSON.stringify({version:1,world:w})
 const encoded=encode(decode(legacy))
 assert.throws(()=>decode(encoded.replace('government','enterprise')))
 assert.throws(()=>decode('{"version":3}'))
 const loaded=decode(encoded)
 step(w);step(loaded)
 assert.deepEqual(loaded,w)
})
test('Standard ranking excludes sandbox, room and restored copies',()=>{
 for(const mode of ['single','linked','scenario','coop','sandbox']){
 const w=createWorld({mode,difficulty:'hard',role:'enterprise'})
 w.ratios=[1.1,.8,.6];w.day=100
 const r=ranking(w,'a')
 if(['coop','sandbox'].includes(mode))assert.equal(r,null)
 else{assert.equal(r.score,240);assert.equal(r.balance,60);assert.equal(r.difficulty,'hard')}
 w.imported=true
 assert.equal(ranking(w,'a'),null)
 }
})
