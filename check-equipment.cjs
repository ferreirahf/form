const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
// Start a separate installation with its own storage.
function boot(localStorage={}){
 const nodes={},buttons=['favourites','home','map','all'].map(view=>({dataset:{view},setAttribute(){}}))
 let boxes=[]
 const document={addEventListener(){},querySelector:s=>nodes[s]??={value:'',style:{},click(){return this.onclick()},append(){},focus(){},addEventListener(){},setAttribute(){},classList:{toggle(){}}},querySelectorAll:s=>{
  if(s==='.collections button')return buttons
  if(s!=='#content [data-gear]')return []
  const html=nodes['#content'].innerHTML
  if(boxes.html!==html){
   boxes=[...html.matchAll(/data-gear="(\d+)" (checked)?>([^<]+)/g)].map(m=>({dataset:{gear:m[1]},checked:!!m[2],label:m[3]}))
   boxes.html=html
  }
  return boxes
 }}
 const node=document.querySelector
 Object.assign(node('dialog'),{showModal(){this.open=true},close(){this.open=false}})
 const ctx=vm.createContext({localStorage,window:{scrollTo(){}},document,navigator:{},Blob,URL,setTimeout:()=>0,clearTimeout(){}})
 const run=s=>vm.runInContext(s,ctx)
 for(const name of ['data','extended','art','app'])run(fs.readFileSync('docs/'+name+'.js','utf8'))
 const json=s=>JSON.parse(run('JSON.stringify('+s+')'))
 const choose=(...labels)=>{
  node('#myGear').click()
  for(const box of document.querySelectorAll('#content [data-gear]'))box.checked=labels.includes(box.label)
  node('#saveGear').click()
 }
 return {run,json,node,buttons,localStorage,choose,boxes:()=>{node('#myGear').click();return [...document.querySelectorAll('#content [data-gear]')]}}
}
// A new installation starts with nothing selected.
const a=boot()
assert.deepEqual(a.json('state.equipment'),[])
assert.equal(a.node('#myGear').hidden,true)
a.buttons[1].onclick()
assert.equal(a.node('#myGear').hidden,false)
assert.equal(a.node('#myGear').textContent,'Choose my equipment')
assert(a.node('#list').innerHTML.includes('No equipment selected yet'))
const boxes=a.boxes()
assert(boxes.length>20&&boxes.every(box=>!box.checked))
for(const name of ['Barbell','Dumbbells','Cable','Machine','Treadmill'])assert(boxes.some(box=>box.label===name))
// Selecting equipment fills the view, and plates come with a barbell.
a.choose('Barbell')
assert.equal(a.node('#myGear').textContent,'Edit my equipment · 1 selected')
assert(a.json('collections.home').length>0)
assert(a.json('collections.home').every(d=>d.tags.every(tag=>['Barbell','Plates','Bodyweight'].includes(tag))))
a.choose('BOSU')
assert(a.json('collections.home').some(d=>d.name==='Push-up'))
assert(!a.json('collections.home').some(d=>d.tags.length===1&&d.tags[0]==='Bodyweight'))
a.choose('Lat pulldown machine')
assert.deepEqual(a.json('collections.home.map(d=>d.name)'),['Lat pulldown'])
// BOSU is one option and covers both positions, which keep their own labels.
assert(!boxes.some(box=>box.label==='Inverted BOSU'))
a.choose('BOSU')
for(const eq of ['BOSU','Inverted BOSU'])assert(a.json('collections.home').some(d=>d.name==='Push-up'&&d.eq===eq))
// A removed tag cannot remain as the active equipment filter.
a.choose('Dumbbells','Bench')
a.run("equipment=picker.value='Bench'")
a.choose('Dumbbells')
assert.equal(a.run('equipment'),'All')
// Choices survive a relaunch and travel in a full backup.
a.run('toggleStars([6])')
const again=boot(a.localStorage)
assert.deepEqual(again.json('state.equipment'),['Dumbbells'])
assert.deepEqual(again.json('collections.home'),a.json('collections.home'))
const backup=JSON.stringify(a.json('fullBackup()'))
const b=boot()
assert.equal(b.run('restoreBackup(readBackup('+backup+'))'),true)
assert.deepEqual(b.json('state.equipment'),['Dumbbells'])
assert.deepEqual(b.json('collections.favourites.map(d=>d.id)'),[6])
assert.equal(b.run('state.restoredCatalogue'),undefined)
// A failed write keeps the previous selection.
const full=boot(Object.defineProperty({},'form1',{get:()=>a.localStorage.form1,set(){throw Error('quota')}}))
full.choose('Cable')
assert.deepEqual(full.json('state.equipment'),['Dumbbells'])
assert(full.node('#gearError').textContent.includes('Could not save'))
// Earlier releases had default favourites and equipment. Updates and restores keep them.
const defaults=a.json("db.filter(d=>d.curated).map(d=>d.id)").filter(id=>id!==6)
const old=JSON.parse(backup)
old.catalogue.exercises=JSON.parse(JSON.stringify(old.catalogue.exercises).replaceAll('"curated":','"favourite":'))
old.catalogue.inventory=['Barbell','Bench','Inverted BOSU','Plates']
for(const d of old.catalogue.exercises)if(d.support==='Inverted BOSU')d.tags[0]='Inverted BOSU'
delete old.workouts.equipment
old.workouts.starChanges={6:false}
const c=boot()
assert.equal(c.run('restoreBackup(readBackup('+JSON.stringify(old)+'))'),true)
assert.equal(c.run('state.restoredCatalogue'),undefined)
assert.deepEqual(c.json('state.equipment'),['Barbell','Bench','BOSU','Plates'])
assert.deepEqual(c.json('collections.favourites.map(d=>d.id)').sort((x,y)=>x-y),defaults)
// A customised older catalogue keeps its BOSU exercises after a relaunch.
old.catalogue.exercises[6].name='Custom curl'
const custom=boot({form1:JSON.stringify({...old.workouts,restoredCatalogue:old.catalogue})})
assert.equal(custom.run('db[6].name'),'Custom curl')
assert(custom.json('collections.home').some(d=>d.eq==='Inverted BOSU'))
const updated=boot({form1:JSON.stringify(old.workouts)})
assert.deepEqual(updated.json('collections.favourites.map(d=>d.id)').sort((x,y)=>x-y),defaults)
assert.equal(updated.json('collections.home').length,605)
console.log('Empty start, equipment choices, filters, relaunch, backup, write failure and earlier release defaults passed')
