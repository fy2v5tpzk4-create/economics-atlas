import test from "node:test"
import assert from "node:assert/strict"
import {tasks,goods} from '../content.js'
import {createWorld,step,act} from '../engine.js'
import {policies,firmActions,householdActions} from '../bounds.js'
const earned=new Set()
function play(t,variant){
 const good=t.chapter===1?t.index:0
 const w=createWorld(t.chapter===0?{mode:'scenario',scenario:t.index,seed:123,difficulty:'easy'}:{mode:'sandbox',firms:[{good}],seed:123})
 const f=w.firms[0],s=goods[f.good]
 const government={},consumer={},enterprise={}
 if(variant){
 Object.assign(consumer,{hours:10,education:10})
 Object.assign(government,{spending:6,training:2,subsidy:.06,unemploymentBenefit:48})
 Object.assign(enterprise,{production:1.3,procurement:1.3,wage:90,price:s.price*.95})
 }
 for(const [key,op,val] of t.rules){
 const v=+val
 for(const [prefix,schema,obj] of [['g',policies,government],['f',firmActions,enterprise],['h',householdActions,consumer]]){
 const k=key.slice(1)
 if(key[0]!==prefix||!Object.hasOwn(schema,k))continue
 const spec=schema[k],n=v/(spec[5].includes('%')?100:1)
 obj[k]=op==='>'?n+spec[3]:op==='<'?n-spec[3]:op==='>='?Math.max(obj[k]??spec[2],n):op==='<='?Math.min(obj[k]??spec[2],n):n
 }
 if(key==='price')enterprise.price=v
 if(key==='staff')enterprise.hiring=op==='>='?v+6:v
 if(key==='below'&&v)enterprise.price=s.price*.88
 if(key==='free')consumer.hours=24-v
 if(key==='green')government.carbonTax=.09
 if(key==='debt'&&op==='<')government.bonds=-1
 if(key==='net')Object.assign(government,{incomeTax:.22,salesTax:.095,corporateTax:.3})
 if(['loan','liab','loans'].includes(key)&&op.startsWith('>'))(key==='loan'?consumer:enterprise).loan=key==='loan'?200:8000
 if(['n','types'].includes(key)&&v>1)for(let i=1;i<v;i++)act(w,'enterprise',{key:'create',value:i,firm:0})
 }
 if(variant>=2){
 if(['1-3','1-17','3-15','3-23'].includes(t.id))Object.assign(enterprise,{expansion:28,wage:105,hiring:112})
 if(t.id==='3-3')Object.assign(government,{subsidy:.24})
 if(['0-3','2-0','2-2','2-9','5-19'].includes(t.id)){
 Object.assign(government,{incomeTax:t.id==='2-2'?.08:.14,salesTax:.20,spending:1,training:0,infrastructure:1,welfare:0,health:t.id==='0-3'?3:1,subsidy:0,unemploymentBenefit:0,corporateTax:.24})
 Object.assign(consumer,{hours:12,education:4})
 }
 if(t.id==='5-17')Object.assign(consumer,{hours:9,education:20,career:2})
 if(t.id==='0-6')Object.assign(government,{subsidy:.25,minimumWage:50}),Object.assign(enterprise,{wage:66,hiring:25})
 if(['0-0','0-1'].includes(t.id))Object.assign(government,{spending:16,education:7,infrastructure:12,training:4,unemploymentBenefit:28,bonds:15,incomeTax:.09})
 }
 if(consumer.career)consumer.education=16
 for(const [role,actions] of Object.entries({government,enterprise,consumer}))for(const [key,value] of Object.entries(actions)){
 if(key==='career'&&value)continue
 if(!act(w,role,{key,value,firm:0}))throw Error(key)
 }
 for(let i=0;i<(['5-24','0-0','3-3'].includes(t.id)?2200:t.chapter===4||t.id==='5-1'?420:180)&&!w.over;i++){
 if(t.id==='0-3'&&i===75)for(const [key,value] of Object.entries({education:0,infrastructure:0,unemploymentBenefit:0,training:0,spending:0,incomeTax:.35,salesTax:.22,health:3}))act(w,'government',{key,value})
 if(consumer.career&&w.home.skill>=[1,1.15,1.5][consumer.career]&&w.home.career!==consumer.career)act(w,'consumer',{key:'career',value:consumer.career})
 step(w)
 if(w.achievements[t.id])break
 }
 Object.keys(w.achievements).forEach(id=>earned.add(id))
}
test('All 150 missions are achievable through scenario or sandbox play',()=>{
for(let v=0;v<=2;v++)for(const t of tasks)if(!earned.has(t.id))play(t,v)
assert.deepEqual(tasks.filter(t=>!earned.has(t.id)).map(t=>t.en),[])
assert.equal(earned.size,150)
})
