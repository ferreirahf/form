const fs=require('fs'),assert=require('assert'),read=x=>fs.readFileSync('docs/'+x,'utf8')
const controls=['favourites','home','map','all'].map(view=>({dataset:{view},setAttribute(k,v){this[k]=v}}))
const nodes={},document={addEventListener(){},querySelector:s=>nodes[s]??={value:'',style:{},focus(){},addEventListener(){},setAttribute(){},classList:{toggle(){}}},querySelectorAll:s=>s==='.collections button'?controls:s==='section'?[document.querySelector('section')]:[]},window={scrollTo(){}},localStorage={}
$('dialog').showModal=$('dialog').close=()=>{}
function $(s){return document.querySelector(s)}
eval(['data.js','extended.js','art.js','app.js'].map(read).join('\n')+`
state.items=[{id:6,sets:3,reps:10}]
$('#save').onclick()
$('#name').value='Day <A>'
$('#commit').onclick()
assert.equal(state.saved.length,1)
state.saved.push(structuredClone(state.saved[0]))
state.items[0].reps=20
state.circuit=true
state.rounds=4
function review(){
 $('#save').onclick()
 assert($('#content').innerHTML.includes('Day &lt;A&gt;'))
 $('#saveTarget').value='1'
 $('#saveTarget').onchange()
 assert($('#nameLabel').hidden)
 $('#commit').onclick()
}
review()
dialog.close()
assert.equal(state.saved[1].items[0].reps,10)
review()
$('#overwrite').onclick()
state.items[0].reps=30
assert.equal(state.saved.length,2)
assert.equal(state.saved[0].items[0].reps,10)
assert.equal(state.saved[1].items[0].reps,20)
assert.equal(state.saved[1].name,'Day <A>')
assert.equal(JSON.parse(localStorage.form1).saved[1].rounds,4)
storageReadFailed=true
review()
$('#overwrite').onclick()
assert.equal(state.saved[1].items[0].reps,20)
console.log('New save, cancellation, duplicate names, overwrite and write failure passed')
`)
