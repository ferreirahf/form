const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync('docs/'+file,'utf8')
assert.match(read('index.html'),/class="splash" inert/)
assert.match(read('style.css'),/\.splash\s*\{[^}]*pointer-events:none/)
const version=read('app.js').match(/const runningVersion=([0-9]+)/)[1]
for(const page of ['index.html','live.html'])assert(read(page).includes('Form<span class="splashVersion">v'+version+'</span>'))
for(const mode of ['animation','timeout']){
 let end,timeout,removed=false
 const el={addEventListener(name,fn){assert.equal(name,'animationend');end=fn},remove(){removed=true}}
 const document={getElementById(){},querySelector:s=>s==='.splash'?el:null}
 vm.runInNewContext(read('app.js').split("all('i').forEach")[0],{document,setTimeout(fn,ms){assert(ms<=1300);timeout=fn}})
 if(mode==='animation')end()
 else timeout()
 assert(removed)
}
console.log('Splash dismissal and missing animation event fallback passed')
