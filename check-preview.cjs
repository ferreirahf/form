const fs=require('fs'),assert=require('assert'),read=x=>fs.readFileSync('docs/'+x,'utf8')
const controls=['favourites','home','map','all'].map(view=>({dataset:{view},setAttribute(k,v){this[k]=v}}))
const nodes={},document={addEventListener(){},querySelector:s=>nodes[s]??={value:'',style:{},focus(){},addEventListener(){},setAttribute(){},classList:{toggle(){}}},querySelectorAll:s=>s==='.collections button'?controls:s==='section'?[document.querySelector('section')]:[]},window={scrollTo(){}},localStorage={}
$('dialog').showModal=$('dialog').close=()=>{}
function $(s){return document.querySelector(s)}
eval(['data.js','extended.js','art.js','app.js'].map(read).join('\n')+`
const html=()=>$('#content').innerHTML
const strength=[{id:6,sets:3,reps:10},{id:25,sets:2,reps:12}]
const timed=[{id:6,sets:3,reps:10,workSeconds:30,rest:10},{id:25,sets:3,reps:10}]
// The last one was saved before circuits existed, so it has no settings of its own.
state.saved=[{name:'Core <1>',circuit:false,...circuitDefaults,items:strength},{name:'Loop',circuit:true,rounds:3,workSeconds:45,rest:20,roundRest:60,items:timed},{name:'Old',items:[strength[0]]}]
Object.assign(state,{circuit:true,rounds:5,workSeconds:60,rest:30,roundRest:0,items:[{id:25,sets:1,reps:5}]})
const before=JSON.stringify(state)
showSavedWorkout(0)
assert.equal($('#title').textContent,'Core <1>')
assert(html().includes('2 exercises · 5 sets')&&html().includes('3 × 10')&&html().includes(db[6].name)&&html().includes(db[25].name))
assert.equal(html().split('<svg viewBox="-76').length,3)
assert(html().indexOf('id="shareSaved"')>html().indexOf('</ul>'))
const shown=[0,1,2].map(i=>{showSavedWorkout(i);return html().match(/<strong>(.*?)<\\/strong> estimated/)[1]})
// 3 rounds of 30 + 10 + 45 seconds, and 2 rests of 60 between them.
assert.equal(shown[1],'6:15 min')
showSavedWorkout(1)
assert(html().includes('Circuit · 3 rounds · 2 exercises')&&html().includes('30 s<small>')&&html().includes('45 s<small>'))
assert.equal(JSON.stringify(state),before)
// The estimate matches the one Analysis gives once the workout is open.
state.saved.forEach((saved,i)=>{
 Object.assign(state,{...circuitDefaults,circuit:false,...saved})
 render()
 assert($('#stats').innerHTML.includes(shown[i]+'</strong><small>Est. time'))
})
console.log('Saved workout preview, estimates, circuit settings and untouched current workout passed')
`)
