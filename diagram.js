// Both indices are 100 at the reference observation. The symmetric slopes are
// classroom assumptions, independent of the engine's bid and clearing rules.
export function initialDiagram(){
 return {mode:'shift',curve:'D',shift:0,point:100,rule:'none',limit:80}
}
export function solve(s){
 const offset=s.mode==='shift'?s.shift:0
 const d=s.curve==='D'?offset:0, u=s.curve==='S'?offset:0
 const p=100+(d-u)/2,q=100+(d+u)/2
 const cap=s.rule==='ceiling'&&s.limit<p
 const floor=s.rule==='floor'&&s.limit>p
 const price=cap||floor?s.limit:p
 const Qd=x=>Math.max(0,200+d-x),Qs=x=>Math.max(0,x+u)
 const demand=Qd(price),supply=Qs(price)
 return {p,q,d,u,price,demand,supply,traded:Math.min(demand,supply),
  shortage:demand-supply>0&&cap?demand-supply:0,
  surplus:supply-demand>0&&floor?supply-demand:0,
  pointQ:s.curve==='D'?Qd(s.point):Qs(s.point)}
}
export function diagramSVG(s,lang,reference){
 const t=(zh,en)=>lang==='zh'?zh:en
 const r=solve(s),along=s.mode==='along',D='#096bba',S='#aa4e11',ink='#153649',purple='#7842af'
 const X=n=>60+2.4*n,Y=n=>368-1.6*n
 const line=(x,y,a,b,c,w=1,dash='')=>'<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="'+(dash||'none')+'"/>'
 const label=(x,y,text,c=ink,anchor='middle',size=15)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="'+anchor+'" font-size="'+size+'" stroke="white" stroke-width="4" paint-order="stroke">'+text+'</text>'
 const dot=(q,p,c,size=6)=>'<circle cx="'+X(q)+'" cy="'+Y(p)+'" r="'+size+'" fill="'+c+'" stroke="white" stroke-width="2"/>'
 const guide=(q,p)=>line(X(q),Y(p),X(q),Y(0),ink,1,'4 4')+line(X(q),Y(p),X(0),Y(p),ink,1,'4 4')
 const curve=(name,offset,color,old=false)=>{
  const y=q=>name==='D'?200+offset-q:q-offset
  const lo=Math.max(0,offset),hi=Math.min(200,200+offset)
  const q=name==='D'?lo+12:hi-12
  return line(X(lo),Y(y(lo)),X(hi),Y(y(hi)),color,old?2:3.5,old?'8 5':'')+
   label(X(q),Y(y(q))-7,name+(offset?'₁':'₀'),color)
 }
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 482" width="600" height="482" role="img" aria-label="'+t('供需与均衡','Demand, supply and equilibrium')+'" font-family="system-ui,sans-serif"><rect width="600" height="482" fill="white" rx="10"/>'
 svg+=label(15,26,t('价格指数 P','Price index P'),ink,'start')+label(568,411,t('数量指数 Q','Quantity index Q'),ink,'end')
 for(let k=0;k<=200;k+=20){
  svg+=line(X(k),Y(0),X(k),Y(200),'#e0e8ed')+line(X(0),Y(k),X(200),Y(k),'#e0e8ed')
  if(k%40===0||k===100)svg+=label(X(k),389,k,ink,'middle',13)+(k?label(48,Y(k)+5,k,ink,'end',13):'')
 }
 svg+=line(X(0),Y(0),X(0),Y(200),ink,2)+line(X(0),Y(0),X(200),Y(0),ink,2)
 if(r.d)svg+=curve('D',0,'#7494af',true)
 if(r.u)svg+=curve('S',0,'#bd8960',true)
 svg+=guide(r.q,r.p)+curve('D',r.d,D)+curve('S',r.u,S)
 if(s.rule!=='none'){
  const y=Y(s.limit),gap=r.shortage||r.surplus
  svg+=line(X(0),y,X(200),y,purple,2,'7 3')
  if(gap){
   svg+=line(X(r.demand),y,X(r.supply),y,purple,5)+dot(r.demand,s.limit,D)+dot(r.supply,s.limit,S)
   for(const [q,text] of [[r.demand,'Qd'],[r.supply,'Qs']]){
    svg+=line(X(q),y,X(q),Y(0),purple,1,'3 4')+label(X(q)+(q<r.q?-7:7),y+(r.shortage?20:-10),text,q===r.demand?D:S,q<r.q?'end':'start',14)
   }
  }
  svg+=label(546,y+5,(s.rule==='ceiling'?t('上限','Max'):t('下限','Min')),purple,'start',13)
 }
 svg+=along&&s.point===100?dot(100,100,purple,9):dot(100,100,'#566773')
 svg+=label(X(100)+(r.q>100?-12:12),Y(100)-9,along?(s.point===100?'A/B · E₀':'A · E₀'):'E₀',ink,r.q>100?'end':'start')
 if(r.d||r.u)svg+=dot(r.q,r.p,'#00755c')+label(X(r.q)+(r.q>100?12:-12),Y(r.p)-10,'E₁','#00755c',r.q>100?'start':'end')
 if(along&&s.point!==100)svg+=guide(r.pointQ,s.point)+dot(r.pointQ,s.point,purple,8)+label(X(r.pointQ)-12,Y(s.point)-8,'B',purple,'end')
 const result=along?'A (100, 100) → B ('+r.pointQ+', '+s.point+')':
  'E₀ (100, 100)'+(s.shift?' → E₁ ('+r.q+', '+r.p+')':'')
 const limit=s.rule==='none'?'':' · P '+s.limit+' · '+(r.shortage?t('短缺 ','Shortage ')+r.shortage:r.surplus?t('过剩 ','Surplus ')+r.surplus:t('不约束','Non-binding'))
 svg+=label(18,438,result+limit,ink,'start',14)+label(18,465,reference,'#446073','start',13)
 return svg+'</svg>'
}
