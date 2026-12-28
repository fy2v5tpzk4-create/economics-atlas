import test from 'node:test'
import assert from 'node:assert/strict'
import {makeReport,exportReport} from '../reports.js'
const world={
 day:59,history:[{day:58,gdp:101},{day:59,gdp:121}],
 months:[{day:30,gdp:100,unemployment:.1},{day:58,gdp:115,unemployment:.08}],
 stats:{tax:100,spending:200,saving:5},gov:{cash:90,debt:400},
 home:{income:55,expenses:50,needs:.7,cash:200,debt:50},
 firms:[{player:false},{player:true,id:1,cash:1,debt:2,cost:3,revenue:8,profit:5}],
 flows:[{key:'loan',from:'mint',to:'firm1',amount:12}]
}
test('Period comparisons use completed period means and rate points; statements retain snapshot day',()=>{
 const r=makeReport(world,'en','months')
 assert.equal(r.title,'Economics Atlas · 2026-03-01')
 assert.deepEqual(r.tables[0].rows[0],['GDP',100,115,15])
 assert.deepEqual(r.tables[0].rows[3],['Unemployment %',10,8,-2])
 assert.equal(r.tables[1].rows[2][1],-100)
 assert.equal(r.tables[2].rows[5][1],70)
 assert.deepEqual(r.tables[3].rows,[['Firm #1',8,3,5,1,2]])
 assert.equal(r.tables[4].rows[0][3],12)
 assert.equal(makeReport(world,'zh','history',59).tables[0].rows[0][3],0)
 assert.equal(makeReport(world,'zh','years').tables[0].rows[0][3],null)
})
test('Reports preserve bilingual data and escape spreadsheet and HTML text', async()=>{
 const r=makeReport(world,'zh')
 assert.deepEqual(JSON.parse(await exportReport(r,'json').text()),r)
 r.tables[4].rows.push(['=2+2','<script>','"test"',-9])
 assert.match(await exportReport(r,'csv').text(),/"'=2\+2","<script>","""test""",-9/)
 assert.match(await exportReport(r,'html').text(),/&lt;script&gt;/)
 const word=new Uint8Array(await exportReport(r,'docx').arrayBuffer())
 assert.deepEqual([...word.slice(0,4)],[80,75,3,4])
 assert.deepEqual([...word.slice(-22,-18)],[80,75,5,6])
 assert.match(new TextDecoder().decode(word),/财政报表/)
})
test('Every export carries scope and the old GDP series boundary',async()=>{
 for(const lang of ['zh','en']){
  const r=makeReport({...world,capitalOnlyFrom:41},lang)
  for(const type of ['csv','html','json','docx']){
   const body=await exportReport(r,type).text()
   assert.match(body,lang==='zh'?/教学模拟/:/Teaching simulation/)
   assert.match(body,lang==='zh'?/第 41 天/:/day 41/)
  }
 }
})
