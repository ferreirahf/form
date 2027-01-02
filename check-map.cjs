const fs=require('fs'),assert=require('assert'),read=x=>fs.readFileSync('docs/'+x,'utf8')
const controls=['favourites','home','map','all'].map(view=>({dataset:{view},setAttribute(k,v){this[k]=v}}))
const nodes={},document={addEventListener(){},querySelector:s=>nodes[s]??={value:'',style:{},focus(){},addEventListener(){},setAttribute(){},classList:{toggle(){}}},querySelectorAll:s=>s==='.collections button'?controls:s==='section'?[document.querySelector('section')]:[]},window={scrollTo(){}},localStorage={}
$('dialog').showModal=$('dialog').close=()=>{}
function $(s){return document.querySelector(s)}
eval(['data.js','extended.js','art.js','app.js'].map(read).join('\n')+`
const headings=()=>[...$('#list').innerHTML.matchAll(/data-muscle="(.*?)"/g)].map(x=>x[1])
const listed=()=>new Set([...$('#list').innerHTML.matchAll(/class="row[^>]*>|data-id="(\\d+)"/g)].map(x=>x[1]).filter(Boolean).map(Number))
const shaded=()=>[...new Set([...$('#muscleMap').innerHTML.matchAll(/data-part="([^"]*)" aria-pressed="true"/g)].map(x=>x[1]))].sort()
const expected=keys=>new Set(db.filter(d=>!d.retired&&d.p.some(key=>keys.includes(key))).map(d=>d.id))
assert(read('index.html').match(/data-view="home".*data-view="map".*data-view="all"/))
views[2].onclick()
assert.equal(state.view,'map')
assert.equal($('#musclePicker').hidden,false)
assert.equal($('#libraryTools').open,false)
assert($('#resultCount').hidden&&!headings().length)
// Every primary muscle in the catalogue can be reached on the body.
for(const key of muscleNames){
 assert($('#muscleMap').innerHTML.includes('data-part="'+key+'"'),key)
 togglePart(key)
 assert.deepEqual(headings(),[key])
 assert.deepEqual(shaded(),[key])
 assert.deepEqual(listed(),expected([key]))
 togglePart(key)
 assert(!headings().length&&!shaded().length)
}
// Several muscles combine, newest first. Secondary muscles don't count.
togglePart('Chest');togglePart('Calves')
assert.deepEqual(headings(),['Calves','Chest'])
assert.deepEqual(listed(),expected(['Chest','Calves']))
assert(db.some(d=>d.s.includes('Calves')&&!listed().has(d.id)))
// Equipment narrows the list and survives a muscle without it.
picker.value='Machine';picker.onchange()
assert([...listed()].every(id=>db[id].tags.includes('Machine')))
togglePart('Chest')
assert.equal(equipment,'Machine')
// Other views ignore the selection, and returning keeps it with the filter in sight.
views[3].onclick()
assert($('#musclePicker').hidden&&$('#libraryTools').open&&headings().length>1)
views[2].onclick()
assert.deepEqual(headings(),['Calves'])
assert($('#libraryTools').open)
// Backups keep the view, and a restore clears the selection.
const backup=readBackup(JSON.parse(JSON.stringify(fullBackup())))
assert.equal(backup.view,'map')
assert(restoreBackup(backup))
assert(!mapMuscles.length&&!shaded().length)
console.log('Muscle map regions, primary matching, multiple selection, filters and restore passed')
`)
