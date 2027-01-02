const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
// The launch graphic must never own input or depend on an animation finishing.
if(typeof document.getElementById==='function'){
 const splash=$('.splash')
 if(splash){
  const dismiss=()=>splash.remove()
  splash.addEventListener('animationend',dismiss,{once:true})
  setTimeout(dismiss,1300)
 }
}
all('i').forEach(el=>el.innerHTML=icon(el.dataset.i))
const alphabetical=values=>[...new Set(values)].sort((a,b)=>a.localeCompare(b,'en'))
const defaultReps=10
const circuitDefaults={rounds:3,workSeconds:60,rest:30,roundRest:60}
const circuitChoices={
 rounds:Array.from({length:50},(_,i)=>i+1),
 workSeconds:[...Array.from({length:24},(_,i)=>(i+1)*5),...Array.from({length:12},(_,i)=>135+i*15),...Array.from({length:110},(_,i)=>330+i*30)],
 rest:Array.from({length:61},(_,i)=>i*5)
}
circuitChoices.roundRest=circuitChoices.rest
// Intervals that each exercise can override.
const timingKeys=['workSeconds','rest']
const circuitKeys=Object.keys(circuitDefaults)
function timingOptions(key,value){
 return circuitChoices[key].map(v=>`<option value="${v}"${v===value?' selected':''}>${v}</option>`).join('')
}
function readTiming(data,plan=false){
 const result={}
 if(plan){
  checkBackup(data.circuit===undefined||typeof data.circuit==='boolean')
  result.circuit=!!data.circuit
  checkBackup(data.rounds===undefined||circuitChoices.rounds.includes(data.rounds))
  result.rounds=data.rounds??circuitDefaults.rounds
  checkBackup(data.roundRest===undefined||circuitChoices.roundRest.includes(data.roundRest))
  // Workouts made before this setting existed keep their original length.
  result.roundRest=data.roundRest??(data.items?.length?0:circuitDefaults.roundRest)
 }
 for(const key of timingKeys){
  let value=data[key]
  if(key==='workSeconds'&&value===undefined&&data.minutes!==undefined){
   checkBackup(typeof data.minutes==='number'&&data.minutes>=0.5&&Number.isInteger(data.minutes*2))
   value=data.minutes*60
  }
  if(value===undefined)continue
  checkBackup(circuitChoices[key].includes(value))
  result[key]=value
 }
 return result
}
// Timings come from the current workout unless a saved one is passed as plan.
function activeSeconds(items,plan=state){
 return items.reduce((sum,t)=>sum+(t.workSeconds??plan.workSeconds),0)
}
function circuitRest(items,plan=state){
 return items.slice(0,-1).reduce((sum,t)=>sum+(t.rest??plan.rest),0)
}
// Rest between rounds applies after every round except the last.
function totalRest(items,plan=state){
 return items.length?circuitRest(items,plan)*plan.rounds+plan.roundRest*(plan.rounds-1):0
}
function circuitDuration(items,plan=state){
 const seconds=activeSeconds(items,plan)*plan.rounds+totalRest(items,plan)
 return seconds%60?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' min':seconds/60+' min'
}
function strengthDuration(items){
 const time=items.reduce((sum,t)=>sum+t.sets*t.reps*(db[t.id].timed?60:db[t.id].k*(db[t.id].seconds?1:3))+60*(t.sets-1),0)+120*Math.max(0,items.length-1)
 return Math.ceil(time/60)+' min'
}
function circuitFields(t){
 return timingKeys.map(key=>`<label>${key==='workSeconds'?'Time (sec)':'Rest (sec)'}<select data-key="${key}" data-item="${t.id}">${timingOptions(key,t[key]??state[key])}</select></label>`).join('')
}
function syncMode(){
 $('#circuit').checked=!!state.circuit
 $('#strengthFields').hidden=!!state.circuit
 $('#circuitFields').hidden=!state.circuit
 $('#circuitNote').hidden=!state.circuit
 $('#restNote').hidden=!state.circuit||!state.items.length
 if(state.circuit)$('#restNote').textContent=state.rounds+(state.rounds===1?' round':' rounds')+' · '+circuitDuration(state.items)+' total. '+(state.roundRest&&state.rounds>1?'Includes '+state.roundRest+' s rest between rounds.':'Rest between exercises only.')
 for(const key of circuitKeys)$('#'+key).value=state[key]
}

function applyDefaults(data){
 // Only migrate the old picker default, keeping each workout's own rep counts.
 if(!data.repDefaultVersion && data.reps===12)data.reps=defaultReps
 // Older plans stored exercise time in minutes and rest in seconds.
 for(const plan of [data,...data.saved]){
  Object.assign(plan,circuitDefaults,readTiming(plan,true))
  delete plan.minutes
  for(const item of plan.items){
   Object.assign(item,readTiming(item))
   delete item.minutes
  }
 }
 data.history=historyEntries(data.history??[])
 data.repDefaultVersion=1
 data.technique=validateNotes(data)
 readChoices(data)
 return data
}
// Releases before v54 shipped with default favourites and equipment. Turn those
// defaults into the user's own choices so an update or restore keeps them.
function keepEarlierStars(changes){
 const stars=Object.fromEntries(db.filter(d=>d.curated).map(d=>[d.id,true]))
 return Object.fromEntries(Object.entries({...stars,...changes}).filter(([,on])=>on))
}
// Earlier releases listed Inverted BOSU as separate equipment.
const mergeBosu=tags=>[...new Set(tags.map(tag=>tag==='Inverted BOSU'?'BOSU':tag))]
function mergeCatalogueBosu(c){
 c.inventory=mergeBosu(c.inventory)
 for(const d of c.exercises)d.tags=mergeBosu(d.tags)
}
function readChoices(data){
 if(Array.isArray(data.equipment)){
  data.equipment=mergeBosu(data.equipment.filter(tag=>typeof tag==='string'))
  return
 }
 if(data.restoredCatalogue)data.equipment=[...data.restoredCatalogue.inventory]
 else{
  data.equipment=alphabetical(catalogue.filter(d=>!d.extra).flatMap(d=>d.tags))
  data.starChanges=keepEarlierStars(data.starChanges)
 }
}
// The bundled catalogue remains the default. A different restored snapshot
// travels with the plan in one atomic localStorage write.
const backupFormat='form-full-v1'
const supportedPoses=new Set(db.map(d=>d.pose))
const weekMs=7*24*60*60*1000
function snapshot(){
 return {exercises:db,inventory,muscles,moves,suggestions:catalogue.map(d=>d.id)}
}
// Equipment is a personal choice, and older copies label curated records as
// favourites. Neither makes a catalogue different from the bundled one.
function sameCatalogue(a,b){
 const key=c=>JSON.stringify([c.exercises,c.muscles,c.moves,c.suggestions]).replaceAll('"favourite":','"curated":')
 return key(a)===key(b)
}
function checkBackup(ok){if(!ok)throw Error('Invalid Form backup')}
function verifyCatalogue(c){
 const label=v=>typeof v==='string'&&v.length>0&&v.length<500&&!/[<>"\r\n]/.test(v)
 const labels=v=>Array.isArray(v)&&v.every(label)
 const list=c.exercises
 checkBackup(Array.isArray(list)&&list.length>0&&list.length<20000)
 checkBackup(labels(c.inventory)&&labels(c.muscles)&&c.muscles.length===13&&labels(c.moves))
 checkBackup(Array.isArray(c.suggestions)&&c.suggestions.every(id=>Number.isInteger(id)&&list[id]))
 list.forEach((d,i)=>{
  checkBackup(d.id===i&&label(d.name)&&label(d.eq)&&supportedPoses.has(d.pose)&&[1,2].includes(d.k))
  checkBackup(labels(d.p)&&d.p.length&&labels(d.s)&&labels(d.m)&&d.m.length&&labels(d.tags)&&d.tags.length)
  checkBackup(Array.isArray(d.steps)&&d.steps.length&&d.steps.every(t=>typeof t==='string'&&t.trim()))
  for(const key of ['category','support','sourceId','level'])checkBackup(d[key]===undefined||label(d[key]))
  for(const key of ['extra','retired','manualOnly','timed','seconds','favourite','curated'])checkBackup(d[key]===undefined||typeof d[key]==='boolean')
  checkBackup(!d.aliases||labels(d.aliases))
 })
}
function useCatalogue(c){
 for(const [target,source] of [[db,c.exercises],[muscles,c.muscles],[moves,c.moves]]){
  target.length=0
  for(const value of source)target.push(value)
 }
 const active=db.filter(d=>!d.retired)
 collections.all=collections.map=active.sort(byName)
 catalogue.splice(0,catalogue.length,...c.suggestions.map(id=>db[id]))
}
function fullBackup(now=Date.now()){
 const {restoredCatalogue,lastBackup,...workouts}=state
 return {format:backupFormat,created:now,workouts,catalogue:snapshot(),count:db.length}
}
function readBackup(raw){
 const full=raw.format===backupFormat
 checkBackup(full||(!('format' in raw)&&!('catalogue' in raw)&&!('restoredCatalogue' in raw)))
 if(full){
  verifyCatalogue(raw.catalogue)
  mergeCatalogueBosu(raw.catalogue)
  checkBackup(raw.count===raw.catalogue.exercises.length&&Number.isSafeInteger(raw.created)&&raw.created>0&&raw.created<8640000000000000)
 }
 const data=full?raw.workouts:raw, records=full?raw.catalogue.exercises:db
 function validDose(t,d){
  return Number.isInteger(t.sets)&&t.sets>=1&&t.sets<=5&&Number.isInteger(t.reps)&&t.reps>=1&&(t.reps<=50||d?.seconds&&durations.includes(t.reps))
 }
 function plan(w){
  checkBackup(Array.isArray(w.items))
  return w.items.map(t=>{
   checkBackup(Number.isInteger(t.id)&&records[t.id]&&validDose(t,records[t.id]))
   return {id:t.id,sets:t.sets,reps:t.reps,...readTiming(t)}
  })
 }
 checkBackup(validDose(data)&&Array.isArray(data.saved))
 const saved=data.saved.map(w=>{
  checkBackup(typeof w.name==='string')
  return {name:w.name,...readTiming(w,true),items:plan(w)}
 })
 const technique={}
 for(const [key,text] of Object.entries(data.technique??(full?{}:state.technique||{}))){
  checkBackup(/^\d+$/.test(key)&&records[key]&&typeof text==='string'&&text.length<=300)
  technique[key]=text
 }
 const next={...circuitDefaults,...readTiming(data,true),sets:data.sets,reps:!data.repDefaultVersion&&data.reps===12?10:data.reps,repDefaultVersion:1,
  saved,items:plan(data),technique,view:Object.hasOwn(collections,data.view)?data.view:'favourites'}
 next.history=historyEntries(data.history===undefined?state.history:data.history,records)
 if(Number.isInteger(data.currentPlan)&&saved[data.currentPlan])next.currentPlan=data.currentPlan
 const changes=full?data.starChanges:state.starChanges
 if(changes!==undefined){
  checkBackup(changes&&typeof changes==='object'&&!Array.isArray(changes))
  for(const [id,value] of Object.entries(changes))checkBackup(/^\d+$/.test(id)&&records[id]&&typeof value==='boolean')
  next.starChanges={...changes}
 }
 const gear=full?data.equipment??raw.catalogue.inventory:state.equipment
 checkBackup(Array.isArray(gear)&&gear.length<500&&gear.every(tag=>typeof tag==='string'&&tag.length>0&&tag.length<500))
 next.equipment=mergeBosu(gear)
 if(full){
  next.lastBackup=Math.min(raw.created,Date.now())
  if(state.restoredCatalogue||!sameCatalogue(raw.catalogue,snapshot()))next.restoredCatalogue=raw.catalogue
  else if(raw.catalogue.exercises.some(d=>d.favourite))next.starChanges=keepEarlierStars(next.starChanges)
 }else if(state.restoredCatalogue)next.restoredCatalogue=state.restoredCatalogue
 return next
}
function restoreBackup(next){
 // A quota error must leave the previous plan and the running UI intact.
 try{localStorage.form1=JSON.stringify(next)}catch{
  modal('Restore failed','<p>Free up storage and try again. Your current workouts are unchanged.</p>')
  return false
 }
 storageReadFailed=false
 state=next
 if(next.restoredCatalogue){
  useCatalogue(next.restoredCatalogue)
  muscleNames=alphabetical(db.flatMap(d=>d.p))
 }
 refreshFavourites()
 refreshEquipment()
 view=next.view
 equipment='All'
 muscle=exactExercise=$('#query').value=''
 mapMuscles=[]
 expanded.clear()
 $('#sets').value=state.sets
 $('#reps').value=state.reps
 configureView()
 foldTools()
 render()
 showPlanHistory(false)
 notice('Backup restored')
 return true
}
let state={circuit:false,...circuitDefaults,sets:3,reps:defaultReps,repDefaultVersion:1,items:[],saved:[],history:[],equipment:[]},equipment='All',muscle='',timer
let storageReadFailed=false
try{
 const stored=JSON.parse(localStorage.form1||'null')
 if(stored?.restoredCatalogue){
  verifyCatalogue(stored.restoredCatalogue)
  mergeCatalogueBosu(stored.restoredCatalogue)
  useCatalogue(stored.restoredCatalogue)
 }
 state=applyDefaults(stored||state)
}catch{storageReadFailed=true}
function isFavourite(d){
 return state.starChanges?.[d.id]??!!d.favourite
}
function refreshFavourites(){
 collections.favourites=collections.all.filter(isFavourite)
}
// These come with other listed gear, so choosing that gear is enough.
const impliedGear={Bodyweight:tags=>tags.length>1,Plates:tags=>tags.includes('Barbell'),Machine:tags=>tags.includes('Lat pulldown machine')}
function hasEquipment(d){
 return d.tags.every(tag=>inventory.includes(tag)||!!impliedGear[tag]?.(d.tags))
}
function refreshEquipment(){
 inventory.splice(0,inventory.length,...state.equipment)
 collections.home=collections.all.filter(hasEquipment)
}
function starButton(variants){
 const count=variants.filter(isFavourite).length
 const status=!count?'false':count===variants.length?'true':'mixed'
 const first=variants[0]
 const label=first.name+(variants.length>1?' (shown variations)':' · '+first.eq)
 return `<button type="button" class="star" data-star="${variants.map(d=>d.id).join(',')}" aria-pressed="${status}" aria-label="Favourite ${label}"><svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true" fill="${status==='true'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2 15 8.5 22 9.4 17 14.4 18.2 21.5 12 18 5.8 21.5 7 14.4 2 9.4 9 8.5Z"/>${status==='mixed'?'<path fill="currentColor" d="M12 2V18L5.8 21.5 7 14.4 2 9.4 9 8.5Z"/>':''}</svg></button>`
}
function toggleStars(ids){
 const rows=ids.map(id=>db[id])
 const on=!rows.every(isFavourite)
 const previous=state.starChanges
 const changes={...previous}
 for(const d of rows){
  if(on===!!d.favourite)delete changes[d.id]
  else changes[d.id]=on
 }
 state.starChanges=changes
 if(!persist()){
  state.starChanges=previous
  updateReminder()
  return
 }
 refreshFavourites()
 configureView()
 render()
 notice(on?'Added to Favourites':'Removed from Favourites')
}
refreshFavourites()
refreshEquipment()
function persist(){updateReminder();if(storageReadFailed)return false;try{localStorage.form1=JSON.stringify(state);return true}catch{notice('Storage unavailable. Export a backup.');return false}}
function notice(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2900)}
function page(n){all('section').forEach((el,i)=>el.classList.toggle('show',i===n));all('nav button').forEach((el,i)=>el.classList.toggle('active',i===n));window.scrollTo(0,0)}
all('nav button').forEach((el,i)=>el.onclick=()=>page(i));page(0)
const options=(key,val)=>Array.from({length:key==='sets'?5:50},(_,i)=>`<option ${i+1===val?'selected':''}>${i+1}</option>`).join('')
$('#circuit').onchange=e=>{
 state.circuit=e.target.checked
 render()
}
for(const key of circuitKeys){
 const field=$('#'+key)
 field.innerHTML=timingOptions(key,state[key])
 field.onchange=()=>{
  state[key]=Number(field.value)
  if(timingKeys.includes(key))for(const item of state.items)item[key]=state[key]
  render()
 }
}
for(let key of ['sets','reps']){
let el=$('#'+key);el.innerHTML=options(key,state[key]);el.onchange=()=>{state[key]=+el.value;for(const item of state.items)if(!db[item.id].timed&&!(key==='reps'&&db[item.id].seconds))item[key]=state[key];render()}}
const picker=$('#equipment')
const views=all('.collections button')
let view=Object.hasOwn(collections,state.view)?state.view:'favourites'
const expanded=new Set()
let lastFilter
function resetList(){
 library()
 $('#list').scrollTop=0
}
const hasMuscle=(d,key)=>!key||d.p.includes(key)||d.s.includes(key)
const hasGear=(d,tag)=>tag==='All'||d.tags.includes(tag)
// Muscles picked on the body, newest first. Only primary muscles count.
let mapMuscles=[]
const inView=()=>view==='map'&&mapMuscles.length?collections.map.filter(d=>d.p.some(key=>mapMuscles.includes(key))):collections[view]
let exactExercise=''
const normalize=x=>x.toLowerCase().replace(/[- ]+/g,' ').trim()
function viewMatches(tag,key='',query=''){
 const term=normalize(query)
 return inView().filter(d=>hasGear(d,tag)&&hasMuscle(d,key)&&(!term||
  normalize([d.name,d.eq,d.category,...(d.aliases||[]),...d.tags,...d.p,...d.s,...d.m].join(' ')).includes(term)))
}
const availableExercises=(tag,key,query='')=>alphabetical(viewMatches(tag,key,query).map(d=>d.name))
const availableMuscles=(tag,query='')=>alphabetical(viewMatches(tag,'',query).flatMap(d=>[...d.p,...d.s]))
const viewTitles={favourites:'Favourites',home:'My Equipment',map:'Muscle Map',all:'All Exercises'}
function configureView(){
 for(const button of views)button.setAttribute('aria-pressed',String(button.dataset.view===view))
 $('#myGear').hidden=view!=='home'
 $('#myGear').textContent=state.equipment.length?'Edit my equipment · '+state.equipment.length+' selected':'Choose my equipment'
 $('#musclePicker').hidden=view!=='map'
 $('#libraryTools').className=view==='map'?'folds':''
 if(view!=='map')$('#libraryTools').open=true
 // Every tag stays listed in Muscle Map, so picking a muscle never resets the choice.
 const tags=alphabetical(collections[view].flatMap(d=>d.tags))
 if(!tags.includes(equipment))equipment='All'
 picker.innerHTML=['All',...tags].map(name=>`<option>${name}</option>`).join('')
 picker.value=equipment
 reconcileFilters()
}
function reconcileFilters(){
 const search=exactExercise?'':$('#query').value
 if(muscle&&!availableMuscles(equipment,search).includes(muscle))muscle=''
 if(exactExercise&&!availableExercises(equipment,muscle).includes(exactExercise)){
  exactExercise=''
  $('#query').value=''
 }
}
// Keep exercises right below the body, but never hide a filter that is in use.
function foldTools(){
 $('#libraryTools').open=view!=='map'||equipment!=='All'||!!muscle||!!$('#query').value
}
for(const button of views)button.onclick=()=>{
 view=state.view=button.dataset.view
 configureView()
 foldTools()
 persist()
 resetList()
}
// List catch-all labels last. They cover gear the catalogue doesn't name.
const gearLabels={Bodyweight:'Bodyweight (no equipment)',Other:'Other equipment','Special equipment':'Special equipment (varies)'}
function gearOptions(){
 const last=['Other','Special equipment']
 const tags=alphabetical(collections.all.flatMap(d=>d.tags))
 return [...tags.filter(tag=>!last.includes(tag)),...last.filter(tag=>tags.includes(tag))]
}
function chooseEquipment(){
 const tags=gearOptions()
 modal('My equipment','<p>Select what you can use. My Equipment then shows exercises that need nothing else.</p><div class="gearList" role="group" aria-label="Equipment">'+tags.map((tag,i)=>`<label><input type="checkbox" data-gear="${i}" ${state.equipment.includes(tag)?'checked':''}>${escapeCue(gearLabels[tag]||tag)}</label>`).join('')+'</div><button type="button" class="lime" id="saveGear">Save equipment</button><button type="button" id="clearGear">Clear selection</button><p role="alert" id="gearError"></p>')
 const boxes=()=>all('#content [data-gear]')
 $('#clearGear').onclick=()=>boxes().forEach(box=>{box.checked=false})
 $('#saveGear').onclick=()=>{
  const previous=state.equipment
  state.equipment=boxes().filter(box=>box.checked).map(box=>tags[box.dataset.gear])
  if(!persist()){state.equipment=previous;$('#gearError').textContent='Could not save. Check device storage.';return}
  refreshEquipment()
  configureView()
  dialog.close()
  resetList()
  notice('Equipment saved on this device')
 }
}
$('#myGear').onclick=chooseEquipment
configureView()
foldTools()
picker.onchange=()=>{equipment=picker.value;reconcileFilters();resetList()}
const names=a=>a.join(', ').replaceAll('-',' ')||'None'
const selected=id=>state.items.some(t=>t.id===id)
// Catalogues restored from earlier releases mark curated records as favourites.
const isCurated=d=>!!(d.curated||d.favourite)
function equipmentText(d){
 if(d.support==='BOSU'||d.support==='Inverted BOSU')return d.eq+(d.pose==='toeTap'?' · Toe taps':'')
 if(d.name===aroundWorld.name)return d.eq+' · Waist pass'
 if(d.sourceId&&!isCurated(d))return d.tags.join(' · ')+' · '+d.category
 if(d.extra)return d.eq+' · Requires '+d.support
 return d.eq+(d.support?' · '+d.support:'')
}
function validateNotes(data){
 const notes={}
 for(const [id,value] of Object.entries(data.technique||{})){
  if(/^\d+$/.test(id)&&db[id]&&typeof value==='string'&&value.trim())notes[id]=value.trim().slice(0,300)
 }
 return notes
}
const escapeCue=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function technique(d){
 const custom=state.technique?.[d.id]
 const full=custom||(d.steps||[]).join(' ')
 const long=!custom&&full.length>200
 const preview=long?full.slice(0,198).replace(/\s+\S*$/,'')+'…':full
 return `<button type="button" class="technique" data-note="${d.id}"><span>${escapeCue(preview)}</span>${long?'View full instructions':'Edit description'}</button>`
}
function showTechnique(id){
 const d=db[id]
 if(state.technique?.[id]||(d.steps||[]).join(' ').length<=200)return editTechnique(id)
 modal(d.name,`<button type="button" class="lime" id="customise">Edit description</button><ol class="steps">${(d.steps||[]).map(step=>'<li>'+escapeCue(step)+'</li>').join('')}</ol><small>Free Exercise DB</small>`)
 dialog.scrollTop=0
 $('#customise').onclick=()=>editTechnique(id)
}
function editTechnique(id){
 const d=db[id],old=state.technique||{}
 modal('Exercise description',`<label for="cue"></label><textarea id="cue" maxlength="300" rows="4" placeholder="How do you perform this exercise?"></textarea><small id="remaining"></small><p>Shown wherever you use this variation on this device.</p><button class="lime" type="button" id="saveCue">Save description</button><button type="button" id="removeCue">Restore original description</button><p role="alert" id="cueError"></p>`)
 $('#content label').textContent=d.name+' · '+equipmentText(d)
 const input=$('#cue'),save=$('#saveCue')
 const original=(d.steps||[]).join(' ')
 input.value=old[id]||(original.length<=300?original:'')
 dialog.scrollTop=0
 if(original.length>300||old[id]){
  const reference=document.createElement('details')
  reference.innerHTML='<summary>Original instructions</summary>'+(d.steps||[]).map(step=>'<p>'+escapeCue(step)+'</p>').join('')
  $('#content').append(reference)
 }
 input.oninput=()=>{
  $('#remaining').textContent=input.value.length+' / 300'
  save.disabled=!input.value.trim()
 }
 input.oninput()
 function commit(text){
  state.technique={...old}
  if(text)state.technique[id]=text
  else delete state.technique[id]
  if(!persist()){state.technique=old;$('#cueError').textContent='Could not save. Check device storage.';return}
  dialog.close()
  render()
 }
 save.onclick=()=>commit(input.value.trim())
 if(old[id])$('#removeCue').onclick=()=>commit('')
 else $('#removeCue').remove()
 input.focus()
}
// The still picture, marked when an animation exists. Tapping it opens the movement.
function thumb(d){
 return '<span class="thumb">'+pic(d)+(motion.has(d)?'<svg class="playMark" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8"/><path d="M6 4.5L11.5 8L6 11.5Z"/></svg>':'')+'</span>'
}
function picButton(d){
 return '<button type="button" class="picOpen" data-show="'+d.id+'" aria-haspopup="dialog" aria-label="Show '+d.name+'">'+thumb(d)+'</button>'
}
function row(d,why,stars=false){
let on=selected(d.id)
const button=`<div class="exRow${on?' on':''}">${picButton(d)}<button data-id="${d.id}" aria-pressed="${on}" class="row ${on?'chosen':''}"><div>${d.name}<small>${equipmentText(d)}${state.circuit?'':d.timed?' · timed':d.seconds?' · seconds':''}${why?' · '+why:d.k===2?(state.circuit?' · both sides within time':' · per side'):''}</small></div><span class="add">${icon(on?'check':'plus')}</span></button></div>`
return (stars?`<div class="starRow">${button}${starButton([d])}</div>`:button)+technique(d)}
let muscleNames=[...new Set(db.flatMap(d=>d.p))].sort((a,b)=>a.localeCompare(b,'en'))
function groupExercises(entries){
 const groups=new Map()
 for(const d of entries){
  for(const key of new Set(d.p)){
   if(!groups.has(key))groups.set(key,new Map())
   const families=groups.get(key)
   if(!families.has(d.name))families.set(d.name,[])
   families.get(d.name).push(d)
  }
 }
 return muscleNames.filter(key=>groups.has(key)).map(key=>({
  key,families:[...groups.get(key)].sort(([a],[b])=>a.localeCompare(b,'en'))
 }))
}
function groupRows(key,families,opened){
 return families.map(([name,variants])=>{
  const first=variants[0]
  if(variants.length===1)return row(first,null,true)
  const count=variants.filter(x=>selected(x.id)).length
  const subtitle=count?count+' selected · '+variants.length+' options':variants.map(d=>d.eq).join(' · ')
  const family=key+'-'+name.replaceAll('&','&amp;')
  return `<div class="starFamily"><details data-family="${family}" ${opened.has(family)?'open':''}><summary class="row">${picButton(first)}<div>${name}<small>${subtitle}</small></div><span class="expand" aria-hidden="true"></span></summary>${variants.map(d=>row(d,null,true)).join('')}</details>${starButton(variants)}</div>`
 }).join('')
}
function drawPicker(){
 const available=new Set(collections.map.flatMap(d=>d.p))
 const keys=muscleNames.filter(key=>available.has(key))
 mapMuscles=mapMuscles.filter(key=>available.has(key))
 $('#muscleMap').innerHTML=musclePicker(false,mapMuscles,keys)+musclePicker(true,mapMuscles,keys)
 $('#mapChips').innerHTML=mapMuscles.map(key=>`<button type="button" data-part="${key}" aria-label="Remove ${names([key])}">${names([key])}${icon('x')}</button>`).join('')+(mapMuscles.length>1?'<button type="button" id="clearMap">Clear all</button>':'')
}
function togglePart(key){
 mapMuscles=mapMuscles.includes(key)?mapMuscles.filter(x=>x!==key):[key,...mapMuscles]
 resetList()
}
// A tap just outside a muscle picks the closest one, since some are narrow.
function partAt(e){
 const direct=e.target.closest('[data-part]')
 if(direct||!e.target.closest('svg'))return direct
 for(const r of [5,10,15])for(let i=0;i<12;i++){
  const near=document.elementFromPoint(e.clientX+r*Math.cos(i*Math.PI/6),e.clientY+r*Math.sin(i*Math.PI/6))?.closest('#muscleMap [data-part]')
  if(near)return near
 }
}
$('#muscleMap').onclick=e=>{
 const part=partAt(e)
 if(!part)return
 const side=all('#muscleMap svg').indexOf(part.closest('svg')),key=part.dataset.part
 togglePart(key)
 all('#muscleMap svg')[side].querySelector('[data-part="'+key+'"]').focus({preventScroll:true})
}
$('#muscleMap').onkeydown=e=>{
 if(!['Enter',' '].includes(e.key)||!e.target.dataset.part)return
 e.preventDefault()
 e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))
}
$('#mapChips').onclick=e=>{
 const chip=e.target.closest('button')
 if(!chip)return
 if(chip.id==='clearMap'){mapMuscles=[];resetList()}
 else togglePart(chip.dataset.part)
}
function library(){
 const onMap=view==='map'
 if(onMap)drawPicker()
 reconcileFilters()
 const q=normalize($('#query').value)
 const matches=viewMatches(equipment,muscle,exactExercise?'':q).filter(d=>!exactExercise||d.name===exactExercise)
 const unique=new Set(matches.map(d=>d.name)).size
 let groups=groupExercises(matches)
 if(onMap&&mapMuscles.length)groups=mapMuscles.flatMap(key=>groups.filter(g=>g.key===key))
 // Until a muscle is picked, only a search or filter lists anything.
 const waiting=onMap&&!mapMuscles.length&&!q&&!muscle&&!exactExercise
 if(waiting)groups=[]
 $('#resultCount').hidden=waiting
 $('#groupTitle').hidden=waiting
 const opened=new Set(all('#list details[open]').map(el=>el.dataset.family))
 const filterKey=JSON.stringify([view,equipment,muscle,q,exactExercise,onMap&&mapMuscles])
 if(filterKey!==lastFilter){
  lastFilter=filterKey
  expanded.clear()
  if(unique<=12||onMap&&mapMuscles.length)groups.forEach(g=>expanded.add(g.key))
  else if(muscle&&groups.some(g=>g.key===muscle))expanded.add(muscle)
  else if(groups.length===1)expanded.add(groups[0].key)
 }
 $('#resultCount').textContent=unique+' exercise'+(unique===1?'':'s')+' · '+matches.length+' variation'+(matches.length===1?'':'s')
 $('#list').innerHTML=groups.map(({key,families})=>{
  const active=expanded.has(key)
  const count=families.filter(([,items])=>items.some(d=>selected(d.id))).length
  return `<div class="muscle-block"><button class="muscle-heading" data-muscle="${key}" aria-expanded="${active}" aria-controls="group-${key}"><span>${names([key])}</span><small>${count?count+' selected · ':''}${families.length}</small><span class="expand" aria-hidden="true"></span></button><div id="group-${key}" ${active?'':'hidden'}>${active?groupRows(key,families,opened):''}</div></div>`
 }).join('')||(waiting?'<p>Select a muscle to see its exercises.</p>':view==='favourites'&&!collections.favourites.length?'<p>No favourites yet. Open My Equipment or All Exercises and tap a star to add one.</p>':view==='home'&&!state.equipment.length?'<p>No equipment selected yet. Tap Choose my equipment to see the exercises you can do.</p>':'<p>No matches. Try another exercise or clear your filters.</p>')
 $('#filter').style.color=muscle||exactExercise?'var(--g)':''
 $('#query').placeholder=muscle?'Search · '+names([muscle]):'Search exercises'
}
$('#list').onclick=e=>{
 const star=e.target.closest('[data-star]')
 if(star){
  e.stopPropagation()
  toggleStars(star.dataset.star.split(',').map(Number))
  return
 }
 const button=e.target.closest('[data-muscle]')
 if(!button)return
 const key=button.dataset.muscle
 if(expanded.has(key))expanded.delete(key)
 else expanded.add(key)
 library()
 $('#list [data-muscle="'+key+'"]').focus({preventScroll:true})
}
$('#query').oninput=()=>{exactExercise='';resetList()}
function optionsForGap(gap,isMuscle){
 const available=catalogue.filter(d=>!d.extra&&!d.manualOnly&&!d.timed&&!selected(d.id))
 const primary=available.filter(d=>(isMuscle?d.p:d.m).includes(gap))
 const secondary=isMuscle?available.filter(d=>!d.p.includes(gap)&&d.s.includes(gap)):[]
 const choices=[]
 for(const pool of [primary,secondary].flatMap(group=>[group.filter(isFavourite),group.filter(d=>!isFavourite(d))])){
  // Prefer different exercises, then equipment variants within the same tier.
  for(const d of pool)if(!choices.some(x=>x.name===d.name))choices.push(d)
  for(const d of pool)if(!choices.includes(d))choices.push(d)
  if(choices.length>=3)break
 }
 return choices.slice(0,3)
}
// Running order: power work, multi-joint lifts, single-joint lifts, core, cardio,
// then stretches. Within a stage, neighbours share as little muscle as possible.
const orderStages=['power','main','single','core','cardio','stretch']
const jointMoves=new Set(moves.filter(m=>m!=='Core stability'))
function orderStage(d){
 if(d.category==='stretching')return 'stretch'
 if(d.timed||d.category==='cardio')return 'cardio'
 if(['plyometrics','olympic weightlifting'].includes(d.category)||d.m.includes('Jump'))return 'power'
 if(d.p[0]==='Core')return 'core'
 const worked=d.p.length+d.s.length
 const push=d.m.includes('Push')||d.m.includes('Pull')
 if(d.m.some(m=>jointMoves.has(m))||push&&(worked>2||worked===2&&/press/i.test(d.name)))return 'main'
 return 'single'
}
function muscleOverlap(a,b){
 const shared=(x,y)=>x.filter(key=>y.includes(key)).length
 return 3*shared(a.p,b.p)+shared(a.p,b.s)+shared(a.s,b.p)
}
// Swap exercises within a stage while that separates similar muscles further.
// The opening exercise of each stage stays first.
function spreadMuscles(list,block){
 const cost=()=>list.slice(1).reduce((sum,x,i)=>sum+muscleOverlap(list[i].d,x.d)**2,0)
 let best=cost(),improved=true
 while(improved){
  improved=false
  for(let i=1;i<list.length;i++){
   if(block(list[i])!==block(list[i-1]))continue
   for(let j=i+1;j<list.length&&block(list[j])===block(list[i]);j++){
    [list[i],list[j]]=[list[j],list[i]]
    const next=cost()
    if(next<best){best=next;improved=true}
    else [list[i],list[j]]=[list[j],list[i]]
   }
  }
 }
}
function suggestedOrder(items){
 // Start from a fixed order so that accepting a suggestion doesn't create a new one.
 const pool=items.map(item=>({item,d:db[item.id]}))
 const stage=x=>orderStages.indexOf(orderStage(x.d))
 const size=x=>2*x.d.p.length+x.d.s.length
 pool.sort((a,b)=>stage(a)-stage(b)||size(b)-size(a)||(a.d.eq==='Bodyweight')-(b.d.eq==='Bodyweight')||a.item.id-b.item.id)
 // Circuits rest briefly, so changing muscles matters more than finishing a stage.
 const block=x=>state.circuit&&stage(x)>=1&&stage(x)<=3?1:stage(x)
 const result=[]
 while(pool.length){
  const last=result.at(-1)
  const current=pool.filter(x=>block(x)===block(pool[0]))
  let next=current[0]
  if(last)for(const x of current)if(muscleOverlap(last.d,x.d)<muscleOverlap(last.d,next.d))next=x
  result.push(next)
  pool.splice(pool.indexOf(next),1)
 }
 spreadMuscles(result,block)
 return result.map(x=>x.item)
}
const orderSources=[['ACSM, 2009','https://pubmed.ncbi.nlm.nih.gov/19204579/'],['Nunes et al., 2021','https://pubmed.ncbi.nlm.nih.gov/32077380/'],['Eddens et al., 2018','https://pubmed.ncbi.nlm.nih.gov/28917030/'],['Zhang et al., 2025','https://pmc.ncbi.nlm.nih.gov/articles/PMC12011898/']]
function orderReason(){
 return '<p>'+(state.circuit?'Explosive moves come first while you are fresh, then strength and core exercises are mixed, with cardio and stretches last.':'Explosive moves and multi-joint lifts come first because strength improves most in the exercises you do while fresh, followed by single-joint exercises, core, cardio and stretches.')+' Exercises for the same muscles are kept apart where possible, because working one muscle back to back can reduce how much you lift.</p><p class="sources">References: '+orderSources.map(([name,url])=>'<a href="'+url+'" target="_blank" rel="noopener">'+name+'</a>').join(' · ')+'</p>'
}
function orderSuggestion(items){
 if(items.length<2)return ''
 const order=suggestedOrder(items)
 const same=order.every((item,i)=>item===items[i])
 return '<article id="runningOrder"><h3>Suggested order</h3>'+orderReason()+'<ol>'+order.map(item=>'<li><button type="button" class="orderName" data-show="'+item.id+'" aria-haspopup="dialog">'+db[item.id].name+'</button></li>').join('')+'</ol>'+(same?'<p role="status">Your workout follows this order.</p>':'<button type="button" class="lime" id="acceptOrder">Use this order</button>')+'</article>'
}
$('#coverage').onclick=e=>{
 if(!e.target.closest('#acceptOrder'))return
 state.items=suggestedOrder(state.items)
 render()
 notice('Workout order updated')
}
const durations=[...Array.from({length:50},(_,i)=>i+1),60,75,90,120,150,180]
const durationOptions=value=>durations.map(n=>`<option ${n===value?'selected':''}>${n}</option>`).join('')
function render(){
syncMode()
persist();library()
if(!state.items.length)delete state.currentPlan
let items=state.items,ex=items.map(x=>db[x.id]),n=items.length,total=items.reduce((sum,t)=>sum+t.sets,0)
const restSeconds=state.circuit?totalRest(items):0
const restLabel=restSeconds<60?restSeconds+' s':Math.floor(restSeconds/60)+':'+String(restSeconds%60).padStart(2,'0')
$('#stats').innerHTML=[[icon('clock')+(state.circuit?circuitDuration(items):strengthDuration(items)),'Est. time'],[n,'Exercises'],state.circuit?[restLabel,restSeconds<60?'Rest (total)':'Rest (m:ss)']:[total,'Total sets']].map(([a,b])=>`<div class="metric"><strong>${a}</strong><small>${b}</small></div>`).join('')
let p=new Set(ex.flatMap(d=>d.p)),s=new Set(ex.flatMap(d=>d.s)),m=new Set(ex.flatMap(d=>d.m)),g=new Set([...p,...s])
$('#map').innerHTML=anatomy(false,p,s)+anatomy(true,p,s)
function coverage(title,got,base){return `<article><h3>${title}</h3><p><em>Targeted</em> · ${names([...got])}</p><p><strong>Missing</strong> · ${names(base.filter(x=>!got.has(x)))}</p></article>`}
const missingMuscles=muscles.filter(x=>!g.has(x))
const missingMoves=moves.filter(x=>!m.has(x))
const compact=missingMuscles.length+missingMoves.length>4
const previous=new Map(all('#coverage details').map(el=>[el.dataset.gap,el.open]))
function group(title,gaps,isMuscle){
 if(!gaps.length)return ''
 return '<h4>'+title+'</h4>'+gaps.map((gap,i)=>{
  const choices=optionsForGap(gap,isMuscle)
  const open=previous.get(gap)??(!compact||i===0)
  return `<details data-gap="${gap}" ${open?'open':''}><summary>${names([gap])}<small>${choices.length} options</small></summary>${choices.map(d=>row(d,isMuscle?(d.p.includes(gap)?'Primary':'Secondary')+(d.k===2?(state.circuit?' · both sides within time':' · per side'):''):'')).join('')}</details>`
 }).join('')
}
const suggest=n?group('Missing muscle groups',missingMuscles,true)+group('Missing movement patterns',missingMoves,false):''
$('#coverage').innerHTML=coverage('Muscle groups',g,muscles)+coverage('Movement patterns',m,moves)+'<article><h3>Suggestions</h3>'+(suggest||`<p>${n?'All tracked groups and patterns are covered.':'Select an exercise to see suggestions for your workout.'}</p>`)+'</article>'+orderSuggestion(items)
$('#count').textContent=n;$('#runWorkout').disabled=$('#save').disabled=$('#shareWorkout').disabled=$('#clear').disabled=!n;$('nav button:last-child').textContent='Workout'+(n?' ('+n+')':'')
$('#reorderHint').hidden=n<2
$('#work').innerHTML=items.map(({id,sets,reps},index)=>{
const d=db[id]
return `<div class="entry">${picButton(d)}<div><h3><em>${index+1}.</em> ${d.name}</h3>${technique(d)}<p>Equipment · ${equipmentText(d)}</p><p>Primary · ${names(d.p)}</p><p>Secondary · ${names(d.s)}</p><p>Movement · ${names(d.m)}</p><div class="exercise-dose">${state.circuit?circuitFields(items[index]):['sets','reps'].map(k=>`<label>${k==='sets'?'Sets':d.timed?'Minutes':(d.seconds?'Seconds':'Reps')+(d.k===2?' per side':'')}<select data-key="${k}" data-item="${id}">${k==='reps'&&d.seconds?durationOptions(reps):options(k,k==='sets'?sets:reps)}</select></label>`).join('')}</div></div><aside><button data-id="${id}" aria-label="Remove ${d.name}">${icon('x')}</button>${n>1?`<button class="grip" data-index="${index}" aria-label="Move ${d.name}, position ${index+1} of ${n}"><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path stroke="currentColor" stroke-width="3.6" stroke-linecap="round" d="M8 5h.1M14 5h.1M8 11h.1M14 11h.1M8 17h.1M14 17h.1"/></svg></button>`:''}</aside></div>`}).join('')||'<p>Choose exercises from the library to build your workout.</p>'
}
$('#work').onchange=e=>{let el=e.target;state.items.find(t=>t.id===+el.dataset.item)[el.dataset.key]=+el.value;render()}
$('main').addEventListener('click',e=>{
if(openMotion(e))return
const note=e.target.closest('[data-note]')
if(note)return showTechnique(+note.dataset.note)
let b=e.target.closest('[data-id]');if(!b)return
let id=+b.dataset.id
if(selected(id))state.items=state.items.filter(x=>x.id!==id)
else state.items.push({id,workSeconds:state.workSeconds,rest:state.rest,sets:db[id].timed?1:state.sets,reps:db[id].timed?10:db[id].seconds?30:state.reps})
render()})
const dialog=$('dialog')
function modal(title,html){$('#title').textContent=title;$('#content').innerHTML=html;if(!dialog.open)dialog.showModal()}
function confirmAction(title,label,fn){modal(title,`<button class="lime" id="yes" type="button">${label}</button>`);$('#yes').onclick=()=>{dialog.close();fn()}}
$('#clear').onclick=()=>confirmAction('Clear this workout?','Clear exercises',()=>{state.items=[];render()})
$('#filter').onclick=()=>{
 reconcileFilters()
 const search=exactExercise?'':$('#query').value
 modal('Filter · '+viewTitles[view],'<label>Muscle group<select id="group"></select></label><label>Exercise<select id="exerciseChoice"></select></label><button type="button" class="lime" id="applyFilters">Apply</button><button type="button" id="resetFilters">Clear filters</button>')
 const group=$('#group'),choice=$('#exerciseChoice')
 group.innerHTML='<option value="">All muscles</option>'+availableMuscles(equipment,search).map(x=>`<option value="${x}">${names([x])}</option>`).join('')
 group.value=muscle
 function updateChoices(name){
  const options=availableExercises(equipment,group.value,search)
  choice.innerHTML='<option value="">All exercises</option>'+options.map(x=>`<option>${x}</option>`).join('')
  choice.value=options.includes(name)?name:''
 }
 updateChoices(exactExercise)
 group.onchange=()=>updateChoices(choice.value)
 $('#applyFilters').onclick=()=>{
  muscle=availableMuscles(equipment,search).includes(group.value)?group.value:''
  const next=availableExercises(equipment,muscle,search).includes(choice.value)?choice.value:''
  if(next||exactExercise)$('#query').value=next
  exactExercise=next
  dialog.close()
  resetList()
 }
 $('#resetFilters').onclick=()=>{
  muscle=exactExercise=$('#query').value=''
  equipment=picker.value='All'
  dialog.close()
  resetList()
 }
}
function historyName(){
 const plan=state.saved[state.currentPlan]
 if(plan)return plan.name
 const matching=state.saved.find(w=>!!w.circuit===state.circuit&&JSON.stringify(w.items)===JSON.stringify(state.items))
 if(matching)return matching.name
 const names=state.items.map(t=>db[t.id].name)
 return names.slice(0,2).join(' + ')+(names.length>2?' + '+(names.length-2)+' more':'')
}
// What was done travels with the entry, since plans change later. Entries from
// before v56 have no details, and unreadable details never block the history.
function historyRun(run,records){
 const whole=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max
 if(!run||!Array.isArray(run.items)||!run.items.length||run.items.length>records.length)return
 if(run.circuit&&!(whole(run.rounds,1000)&&run.rounds&&whole(run.total,1e7)))return
 const items=[]
 for(const t of run.items){
  if(!t||!records[t.id]||!(run.circuit?whole(t.seconds,1e5):whole(t.sets,1000)&&whole(t.reps,1e5)))return
  items.push({id:t.id,...(run.circuit?{seconds:t.seconds}:{sets:t.sets,reps:t.reps}),...(t.skipped===true?{skipped:true}:{})})
 }
 return run.circuit?{circuit:true,rounds:run.rounds,total:run.total,items}:{items}
}
function currentRun(){
 if(state.circuit)return {circuit:true,rounds:state.rounds,total:Math.round(session.total/1000),items:state.items.map(t=>({id:t.id,seconds:t.workSeconds??state.workSeconds}))}
 // Once anything is ticked, the rest counts as skipped. With no ticks, everything was done.
 const ticks=Array.from(all('#runList input'),box=>box.checked)
 const some=ticks.includes(true)
 return {items:state.items.map(({id,sets,reps},i)=>({id,sets,reps,...(some&&!ticks[i]?{skipped:true}:{})}))}
}
function historyEntries(entries,records=db){
 checkBackup(Array.isArray(entries))
 return entries.map(({name,completed,run})=>{
  checkBackup(typeof name==='string'&&name.trim()&&Number.isSafeInteger(completed)&&completed>0&&completed<8640000000000000)
  const details=historyRun(run,records)
  return details?{name,completed,run:details}:{name,completed}
 }).sort((a,b)=>b.completed-a.completed)
}
function showPlanHistory(history){
 $('#currentPanel').hidden=history
 $('#historyPanel').hidden=!history
 $('#currentTab').setAttribute('aria-pressed',String(!history))
 $('#historyTab').setAttribute('aria-pressed',String(history))
 if(history)renderHistory()
}
function renderHistory(){
 $('#clearHistory').disabled=!state.history.length
 $('#historyList').innerHTML=state.history.map(({name,completed},i)=>{
  const date=new Date(completed)
  return `<li><button type="button" class="historyOpen" data-open-run="${i}" aria-haspopup="dialog"><strong>${escapeCue(name)}</strong><time datetime="${date.toISOString()}">${backupDate(completed)}</time></button><button type="button" data-remove-run="${i}">Delete</button></li>`
 }).join('')||'<li>Completed workouts will appear here. Tap Finish workout at the end of a workout to add it.</li>'
}
function updateHistory(entries){
 const previous=state.history
 state.history=entries
 if(!persist()){
  state.history=previous
  updateReminder()
  return false
 }
 if(!$('#historyPanel').hidden)renderHistory()
 return true
}
function recordRun(){
 const entry={name:historyName(),completed:Date.now(),run:currentRun()}
 return updateHistory([entry,...state.history].sort((a,b)=>b.completed-a.completed))
}
// The body map and exercise list shared by History and the saved workout preview.
function workoutDetails({circuit,items}){
 const done=items.filter(t=>!t.skipped).map(t=>db[t.id])
 const primary=new Set(done.flatMap(d=>d.p)),secondary=new Set(done.flatMap(d=>d.s))
 return '<div class="historyMap">'+anatomy(false,primary,secondary)+anatomy(true,primary,secondary)+'</div><p class="historyKey"><span>Primary</span><span>Secondary</span></p><ul class="historyItems">'+items.map(t=>{
  const d=db[t.id],unit=d.timed?'min':d.seconds?'sec':'reps'
  const dose=circuit?t.seconds+' s<small>per round</small>':t.sets+' × '+t.reps+'<small>'+unit+(d.k===2?' / side':'')+'</small>'
  return '<li'+(t.skipped?' class="skipped"':'')+'>'+picButton(d)+'<div><strong>'+d.name+'</strong><small>'+equipmentText(d)+'</small></div><span class="runDose">'+(t.skipped?'<small>Not ticked</small>':dose)+'</span></li>'
 }).join('')+'</ul>'
}
const plural=(n,word)=>n+' '+word+(n===1?'':'s')
function showHistoryRun(entry){
 const date='<p>'+backupDate(entry.completed)+'</p>'
 const run=entry.run
 if(!run)return modal(entry.name,date+'<p>Form didn’t keep the exercises for this workout. Workouts you finish from now on include them.</p>')
 const done=run.items.filter(t=>!t.skipped)
 const summary=run.circuit?'Circuit · '+plural(run.rounds,'round')+' · '+runTime(run.total)+' total':plural(done.length,'exercise')+' · '+plural(done.reduce((sum,t)=>sum+t.sets,0),'set')
 modal(entry.name,date+'<p><strong>'+summary+'</strong></p>'+workoutDetails(run))
 dialog.scrollTop=0
 $('#content .historyItems').onclick=e=>{
  // The movement takes over this dialog, so closing it returns to the workout.
  if(openMotion(e))dialog.addEventListener('close',()=>showHistoryRun(entry),{once:true})
 }
}
$('#currentTab').onclick=()=>showPlanHistory(false)
$('#historyTab').onclick=()=>showPlanHistory(true)
$('#clearHistory').onclick=()=>{
 if(state.history.length)confirmAction('Clear all workout history?', 'Clear all history',()=>updateHistory([]))
}
$('#historyList').onclick=e=>{
 const open=e.target.closest('[data-open-run]')
 if(open?.dataset.openRun!==undefined)return showHistoryRun(state.history[Number(open.dataset.openRun)])
 const button=e.target.closest('[data-remove-run]')
 if(!button)return
 const entry=state.history[Number(button.dataset.removeRun)]
 if(entry)confirmAction('Delete “'+entry.name+'” from history?', 'Delete entry',()=>updateHistory(state.history.filter(row=>row!==entry)))
}
$('#finishRun').onclick=()=>{
 if(state.circuit&&!session?.done||!state.items.length||$('#finishRun').disabled)return
 if(!recordRun()){
  $('#finishRun').textContent='Could not save · Retry'
  return
 }
 $('#finishRun').disabled=true
 if(session)session.logged=true
 $('#runner').close()
 notice('Workout added to History')
}
function savePlan(index,name){
 const oldIndex=state.currentPlan
 state.currentPlan=index<0?0:index
 const previous=state.saved
 const plan={name,circuit:state.circuit,rounds:state.rounds,workSeconds:state.workSeconds,rest:state.rest,roundRest:state.roundRest,items:structuredClone(state.items)}
 state.saved=index<0?[plan,...previous]:previous.map((w,i)=>i===index?plan:w)
 if(!persist()){
  state.currentPlan=oldIndex
  state.saved=previous
  updateReminder()
  modal('Could not save','<p>Check device storage and try again. Your saved workouts are unchanged.</p>')
  return
 }
 dialog.close()
 notice(index<0?'Workout saved on this device':'Workout updated')
}
$('#save').onclick=()=>{
 if(!state.items.length)return notice('Choose an exercise first')
 const choices=state.saved.map((w,i)=>`<option value="${i}">${i+1}. ${escapeCue(w.name)} · ${w.circuit?'Circuit':'Standard'} · ${w.items.length} exercises</option>`).join('')
 const picker=choices?`<label>Save as<select id="saveTarget"><option value="-1">New workout</option>${choices}</select></label>`:''
 modal('Save workout',picker+'<label id="nameLabel">Workout name<input maxlength="60" id="name" placeholder="Workout name"></label><button type="button" id="commit" class="lime">Save workout</button>')
 const target=$('#saveTarget'),commit=$('#commit')
 if(choices)target.onchange=()=>{
  const existing=Number(target.value)>=0
  $('#nameLabel').hidden=existing
  commit.textContent=existing?'Review overwrite':'Save workout'
 }
 commit.onclick=()=>{
  const index=choices?Number(target.value):-1
  if(index===-1)return savePlan(-1,$('#name').value.trim()||'Workout '+(state.saved.length+1))
  const selectedPlan=state.saved[index]
  modal('Overwrite workout?',`<p>Replace <strong>${escapeCue(selectedPlan.name)}</strong> with the current workout? This keeps the name and replaces all exercises and settings.</p><button type="button" class="lime" id="overwrite">Overwrite</button>`)
  $('#overwrite').onclick=()=>savePlan(index,selectedPlan.name)
 }
}
// Looking at a saved workout never changes the current one.
function showSavedWorkout(index){
 const saved=state.saved[index],plan={...circuitDefaults,...saved}
 const items=plan.circuit?plan.items.map(t=>({id:t.id,seconds:t.workSeconds??plan.workSeconds})):plan.items
 const count=plural(items.length,'exercise')
 const summary=plan.circuit?'Circuit · '+plural(plan.rounds,'round')+' · '+count:count+' · '+plural(items.reduce((sum,t)=>sum+t.sets,0),'set')
 modal(saved.name,'<p class="savedTime">'+icon('clock')+'<strong>'+(plan.circuit?circuitDuration(plan.items,plan):strengthDuration(items))+'</strong> estimated</p><p>'+summary+'</p>'+workoutDetails({circuit:plan.circuit,items})+'<button type="button" class="lime" id="shareSaved">'+icon('share')+'Share</button>')
 dialog.scrollTop=0
 // Closing returns one step: from a movement to this preview, then to My workouts.
 let back=()=>{$('#saved').click();all('.preview')[index]?.focus()}
 dialog.addEventListener('close',()=>back(),{once:true})
 $('#content .historyItems').onclick=e=>{
  if(openMotion(e))back=()=>showSavedWorkout(index)
 }
 $('#shareSaved').onclick=e=>openWorkoutImage(e.currentTarget,plan.items,plan,saved.name)
}
$('#saved').setAttribute('aria-label','My workouts')
$('#saved').onclick=()=>{
modal('My workouts',(state.saved.map((w,i)=>`<div class="saved-row"><button type="button" class="open"></button><button type="button" class="preview" aria-haspopup="dialog">${icon('eye')}</button><button type="button" class="rename">${icon('pencil')}</button><button type="button" class="delete">${icon('trash')}</button></div>`).join('')||'<p>No saved workouts yet.</p>'))
dialog.scrollTop=0
all('.open').forEach((b,i)=>{b.textContent=state.saved[i].name+(state.saved[i].circuit?' · Circuit':'');b.style.overflow='hidden';b.onclick=()=>{let load=()=>{const saved=state.saved[i];state.currentPlan=i;showPlanHistory(false);state.circuit=!!saved.circuit;for(const key of circuitKeys)state[key]=saved[key]??circuitDefaults[key];state.items=structuredClone(saved.items);render();dialog.close();page(2)};if(state.items.length)confirmAction('Replace current workout?', 'Load saved workout',load);else load()}})
all('.preview').forEach((button,i)=>{
 button.setAttribute('aria-label','Preview '+state.saved[i].name)
 button.onclick=()=>showSavedWorkout(i)
})
all('.rename').forEach((button,i)=>{
 const savedPlan=state.saved[i]
 button.setAttribute('aria-label','Rename '+savedPlan.name)
 button.onclick=()=>{
  modal('Rename workout','<label>Workout name<input id="renameName" required maxlength="60" autocomplete="off"></label><button type="button" id="renameSave" class="lime">Save name</button><button type="button" id="renameCancel">Cancel</button>')
  const field=$('#renameName'),save=$('#renameSave')
  field.value=savedPlan.name
  field.oninput=()=>{save.disabled=!field.value.trim()}
  field.oninput()
  save.onclick=()=>{
   const next=field.value.trim(),previous=savedPlan.name
   if(!next)return
   savedPlan.name=next
   if(!persist()){savedPlan.name=previous;field.setCustomValidity('Could not save. Check device storage.');field.reportValidity();field.setCustomValidity('');return}
   $('#saved').click()
  }
  $('#renameCancel').onclick=()=>$('#saved').click()
  field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();save.click()}}
  field.focus()
  field.select()
 }
})
all('.delete').forEach((b,i)=>b.setAttribute('aria-label','Delete '+state.saved[i].name))
all('.delete').forEach((b,i)=>b.onclick=()=>confirmAction('Delete saved workout?','Delete',()=>{state.saved.splice(i,1);if(state.currentPlan===i)delete state.currentPlan;else if(state.currentPlan>i)state.currentPlan--;persist();$('#saved').click()}))
}
function updateReminder(){
 const banner=$('#backupReminder')
 if(storageReadFailed){
  banner.hidden=false
  banner.textContent='Stored data unavailable · Saving paused · Restore a backup'
  return
 }
 const due=state.lastBackup?Date.now()-state.lastBackup>=weekMs:!!(state.items.length||state.saved.length||state.history.length||Object.keys(state.technique||{}).length||Object.keys(state.starChanges||{}).length||state.equipment.length)
 banner.hidden=!due
 if(due)banner.textContent=state.lastBackup?'Backup due · Save a new copy':'Protect your workouts · Create a backup'
}
function backupDate(time){
 return time?new Date(time).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'}):'Never'
}
async function storageProtection(request=false){
 const el=$('#protection'),btn=$('#protect')
 try{
  const storage=navigator.storage
  if(!storage?.persisted)throw Error()
  let granted=await storage.persisted()
  if(!granted&&request&&storage.persist)granted=await storage.persist()
  el.textContent=granted?'Persistent storage granted':'Persistent storage not granted'
  btn.hidden=granted||!storage.persist
 }catch{
  el.textContent='Storage protection status unavailable'
  btn.hidden=true
 }
}
function exportFull(){
 try{
  const backup=fullBackup()
  const file=JSON.stringify(backup)
  readBackup(JSON.parse(file))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([file],{type:'application/json'}))
  a.download='Form-'+new Date(backup.created).toISOString().slice(0,19).replaceAll(':','-')+'.json'
  preferences.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  modal('Confirm backup','<p>Check that <strong>'+a.download+'</strong> was saved. Look in Files on iPhone or Downloads on Android. Keep a copy in iCloud Drive, Google Drive or another location outside this device.</p><p>Confirm after saving to reset the seven-day reminder.</p><button class="lime" type="button" id="confirmBackup">I saved the file</button>')
  $('#confirmBackup').onclick=()=>{
   const previous=state.lastBackup
   state.lastBackup=backup.created
   if(!persist()){state.lastBackup=previous;updateReminder();return}
   // Settings stays open underneath.
   dialog.close()
   setupBackups()
  }
 }catch{modal('Export failed','<p>Could not prepare the backup. Your data is unchanged.</p>')}
}
function setupBackups(){
 $('#lastBackup').textContent='Last full backup · '+backupDate(state.lastBackup)
 $('#backupSummary').textContent=state.saved.length+' saved workouts · '+new Set(collections.all.map(d=>d.name)).size+' exercises · '+collections.all.length+' variations'
 $('#protect').onclick=()=>storageProtection(true)
 storageProtection()
 $('#export').disabled=storageReadFailed
 $('#export').onclick=exportFull
 $('#import').onclick=()=>$('#file').click()
 $('#file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  try{
   const raw=JSON.parse(await file.text())
   // Allow the same file to be chosen again.
   e.target.value=''
   const next=readBackup(raw)
   const scope=raw.format===backupFormat?
    'This replaces the catalogue, workouts and descriptions with the copy from '+backupDate(next.lastBackup)+'. It contains '+raw.catalogue.exercises.filter(d=>!d.retired).length+' exercise variations.':
    'This older backup replaces workouts and any included descriptions. The catalogue stays unchanged.'
   modal('Restore backup?', '<p>'+scope+(raw.workouts?.history||raw.history?' This replaces history with '+next.history.length+' entries.':' Your workout history will be kept.')+'</p><p>'+next.saved.length+' saved workouts · '+next.items.length+' exercises in the current workout</p><button type="button" class="lime" id="restoreNow">Replace and restore</button>')
   $('#restoreNow').onclick=()=>{dialog.close();preferences.close();restoreBackup(next)}
  }catch{modal('Invalid backup','<p>Choose a compatible Form JSON backup. Nothing was changed.</p>')}
 }
}
$('#backupReminder').onclick=()=>$('#settings').click()
document.addEventListener('visibilitychange',updateReminder)
if(typeof window.addEventListener==='function'){
 window.addEventListener('pageshow',updateReminder)
 window.setInterval(updateReminder,60000)
}
$('#info').onclick=()=>modal('Planning guide',`<p>Expand a primary muscle to see exercises A–Z. An exercise can appear under multiple muscles and counts once in your workout. Tap a name with a chevron to choose a variation. Tap a star to add or remove a favourite. A group star controls the variations currently shown. A half-filled star means some are selected. Expand the exercise to change individual variations. My Equipment shows exercises that need only the equipment you selected. Muscle Map lists exercises by the muscles you tap on the body, using primary muscles only. Barbell includes plates, and bodyweight is assumed when an exercise uses other gear. All Exercises includes other equipment. Search and filters apply within each view.</p><p>Most expanded catalogue instructions and data come from <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener">Free Exercise DB</a> (The Unlicense). Equipment requirements and movement labels are estimated. The map shows the 13 tracked muscle groups. Suggestions come from a standard set of exercises and can include equipment you haven’t selected.</p><p> Holds and carries start at 30 seconds per set or per side. Plank means a high plank. Treadmill and rowing machine entries start at 10 minutes for one set. Adjust individual entries under Your workout.</p><p>Circuit time equals the number of rounds multiplied by the work and rest seconds in one round. Each interval includes both sides. Rest between rounds is added after every round except the last. The exercise rest doesn’t apply after the last exercise of a round. A colon separates minutes and seconds. Switching modes keeps both sets of values.</p><p>In standard mode, time rounds up to a minute. Allow 3 seconds per rep, 1 minute between sets and 2 minutes between exercises. Per-side reps count twice. For Around the World, one rep is one full circle at waist height. Complete the selected reps in each direction. Warm-up and setup are excluded.</p><p>Primary muscles take priority on the map. Coverage counts both primary and assisting muscles. Suggestions prioritise primary muscles and favour your preferred exercises within each group. Exercises marked Requires need less common equipment and are excluded from suggestions. These are full-body reference points, not goals for every session.</p><p>The suggested order starts with jumps and explosive lifts, then exercises that use several joints, single-joint exercises, core, cardio and stretches. It avoids working the same muscles back to back where possible. Circuits mix strength and core exercises to alternate muscles more. If one exercise matters most to you, do it early.</p><p>Both overhead presses train shoulders and triceps. Dumbbells require independent control. A barbell usually allows more total load.</p>`)
// Look for a new worker without refreshing a live workout or discarding edits.
const runningVersion=60
let readyVersion=0,updatePending=false,lastUpdateCheck=0
async function detectInstalledUpdate(){
 try{
  const result=await fetch('./180.png?version-check',{cache:'no-store'})
  const installed=Number(result.headers.get('X-Form-Version'))
  if(installed<=runningVersion||!Number.isInteger(installed))return
  readyVersion=installed
  const prompt=$('#updateReady')
  prompt.textContent='Form v'+installed+' is ready · Tap to reload'
  prompt.hidden=false
  const button=$('#appUpdate')
  if(button)button.textContent='Open Form v'+installed
 }catch{}
}
async function checkFormUpdate(){
 const sw=navigator.serviceWorker
 if(!sw?.controller||updatePending||document.hidden)return
 updatePending=true
 try{
  await detectInstalledUpdate()
  if(readyVersion||navigator.onLine===false||Date.now()-lastUpdateCheck<60000)return
  const registration=await sw.getRegistration()
  if(!registration||registration.installing)return
  lastUpdateCheck=Date.now()
  await registration.update()
  await detectInstalledUpdate()
 }catch{lastUpdateCheck=0}
 finally{updatePending=false}
}
function openFormUpdate(){
 if($('#runner').open)return
 if(readyVersion)location.reload()
 else location.assign('./recover.html')
}
$('#updateReady').onclick=openFormUpdate
if(typeof navigator!=='undefined'&&navigator.serviceWorker?.addEventListener){
 navigator.serviceWorker.addEventListener('controllerchange',detectInstalledUpdate)
 window.addEventListener('online',checkFormUpdate)
 window.addEventListener('pageshow',checkFormUpdate)
 document.addEventListener('visibilitychange',checkFormUpdate)
 checkFormUpdate()
}
let offlineIssue='',checking=false
const offlineButton=$('#status')
const preferences=$('#preferences')
$('#footerVersion').textContent=$('#formVersion').textContent='Form v'+runningVersion
$('#settings').onclick=()=>{
 setupBackups()
 preferences.showModal()
 preferences.scrollTop=0
}
preferences.onclose=()=>stopPreview()
$('#aboutButton').onclick=()=>{
 $('#about').showModal()
 $('#about').scrollTop=0
}
$('#recheck').onclick=()=>offline()
$('#appUpdate').onclick=()=>openFormUpdate()
render()
$('.startup-retry')?.remove?.()
async function verifyBundle(){
 const files=['./','app.js','style.css','data.js','extended.js','art.js','180.png','manifest.webmanifest','192.png','512.png','maskable.png']
 await Promise.all(files.map(async name=>{
  const result=await fetch(name+'?form-check=1',{cache:'no-store'})
  if(!result.ok||Number(result.headers.get("X-Form-Version"))!==runningVersion||result.headers.get('X-Form-Offline')!=='embedded'||!(await result.arrayBuffer()).byteLength)throw Error('Local check failed for '+name)
 }))
}
async function prepareOffline(){
 const sw=navigator.serviceWorker
 if(!sw)throw Error('Service workers are unavailable here. Open Form from the Home Screen.')
 if(!sw.controller){
  const registration=await sw.register('./sw.js',{updateViaCache:'none'})
  if(!sw.controller)await new Promise((resolve,reject)=>{
   const worker=registration.installing||registration.waiting
   const timeout=setTimeout(()=>finish('Form needs another launch to take control. Close it and reopen online.'),12000)
   function finish(reason){
    clearTimeout(timeout)
    sw.removeEventListener('controllerchange',changed)
    worker?.removeEventListener('statechange',changed)
    if(reason)reject(Error(reason))
    else resolve()
   }
   function changed(){
    if(sw.controller)finish()
    else if(worker?.state==='redundant')finish('Your device did not install the bundled files. Retry while connected.')
   }
   sw.addEventListener('controllerchange',changed)
   worker?.addEventListener('statechange',changed)
   changed()
  })
 }
 await verifyBundle()
}
async function offline(){
 if(checking)return
 checking=true
 offlineIssue=''
 $('#recheck').disabled=true
 $('#offlineDetail').textContent=''
 offlineButton.textContent='Checking offline…'
 let timeout
 try{
  await Promise.race([prepareOffline(),new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Offline check timed out. Reopen Form while online.')),20000)})])
  offlineButton.textContent='✓ Offline ready'
  offlineIssue='Verified the launch page, full exercise catalogue and all other app files from the installed offline bundle.'
  navigator.storage?.persist?.().catch(()=>{})
 }catch(error){
  offlineButton.textContent='Offline unavailable'
  offlineIssue=error.message||'Offline installation failed.'
 }finally{clearTimeout(timeout);checking=false;$('#recheck').disabled=false;$('#offlineDetail').textContent=offlineIssue}
}
offline()
const workout=$('#work')
let drag=null
function moveExercise(from,to,focus=false){
 const list=state.items
 if(to<0||to>=list.length||!list[from])return
 if(from!==to){
  const [item]=list.splice(from,1)
  list.splice(to,0,item)
  render()
 }
 if(focus)all('.grip')[to]?.focus()
}
function positionAt(rows,from,y){
 let target=0
 for(const [i,row] of rows.entries()){
  if(i===from)continue
  const rect=row.getBoundingClientRect()
  if(y>=rect.top+rect.height/2)target++
 }
 return target
}
function paintDrop(){
 const d=drag
 d.label.style.top=Math.min(innerHeight-26,Math.max(26,d.y))+'px'
 const to=positionAt(d.rows,d.from,d.y)
 if(d.to===to)return
 d.to=to
 d.label.textContent=(to+1)+'. '+d.name
 d.marker?.classList.remove('drop-before','drop-after')
 d.marker=d.rows[to]
 d.marker.classList.add(to>d.from?'drop-after':'drop-before')
}
function scrollDuringDrag(now){
 const d=drag
 if(!d||!d.label)return
 if(!d.handle.isConnected)return endDrag(false)
 const edge=Math.min(90,innerHeight/5)
 const speed=Math.max(-1,Math.min(1,d.y<edge?(d.y-edge)/edge:Math.max(0,d.y-innerHeight+edge)/edge))
 if(speed){
  window.scrollBy(0,speed*Math.min(32,now-d.last)*.8)
  paintDrop()
 }
 d.last=now
 d.frame=requestAnimationFrame(scrollDuringDrag)
}
function endDrag(commit){
 const d=drag
 if(!d)return
 drag=null
 if(d.handle.hasPointerCapture(d.pointer))d.handle.releasePointerCapture(d.pointer)
 if(!d.label)return
 cancelAnimationFrame(d.frame)
 d.label.remove()
 document.body.classList.remove('sorting')
 d.rows[d.from].classList.remove('dragging')
 d.marker?.classList.remove('drop-before','drop-after')
 d.handle.dataset.moved='yes'
 if(commit&&d.handle.isConnected)moveExercise(d.from,d.to)
}
workout.onpointerdown=e=>{
 const handle=e.target.closest('.grip')
 if(!handle||drag||!e.isPrimary||e.button!==0)return
 delete handle.dataset.moved
 handle.setPointerCapture(e.pointerId)
 const from=+handle.dataset.index
 drag={handle,from,pointer:e.pointerId,start:e.clientY,rows:all('#work .entry'),name:db[state.items[from].id].name}
}
workout.onpointermove=e=>{
 const d=drag
 if(!d||d.pointer!==e.pointerId)return
 d.y=e.clientY
 if(!d.label){
  if(Math.abs(d.y-d.start)<5)return
  d.label=document.createElement('div')
  d.label.className='drag-label'
  const box=d.rows[d.from].getBoundingClientRect()
  d.label.style.left=box.left+'px'
  d.label.style.maxWidth=box.width-56+'px'
  document.body.append(d.label)
  document.body.classList.add('sorting')
  d.rows[d.from].classList.add('dragging')
  d.last=performance.now()
  d.frame=requestAnimationFrame(scrollDuringDrag)
 }
 paintDrop()
}
workout.onpointerup=e=>{
 if(drag?.pointer!==e.pointerId)return
 if(drag.label){drag.y=e.clientY;paintDrop()}
 endDrag(true)
}
workout.onlostpointercapture=workout.onpointercancel=e=>{
 if(drag?.pointer===e.pointerId)endDrag(false)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)endDrag(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')endDrag(false)})
workout.onkeydown=e=>{
 const h=e.target.closest('.grip')
 if(!h||drag||!['ArrowUp','ArrowDown'].includes(e.key))return
 e.preventDefault()
 const i=+h.dataset.index
 moveExercise(i,i+(e.key==='ArrowUp'?-1:1),true)
}
workout.onclick=e=>{
 const h=e.target.closest('.grip')
 if(!h||drag||h.dataset.moved&&e.detail)return
 const i=+h.dataset.index
 modal('Move '+db[state.items[i].id].name,'<label>Position<select id="position">'+state.items.map((_,j)=>`<option value="${j}" ${i===j?'selected':''}>${j+1}</option>`).join('')+'</select></label><button class="lime" type="button" id="move">Move exercise</button>')
 $('#move').onclick=()=>{const to=+$('#position').value;dialog.close();moveExercise(i,to,true)}
}

// Draw from the same geometry and muscle selection as the analysis panel.
// A saved workout passes its own settings and name. Otherwise this is the current one.
function workoutImage(items,plan=state,name=''){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 const exercises=items.map(t=>db[t.id])
 const primary=new Set(exercises.flatMap(d=>d.p)),secondary=new Set(exercises.flatMap(d=>d.s))
 const ink='#17212c',muted='#53606e',green='#08753d',orange='#e96b0a'
 const font=(size,weight)=>{ctx.font=weight+' '+size+'px -apple-system, system-ui, sans-serif'}
 function wrapLabel(label,width,size,weight){
  font(size,weight)
  const lines=[]
  for(const word of label.split(/\s+/)){
   const last=lines.length-1
   if(last<0||ctx.measureText(lines[last]+' '+word).width>width)lines.push(word)
   else lines[last]+=' '+word
  }
  return lines
 }
 const rows=items.map(({sets,reps},i)=>{
  const d=exercises[i]
  const lines=wrapLabel(d.name,338,34,600)
  const gear=d.sourceId&&!isCurated(d)?d.tags:[d.eq,d.support&&!d.eq.includes(d.support)?d.support:null].filter(Boolean)
  const equipment=[...new Set(gear)].flatMap(label=>wrapLabel(label,276,31,500))
  const dose=plan.circuit?(items[i].workSeconds??plan.workSeconds)+' s · '+(i===items.length-1?'—':(items[i].rest??plan.rest)+' s'):sets+' × '+reps+(d.timed?' min':d.seconds?' sec':'')+(d.k===2?' / side':'')
  return {lines,dose,equipment,height:Math.max(98,lines.length*43+42,equipment.length*39+42)}
 })
 const roundNote=plan.circuit&&plan.roundRest&&plan.rounds>1?'Rest between rounds · '+plan.roundRest+' s':''
 const title=name?wrapLabel(name,960,54,800):[]
 const titleHeight=name?title.length*64+100:0
 const height=990+titleHeight+(roundNote?60:0)+rows.reduce((sum,r)=>sum+r.height,0)
 const scale=Math.min(1,8192/height)
 canvas.width=Math.ceil(1080*scale)
 canvas.height=Math.ceil(height*scale)
 ctx.scale(scale,scale)
 function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 function text(value,x,y,size,weight,color=ink,align='left',width=1000){
  font(size,weight);ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(value,x,y,width)
 }
 rect(0,0,1080,height,'white')
 rect(0,0,1080,148,ink)
 text('Form',58,99,74,800,'#c0fa61')
 const totalSets=items.reduce((sum,t)=>sum+t.sets,0)
 text(items.length+(items.length===1?' exercise':' exercises')+'   ·   '+(plan.circuit?plan.rounds+(plan.rounds===1?' round':' rounds')+(name?'':'   ·   '+circuitDuration(items,plan)):totalSets+(totalSets===1?' set':' sets')),1020,91,36,600,'white','right',735)
 if(name){
  title.forEach((line,i)=>text(line,60,236+i*64,54,800,ink,'left',960))
  text((plan.circuit?circuitDuration(items,plan):strengthDuration(items))+' estimated',60,230+title.length*64,34,500,muted,'left',960)
  ctx.translate(0,titleHeight)
 }
 for(const rear of [false,true]){
  const x=rear?765:315
  for(const sign of [-1,1]){
   ctx.save();ctx.translate(x,184);ctx.scale(sign*1.82,1.82)
   ctx.lineJoin='round';ctx.lineWidth=1.25;ctx.strokeStyle='white'
   for(const [index,path] of musclePaths(rear)){
    const shape=new Path2D(path+'Z')
    ctx.fillStyle=primary.has(muscles[index])?green:secondary.has(muscles[index])?orange:index<0?'#c3cdd7':'#d8dfe6'
    ctx.fill(shape);ctx.stroke(shape)
   }
   ctx.restore()
  }
  text(rear?'Back':'Front',x,750,31,600,muted,'center')
 }
 for(const [x,color,label] of [[288,green,'Primary'],[567,orange,'Secondary']]){
  ctx.beginPath();ctx.arc(x,816,15,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
  text(label,x+30,828,34,600)
 }
 rect(0,870,1080,78,'#eff5ea')
 text('EXERCISE',60,921,28,700,'#326619')
 text(plan.circuit?'TIME · REST':'SETS × REPS / TIME',594,921,25,700,'#326619','center',246)
 text('EQUIPMENT',1020,921,28,700,'#326619','right')
 let y=948
 rows.forEach(({lines,dose,equipment,height},i)=>{
  const baseline=y+height/2+12
  text(String(i+1).padStart(2,'0'),60,baseline,30,600,muted,'left',48)
  lines.forEach((line,j)=>text(line,117,baseline+(j-(lines.length-1)/2)*43,34,600,ink,'left',338))
  text(dose,594,baseline,34,700,ink,'center',244)
  equipment.forEach((line,j)=>text(line,1020,baseline+(j-(equipment.length-1)/2)*39,31,500,muted,'right',276))
  y+=height
  rect(60,y-1,960,2,'#e1e6eb')
 })
 if(roundNote)text(roundNote,60,y+56,32,600,muted)
 return canvas
}

async function workoutFile(items,plan,name){
 const canvas=workoutImage(items,plan,name)
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 canvas.width=canvas.height=0
 if(!blob)throw Error('PNG unavailable')
 // Keep accents, but drop characters that phones and computers refuse in file names.
 const label=name?.replace(/[\\/:*?"<>|\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim()
 return new File([blob],label?'Form - '+label+'.png':'Form-workout.png',{type:'image/png'})
}
// Share opens the picture itself. Holding it gives the phone's own image menu, and
// tapping it opens the share sheet, or saves the file where there isn't one.
const imageView=$('#imageView')
async function openWorkoutImage(button,items,plan,name){
 button.disabled=true
 let file,url
 try{
  file=await workoutFile(items,plan,name)
  // The offline worker's security policy allows data images but not blob ones.
  url=await new Promise((resolve,reject)=>{
   const reader=new FileReader()
   reader.onload=()=>resolve(reader.result)
   reader.onerror=reject
   reader.readAsDataURL(file)
  })
 }catch{}
 button.disabled=false
 if(!url)return notice('Could not create the image. Please try again.')
 if(imageView.open||!button.isConnected)return
 $('#workoutPng').src=url
 $('#workoutPng').onclick=()=>sendImage(file,url)
 imageView.onclose=()=>$('#workoutPng').removeAttribute('src')
 imageView.showModal()
 imageView.scrollTop=0
}
async function sendImage(file,url){
 let shareable=false
 try{shareable=!!navigator.share&&navigator.canShare({files:[file]})}catch{}
 if(shareable){
  try{return await navigator.share({files:[file]})}
  catch(error){if(['AbortError','InvalidStateError'].includes(error.name))return}
 }
 const link=document.createElement('a')
 link.href=url
 link.download=file.name
 link.click()
}
$('#shareWorkout').onclick=e=>{
 if(state.items.length)openWorkoutImage(e.currentTarget,state.items)
}

// A run is a temporary view. Only the planner changes saved workout data.
function runSchedule(items,rounds){
 const steps=[]
 let end=0
 for(let round=1;round<=rounds;round++){
  items.forEach((item,index)=>{
   const work=item.workSeconds??state.workSeconds
   const rest=index+1<items.length?(item.rest??state.rest):0
   end+=work*1000
   steps.push({round,id:item.id,seconds:work,end})
   if(rest){
    end+=rest*1000
    steps.push({round,rest:true,seconds:rest,end})
   }
  })
  if(state.roundRest&&round<rounds){
   end+=state.roundRest*1000
   steps.push({round,rest:true,between:true,seconds:state.roundRest,end})
  }
 }
 return steps
}
function runTime(seconds){
 const pad=n=>String(n).padStart(2,'0')
 return (seconds>=3600?pad(Math.floor(seconds/3600))+':':'')+pad(Math.floor(seconds/60)%60)+':'+pad(seconds%60)
}
function runExercise(d){
 return '<button type="button" class="runOpen" data-show="'+d.id+'" aria-haspopup="dialog">'+thumb(d)+'<span class="runName"><strong>'+d.name+'</strong><small>'+equipmentText(d)+'</small></span></button>'
}
// Shows the movement above the running workout. The circuit timer and sounds carry on.
function showMotion(d){
 if(!motion.has(d))return modal(d.name,'<div class="motion">'+pic(d)+'</div>')
 modal(d.name,'<button type="button" class="motion" id="motionPlay"><svg viewBox="0 0 120 114" role="img" aria-label="Animation of '+d.name+'"></svg></button><small id="motionHint"></small>')
 const button=$('#motionPlay'),art=button.querySelector('svg')
 let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0,last=null
 const paint=()=>art.innerHTML=motion.draw(d,motion.at(d,time))
 const tick=now=>{
  if(!playing||!dialog.open||!button.isConnected)return
  if(last!==null)time+=Math.min(60,now-last)
  last=now
  paint()
  requestAnimationFrame(tick)
 }
 const update=()=>{
  $('#motionHint').textContent=playing?'Tap the picture to pause.':'Tap the picture to play.'
  last=null
  if(playing)requestAnimationFrame(tick)
 }
 button.onclick=()=>{playing=!playing;update()}
 paint();update()
}
const openMotion=e=>{
 const open=e.target.closest('[data-show]')
 if(open)showMotion(db[open.dataset.show])
 return !!open
}
$('#runList').addEventListener('click',openMotion)
function standardList(items){
 return items.map(({id,sets,reps})=>{
  const d=db[id]
  const unit=d.timed?'min':d.seconds?'sec':'reps'
  return `<div class="runItem">${runExercise(d)}<label class="runTick"><span class="runDose">${sets} × ${reps}<small>${unit}${d.k===2?' / side':''}</small></span><input type="checkbox" aria-label="Complete ${d.name}"></label></div>`
 }).join('')
}
function roundList(steps){
 return steps.map((step,i)=>{
  const heading=steps[i-1]?.round!==step.round?'<h3>Round '+step.round+'</h3>':''
  const content=step.rest?icon('clock')+'<span class="runName">'+(step.between?'Rest between rounds':'Rest')+'</span>':runExercise(db[step.id])
  return heading+'<div class="runItem'+(step.rest?' runRest':'')+'" id="step-'+i+'">'+content+'<b>'+step.seconds+' s</b></div>'
 }).join('')
}
let session=null
// Timeline is relative to the first work interval. The opening countdown
// sits outside the estimated duration, with later cues inside existing steps.
function circuitCues(steps){
 const cues=new Map()
 let start=0
 for(const step of steps){
  for(const offset of [3000,2000,1000])cues.set(start-offset,false)
  cues.set(start,true)
  if(!step.rest){
   const halfway=(start+step.end)/2
   cues.set(halfway,false)
   cues.set(halfway+150,false)
  }
  start=step.end
 }
 return Array.from(cues,([at,long])=>({at,long})).sort((a,b)=>a.at-b.at)
}
function releaseAudio(r){
 const audio=r.audio
 if(!audio)return
 r.audio=null
 if(audio.ctx)audio.ctx.onstatechange=null
 try{audio.ctx?.close().catch(()=>{})}catch{}
}
// Never request exclusive playback, including on devices with old saved preferences.
let cueMode='ambient'
try{if(localStorage.formCueMode==='auto')cueMode='auto'}catch{}
function applyMix(){
 try{
  const channel=navigator.audioSession
  if(channel&&channel.type!==cueMode)channel.type=cueMode
 }catch{}
}
function showCueMode(){
 applyMix()
 // The mix choice only works where the browser offers audio sessions, such as on iPhone.
 const mixes=!!navigator.audioSession
 $('#audioMixLabel').hidden=!mixes
 $('#audioMode').value=cueMode
 $('#audioTip').textContent=mixes?'Turn off Silent Mode and keep Form open. If music pauses, try the other mix setting.':'Beeps use the media volume. Keep Form open, and test them with your music playing.'
}
let previewAudio=null
function stopPreview(){
 if(previewAudio)releaseAudio(previewAudio)
 previewAudio=null
}
showCueMode()
$('#audioMode').onchange=e=>{
 stopPreview()
 cueMode=e.target.value==='auto'?'auto':'ambient'
 try{localStorage.formCueMode=cueMode}catch{}
 showCueMode()
}
$('#testBeeps').onclick=()=>{
 stopPreview()
 const test=previewAudio={banked:0,cues:[{at:0,long:false},{at:150,long:false},{at:650,long:true}]}
 beginAudio(test)
 scheduleBeeps(test,0)
 if(!test.audio)$('#audioTip').textContent='Audio unavailable. Reopen Form and try again.'
 setTimeout(()=>{if(previewAudio===test)stopPreview()},1600)
}
function beginAudio(r){
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)return
 const audio=r.audio={next:0}
 applyMix()
 try{
  const ctx=audio.ctx=new Audio()
  applyMix()
  while(audio.next<r.cues.length&&r.cues[audio.next].at<r.banked)audio.next++
  ctx.onstatechange=()=>{
   if(r.audio!==audio||session!==r||r.started===null||document.hidden)return
   if(ctx.state==='interrupted'||ctx.state==='suspended')recoverCues(r)
  }
  ctx.resume().catch(()=>{if(r.audio===audio)releaseAudio(r)})
 }catch{releaseAudio(r)}
}
function recoverCues(r){
 if(!r||r.started===null||document.hidden)return
 const audio=r.audio
 if(!audio||audio.recovering||!['interrupted','suspended'].includes(audio.ctx.state))return
 audio.recovering=true
 applyMix()
 audio.ctx.resume().catch(()=>{}).finally(()=>{audio.recovering=false})
}
function scheduleBeeps(r,ms){
 if(!r.audio)return
 const audio=r.audio,ctx=audio.ctx
 try{
  // Use the audio clock for precise spacing, skipping cues missed while hidden.
  while(audio.next<r.cues.length&&r.cues[audio.next].at<=ms+5000){
   const {at,long}=r.cues[audio.next++]
   if(at<ms-100)continue
   const start=ctx.currentTime+Math.max(0,at-ms)/1000
   const end=start+(long?0.62:0.13)
   const tone=ctx.createOscillator(),level=ctx.createGain()
   tone.frequency.value=long?1040:880
   level.gain.setValueAtTime(0,start)
   level.gain.linearRampToValueAtTime(0.18,start+0.008)
   level.gain.setValueAtTime(0.18,end-0.025)
   level.gain.linearRampToValueAtTime(0,end)
   tone.connect(level)
   level.connect(ctx.destination)
   tone.start(start)
   tone.stop(end)
  }
 }catch{releaseAudio(r)}
}
// Keep the screen on while a circuit timer runs, because a locked phone stops the beeps.
let screenLock=null
async function keepScreenOn(){
 if(screenLock||document.hidden||!navigator.wakeLock)return
 const lock=screenLock={}
 try{
  const held=await navigator.wakeLock.request('screen')
  if(screenLock!==lock)return held.release().catch(()=>{})
  lock.held=held
  held.addEventListener('release',()=>{if(screenLock===lock)screenLock=null})
 }catch{if(screenLock===lock)screenLock=null}
}
function letScreenSleep(){
 const held=screenLock?.held
 screenLock=null
 held?.release().catch(()=>{})
}
function stopTicks(){
 if(!session)return
 letScreenSleep()
 releaseAudio(session)
 clearInterval(session.interval)
 session.interval=null
}
// The movement under the clock: the current exercise, or the next one during a rest.
let stage=null
let stageOn=true
try{stageOn=localStorage.formRunAnimation!=='off'}catch{}
$('#runAnimation').checked=stageOn
$('#runAnimation').onchange=e=>{
 stageOn=e.target.checked
 try{localStorage.formRunAnimation=stageOn?'on':'off'}catch{}
}
function showStage(d,label){
 const key=d?d.id+label:''
 if((stage?.key||'')===key)return
 stage=d?{key}:null
 $('#runStage').hidden=!d
 if(!d){$('#stageArt').innerHTML='';return}
 $('#stageLabel').textContent=label+' · '+d.name
 const art=$('#stageArt'),mine=stage
 if(!motion.has(d)){art.innerHTML=pic(d);return}
 art.innerHTML='<svg viewBox="0 0 120 114" role="img" aria-label="Animation of '+d.name+'"></svg>'
 if(!$('#runner').open)return
 const svg=art.querySelector('svg'),start=performance.now()
 const tick=now=>{
  if(stage!==mine||!$('#runner').open)return
  svg.innerHTML=motion.draw(d,motion.at(d,Math.max(0,now-start)))
  requestAnimationFrame(tick)
 }
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)svg.innerHTML=motion.draw(d,.5)
 else tick(start)
}
// A generated crowd: applause, a swelling roar and a few rising voices. No audio file is needed.
function playCheer(ctx){
 const rate=ctx.sampleRate,length=3.8,at=ctx.currentTime+.75
 const noise=()=>Math.random()*2-1
 const claps=ctx.createBuffer(1,rate*length,rate),clap=claps.getChannelData(0)
 const roar=ctx.createBuffer(1,rate*length,rate),crowd=roar.getChannelData(0)
 for(let i=0;i<crowd.length;i++)crowd[i]=noise()
 for(let n=0;n<230;n++){
  const from=Math.floor(Math.random()*(length-.1)*rate),level=.25+Math.random()*.75,decay=rate*(.006+Math.random()*.008)
  for(let i=0;i<decay*6&&from+i<clap.length;i++)clap[from+i]+=noise()*level*Math.exp(-i/decay)
 }
 const master=ctx.createGain()
 master.gain.setValueAtTime(0,at)
 master.gain.linearRampToValueAtTime(1.2,at+.25)
 master.gain.setValueAtTime(1.2,at+2)
 master.gain.linearRampToValueAtTime(0,at+length)
 master.connect(ctx.destination)
 const layer=(source,type,frequency,q,level)=>{
  const filter=ctx.createBiquadFilter(),gain=ctx.createGain()
  filter.type=type;filter.frequency.value=frequency;filter.Q.value=q;gain.gain.value=level
  source.connect(filter);filter.connect(gain);gain.connect(master)
  source.start(at);source.stop(at+length)
 }
 const play=buffer=>{const source=ctx.createBufferSource();source.buffer=buffer;return source}
 layer(play(claps),'bandpass',1700,.7,.7)
 layer(play(roar),'bandpass',900,1.1,.22)
 layer(play(roar),'bandpass',2400,1.4,.08)
 for(let n=0;n<9;n++){
  const voice=ctx.createOscillator(),pitch=230+Math.random()*260,from=at+Math.random()*.5
  voice.type='sawtooth'
  voice.frequency.setValueAtTime(pitch,from)
  voice.frequency.linearRampToValueAtTime(pitch*1.5,from+.5)
  voice.frequency.linearRampToValueAtTime(pitch*1.1,at+length)
  layer(voice,'bandpass',850+Math.random()*500,2.5,.05)
 }
 return .75+length
}
let cheering=null
function stopCheer(){
 if(!cheering)return
 clearTimeout(cheering.timer)
 releaseAudio(cheering)
 cheering=null
}
function throwConfetti(){
 const canvas=$('#confetti')
 if(!$('#runner').open||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const scale=Math.min(2,devicePixelRatio||1),w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight
 canvas.width=w*scale;canvas.height=h*scale
 const pen=canvas.getContext('2d'),colours=['#70a84a','#c0fa61','#e96b0a','#ffb575','#3f7fd1','#f2c230','#17212c']
 const bits=Array.from({length:140},(_,i)=>{
  const left=i%2,power=.55+Math.random()*.6
  return {x:left?0:w,y:h*.62,vx:(left?1:-1)*w*power*(.3+Math.random()*.7),vy:-h*(.55+Math.random()*.65),size:6+Math.random()*6,spin:Math.random()*6,turn:3+Math.random()*9,colour:colours[i%colours.length]}
 })
 const start=performance.now(),run=session
 let last=start
 const tick=now=>{
  const passed=(now-start)/1000,dt=Math.min(.05,Math.max(0,now-last)/1000)
  last=now
  pen.setTransform(scale,0,0,scale,0,0)
  pen.clearRect(0,0,w,h)
  if(passed>4.5||session!==run||!$('#runner').open)return
  pen.globalAlpha=Math.min(1,(4.5-passed)/.8)
  for(const b of bits){
   b.vy+=h*.95*dt;b.vx*=1-1.1*dt;if(b.vy>h*.35)b.vy=h*.35
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.spin+=b.turn*dt
   pen.save();pen.translate(b.x,b.y);pen.rotate(b.spin);pen.scale(1,Math.cos(b.spin*1.7))
   pen.fillStyle=b.colour;pen.fillRect(-b.size/2,-b.size/3,b.size,b.size*.66);pen.restore()
  }
  requestAnimationFrame(tick)
 }
 tick(start)
}
// Skip the sound when Form was in the background as the circuit ended.
function celebrate(r,late){
 const audio=r.audio
 if(audio?.ctx&&late<3000&&!document.hidden){
  r.audio=null
  cheering={audio}
  try{cheering.timer=setTimeout(stopCheer,playCheer(audio.ctx)*1000+200)}
  catch{stopCheer()}
 }
 throwConfetti()
}
function endRun(){
 stopCheer()
 showStage(null)
 stopTicks()
 session=null
 $('#runList').innerHTML=''
}
function paintClock(now){
 const r=session
 if(!r)return
 const ms=Math.min(r.total,r.banked+(r.started===null?0:Math.max(0,now-r.started)))
 const preparing=ms<0
 if(r.started!==null)scheduleBeeps(r,ms)
 const previous=r.index
 while(r.index<r.steps.length&&ms>=r.steps[r.index].end)r.index++
 const step=r.steps[r.index]
 let phase=preparing?'Get ready':step?(step.rest?(step.between?'Rest between rounds':'Rest'):db[step.id].name):'Workout complete'
 if(!step){
  if(!r.done){
   r.done=true
   celebrate(r,r.started===null?0:r.banked+now-r.started-r.total)
   $('#finishRun').hidden=false
  }
  stopTicks()
  r.banked=r.total
  r.started=null
 }
 const mode=!step?'Restart':r.started!==null?'Pause':r.paused?'Resume':'Start'
 if(previous!==r.index||mode!==r.mode||preparing!==r.preparing){
  r.preparing=preparing
  r.mode=mode
  $('#runControl').textContent=mode
  $('#runControl').classList.toggle('lime',!!step)
  const shown=!stageOn||!step||mode==='Start'?null:preparing||!step.rest?step:r.steps[r.index+1]
  showStage(shown&&db[shown.id],preparing||step?.rest?'Next':'Now')
  $('#runPhase').textContent=(mode==='Resume'?'Paused · ':'')+phase
  $('#runRound').textContent='Round '+(step?.round??r.rounds)+' of '+r.rounds
  $('#runClock').dataset.phase=step?.rest?'rest':'work'
  if(previous!==r.index)$('#step-'+previous).removeAttribute('aria-current')
  if(step){
   const current=$('#step-'+r.index)
   current.setAttribute('aria-current','step')
   const list=$('#runList')
   const delta=current.getBoundingClientRect().top-list.getBoundingClientRect().top
   if(delta<0||delta+current.offsetHeight>list.clientHeight)list.scrollTop+=delta-44
  }
 }
 const left=preparing?Math.ceil(-ms/1000):step?Math.ceil((step.end-ms)/1000):0
 const elapsed=Math.max(0,Math.floor(ms/1000))
 if(r.elapsed!==elapsed||r.left!==left){
  r.elapsed=elapsed;r.left=left
  $('#elapsed').textContent=runTime(elapsed)
  $('#remainingTime').textContent=runTime(left)
  $('#runProgress').value=Math.max(0,ms)/r.total
 }
}
function resetClock(){
 stopCheer()
 $('#finishRun').hidden=true
 const steps=runSchedule(state.items,state.rounds)
 session={steps,cues:circuitCues(steps),rounds:state.rounds,total:steps[steps.length-1].end,banked:0,started:null,index:0}
 $('#runList').innerHTML=roundList(steps)
 $('#runList').scrollTop=0
 paintClock(Date.now())
}
$('#runWorkout').onclick=()=>{
 stopPreview()
 if(!state.items.length)return
 $('#runTitle').textContent=state.circuit?'Circuit':'Your workout'
 $('#finishRun').hidden=state.circuit
 $('#finishRun').disabled=false
 $('#finishRun').textContent='Finish workout'
 $('#runClock').hidden=!state.circuit
 $('#runner').showModal()
 if(state.circuit){
  resetClock()
  $('#runControl').focus({preventScroll:true})
 }else{
  $('#runList').innerHTML=standardList(state.items)
  $('#runList').scrollTop=0
 }
}
$('#runControl').onclick=()=>{
 const now=Date.now()
 if(!session)return
 if(session.done){
  if(!session.logged)return confirmAction('Restart without saving?','Restart',()=>{resetClock();$('#runControl').onclick()})
  resetClock()
 }
 const r=session
 if(r.started===null){
  if(!r.paused)r.banked=-3000
  beginAudio(r)
  keepScreenOn()
  r.started=now
  r.interval=setInterval(()=>paintClock(Date.now()),200)
 }else{
  r.banked+=Math.max(0,now-r.started)
  r.started=null
  r.paused=true
  stopTicks()
 }
 paintClock(now)
}
$('#runClose').onclick=()=>{
 if(session?.done&&!session.logged)confirmAction('Leave without saving to History?','Leave without saving',()=>$('#runner').close())
 else $('#runner').close()
}
$('#runner').addEventListener('close',endRun)
// Android's back gesture asks to close the run screen. Confirm before losing progress.
$('#runner').addEventListener('cancel',e=>{
 const timing=session&&(session.started!==null||session.paused)&&session.index<session.steps.length
 const ticked=!session&&!$('#finishRun').disabled&&$('#runList').querySelector(':checked')
 if(session?.done&&!session.logged){e.preventDefault();return $('#runClose').onclick()}
 if(!timing&&!ticked)return
 e.preventDefault()
 confirmAction('Leave this workout?','Leave workout',()=>$('#runner').close())
})
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&session){if(session.started!==null)keepScreenOn();recoverCues(session);paintClock(Date.now())}})
