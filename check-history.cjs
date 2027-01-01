const fs=require('fs'),assert=require('assert'),read=x=>fs.readFileSync('docs/'+x,'utf8')
const controls=['favourites','home','all'].map(view=>({dataset:{view},setAttribute(k,v){this[k]=v}}))
const nodes={},document={addEventListener(){},querySelector:s=>nodes[s]??={value:'',style:{},focus(){},addEventListener(){},setAttribute(){},classList:{toggle(){}}},querySelectorAll:s=>s==='.collections button'?controls:s==='section'?[document.querySelector('section')]:[]},window={scrollTo(){}},localStorage={}
$('dialog').showModal=$('dialog').close=()=>{}
function $(s){return document.querySelector(s)}
eval(['data.js','extended.js','art.js','app.js'].map(read).join('\n')+`
$('#runner').showModal=()=>{}
$('#runner').close=endRun
let clock=1800000000000
Date.now=()=>clock
state.items=[{id:6,sets:3,reps:10}]
savePlan(-1,'Arms <A>')
$('#runWorkout').onclick()
$('#runClose').onclick()
assert.equal(state.history.length,0)
$('#runWorkout').onclick()
$('#finishRun').onclick()
$('#finishRun').onclick()
assert.equal(state.history.length,1)
assert.equal(state.history[0].name,'Arms <A>')
clock+=60000
savePlan(-1,'Monday')
$('#runWorkout').onclick()
$('#finishRun').onclick()
$('#historyTab').onclick()
assert($('#currentPanel').hidden)
assert(!$('#historyPanel').hidden)
const list=$('#historyList').innerHTML
assert(list.indexOf('Monday')<list.indexOf('Arms &lt;A&gt;'))
assert(list.includes(new Date(clock).toISOString()))
const backup=JSON.parse(JSON.stringify(fullBackup()))
const plans=JSON.stringify(state.saved)
$('#historyList').onclick({target:{closest:()=>({dataset:{removeRun:'1'}})}})
assert.equal(state.history.length,2)
$('#yes').onclick()
assert.deepEqual(state.history.map(x=>x.name),['Monday'])
$('#clearHistory').onclick()
assert.equal(state.history.length,1)
$('#yes').onclick()
assert.equal(JSON.parse(localStorage.form1).history.length,0)
assert.equal(JSON.stringify(state.saved),plans)
restoreBackup(readBackup(backup))
assert.equal(state.history.length,2)
assert.equal(state.currentPlan,0)
delete backup.workouts.history
assert.equal(readBackup(backup).history.length,2)
assert(!$('#currentPanel').hidden)
assert($('#historyPanel').hidden)
console.log('Workout names, early close, finish, history order, deletion, clear and backup passed')
`)
