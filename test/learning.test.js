import test from 'node:test'
import assert from 'node:assert/strict'
import {labs,activities,gradeActivity} from '../learning.js'
test('Bilingual lessons and finite curves over all slider combinations',()=>{
 assert.equal(new Set(labs.map(m=>m.title)).size,50)
 assert.equal(new Set(activities.map(m=>m.q)).size,60)
 for(const m of labs){
  for(const label of [m.title,m.x[0],m.a[0],m.y]) assert.match(label,/^.+\|.+$/)
  for(let a=m.a[1];a<=m.a[2];a++) for(let x=m.x[1];x<=m.x[2];x++)assert.ok([m.fn(x,a)].flat().every(Number.isFinite),m.title)
 }
 activities.forEach(({q,h,n},i)=>{
  assert.ok(q.includes('|')&&h.includes('|'))
  assert.ok(gradeActivity(i,n)&&!gradeActivity(i,n+1)&&!gradeActivity(i,''))
 })
})
test('Reference equilibria, PPC cost and multiplier',()=>{
 assert.deepEqual(labs[4].fn(40,90),[50,50])
 assert.deepEqual(labs[34].fn(80,100),[60,60])
 assert.equal(labs[0].fn(60,1)-labs[0].fn(80,1),20)
 assert.equal(labs[30].fn(20,25),20/(1-.75))
})
test('Nonnegative reservation prices, correct labels and elasticity from the demand curve',()=>{
 const market=labs[4]
 for(let a=60;a<=110;a++){
  const q=(a-10)/2
  assert.deepEqual(market.fn(q,a),[10+q,10+q])
  assert.ok(market.fn(100,a)[0]>=0)
 }
 for(const [i,name] of ['Price elasticity of demand','Price elasticity of supply','Income elasticity of demand','Cross-price elasticity of demand'].entries())
  assert.equal(labs[i+5].title.split('|')[1],name)
 for(const e of [1,2,3])assert.equal(labs[5].fn(4,e)/labs[5].fn(2,e),2**-e)
 for(const a of activities)assert.ok(labs[a.i]&&a.h.split('|').every(Boolean))
})
