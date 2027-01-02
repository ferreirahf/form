const fs=require('fs'),assert=require('assert'),read=x=>fs.readFileSync('docs/'+x,'utf8')
const controls=['favourites','home','map','all'].map(view=>({dataset:{view},setAttribute(k,v){this[k]=v}}))
const nodes={},document={addEventListener(){},querySelector:s=>nodes[s]??={value:'',style:{},focus(){},addEventListener(){},setAttribute(){},classList:{toggle(){}}},querySelectorAll:s=>s==='.collections button'?controls:s==='section'?[document.querySelector('section')]:[]},window={scrollTo(){}},localStorage={}
$('dialog').showModal=$('dialog').close=()=>{}
function $(s){return document.querySelector(s)}
eval(['data.js','extended.js','art.js','app.js'].map(read).join('\n')+`
const copy=x=>JSON.parse(JSON.stringify(x))
state.items=[{id:1012,sets:3,reps:90},{id:6,sets:2,reps:10}]
state.saved=[{name:"Monday",items:copy(state.items)}]
state.technique={6:"Steady curl"}
state.view='all'
state.equipment=['Barbell','Dumbbells']
state.starChanges={6:true}
refreshEquipment();refreshFavourites()
const original=copy(fullBackup())
const next=readBackup(original)
assert.equal(next.restoredCatalogue,undefined)
assert.equal(original.count,1033)
assert.equal(original.catalogue.exercises.filter(x=>'favourite' in x).length,0)
assert.equal(original.catalogue.exercises.filter(x=>!x.retired).length,1032)
assert.equal(next.saved[0].name,"Monday")
assert.deepEqual(next.items,state.items)
assert.deepEqual(next.technique,state.technique)
assert.equal(next.view,'all')
assert.deepEqual(next.equipment,['Barbell','Dumbbells'])
assert.deepEqual(next.starChanges,{6:true})
const older=copy(state)
assert.deepEqual(readBackup(older).items,state.items)
assert.throws(()=>readBackup({...older,items:[{id:3000,sets:1,reps:12}]}))
for(const corrupt of [b=>b.catalogue.exercises.pop(),b=>b.catalogue.exercises[0].name='<img src=x>',b=>b.workouts.items[0].id=-1,b=>b.catalogue.exercises[2].p=null,b=>b.format='unknown',b=>b.workouts.equipment='Barbell',b=>b.workouts.equipment=[3]]){
 const b=copy(original);corrupt(b);assert.throws(()=>readBackup(b))
}
const different=copy(original)
different.catalogue.exercises[6].name='Restored curl'
different.catalogue.exercises[6].steps=['My test cue']
different.workouts.starChanges={}
different.workouts.equipment=different.catalogue.inventory=['Dumbbells']
state.saved=[];state.items=[];state.equipment=[];state.starChanges={}
assert(restoreBackup(readBackup(different)))
assert.equal(state.saved[0].name,'Monday')
assert.equal(db[6].name,'Restored curl')
assert.equal(db[6].steps[0],'My test cue')
assert(!collections.favourites.some(d=>d.id===6))
assert(!collections.home.some(d=>d.tags.includes('Barbell')))
assert.deepEqual(copy(fullBackup()).catalogue,different.catalogue)
assert.equal(JSON.parse(localStorage.form1).restoredCatalogue.exercises[6].name,'Restored curl')
assert(restoreBackup(readBackup(original)))
assert.deepEqual(copy(fullBackup()).catalogue,original.catalogue)
state.lastBackup=Date.now();updateReminder();assert($('#backupReminder').hidden)
state.lastBackup-=weekMs;updateReminder();assert(!$('#backupReminder').hidden)
const before=localStorage.form1
Object.defineProperty(localStorage,'form1',{get:()=>before,set:()=>{throw Error('quota')}})
assert.equal(restoreBackup(readBackup(different)),false)
assert.equal(db[6].name,original.catalogue.exercises[6].name)
console.log('Full export, restore, custom catalogue, legacy import, corruption, reminder and quota tests passed')
`)
