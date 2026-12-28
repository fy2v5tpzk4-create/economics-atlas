export const speeds=[1,3,7,15,30]
export function advance(clock,elapsed,step){
 if(clock.paused)return
 clock.credit+=elapsed*speeds[clock.rate-1]
 while(clock.credit>=1000&&!clock.paused){clock.credit-=1000;step()}
}
export function ranking(w,id,assist='unaided'){
 const {mode,difficulty,role,scenario}=w.config
 if(!['single','linked','scenario'].includes(mode)||w.imported||w.config.tutorial)return null
 const r=w.ratios.map(x=>Math.min(1,Math.max(0,x)))
 const balance=Math.round(100*Math.min(...r))
 return {id,assist,mode,difficulty,role:mode==='single'?role:'all',scenario:mode==='scenario'?scenario:null,day:w.day,balance,score:Math.round(w.day*(1+r.reduce((x,y)=>x+y,0)/3+balance/100))}
}
function checksum(str){
 let hash=2166136261
 for(let i=0;i<str.length;i++)hash=Math.imul(hash^str.charCodeAt(i),16777619)
 return hash>>>0
}
export function encode(w){
 const payload=JSON.stringify(w)
 return JSON.stringify({version:2,payload,hash:checksum(payload)})
}
export function decode(raw){
 const data=JSON.parse(raw)
 let w
 if(data.version===1)w=data.world
 else if(data.version===2&&data.hash===checksum(data.payload))w=JSON.parse(data.payload)
 if(!w||!Number.isSafeInteger(w.day)||w.day<0||!Array.isArray(w.history)||w.ratios?.length!==3||!w.config||!w.stats)throw Error('Bad snapshot')
 return w
}
export function database(){
 return new Promise((resolve,reject)=>{
 const req=indexedDB.open('EconomicsAtlas',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('games')
 req.onerror=()=>reject(req.error)
 req.onsuccess=()=>resolve(req.result)
 })
}
export async function readSlot(db,slot){
 const data=await new Promise((resolve,reject)=>{
 const req=db.transaction('games').objectStore('games').get(slot)
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
 })
 if(!data)return {rev:0}
 if(slot==='board')return data
 try{return {...data,w:decode(data.raw)}}catch{
 return {...data,w:decode(data.backup),recovered:true}
 }
}
export function saveSlot(db,slot,rev,id,w,assist='unaided'){
 const raw=encode(w),entry=ranking(w,id,assist)
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('games','readwrite'),store=tx.objectStore('games')
 tx.oncomplete=()=>resolve(rev+1)
 tx.onabort=()=>reject(tx.error||Error('CONFLICT'))
 const get=store.get(slot)
 get.onsuccess=()=>{
 const prev=get.result
 if((prev?.rev??0)!==rev){tx.abort();return}
 let backup=raw
 if(prev)try{decode(prev.raw);backup=prev.raw}catch{backup=prev.backup}
 store.put({raw,backup,id,assist,rev:rev+1},slot)
 if(entry&&entry.day){
 const q=store.get('board')
 q.onsuccess=()=>{
 const board=(q.result||[]).filter(x=>x.id!==id||x.score>entry.score)
 const best=board.find(x=>x.id===id)
 if(best)best.assist=assist
 else board.push(entry)
 store.put(board.sort((a,b)=>b.score-a.score),'board')
 }
 }
 }
 })
}
