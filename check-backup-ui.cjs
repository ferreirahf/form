const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
function boot(localStorage={}){
 const nodes={},buttons=['favourites','home','map','all'].map(view=>({dataset:{view},setAttribute(){}}))
 const document={addEventListener(){},querySelector:s=>nodes[s]??={value:'',style:{},click(){return this.onclick()},append(){},focus(){},addEventListener(){},setAttribute(){},classList:{toggle(){}}},querySelectorAll:s=>s==='.collections button'?buttons:[]}
 const node=document.querySelector
 for(const name of ['dialog','#preferences'])Object.assign(node(name),{showModal(){this.open=true},close(){this.open=false}})
 let file
 document.createElement=()=>({click(){file=this},remove(){}})
 const navigator={storage:{persisted:async()=>false,persist:async()=>true}}
 const ctx=vm.createContext({localStorage,window:{scrollTo(){}},document,navigator,Blob,URL,setTimeout:()=>0,clearTimeout(){}})
 const run=s=>vm.runInContext(s,ctx)
 for(const name of ['data','extended','art','app'])run(fs.readFileSync('docs/'+name+'.js','utf8'))
 return {run,node,navigator,localStorage,file:()=>file}
}
;(async()=>{
 const a=boot()
 a.run("state.items=[{id:6,sets:3,reps:10}];render()")
 a.node('#settings').click()
 await a.run('storageProtection()')
 assert.equal(a.node('#protect').hidden,false)
 await a.node('#protect').click()
 assert.equal(a.node('#protect').hidden,true)
 assert.match(a.node('#protection').textContent,/granted/)
 a.navigator.storage=undefined
 await a.run('storageProtection()')
 assert.match(a.node('#protection').textContent,/unavailable/)
 a.node('#export').click()
 const file=a.file()
 assert.match(file.download,/Form-.*json$/)
 const raw=await (await fetch(file.href)).json()
 URL.revokeObjectURL(file.href)
 assert.equal(a.run('state.lastBackup'),undefined)
 a.node('#confirmBackup').click()
 assert.equal(a.run('state.lastBackup'),raw.created)
 assert(!a.node('#lastBackup').textContent.includes('Never'))
 assert.equal(a.node('#preferences').open,true)
 assert.equal(a.node('dialog').open,false)
 a.node('#saved').click()
 assert(!a.node('#content').innerHTML.includes('Backups'))
 const b=boot()
 raw.catalogue.exercises[6].name='Custom curl'
 b.node('#settings').click()
 await b.node('#file').onchange({target:{files:[{text:async()=>JSON.stringify(raw)}]}})
 assert.equal(b.run('state.items.length'),0)
 b.node('#restoreNow').click()
 assert.equal(b.node('#preferences').open,false)
 const c=boot(b.localStorage)
 assert.equal(c.run('state.items[0].reps'),10)
 assert.equal(c.run('db[6].name'),'Custom curl')
 assert(c.node('#work').innerHTML.includes('Custom curl'))
 console.log('Backup download, date confirmation, storage states, new device restore and cold start passed')
})().catch(err=>{console.error(err);process.exitCode=1})
