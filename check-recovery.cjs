const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync('docs/recover.js','utf8')
const target=Number(code.match(/target=(\d+)/)[1])
async function test(mode){
 const nodes={},node=id=>nodes[id]??={hidden:true}
 let version=mode==='current'?target:0,calls=0
 const sw={controller:{},async register(path){
  calls++
  assert.equal(path,'./sw.js?form='+target)
  if(mode==='signin')throw Error()
  version=target
  return {}
 }}
 await vm.runInNewContext(code,{document:{querySelector:node},navigator:{serviceWorker:mode==='blocked'?null:sw},setTimeout,clearTimeout,fetch:async path=>path.includes('sw.js')?new Response('login',{status:403}):new Response('icon',{headers:{'X-Form-Offline':'embedded','X-Form-Version':String(version)}})})
 assert.equal(calls,['signin','old'].includes(mode)?1:0)
 assert.equal(node('#verified').hidden,version!==target)
 if(mode==='signin')assert.match(node('#progress').textContent,/Sign in/)
}
Promise.all(['old','current','blocked','signin'].map(test)).then(()=>console.log('Recovery tests passed'))
