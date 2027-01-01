const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const scope='https://example.github.io/form/'
function boot(){
 const events={}
 const self={registration:{scope},clients:{claim:async()=>{}},skipWaiting:async()=>{},addEventListener:(k,fn)=>events[k]=fn}
 vm.runInNewContext(fs.readFileSync('docs/sw.js','utf8'),{self,URL,Response,atob,Uint8Array})
 return events
}
;(async()=>{
 let events=boot(),pending
 for(const name of ['install','activate']){
  events[name]({waitUntil:p=>pending=p})
  await pending
 }
 events=boot()
 function get(path,method='GET'){
  let response
  events.fetch({request:new Request(new URL(path,scope),{method}),respondWith:r=>response=r})
  return response
 }
 for(const file of ['recover.html','recover.js','live.html','live-app.js','sw.js?form=49'])assert.equal(get(file),undefined)
 for(const file of fs.readdirSync('docs').filter(x=>x!=='.nojekyll'&&!/^(sw\.js|live[.-]|recover\.)/.test(x)).concat('./','./?source=homescreen','./index.html?start')){
  const result=get(file)
  assert.equal(result.headers.get('X-Form-Offline'),'embedded')
  assert.deepEqual(Buffer.from(await result.arrayBuffer()),fs.readFileSync('docs/'+(file.startsWith('./')?'index.html':file)))
 }
 assert(!get('https://elsewhere.test/'))
 assert(!get('auth'))
 assert(!get('./','POST'))
 const ui=fs.readFileSync('docs/app.js','utf8')
 for(const mode of ['first','offline','broken']){
  const status={}
  const sw={controller:mode==='first'?null:{},register:async()=>{assert.equal(mode,'first');sw.controller={};return {}}}
  const run=vm.runInNewContext(ui.slice(ui.indexOf('let offlineIssue='),ui.indexOf('const workout=')),{runningVersion:Number(ui.match(/const runningVersion=([0-9]+)/)[1]),navigator:{serviceWorker:sw},fetch:async path=>mode==='broken'&&path.startsWith('extended.js')?new Response('login'):get(path),setTimeout,clearTimeout,render(){},$:key=>key==='#status'?status:{}})
  await run
  assert.equal(status.textContent,mode==='broken'?'Offline unavailable':'✓ Offline ready')
 }
 console.log('Offline worker restart, byte checks, launch paths, first install, disconnected startup and incomplete bundle detection passed without network or Cache API')
})()
