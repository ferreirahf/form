const fs=require('fs'),assert=require('assert'),read=x=>fs.readFileSync('docs/'+x,'utf8')
const controls=['favourites','home','map','all'].map(view=>({dataset:{view},setAttribute(k,v){this[k]=v}}))
const nodes={},document={addEventListener(){},querySelector:s=>nodes[s]??={value:'',style:{},focus(){},addEventListener(){},setAttribute(){},classList:{toggle(){}}},querySelectorAll:s=>s==='.collections button'?controls:s==='section'?[document.querySelector('section')]:[]},window={scrollTo(){}},localStorage={}
$('dialog').showModal=$('dialog').close=()=>{}
function $(s){return document.querySelector(s)}
eval(['data.js','extended.js','art.js','app.js'].map(read).join('\n')+`
const find=(name,eq)=>collections.all.find(d=>d.name===name&&(!eq||d.eq===eq))
const item=(d,i)=>({id:d.id,sets:1+i%5,reps:10+i,workSeconds:30+5*i,rest:5*i})
const accept=()=>$('#coverage').onclick({target:{closest:s=>s==='#acceptOrder'?{}:null}})
const html=()=>$('#coverage').innerHTML
const stages=items=>items.map(t=>orderStage(db[t.id]))
const stretch=collections.all.find(d=>d.category==='stretching')
const picks=[stretch,find('Run'),find('Plank','Bodyweight'),find('Biceps curl','Barbell'),find('Bench press','Barbell'),find('Back squat'),find('Box jumps')]
// One exercise needs no order.
state.items=[item(picks[0],0)];render()
assert(!html().includes('Suggested order'))
state.items=picks.map(item);render()
const before=JSON.stringify(state.items)
assert(html().indexOf('Suggested order')>html().indexOf('Suggestions'))
assert(html().includes('Use this order'))
assert(html().includes('multi-joint lifts come first')&&html().split('target="_blank"').length===5)
// Showing a suggestion never changes the workout.
assert.equal(JSON.stringify(state.items),before)
const shown=html().split('<ol>')[1].split('</ol>')[0].split('<li>').slice(1).map(x=>x.replace(/<[^>]*>/g,''))
accept()
assert.deepEqual(state.items.map(t=>db[t.id].name),shown)
assert.deepEqual(stages(state.items),['power','main','main','single','core','cardio','stretch'])
// Every exercise keeps its own dose and intervals, and the order is saved.
const sort=list=>[...list].sort((a,b)=>a.id-b.id)
assert.deepEqual(sort(state.items),sort(JSON.parse(before)))
assert.deepEqual(JSON.parse(localStorage.form1).items,state.items)
assert(html().includes('Your workout follows this order')&&!html().includes('Use this order'))
// Circuits alternate muscles ahead of finishing a stage.
state.circuit=true
state.items=[find('Bench press','Barbell'),find('Push-up','Bodyweight'),find('Biceps curl','Barbell')].map(item)
render();assert(html().includes('strength and core exercises are mixed')&&!html().includes('multi-joint lifts'))
const circuit=suggestedOrder(state.items).map(t=>db[t.id].name)
assert.equal(circuit[1],'Biceps curl')
state.circuit=false
assert.equal(suggestedOrder(state.items).map(t=>db[t.id].name)[2],'Biceps curl')
// Two chest presses are kept apart when other lifts can go between them.
state.items=[find('Push-up','Bodyweight'),find('Bench press','Dumbbell'),find('Back squat'),find('Pull-up','Bodyweight'),find('Romanian deadlift','Barbell')].map(item)
const lifts=suggestedOrder(state.items).map(t=>db[t.id].name)
assert(Math.abs(lifts.indexOf('Push-up')-lifts.indexOf('Bench press'))>1)
// Long workouts stay responsive, since every change redraws the analysis.
const started=Date.now()
suggestedOrder(collections.all.filter(d=>orderStage(d)==='main').slice(0,40).map(item))
assert(Date.now()-started<500)
// The result does not depend on the starting order, so accepting settles it.
let seed=7
const random=n=>(seed=seed*16807%2147483647)%n
for(let run=0;run<300;run++){
 state.circuit=run%2===1
 const ids=new Set()
 while(ids.size<2+random(9))ids.add(collections.all[random(collections.all.length)].id)
 const list=[...ids].map((id,i)=>item(db[id],i))
 const once=suggestedOrder(list)
 assert.equal(new Set(once).size,list.length)
 assert.deepEqual(suggestedOrder(once),once)
 assert.deepEqual(suggestedOrder([...list].reverse()).map(t=>t.id),once.map(t=>t.id))
}
console.log('Order stages, circuit alternation, accept, saved doses and stable suggestions passed')
`)
