const fs=require('fs'),assert=require('assert'),read=x=>fs.readFileSync('docs/'+x,'utf8')
const controls=['favourites','home','map','all'].map(view=>({dataset:{view},setAttribute(k,v){this[k]=v}}))
const nodes={},document={addEventListener(){},querySelector:s=>nodes[s]??={value:'',style:{},focus(){},addEventListener(){},setAttribute(){},classList:{toggle(){}}},querySelectorAll:s=>s==='.collections button'?controls:s==='section'?[document.querySelector('section')]:[]},window={scrollTo(){}},localStorage={}
$('dialog').showModal=$('dialog').close=()=>{}
function $(s){return document.querySelector(s)}
eval(['data.js','extended.js','art.js','app.js'].map(read).join('\n')+`
// Give each view something to filter.
state.equipment=alphabetical(catalogue.filter(d=>!d.extra).flatMap(d=>d.tags))
refreshEquipment()
toggleStars([0,6])
function openFilters(){
 $('#filter').onclick()
 return $('#group').innerHTML.includes('value="Neck"')
}
function applyNeck(){
 $('#group').value='Neck'
 $('#group').onchange()
 $('#applyFilters').onclick()
}
for(const button of [views[3],views[1]]){
 button.onclick()
 assert(openFilters());applyNeck()
 assert.equal(muscle,'Neck')
 assert(!$('#resultCount').textContent.startsWith('0 '))
 views[0].onclick()
 assert.equal(muscle,'')
 assert.equal($('#query').placeholder,'Search exercises')
 assert(!openFilters())
 applyNeck()
 assert.equal(muscle,'')
 assert(!$('#resultCount').textContent.startsWith('0 '))
 muscle='Neck';render()
 assert.equal(muscle,'')
}
for(const button of views){
 button.onclick()
 for(const tag of ['All',...new Set(inView().flatMap(d=>d.tags))]){
  picker.value=tag;picker.onchange()
  openFilters()
  for(const key of muscleNames){
   const count=inView().filter(d=>hasGear(d,tag)&&hasMuscle(d,key)).length
   assert.equal($('#group').innerHTML.includes('value="'+key+'"'),count>0)
  }
 }
 picker.value='All';picker.onchange()
}
console.log('Neck transitions, stale selection and all muscle menu options passed')
`)
