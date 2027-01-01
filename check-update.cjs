const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs')
const code=fs.readFileSync('docs/app.js','utf8')
const script=code.slice(code.indexOf('const runningVersion='),code.indexOf('let offlineIssue='))
const nodes={},$=key=>nodes[key]??={hidden:true}
let installed=Number(script.match(/runningVersion=([0-9]+)/)[1]),checks=0,reloads=0
const navigator={serviceWorker:{controller:{},getRegistration:async()=>({update:async()=>{checks++;installed++}})}}
const ctx=vm.createContext({navigator,document:{hidden:false},$,location:{reload(){reloads++}},fetch:async()=>new Response('',{headers:{'X-Form-Version':String(installed)}})})
vm.runInContext(script,ctx)
;(async()=>{
 navigator.onLine=false
 await ctx.checkFormUpdate()
 assert.equal(checks,0)
 assert($('#updateReady').hidden)
 navigator.onLine=true
 await ctx.checkFormUpdate()
 assert.equal(checks,1)
 assert($('#updateReady').textContent.includes('v'+installed))
 assert.equal(reloads,0)
 $('#runner').open=true
 $('#updateReady').onclick()
 assert.equal(reloads,0)
 $('#runner').open=false
 $('#updateReady').onclick()
 assert.equal(reloads,1)
 console.log('Update check, offline mode, version prompt and workout protection passed')
})()
