import {readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {sheets} from './worksheets.js'

const read=file=>readFileSync(file,'utf8')
const versionLabel=JSON.parse(read('package.json')).version
const notice=read('LICENSE').trim()
const base=['bounds','content','engine','first','advisor','perspective','diagram','worksheets','classroom']
function bundle(modules){
 let js='"use strict";const bundle={};\n'
 for(const name of modules){
  const exports=[]
  const src=read(name+'.js')
  .replace(/^import\s*\{([^}]+)\}\s*from\s*['"]\.\/(\w+)\.js['"];?/gm,(_,keys,m)=>'const {'+keys+'}=bundle.'+m+';')
  .replace(/^export\s+((?:async\s+)?(?:function|const|let|class)\s+)(\w+)/gm,(_,type,id)=>{exports.push(id);return type+id})
  js+='bundle.'+name+'=(()=>{\n'+src+'\nreturn {'+exports+'}})();\n'
 }
 new Function(js)
 return js.replaceAll('ATLAS_VERSION',versionLabel).replace(/<\/script/gi,'<\\/script')
}
mkdirSync('dist',{recursive:true})
const classroom=read('classroom.css')
const style=read('style.css')+'\n'+classroom
const preamble='<!doctype html>\n<!--\n'+notice+'\n-->\n'
const head=lang=>preamble+'<html lang="'+lang+'"><meta charset="utf-8"><link rel="icon" href="data:,"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Economics Atlas · '+versionLabel+'</title>'
const all=bundle([...base,'controls','learning','reports','coop','runtime','tutorial','switchview','main'])
writeFileSync('dist/index.html',read('index.html').replace('<!doctype html>',preamble).replace('/*css*/',()=>style).replace('/*js*/',()=>all))
const version=createHash('sha256').update(read('dist/index.html')).digest('hex')
writeFileSync('dist/sw.js','/*\n'+notice+'\n*/\n'+read('sw.js').replace('BUILD_HASH',version))
// The student build excludes the worked diagrams, teacher prose and legacy quiz keys.
writeFileSync('dist/student.html',head('zh')+'<style>'+style+'</style><body class="ea-standalone"><header>Economics Atlas<button id="language"></button></header><main><h1></h1><br><div id="classroom"></div></main><script>'+bundle([...base,'student'])+'</script></body></html>')
for(const lang of ['zh','en']){
 const body=sheets(lang)
 const btn=lang==='zh'?'打印 / 保存 PDF':'Print / Save PDF'
 writeFileSync('dist/worksheet-'+lang+'.html',head(lang)+'<style>@page{size:A4;margin:14mm}'+classroom+'</style><body class="ea-print"><button onclick="window.print()">'+btn+'</button><main class="ea-pages">'+body+'</main></body></html>')
}
