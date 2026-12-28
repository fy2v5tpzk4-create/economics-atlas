// [minimum, maximum, starting value, UI step, Chinese, English].
// Rates are fractions internally. A % label tells the UI to accept percentages.
export const policies = {
  incomeTax:[0,.8,.12,.01,'个人所得税 %','Income tax %'],
  corporateTax:[0,.8,.2,.01,'企业所得税 %','Corporate tax %'],
  salesTax:[0,.5,.05,.01,'消费税 %','Sales tax %'],
  tariff:[0,.8,.05,.01,'进口关税 %','Import tariff %'],
  carbonTax:[0,.3,.005,.005,'碳税 %','Carbon tax %'],
  spending:[0,25,4,1,'公共采购','Public purchases'],
  welfare:[0,20,2,1,'福利','Welfare'],
  education:[0,20,3,1,'教育','Education'],
  health:[0,20,3,1,'医疗','Healthcare'],
  infrastructure:[0,20,4,1,'基建','Infrastructure'],
  training:[0,20,1,1,'职业培训','Job training'],
  unemploymentBenefit:[0,70,18,1,'每位失业者补助','Per unemployed person'],
  bonds:[-50,50,0,1,'净发债（负值偿还）','Net bond issue (− to repay)'],
  subsidy:[0,.3,.01,.01,'企业补贴 %','Business subsidy %'],
  minimumWage:[30,200,75,1,'最低日薪','Minimum daily wage'],
  environment:[0,1,.2,.05,'环保力度 %','Environmental standards %'],
  regulation:[0,1,.2,.05,'监管力度 %','Regulatory intensity %'],
  rate:[0,.3,.03,.005,'基准年利率 %','Annual policy rate %'],
  money:[.1,3,1,.1,'货币乘数 ×','Money multiplier ×'],
  credit:[.1,3,1,.1,'信贷乘数 ×','Credit multiplier ×']
}

export const firmActions = {
  price:[.1,1000,10,.1,'售价','Unit price'],
  production:[0,2,1,.1,'生产 ×','Production ×'],
  procurement:[0,3,1,.1,'采购 ×','Procurement ×'],
  hiring:[0,100000,60,1,'目标人数','Target staff'],
  wage:[30,500,100,1,'日薪','Daily wage'],
  marketing:[0,30,.5,.5,'营销','Marketing'],
  research:[0,30,.5,.5,'研发','Research'],
  automation:[0,30,.5,.5,'自动化','Automation'],
  expansion:[0,30,.5,.5,'扩张','Expansion']
}
export const householdActions = {
  career:[0,2,0,1,'职业','Career'],
  hours:[1,16,8,1,'每日工时','Daily hours'],
  seek:[0,1,1,1,'求职','Job search'],
  saving:[0,1,.05,.01,'储蓄目标 %','Saving target %'],
  food:[0,100,18,1,'食品','Food'],
  housing:[0,100,24,1,'住房','Housing'],
  transport:[0,100,10,1,'交通','Transport'],
  health:[0,100,8,1,'医疗','Healthcare'],
  leisure:[0,100,10,1,'娱乐','Leisure'],
  education:[0,100,4,1,'教育','Education']
}
