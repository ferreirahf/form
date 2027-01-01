// Animated exercises: names match the library, limbs hold together and drawings stay in frame.
const fs=require('fs'),assert=require('assert'),vm=require('vm')
const out={}
vm.runInNewContext(['data.js','extended.js','art.js'].map(x=>fs.readFileSync('docs/'+x,'utf8')).join('\n')+'\nout.all=collections.all;out.motion=motion',{out})
const {all,motion}=out,shown=all.filter(d=>motion.has(d))
for(const key in motion.index)assert(all.some(d=>key===d.name||key===d.name+'|'+d.eq),'No exercise called '+key)
assert(shown.length>=265,shown.length+' animated')
// These keep their still picture until they are drawn.
const still=new Set(all.filter(d=>d.curated&&!motion.has(d)).map(d=>d.name))
assert.deepEqual([...still].sort(),['Clamshell','Plank pass through'])
const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
for(const d of shown){
 const frames=motion.frames(d)
 assert(frames>1)
 for(let t=0;t<frames;t+=.25){
  const html=motion.draw(d,t),p=motion.solve(d,t),label=d.name+' ('+d.eq+') at '+t
  assert(html&&!/NaN|undefined|Infinity/.test(html),label)
  for(const arm of [p.armA,p.armB])if(arm)assert(Math.abs(gap(arm[0],arm[1])+gap(arm[1],arm[2])-28)<4,label+' arm')
  if(d.name.startsWith('Russian'))continue // Drawn from the front with the legs foreshortened.
  for(const leg of [p.legA,p.legB])if(leg)assert(Math.abs(gap(leg[0],leg[1])+gap(leg[1],leg[2])-40)<3,label+' leg')
  for(const q of [p.armA,p.armB,p.legA,p.legB].flatMap(x=>x||[]).concat([p.head]))assert(q[0]>0&&q[0]<120&&q[1]>0&&q[1]<112,label+' leaves the frame')
 }
 const loop=motion.at(d,1e6)
 assert(loop>=0&&loop<frames)
}
console.log('Motion: '+shown.length+' of '+all.length+' variations animated')
