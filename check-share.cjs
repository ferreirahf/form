const fs=require('fs'),assert=require('assert'),read=x=>fs.readFileSync('docs/'+x,'utf8')
const controls=['favourites','home','map','all'].map(view=>({dataset:{view},setAttribute(k,v){this[k]=v}}))
const nodes={},document={addEventListener(){},querySelector:s=>nodes[s]??={value:'',style:{},focus(){},addEventListener(){},setAttribute(){},classList:{toggle(){}}},querySelectorAll:s=>s==='.collections button'?controls:s==='section'?[document.querySelector('section')]:[]},window={scrollTo(){}},localStorage={}
$('dialog').showModal=$('dialog').close=()=>{}
function $(s){return document.querySelector(s)}
eval(['data.js','extended.js','art.js','app.js'].map(read).join('\n')+`
const output=[],fills=[],paths=[]
class Path2D{constructor(path){paths.push(path)}}
const context={
 measureText:t=>({width:t.length*21}),fillText:(...args)=>output.push(args),
 fill(){fills.push(this.fillStyle)},fillRect(){},scale(){},translate(){},save(){},restore(){},stroke(){},beginPath(){},arc(){}
}
document.createElement=()=>({getContext:()=>context})
const longest=db.reduce((a,b)=>a.name.length>b.name.length?a:b)
const items=[db[6],db[8],db[55],db[13],db[1012],longest,db[25],db.find(d=>d.name==='Biceps curl'&&d.eq==='Barbell')].map((d,i)=>({id:d.id,sets:i+1,reps:10+i}))
const canvas=workoutImage(items)
assert.equal(canvas.width,1080)
const list=output.map(t=>t[0])
assert(list.includes('Front')&&list.includes('Back'))
assert(list.includes('EQUIPMENT')&&list.includes('Barbell')&&list.includes('Bodyweight'))
assert(output.find(t=>t[0]==='Barbell')[1]>output.find(t=>t[0]==='1 × 10')[1])
assert(db.every(d=>d.eq&&d.tags.length))
assert(list.includes('3 × 12 min')&&list.includes('5 × 14 sec')&&list.includes('4 × 13 / side'))
assert(list.indexOf('Biceps curl')<list.indexOf('Push-up'))
assert(fills.filter(x=>x==='#08753d').length>1&&fills.filter(x=>x==='#e96b0a').length>1)
assert(paths.length===2*(musclePaths(false).length+musclePaths(true).length))
assert(output.every(t=>t[2]<canvas.height))
assert($('#shareWorkout').disabled)
state.items=items.slice(0,4);render()
assert(!$('#shareWorkout').disabled)
state.circuit=true;state.roundRest=0
output.length=0
workoutImage([{id:6,sets:3,reps:10,workSeconds:90,rest:30},{id:55,sets:1,reps:5,workSeconds:120,rest:45}])
const circuitLabels=output.map(t=>t[0])
assert(circuitLabels.includes('TIME · REST')&&circuitLabels.includes('90 s · 30 s')&&circuitLabels.includes('120 s · —'))
assert(circuitLabels.some(label=>label.includes('3 rounds   ·   12 min')))
assert(!circuitLabels.some(label=>String(label).includes('between rounds')))
state.roundRest=60;output.length=0
const taller=workoutImage([{id:6,sets:3,reps:10,workSeconds:90,rest:30},{id:55,sets:1,reps:5,workSeconds:120,rest:45}])
assert(output.some(t=>t[0]==='Rest between rounds · 60 s'&&t[2]<taller.height))
assert(output.some(t=>String(t[0]).includes('3 rounds   ·   14 min')))
// A saved workout uses its own settings and name, not the current ones.
output.length=0
const before=JSON.stringify(state)
const named=workoutImage([{id:6,sets:3,reps:10},{id:25,sets:2,reps:12}],{...circuitDefaults,circuit:false},'Força 1')
assert(output.some(t=>t[0]==='Força 1')&&output.some(t=>t[0]===strengthDuration([{id:6,sets:3,reps:10},{id:25,sets:2,reps:12}])+' estimated'))
assert(output.some(t=>t[0]==='3 × 10')&&output.some(t=>String(t[0]).includes('5 sets')))
assert(named.height>workoutImage([{id:6,sets:3,reps:10},{id:25,sets:2,reps:12}],{...circuitDefaults,circuit:false}).height)
output.length=0
state.circuit=false
workoutImage([{id:6,sets:3,reps:10},{id:25,sets:3,reps:10}],{...circuitDefaults,circuit:true,rounds:4,workSeconds:45,rest:20},'Loop')
assert(output.some(t=>t[0]==='45 s · 20 s')&&output.some(t=>String(t[0]).endsWith('4 rounds')))
state.circuit=true
assert.equal(JSON.stringify(state),before)
// Under the offline worker's policy a blob image stays blank, so the app shows a data one.
assert(read('../worker.js').includes("img-src 'self' data:;"))
assert(openWorkoutImage.toString().includes('readAsDataURL')&&!openWorkoutImage.toString().includes('createObjectURL'))
console.log('Standard and circuit workout export checks passed')
`)
