import test from 'node:test'
import assert from 'node:assert/strict'
import {editorValues} from '../controls.js'
import {policies,firmActions,householdActions} from '../bounds.js'
import {goods} from '../content.js'

test('Editor round trip preserves custom settings without mode or role injection',()=>{
 const s=editorValues({population:3210,events:false,mode:'linked',firms:[{good:2,wage:140},{good:1,cash:0}],policies:{rate:.08},initialEvents:[2,2,4]})
 assert.equal(s.mode,undefined)
 assert.equal(s.firms[0].price,goods[2].price)
 assert.equal(s.firms[1].cash,0)
 assert.equal(s.policies.rate,.08)
 assert.deepEqual(s.initialEvents,[2,4])
 assert.deepEqual(editorValues(JSON.parse(JSON.stringify(s))),s)
})
test('Reject malformed settings',()=>{
 for(const s of [{prices:[8]}, {eventRate:1.2}, {firms:[]}, {firms:[{good:1.5}]},{targets:[1,2,0]},{policies:{rate:Infinity}}, {failures:0}]) assert.throws(()=>editorValues(s))
})
test('Bilingual decision bounds have legal defaults',()=>{
 assert.ok(Object.keys(policies).length>=20)
 for(const [min,max,d,step,zh,en] of Object.values({...policies,...firmActions,...householdActions})){
   assert.ok(d>=min&&d<=max&&step>0&&zh&&en)
 }
})
