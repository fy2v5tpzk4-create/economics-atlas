// Public prompts and blank axes. Worked solutions have a separate build entry.
export function axes(lang,marks=''){
 const zh=lang==='zh'
 let grid=''
 for(let i=0;i<=12;i++){
  const x=54+i*40,y=276-i*20
  grid+='<path stroke="#d2dce1" d="M54 '+y+'H534 M'+x+' 36V276"/>'
  if(i%2===0)grid+='<text x="'+x+'" y="296">'+(i*10)+'</text>'+(i?'<text x="34" y="'+(y+5)+'">'+i+'</text>':'')
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+(zh?'价格与数量坐标图':'Price and quantity axes')+'" viewBox="0 0 580 322" font-family="system-ui,sans-serif" font-size="14" text-anchor="middle" fill="#193049">'+grid+
 '<path d="M54 28V276H548" stroke="#193049" stroke-width="2" fill="none"/><text x="54" y="19">'+(zh?'价格 P':'Price P')+'</text><text x="482" y="317">'+(zh?'每日数量 Q':'Quantity per day Q')+'</text>'+marks+'</svg>'
}

export function questions(lang){
 const t=(zh,en)=>lang==='zh'?zh:en
 return [
  {title:t('校园面包市场','Bread near a school'),
   context:t('新校区开学。下表给出附近面包店的每日市场计划，D₀、D₁ 分别表示开学前后需求。短期生产条件不变。','A new campus opens. The schedules show daily demand before (D₀) and after (D₁) the opening. Production conditions stay the same in the short run.'),
   extra:['D₁',100,80,50,30],
   tasks:[t('画出并标明 D₀、D₁、S 及两个均衡点，读出新旧均衡价格和数量。','Draw and label D₀, D₁, S and both equilibria. Read off both prices and quantities.'),
   t('解释均衡如何变化。区分需求曲线的移动与沿供给曲线的移动。','Explain the adjustment. Distinguish a shift in demand from movement along supply.'),
   t('讨论面包店的利润是否一定会增加。','Discuss whether local bakeries must earn higher profits.')]},
  {title:t('租金上限','A rent ceiling'),
   context:t('市政府把每间房的最高日租金定为 3。假设规定得到执行，初期没有配套补贴。数量表示每日出租的房间数。','The city sets a maximum daily rent of 3 per room. The limit is enforced and there is initially no subsidy. Quantities are rooms per day.'),
   tasks:[t('画出 D₀、S、均衡和租金上限。标出该租金下的需求量和供给量。','Draw D₀, S, equilibrium and the rent ceiling. Mark the quantities demanded and supplied at the legal limit.'),
   t('计算此时的市场缺口，说明性质，并解释实际出租量受到什么限制。','Calculate and identify any imbalance. Explain what limits the number of rooms actually let.'),
   t('讨论这一措施能否让所有低收入租客受益。','Discuss whether all low-income tenants would benefit.')]},
  {title:t('瓶装饮料的间接税','An indirect tax on bottled drinks'),
   context:t('政府向卖方征收每瓶 2 的从量税。下表为征税前的每日计划，消费者偏好不变。以消费者支付的价格作为纵轴。','Sellers must remit a specific tax of 2 per bottle. The table gives daily pre-tax schedules. Tastes are unchanged. Measure the buyer price on the vertical axis.'),
   tasks:[t('画出需求、税前和税后供给，标出两个均衡、买方价和卖方净价。','Draw demand, supply before and after tax, both equilibria, the buyer price and the net seller price.'),
   t('计算每瓶税负在买卖双方之间的分配及政府每日税收，解释数量变化。','Calculate the burden per bottle on each side and daily tax revenue. Explain the change in quantity.'),
   t('讨论征税能否有效减少消费，考虑弹性和替代品。','Discuss how effectively this tax might reduce consumption. Consider elasticity and substitutes.')]}
 ]
}
export function sheets(lang,solutions,title){
 const t=(zh,en)=>lang==='zh'?zh:en
 return questions(lang).map((item,i)=>{
  const data=[[t('单价 P','Unit price P'),2,4,7,9],['D₀',80,60,30,10],['S',20,40,70,90]]
  if(item.extra)data.push(item.extra)
  const heading=title||t('姓名 __________________','Name __________________')
  return '<article class="ea-sheet"><div class="ea-paper-head">ECONOMICS ATLAS　/　0'+(i+1)+'　·　10 '+t('分','marks')+'<span>'+heading+'</span></div>'+
   '<h2>'+item.title+'</h2><p>'+item.context+'</p><table>'+data.map(row=>'<tr>'+row.map((x,n)=>n?'<td>'+x+'</td>':'<th>'+x+'</th>').join('')+'</tr>').join('')+'</table>'+
   '<p class="ea-small">'+t('虚构教学数据，点间按直线连接。价格单位为本币。','Fictional classroom data. Connect points with straight lines. Prices in local currency.')+'</p>'+
   (solutions?solutions(i,lang):'<ol type="a">'+item.tasks.map((x,k)=>'<li>'+x+' <b>['+[4,3,3][k]+']</b></li>').join('')+'</ol>'+axes(lang)+'<div class="ea-writing">'+('<div></div>'.repeat(7))+'</div>')+
   '<footer>'+t('原创练习，参考 Cambridge IGCSE Economics 0455 题型。非官方真题或评分标准。','Original practice in the style of Cambridge IGCSE Economics 0455. No official questions or mark scheme.')+'</footer></article>'
 }).join('')
}
