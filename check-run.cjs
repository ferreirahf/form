const fs=require('fs'),assert=require('assert'),read=x=>fs.readFileSync('docs/'+x,'utf8')
const controls=['favourites','home','map','all'].map(view=>({dataset:{view},setAttribute(k,v){this[k]=v}}))
const nodes={},document={addEventListener(){},querySelector:s=>nodes[s]??={value:'',style:{},dataset:{},focus(){},addEventListener(){},setAttribute(){},classList:{toggle(){}}},querySelectorAll:s=>s==='.collections button'?controls:s==='section'?[document.querySelector('section')]:[]},window={scrollTo(){}},localStorage={}
$('dialog').showModal=$('dialog').close=()=>{}
function $(s){return document.querySelector(s)}
localStorage.formCueMode='playback'
const navigator={audioSession:{type:"auto"}}
eval(['data.js','extended.js','art.js','app.js'].map(read).join('\n')+`
let now=1000,updates=null
Date.now=()=>now
function setInterval(f){updates=f;return 1}
function clearInterval(){updates=null}
for(let i=0;i<8;i++){
 const node=$('#step-'+i)
 node.setAttribute=(name,v)=>node.current=v
 node.removeAttribute=()=>node.current=null
 node.getBoundingClientRect=()=>({top:10})
}
$('#runList').getBoundingClientRect=()=>({top:0})
$('#runner').showModal=()=>{}
$('#runner').close=endRun
assert($('#runWorkout').disabled)
state.items=[{id:6,sets:3,reps:10,workSeconds:10,rest:5},{id:25,sets:2,reps:8,workSeconds:20,rest:45}]
render()
const original=JSON.stringify(state.items)
const run=()=>$('#runWorkout').onclick(),control=()=>$('#runControl').onclick()
run()
const html=$('#runList').innerHTML
assert(html.includes('Dumbbell')&&html.includes('Chin-up')&&html.includes('Pull-up Station')&&html.includes('3 × 10')&&html.includes('class="pic"'))
assert($('#runClock').hidden)
$('#runClose').onclick()
state.circuit=true;state.rounds=2;state.roundRest=0
run()
assert.equal(session.total,70000)
assert.equal(session.steps.length,6)
const cues=circuitCues(session.steps)
assert.deepEqual(cues.slice(0,11).map(c=>c.at),[-3000,-2000,-1000,0,5000,5150,7000,8000,9000,10000,12000])
assert.equal(cues.filter(c=>c.long).length,6)
assert(!cues.some(c=>c.at===12500&&!c.long))
assert.equal(cues.filter(c=>c.at===13000&&!c.long).length,1)
assert.deepEqual(circuitCues([{end:20000},{end:30000,rest:true}]).filter(c=>c.at>=25000).map(c=>c.at),[])
assert(cues.some(c=>c.at===35000&&c.long))
assert.equal(cues.at(-1).at,60150)
const played=[]
let closed=0,celebrated=0
{const real=celebrate;celebrate=(...x)=>{celebrated++;real(...x)}}
window.AudioContext=class{
 constructor(){this.currentTime=0}
 resume(){return Promise.resolve()}
 close(){closed++;return Promise.resolve()}
 createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){}}}}
 createOscillator(){return {frequency:{},connect(){},start(at){this.at=at},stop(at){played.push([this.at,Math.round((at-this.at)*1000)])}}}
}
assert.equal($('#runList').innerHTML.split('Biceps curl').length,3)
assert.equal($('#runControl').textContent,'Start')
assert.equal($('#remainingTime').textContent,'00:10')
control();assert.equal($("#runPhase").textContent,"Get ready");assert.equal($("#remainingTime").textContent,"00:03");now+=3000;updates();assert.equal($("#elapsed").textContent,"00:00");assert.equal($("#runPhase").textContent,"Biceps curl");now+=4250;updates();control()
assert.equal($('#runControl').textContent,'Resume')
assert.deepEqual(played.slice(0,4),[[0,130],[1,130],[2,130],[3,620]])
assert.equal(closed,1);assert.equal(navigator.audioSession.type,"ambient")
assert.equal($('#remainingTime').textContent,'00:06')
assert(!updates)
now+=60000;control();now+=5750;updates()
assert.equal($('#elapsed').textContent,'00:10')
assert.equal($('#runPhase').textContent,'Rest');assert.equal($('#stageLabel').textContent,'Next · Chin-up')
assert.equal($('#remainingTime').textContent,'00:05')
assert.equal($('#step-1').current,'step')
now+=5000;updates()
assert.equal($('#runPhase').textContent,'Chin-up');assert.equal($('#stageLabel').textContent,'Now · Chin-up')
now+=20000;updates()
assert.equal($('#runRound').textContent,'Round 2 of 2')
assert.equal($('#runPhase').textContent,'Biceps curl')
now+=45000;updates()
assert.equal($('#remainingTime').textContent,'00:00')
assert.equal($('#elapsed').textContent,'01:10')
assert.equal($('#runPhase').textContent,'Workout complete')
// Finishing celebrates once and waits for the button before saving.
assert.equal(celebrated,1);paintClock(now);assert.equal(celebrated,1)
assert.equal(state.history.length,0);assert.equal($('#finishRun').hidden,false);assert.equal($('#runStage').hidden,true)
assert(!updates)
control();assert(!updates);$('#yes').onclick();assert(updates);assert($('#finishRun').hidden)
assert.equal(navigator.audioSession.type,"ambient")
$('#runClose').onclick()
assert(!updates&&!session)
assert.equal(navigator.audioSession.type,"ambient");assert.equal(closed,3)
assert.equal(state.history.length,0)
assert.equal(JSON.stringify(state.items),original)
$('#audioMode').onchange({target:{value:'playback'}})
run();control()
assert.equal(navigator.audioSession.type,'ambient')
$('#runClose').onclick()
assert.equal(navigator.audioSession.type,'ambient')
$('#audioMode').onchange({target:{value:'ambient'}})
$('#testBeeps').onclick()
assert.equal(navigator.audioSession.type,'ambient')
assert.deepEqual(played.slice(-3),[[0,130],[0.15,130],[0.65,620]])
$('#audioMode').onchange({target:{value:'auto'}})
run();control()
assert.equal(navigator.audioSession.type,'auto')
const ctx=session.audio.ctx
let resumed=false
ctx.state='interrupted'
ctx.resume=()=>{resumed=true;return Promise.resolve()}
ctx.onstatechange()
assert(resumed)
$('#runClose').onclick()
delete navigator.audioSession
run();control();assert(updates)
$('#runClose').onclick()
state.items[0].rest=0
assert.equal(runSchedule(state.items,3).length,6)
assert.equal(runTime(3661),'01:01:01')
// Rest between rounds runs as its own step, once per gap, with the usual cues.
state.roundRest=30
assert.equal(runSchedule(state.items,3).length,8)
assert.equal(runSchedule(state.items,1).length,2)
run()
assert.equal(session.total,90000)
assert.equal($('#runList').innerHTML.split('Rest between rounds').length,2)
assert(session.cues.some(c=>c.at===60000&&c.long))
control();now+=3000+35000;updates()
assert.equal($('#runPhase').textContent,'Rest between rounds');assert.equal($('#stageLabel').textContent,'Next · Biceps curl')
assert.equal($('#runRound').textContent,'Round 1 of 2')
assert.equal($('#remainingTime').textContent,'00:25')
now+=25000;updates()
assert.equal($('#runRound').textContent,'Round 2 of 2')
now+=60000;updates();assert(session.done)
// The setting hides the animation and is remembered. The ending stays the same.
$('#runAnimation').onchange({target:{checked:false}})
assert.equal(localStorage.formRunAnimation,'off')
resetClock();control();now+=3500;updates();assert($('#runStage').hidden)
now+=200000;updates();assert(session.done&&!$('#finishRun').hidden)
$('#runAnimation').onchange({target:{checked:true}})
// Leaving unsaved asks first. Finish workout saves once and closes.
$('#runClose').onclick();assert(session)
$('#finishRun').onclick();assert(!session);assert.equal(state.history.length,1)
assert.deepEqual(state.history[0].run,{circuit:true,rounds:2,total:90,items:state.items.map(t=>({id:t.id,seconds:t.workSeconds}))})
$('#finishRun').onclick();assert.equal(state.history.length,1)
console.log('Standard list, circuit start, pause, resume, timer catch-up, rest, rounds, completion, restart and close passed')
`)
