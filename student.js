import {renderClassroom} from './classroom.js'
let lang='zh'
const change=document.querySelector('#language')
function launch(){
 document.documentElement.lang=lang
 change.textContent=lang==='zh'?'EN':'中文'
 document.querySelector('h1').textContent=lang==='zh'?'经济图表与课堂练习':'Economics diagrams and practice'
 renderClassroom(document.querySelector('#classroom'),lang)
}
change.onclick=()=>{lang=lang==='zh'?'en':'zh';launch()}
launch()
