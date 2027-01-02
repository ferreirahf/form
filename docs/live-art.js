const icons={share:'M12 15V2M7 7l5-5 5 5M7 10H4v11h16V10h-3',info:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 11V17M12 7V7.1',gear:'M10 2h4l.6 2.7 2 .9 2.4-1.3 2.8 4.8-2.3 1.6v2.6l2.3 1.6-2.8 4.8-2.4-1.3-2 .9L14 22h-4l-.6-2.7-2-.9L5 19.7l-2.8-4.8 2.3-1.6v-2.6L2.2 9.1 5 4.3l2.4 1.3 2-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',folder:'M2 7V5Q2 3 4 3H9L12 6H20Q22 6 22 8V18Q22 20 20 20H4Q2 20 2 18ZM2 9H22',bookmark:'M6 21V4Q6 3 8 3H16Q18 3 18 5V21L12 17Z',lift:'M2 12H22M4 8V16M7 5V19M17 5V19M20 8V16',pulse:'M2 12H7L10 3L14 21L17 12H22',search:'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15L21 21',filter:'M2 7H6M10 7H22M2 17H14M18 17H22M6 7a2 2 0 1 1 4 0a2 2 0 1 1-4 0M14 17a2 2 0 1 1 4 0a2 2 0 1 1-4 0',plus:'M5 12H19M12 5V19',check:'M4 12L10 18L20 6',clock:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 6V12L16 14',clip:'M9 5H5V22H19V5H15M9 3H15V7H9ZM9 12H15M9 16H13',x:'M5 5L19 19M5 19L19 5',pencil:'M3 21L4.2 16.2L16.5 3.9Q18 2.4 19.5 3.9L20.1 4.5Q21.6 6 20.1 7.5L7.8 19.8ZM14.5 6L18 9.5',trash:'M3 6H21M8.5 6V3.5Q8.5 2.5 9.5 2.5H14.5Q15.5 2.5 15.5 3.5V6M5 6L6 20Q6.1 21.5 7.6 21.5H16.4Q17.9 21.5 18 20L19 6M10 10.5V17M14 10.5V17',eye:'M1.5 12Q12 -1 22.5 12Q12 25 1.5 12ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0'}
function icon(i){return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg>`}
function pic({pose,eq}){
let [x,y,body,limbs,gear]=({
bosuSquat:[42,10,'M40 18L29 32','M29 32H48L39 47H45M29 32L19 37L24 47H30M40 20H60','M10 50H61Q36 72 10 50Z'],
flatPush:[61,22,'M55 29L32 39','M32 39L9 55H14M55 29L44 36L55 43','M39 46H70Q55 64 39 46Z'],
flatPlank:[60,14,'M54 21L31 35','M31 35L9 55H14M54 21V43','M39 46H70Q55 64 39 46Z'],
domePush:[61,22,'M55 29L32 39','M32 39L9 55H14M55 29L44 36L55 43','M39 55Q55 35 70 55Z'],
bosuForearm:[58,19,'M52 26L30 37','M30 37L9 55H14M52 26V43H64','M39 55Q55 35 70 55Z'],
bosuSide:[55,11,'M51 20L32 36','M32 36L8 54H17M51 20L54 43H63M51 20L32 6','M39 55Q55 35 70 55Z'],
domePlank:[60,14,'M54 21L31 35','M31 35L9 55H14M54 21V43','M39 55Q55 35 70 55Z'],
onePush:[61,20,'M55 27L32 39','M32 39L9 55H14M55 27L45 36L55 43M52 27L36 24L39 33','M39 55Q55 35 70 55Z'],
toeTap:[28,10,'M28 18V34','M28 34L22 55H28M28 34L46 28L53 44H60M28 19L16 32M28 19L42 25','M40 56Q55 35 70 56Z'],
frontLunge:[36,10,'M36 17V34','M36 34L55 29V44H61M36 34L22 52H8M36 19L26 30','M40 56Q55 35 70 56Z'],
backLunge:[39,10,'M39 17V35','M39 35H58V54H65M39 35L26 49L16 43H11M39 19L27 29','M3 55Q16 35 31 55Z'],
sideLunge:[47,12,'M45 20L35 35','M35 35L10 55H5M35 35L55 30L54 44H60M44 21L33 27L47 28','M40 56Q55 35 70 56Z'],
sideBend:[49,12,'M46 20Q44 29 36 38','M36 38L27 57H34M36 38L45 57H52M44 21L31 23L25 12L40 11M49 22L57 43',eq==='Kettlebell'?'M53 47Q57 39 61 47M52 48H62V54H52Z':'M48 44H66M50 39V49M64 39V49'],
woodchop:[38,11,'M38 19L35 39','M35 39L23 57H29M35 39L50 57H56M38 21L50 19L57 10M38 23L52 22L57 10','M52 6L63 14M50 9L54 3M61 17L65 11M57 30L23 43M26 37L23 43L30 45'],
upright:[38,10,'M38 18V39','M38 39L28 57H34M38 39L48 57H54M38 19L17 21L31 28M38 19L59 21L45 28','M19 28H57M22 23V33M54 23V33'],
orbit:[38,10,'M38 18V38','M38 38L26 57H32M38 38L50 57H56M38 19L24 25L30 35M38 19L51 25L57 34','M16 31C-1 44 43 48 52 41M46 39L52 41L48 46M54 37Q57 28 61 37M53 39H62V44H53Z'],
incline:[20,18,'M25 25L44 43','M44 43H59V57H65M29 29V10M15 24L39 49H55M29 41V56','M15 10H43M18 5V15M40 5V15'],
inclinePush:[53,13,'M48 20L30 36','M30 36L9 54H16M48 20V37H54','M40 41H68M45 41V56M63 41V56'],
calf:[38,10,'M38 18V38','M38 38L42 54L50 57M38 38L25 44L33 52M38 20L51 39','M46 40H58M40 61H55'],
oneBridge:[12,43,'M19 48L39 30','M39 30L55 24L61 48H69M19 48H36M39 30L59 8','M6 54H70'],
lateral:[45,14,'M44 22L37 40','M37 40L10 55H5M37 40L57 39L53 55H61M44 24L35 29L48 31','M35 32H49'],
plank:[59,26,'M53 32L32 39','M32 39L8 48H15M53 32V48H69','M5 53H72'],
tap:[60,18,'M54 26L30 36','M30 36L9 48H15M54 26V48H61M51 27L39 38L56 30','M5 52H70'],
side:[55,15,'M51 23L32 36','M32 36L8 50H17M51 23L56 50H63M51 23L36 5','M6 55H70'],
twist:[16,16,'M20 24L35 47','M35 47L48 28L66 42M22 26L15 36L33 35','M34 30V40M9 53H69'],
skull:[17,36,'M24 42H46','M46 42H59V58M32 40V18L15 24M10 49H52M16 49V58M45 49V58','M7 24H23M9 20V28M21 20V28'],
pullover:[25,32,'M31 38H51','M51 38L64 42V56M34 35L19 20L8 21M20 45H54M26 45V57M49 45V57','M6 16V26M4 21H13'],
step:[32,9,'M32 17V34','M32 34L22 54H29M32 34L50 27V42H59M32 19L43 24L52 16','M42 46H67V57H42Z'],
carry:[38,10,'M38 18V36','M38 36L22 56H29M38 36L51 56H58M38 20L22 38M38 20L54 38','M16 39H28V46H16ZM48 39H60V46H48Z'],
toe:[15,30,'M22 36L41 49','M41 49L45 13H52M23 35L43 19','M8 55H65'],
flutter:[13,33,'M20 40L39 46','M39 46L65 23M39 46L68 42M20 40L14 47H32','M7 53H69'],
pistol:[38,12,'M37 20L25 38','M25 38L46 36L34 55H45M25 38L68 34M36 21H60','M20 59H56'],
clam:[14,30,'M21 37L43 44','M43 44L54 24L68 46M43 44L56 49L68 46M22 37L10 48H27','M7 55H70'],
split:[42,10,'M42 18V37','M42 37H58V55H67M42 37L30 49L12 36M42 20L35 42','M6 39H22M12 39V56'],
wall:[18,12,'M18 20V38','M18 38H46V56H56M18 23L34 32L43 30','M10 4V60H65'],
inverted:[17,27,'M24 33L44 41','M44 41L67 51M26 34L32 12','M8 10H54M10 10V54'],
dip:[38,10,'M38 18V38','M38 38L42 52L31 55M38 19L23 24L28 36M38 19L53 24L48 36','M18 37H30M24 37V59M46 37H58M52 37V59'],
front:[23,10,'M23 18V39','M23 39L19 58H26M23 39L30 58H37M23 21H49','M54 12a9 9 0 1 0 .1 0M54 20v2'],
balance:[38,11,'M38 19V37','M38 37L24 45L27 54M38 37L52 45L49 54M10 24L38 19L66 24','M14 56H62M30 56Q38 66 46 56'],
fly:[43,12,'M41 20L29 37','M29 37H49L39 53H49M29 37L17 43L24 53H33M40 23L52 29','M14 56H60M32 40L38 56M34 60H42'],
suspend:[24,18,'M28 25L40 40','M40 40L54 56H63M28 25L44 20','M44 20L64 6M39 17L46 24'],
walk:[39,10,'M38 18L32 36','M32 36L49 42L54 55M32 36L15 54M38 21L26 25L18 36M38 21L47 30L54 23','M7 59H66L70 20H61'],
erg:[18,17,'M21 25L30 45','M30 45L44 40L58 49M21 25L35 33L43 31','M43 31L65 40M9 53H67M65 36V49M22 49H35'],
bench:[17,33,'M23 39H48','M48 39L59 41L63 57H69M29 38V17M11 45H51M16 45V56M46 45V56','M15 17H43M18 12V22M40 12V22'],
squat:[43,15,'M41 23L29 40','M29 40L49 40L39 57H49M29 40L17 43L24 57H33M40 24L46 31L49 22','M20 21H60M24 15V27M56 15V27'],
hinge:[53,20,'M46 25L26 33','M26 33L38 42L30 57H41M46 25V49','M33 49H61M37 43V55M57 43V55'],
row:[54,16,'M47 22L26 32','M26 32L35 42L28 57H39M47 22L32 20L41 36','M32 36H53M34 31V41M51 31V41'],
press:[38,19,'M38 26V42','M38 42L28 59H34M38 42L48 59H54M38 27L22 23V9M38 27L54 23V9',eq=='Barbell'?'M12 9H64M16 4V14M60 4V14':'M15 9H29M16 5V13M28 5V13M47 9H61M48 5V13M60 5V13'],
pull:[38,19,'M38 26V43','M38 43L33 56L26 52M38 43L43 56L36 52M38 26L20 20L15 7M38 26L56 20L61 7','M7 7H69'],
push:[61,22,'M54 26L31 36','M31 36L9 48H15M54 26V48H61','M5 52H70'],
lunge:[40,13,'M39 21V39','M39 39H58V56H67M39 39L26 54H9M39 23L32 43','M24 44H40M26 40V48M38 40V48'],
raise:[38,12,'M38 20V40','M38 40L29 58M38 40L47 58M9 20H67','M9 14V26M67 14V26'],
curl:[34,11,'M34 19V39','M34 39L28 57H35M34 39L41 57H48M34 20L41 34L54 21','M46 21H62M48 16V26M60 16V26'],
seatedCalf:[25,10,'M25 18V37','M25 37H50V52L58 57M25 20L34 30H45M12 43H33M20 43V58','M41 32H57M45 32V25H61M52 61H66'],
stand:[38,10,'M38 18V38','M38 38L34 54L39 58M38 38L44 54L49 58M38 20L24 40M38 20L52 40','M18 41H30M46 41H58'],
bug:[15,43,'M22 48H44','M44 48V27H59M44 48L68 38M27 48V18M27 48L8 30','M7 54H70'],
dog:[57,23,'M49 29H28','M49 29V51H55M49 29H70M28 29V51H14M28 29H6','M9 55H65'],
bridge:[12,43,'M19 48L39 30','M39 30L55 24L61 48H69M19 48H36','M6 54H70'],
swing:[31,11,'M31 19V39','M31 39L22 57H29M31 39L41 57H48M31 20H57','M57 21V28M52 29H62']
})[pose]
return `<svg class="pic" viewBox="0 0 76 66" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="${x}" cy="${y}" r="5.6" fill="#223244"/><path d="${limbs}" stroke="#526477" stroke-width="4.6"/><path d="${body}" stroke="#223244" stroke-width="10"/><path d="${gear}" stroke="#458715" stroke-width="3.5"/></svg>`}
function musclePaths(rear){
return [
[-1,'M0 2Q16 1 14 19L15 21L12 28L10 28Q5 37 0 36'],
[-1,'M0 37L9 31L10 40L28 48L0 53'],
[-1,'M0 49L28 47Q47 47 45 70L50 90L51 100Q59 111 62 133L68 143L71 155L68 156L64 148L66 162L61 165L53 154L53 141L41 115L38 102L30 81L24 106L28 125L33 148L30 180L27 202Q31 223 21 250L20 269L25 282Q21 287 6 284L8 269L7 251L5 225L8 200L3 171L0 151'],
[1,'M26 48Q45 44 45 70L35 65Q26 59 26 48'],
[11,'M39 99L49 92Q57 102 61 133L55 138Q44 120 39 99'],
[11,'M40 104Q52 109 55 134L44 116'],
[-1,'M10 189Q18 196 26 188L25 200L18 207L11 201'],
...(rear?[
[5,'M1 34L9 31L10 41L27 47L16 65L1 83'],
[5,'M18 65L28 51L35 67L25 75L9 74'],
[2,'M34 67L45 71Q51 82 48 94L41 100L32 80'],
[4,'M3 83L12 74L32 72Q24 96 10 110L3 105'],
[12,'M1 85L8 100L20 101L24 119L1 135'],
[6,'M20 97L26 90L24 114L19 110'],
[8,'M2 132Q22 110 28 127Q42 159 6 153L1 147'],
[9,'M5 154Q22 158 32 146Q34 174 23 193L17 177L12 196Q6 181 5 154'],
[9,'M8 156L24 155L17 181'],
[10,'M10 203L16 210Q22 241 9 240Q1 225 10 203'],
[10,'M20 207L26 202Q34 230 20 239L17 219']
]:[
[0,'M1 54Q19 47 26 53L34 68Q22 83 2 76'],
[3,'M33 69L42 68Q50 84 42 98Q32 92 33 69'],
[2,'M43 69Q53 85 48 94L44 97Q49 82 43 69'],
[4,'M24 78L32 71L26 93L21 89'],
[6,'M17 79L26 92L23 111L12 128L15 106'],
[6,'M1 79L15 80L14 92L1 91'],
[6,'M1 93L14 94L13 105L1 104'],
[6,'M1 106L13 107L10 124L1 132'],
[-1,'M1 134L26 115L20 134L1 151'],
[7,'M26 122Q39 153 26 188L19 181L16 143'],
[7,'M15 137Q27 150 18 183Q10 169 10 144'],
[7,'M6 151Q9 166 17 182L13 193Q5 189 6 151'],
[10,'M9 203Q0 225 11 241L14 215'],
[-1,'M18 207L27 199Q30 221 18 260L15 226']
])]
}
function anatomy(rear,p,s){
let half=musclePaths(rear).map(([i,d])=>`<path d="${d}Z" fill="${p.has(muscles[i])?'var(--primary)':s.has(muscles[i])?'var(--secondary)':i<0?'#c3cdd7':'#d8dfe6'}"/>`).join('')
return `<div><svg viewBox="-76 0 152 288" stroke="#ffffff" stroke-width="1.25" stroke-linejoin="round">${half}<g transform="scale(-1 1)">${half}</g></svg>${rear?'Back':'Front'}</div>`}
// The body as a control. Tracked muscles use the map's own shapes. Neck, adductors
// and abductors aren't in the 13 tracked groups, so they get regions only here.
function musclePicker(rear,chosen,available){
 const innerThigh='M6 151Q9 166 17 182L13 193Q5 189 6 151'
 const shapes=musclePaths(rear).map(([i,d],index)=>[d===innerThigh?'Adductors':muscles[i],d])
 if(!rear)shapes.push(['Upper-back','M9 40L28 48L1 52.5L8 45'],['Neck','M0 37L9 31L10 40.5L0 51'])
 if(rear)shapes.push(['Neck','M0 30L9 30L10 41L0 47'],['Abductors','M13 120Q24 113 28 127Q34 139 32 149Q26 131 13 120'])
 const parts=new Map()
 let base=''
 for(const [key,d] of shapes){
  if(available.includes(key))parts.set(key,(parts.get(key)||'')+`<path d="${d}Z"/>`)
  else base+=`<path d="${d}Z"/>`
 }
 const both=half=>half+'<g transform="scale(-1 1)">'+half+'</g>'
 return `<div><svg viewBox="-73 0 146 288">${both(base)}${[...parts].map(([key,half])=>`<g class="part" role="button" tabindex="0" data-part="${key}" aria-pressed="${chosen.includes(key)}" aria-label="${key.replaceAll('-',' ')}">${both(half)}</g>`).join('')}</svg>${rear?'Back':'Front'}</div>`
}
// Looping exercise animations for the run screen. Each movement is a list of poses.
// Joints between poses are solved so limbs keep their length. Exercises without a
// movement here fall back to their still picture.
// Side view faces right. Points are [x,y] with the floor at y=108. Angles are in
// degrees with 90 pointing up. A 2 suffix marks the far limb, or the right one from the front.
const motion=(()=>{
const T=30,LEG=20,ARM=14,rad=Math.PI/180,G='#458715',D='#223244',C='#526477',B='#7a8b9c',FAR='#a3afbb'
const polar=([x,y],len,deg)=>[x+len*Math.cos(deg*rad),y-len*Math.sin(deg*rad)]
const mix=(a,b,t)=>a===undefined||b===undefined?a??b:Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*t):a+(b-a)*t
const f=p=>p.map(v=>v.toFixed(1)).join(' ')
const line=(pts,c,w)=>`<path d="M${pts.map(f).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const disc=(p,r,c)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${c}"/>`
function joint([ax,ay],[bx,by],len,side){
 const d=Math.min(Math.hypot(bx-ax,by-ay),2*len-.01)||.01,h=Math.sqrt(len*len-d*d/4)
 const ux=(bx-ax)/d,uy=(by-ay)/d
 return [(ax+bx)/2+side*h*uy,(ay+by)/2-side*h*ux]
}
// Equipment
const bench=(x1,x2,y)=>line([[x1,y],[x2,y]],G,5)+line([[x1+7,y+2],[x1+7,106]],G,4)+line([[x2-7,y+2],[x2-7,106]],G,4)
const box=(x1,x2,y)=>`<rect x="${x1}" y="${y}" width="${x2-x1}" height="${108-y}" rx="3" fill="${G}"/>`
const dome=x=>`<path d="M${x-20} 107Q${x} 79 ${x+20} 107Z" fill="${G}"/>`
const flat=x=>`<path d="M${x-20} 95H${x+20}Q${x} 119 ${x-20} 95Z" fill="${G}"/>`
const rod=(...pts)=>line(pts,G,4)
const incline=line([[34,61],[59,88]],G,5)+line([[59,88],[74,88]],G,5)+line([[62,90],[62,106]],G,4)+line([[42,72],[42,106]],G,4)
const seat=bench(30,62,92)
const back=line([[34,90],[34,50]],G,5)
const treadmill=line([[14,109],[104,109]],G,5)+line([[100,106],[106,52],[97,52]],G,4)
function weight(kind,p,angle){
 const [x,y]=p
 if(kind==='plate')return disc(p,9,G)+disc(p,2.5,'#eff2f6')
 if(kind==='dumbbell')return line([[x-6,y],[x+6,y]],G,3)+line([[x-6,y-4],[x-6,y+4]],G,4)+line([[x+6,y-4],[x+6,y+4]],G,4)
 if(kind==='kettlebell'){const c=polar(p,8.5,angle);return line([polar(p,4,angle+90),polar(c,3.5,angle+90)],G,2.5)+line([polar(p,4,angle-90),polar(c,3.5,angle-90)],G,2.5)+line([polar(p,4,angle+90),polar(p,4,angle-90)],G,2.5)+disc(c,6.5,G)}
 return ''
}
function longBar([x,y]){return line([[x-38,y],[x+38,y]],G,3)+line([[x-33,y-8],[x-33,y+8]],G,5)+line([[x+33,y-8],[x+33,y+8]],G,5)}

// Shared poses
const at=(x,more)=>({ankle:[x,104],hip:[x,64.1],torso:90,...more})
const up=at(58),feet=[58,104]
const sit={ankle:feet,hip:[39,86],torso:58}
const supine={ankle:[84,104],hip:[66,77],torso:180}
const floor={hip:[60,100],torso:180}
const line180={ankle:[16,98]}
const front=more=>({hip:[60,64.1],torso:90,ankle:[54,104],ankle2:[66,104],...more})
const hang=[-90,-88]
const crouch={ankle:feet,hip:[41,83],torso:33}
const hinge={ankle:feet,hip:[43,69],torso:22}
const S=1,E=-1 // bend direction
const M={
 // Squats and lunges
 airSquat:{f:[{...up,hand:[61,65]},{...sit,hand:[80,58]}],elbow:E},
 backSquat:{load:'shoulder',elbow:E,f:[{...up,hand:[64,38]},{...sit,hand:[61,63]}]},
 frontSquat:{load:'hand',f:[{...up,arm:[-30,125]},{...sit,hip:[40,86],torso:70,arm:[-28,127]}]},
 goblet:{load:'hand',f:[{...up,arm:[-72,48]},{...sit,hip:[40,86],torso:68,arm:[-72,42]}]},
 flywheelSquat:{cable:['hip',[58,106]],elbow:E,f:[{...up,hand:[70,50]},{...sit,hand:[72,66]}]},
 sumoSquat:{front:1,load:'center',f:[{hip:[60,67],torso:90,ankle:[42,104],ankle2:[78,104],hand:[58,65],hand2:[62,65]},{hip:[60,86],torso:90,ankle:[42,104],ankle2:[78,104],hand:[58,84],hand2:[62,84]}]},
 pistol:{elbow:E,f:[{...up,leg2:[-75,-82],hand:[68,62]},{ankle:feet,hip:[42,87],torso:56,leg2:[-2,2],hand:[82,60]}]},
 pistolLoad:{load:'hand',f:[{...up,leg2:[-75,-82],arm:[-72,48]},{ankle:feet,hip:[42,87],torso:60,leg2:[-2,2],arm:[-72,42]}]},
 wallSit:{props:rod([27,8],[27,106]),hold:1,f:[{ankle:[60,104],hip:[37,71.5],torso:90,arm:[-80,-60]},{ankle:[60,104],hip:[37,85],torso:90,arm:[-75,-20]}]},
 bosuSquat:{props:dome(58),elbow:E,f:[{ankle:[58,90],hip:[58,50.2],torso:90,hand:[62,51]},{ankle:[58,90],hip:[41,71],torso:58,hand:[80,44]}]},
 flatSquat:{props:flat(58),load:'hand',f:[{ankle:[58,91],hip:[58,51.2],torso:90,arm:[-72,48]},{ankle:[58,91],hip:[41,72],torso:66,arm:[-72,42]}]},
 flatSquatFree:{props:flat(58),elbow:E,f:[{ankle:[58,91],hip:[58,51.2],torso:90,hand:[62,52]},{ankle:[58,91],hip:[41,72],torso:58,hand:[80,45]}]},
 forwardLunge:{load:'hand',f:[{...at(34),ankle2:[34,104],arm:hang},{ankle:[76,104],hip:[56,80],torso:86,ankle2:[30,98],toe2:[35,105],arm:hang}]},
 bosuForwardLunge:{props:dome(80),load:'hand',f:[{...at(36),ankle2:[36,104],arm:hang},{ankle:[80,90],hip:[60,72],torso:86,ankle2:[32,98],toe2:[37,105],arm:hang}]},
 reverseLunge:{load:'hand',f:[{...at(76),ankle2:[76,104],arm:hang},{ankle:[76,104],hip:[56,80],torso:86,ankle2:[30,98],toe2:[35,105],arm:hang}]},
 bosuReverseLunge:{props:dome(30),load:'hand',f:[{...at(78),ankle2:[78,104],arm:hang},{ankle:[78,104],hip:[58,76],torso:86,ankle2:[28,88],toe2:[34,94],arm:hang}]},
 walkingLunge:{load:'hand',f:[{...at(54),ankle2:[54,104],arm:hang},{ankle:[76,104],hip:[56,80],torso:88,ankle2:[30,98],toe:[84,105],toe2:[35,105],arm:hang},{...at(54),ankle2:[54,104],arm:hang},{ankle:[30,98],hip:[56,80],torso:88,ankle2:[76,104],toe:[35,105],toe2:[84,105],arm:hang}]},
 splitSquat:{load:'hand',f:[{ankle:[74,104],hip:[53,70.5],torso:88,ankle2:[32,98],toe2:[37,105],arm:hang},{ankle:[74,104],hip:[53,83],torso:86,ankle2:[28,98],toe2:[33,105],arm:hang}]},
 bulgarian:{props:bench(8,36,90),load:'hand',f:[{ankle:[70,104],hip:[58,66],torso:86,ankle2:[28,82],toe2:[22,86],arm:hang},{ankle:[70,104],hip:[50,82],torso:78,ankle2:[26,82],toe2:[20,86],arm:hang}]},
 lateralLunge:{front:1,load:'center',f:[{hip:[46,64.5],torso:90,ankle:[42,104],ankle2:[50,104],hand:[44,54],hand2:[48,54]},{hip:[74,80],torso:82,ankle:[42,104],ankle2:[90,104],hand:[75,67],hand2:[79,67]}]},
 bosuLateralLunge:{front:1,props:dome(88),load:'center',f:[{hip:[44,64.5],torso:90,ankle:[40,104],ankle2:[48,104],hand:[42,54],hand2:[46,54]},{hip:[70,74],torso:82,ankle:[40,104],ankle2:[88,90],hand:[71,61],hand2:[75,61]}]},
 stepUp:{props:box(62,106,92),load:'hand',f:[{ankle:[80,88],hip:[54,65],torso:78,ankle2:[46,104],arm:hang},{ankle:[80,88],hip:[80,48.2],torso:90,ankle2:[78,88],arm:hang}]},
 boxJump:{jump:1,props:box(66,108,92),ms:520,elbow:E,f:[{...at(36),hand:[38,65]},{ankle:[36,104],hip:[22,80],torso:48,hand:[20,70]},{ankle:[62,82],hip:[54,48],torso:78,hand:[80,38]},{ankle:[86,88],hip:[72,66],torso:56,hand:[106,46]},{ankle:[86,88],hip:[86,48.2],torso:90,hand:[88,50]},{ankle:[86,88],hip:[86,48.2],torso:90,hand:[88,50]}]},
 toeTap:{props:dome(84),f:[{...at(48),ankle2:[48,104],arm:[-95,-75],arm2:[-85,-70]},{hip:[48,64.1],ankle:[78,87],ankle2:[48,104],torso:90,arm:[-110,-90],arm2:[-60,-20]},{...at(48),ankle2:[48,104],arm:[-95,-75],arm2:[-85,-70]},{hip:[48,64.1],ankle:[48,104],ankle2:[78,87],torso:90,arm:[-60,-20],arm2:[-110,-90]}]},
 weightShift:{front:1,board:1,f:[{hip:[52,62],torso:92,ankle:[45,99],ankle2:[75,91],arm:[200,190],arm2:[-20,-10]},{hip:[68,62],torso:88,ankle:[45,91],ankle2:[75,99],arm:[200,190],arm2:[-20,-10]}]},
 // Hinges and glutes
 deadlift:{load:'hand',f:[{...crouch,arm:[-89,-87]},{...up,arm:[-88,-80]}]},
 rdl:{load:'hand',f:[{...up,arm:[-88,-80]},{ankle:feet,hip:[45,68],torso:12,arm:[-93,-93]}]},
 sumoDeadlift:{front:1,load:'bar',f:[{hip:[60,84],torso:90,len:21,ankle:[40,104],ankle2:[80,104],hand:[54,93],hand2:[66,93]},{hip:[60,68],torso:90,len:30,ankle:[40,104],ankle2:[80,104],hand:[54,68],hand2:[66,68]}]},
 flywheelDeadlift:{cable:['hand',[64,106]],f:[{...up,arm:[-88,-80]},{ankle:feet,hip:[44,70],torso:20,arm:[-92,-90]}]},
 singleLegDeadlift:{f:[{...up,leg2:[-90,-90],arm:hang},{ankle:feet,hip:[55,65],torso:4,leg2:[-180,-180],arm:[-90,-88]}]},
 goodMorning:{load:'shoulder',elbow:E,f:[{...up,hand:[64,38]},{ankle:feet,hip:[44,68],torso:16,hand:[78,61]}]},
 swing:{load:'hand',along:1,ms:850,f:[{ankle:feet,hip:[43,72],torso:24,arm:[-112,-118]},{...up,arm:[2,2]}]},
 cleanPress:{load:'hand',ms:900,f:[{...crouch,arm:[-90,-90]},{...up,arm:[-70,82]},{...up,arm:[84,88]},{...up,arm:[-70,82]}]},
 thruster:{load:'hand',ms:1000,f:[{...sit,torso:66,hip:[40,86],arm:[-62,80]},{...up,arm:[-62,80]},{...up,arm:[84,88]},{...up,arm:[-62,80]}]},
 pullThrough:{cable:['hand',[6,100]],f:[{ankle:feet,hip:[44,70],torso:16,arm:[-120,-128]},{...up,arm:[-82,-78]}]},
 hipThrust:{props:bench(18,42,88),load:'hip',f:[{ankle:[80,104],hip:[52,97],torso:140,hand:[49,88]},{ankle:[80,104],hip:[59,80],torso:180,hand:[56,73]}]},
 gluteBridge:{load:'hip',f:[{ankle:[76,104],hip:[56,100],torso:180,hand:[52,92],head:180},{ankle:[76,104],hip:[54,86],torso:210,hand:[50,79],head:180}]},
 oneLegBridge:{load:'hip',f:[{ankle:[76,104],hip:[56,100],torso:180,leg2:[36,36],hand:[52,92],head:180},{ankle:[76,104],hip:[54,86],torso:210,leg2:[36,36],hand:[50,79],head:180}]},
 backExtension:{props:line([[52,70],[66,62]],G,6)+rod([60,70],[72,106])+rod([42,106],[90,106])+rod([86,92],[72,106]),f:[{hip:[62,58],torso:215,ankle:[88,88],arm:[240,120]},{hip:[62,58],torso:138,ankle:[88,88],arm:[170,35]}],knee:1,straightHead:1},
 // Calves and leg machines
 calfRaise:{load:'hand',f:[{...up,toe:[66,105],arm:hang},{ankle:[59,96],hip:[59,56.1],torso:90,toe:[66,105],arm:hang}]},
 oneCalfRaise:{load:'hand',f:[{...up,toe:[66,105],leg2:[-85,-150],arm:hang},{ankle:[59,96],hip:[59,56.1],torso:90,toe:[66,105],leg2:[-85,-150],arm:hang}]},
 seatedCalf:{props:bench(26,56,88),load:'knee',elbow:E,f:[{hip:[42,80],torso:88,ankle:[62,104],toe:[70,105],hand:[58,76]},{hip:[42,80],torso:88,ankle:[63,97],toe:[70,105],hand:[59,70]}]},
 legCurl:{props:bench(22,72,82),pad:1,f:[{hip:[56,73],torso:180,leg:[-6,-2],arm:[-130,-60]},{hip:[56,73],torso:180,leg:[-6,100],arm:[-130,-60]}],straightHead:1},
 seatedLegCurl:{props:seat+back,pad:-1,elbow:E,f:[{hip:[43,83],torso:96,leg:[0,-4],hand:[56,78]},{hip:[43,83],torso:96,leg:[0,-108],hand:[56,78]}]},
 legExtension:{props:seat+back,pad:1,elbow:E,f:[{hip:[43,83],torso:96,leg:[0,-96],hand:[50,84]},{hip:[43,83],torso:96,leg:[0,2],hand:[50,84]}]},
 legPress:{props:line([[16,56],[36,98],[50,98]],G,5)+rod([42,100],[42,106])+rod([30,106],[104,106]),plate:1,elbow:E,f:[{hip:[43,89],torso:116,ankle:[80,74],hand:[46,90],toe:[83,66]},{hip:[43,89],torso:116,ankle:[64,80],hand:[46,90],toe:[67,72]}]},
 // Chest
 bench:{props:bench(26,74,84),load:'hand',elbow:E,f:[{...supine,hand:[39,50]},{...supine,hand:[42,69]}]},
 incline:{props:incline,load:'hand',elbow:E,f:[{ankle:[84,104],hip:[62,80],torso:135,hand:[45,33.5]},{ankle:[84,104],hip:[62,80],torso:135,hand:[52,54]}]},
 floorPress:{load:'hand',elbow:E,f:[{ankle:[84,104],hip:[62,100],torso:180,hand:[35,73]},{ankle:[84,104],hip:[62,100],torso:180,arm:undefined,hand:[38,87]}]},
 fly:{front:1,props:bench(44,76,90),legs:0,load:'hands',f:[{hip:[60,82],torso:90,len:9,arm:[106,86],arm2:[74,94]},{hip:[60,82],torso:90,len:9,arm:[188,160],arm2:[-8,20]}]},
 chestPress:{props:seat+back+rod([92,106],[92,58]),load:'handle',elbow:S,f:[{hip:[43,83],torso:90,ankle:[66,104],hand:[58,62]},{hip:[43,83],torso:90,ankle:[66,104],hand:[70,58]}]},
 pushUp:{plank:1,elbow:E,f:[{...line180,lean:21,hand:[82,102]},{...line180,lean:6,hand:[82,102]}]},
 domePushUp:{props:dome(78),plank:1,elbow:E,f:[{...line180,lean:30,hand:[78,90]},{...line180,lean:15,hand:[78,90]}]},
 flatPushUp:{props:flat(78),plank:1,elbow:E,f:[{...line180,lean:30,hand:[78,91]},{...line180,lean:15,hand:[78,91]}]},
 inclinePushUp:{props:bench(66,104,84),plank:1,elbow:E,f:[{...line180,lean:40,hand:[75,79]},{...line180,lean:24,hand:[75,79]}]},
 declinePushUp:{props:bench(6,32,86),plank:1,elbow:E,f:[{ankle:[22,78],lean:0,hand:[87,104]},{ankle:[22,78],lean:-14,hand:[87,104]}]},
 pike:{elbow:S,f:[{ankle:[28,98],toe:[33,105],hip:[50,65],torso:-35,hand:[84,104]},{ankle:[28,98],toe:[33,105],hip:[53,67],torso:-46,hand:[84,104]}],straightHead:1},
 suspendedPress:{plank:1,elbow:E,cable:['hand',[84,4]],f:[{ankle:[20,100],lean:54,hand:[82,64]},{ankle:[20,100],lean:38,hand:[80,64]}]},
 dip:{props:rod([46,55],[78,55])+rod([74,55],[74,106]),elbow:E,load:'belt',f:[{hip:[58,55],torso:88,leg:[-88,-140],hand:[61,54]},{hip:[54,68],torso:70,leg:[-88,-140],hand:[61,54]}]},
 benchDip:{props:bench(14,40,78),elbow:E,f:[{hip:[46,73],torso:90,ankle:[77,98],toe:[79,91],hand:[39,74]},{hip:[48,90],torso:86,ankle:[77,98],toe:[79,91],hand:[39,74]}]},
 pullover:{props:bench(26,74,84),load:'hand',f:[{...supine,arm:[86,92]},{...supine,arm:[160,172]}]},
 // Back
 bentRow:{load:'hand',elbow:E,f:[{...hinge,hand:[71,85]},{...hinge,hand:[57,70]}]},
 oneArmRow:{props:bench(66,108,84),load:'hand',elbow:E,elbow2:E,f:[{ankle:[48,104],hip:[40,67],torso:12,hand:[66,88],hand2:[82,80]},{ankle:[48,104],hip:[40,67],torso:12,hand:[54,70],hand2:[82,80]}]},
 renegade:{plank:1,elbow:E,elbow2:E,load:'hand',load2:1,ms:1000,f:[{...line180,lean:20,hand:[81,101],hand2:[81,101]},{...line180,lean:20,hand:[64,81],hand2:[81,101]},{...line180,lean:20,hand:[81,101],hand2:[81,101]},{...line180,lean:20,hand:[81,101],hand2:[64,81]}]},
 cableRow:{cable:['hand',[116,58]],elbow:E,f:[{...up,hip:[54,65.5],torso:86,hand:[83,45]},{...up,hip:[54,65.5],torso:94,hand:[60,52]}]},
 seatedRow:{props:bench(20,56,94),cable:['hand',[116,70]],elbow:E,f:[{hip:[40,86],torso:78,ankle:[78,88],toe:[81,80],hand:[72,66]},{hip:[40,86],torso:96,ankle:[78,88],toe:[81,80],hand:[46,71]}]},
 facePull:{cable:['hand',[116,30]],elbow:S,f:[{...up,hip:[54,65.5],torso:88,hand:[82,34]},{...up,hip:[54,65.5],torso:94,hand:[62,29]}]},
 pulldown:{props:bench(38,66,92),cable:['hand',[64,2]],elbow:E,f:[{hip:[50,84],torso:88,ankle:[72,104],hand:[64,32]},{hip:[50,84],torso:100,ankle:[72,104],hand:[60,54]}]},
 bandPulldown:{cable:['hand',[74,2]],elbow:E,f:[{...up,hand:[72,14]},{...up,torso:95,hand:[66,41]}]},
 straightPulldown:{cable:['hand',[108,2]],f:[{...up,torso:76,arm:[24,30]},{...up,torso:82,arm:[-80,-70]}]},
 pullUp:{props:rod([30,12],[90,12]),elbow:E,load:'belt',hang:1,f:[{hip:[58,69],torso:90,ankle:[46,102],hand:[60,13]},{hip:[56,52],torso:86,ankle:[43,85],hand:[60,13]}]},
 chinUp:{props:rod([30,12],[90,12]),elbow:S,load:'belt',hang:1,f:[{hip:[57,69],torso:90,ankle:[45,102],hand:[61,13]},{hip:[53,52],torso:92,ankle:[40,85],hand:[61,13]}]},
 hangLeg:{props:rod([30,8],[90,8]),hang:1,elbow:E,f:[{hip:[58,62.5],torso:90,leg:[-90,-90],hand:[59,9]},{hip:[57,62.5],torso:98,leg:[4,4],hand:[59,9]}]},
 invertedRow:{props:rod([36,106],[36,50])+disc([36,58],4.5,G),plank:1,elbow:S,f:[{ankle:[100,101],toe:[103,93],lean:170,hand:[37,60]},{ankle:[100,101],toe:[103,93],lean:153,hand:[37,60]}]},
 suspendedRow:{cable:['hand',[104,4]],plank:1,elbow:E,f:[{ankle:[76,104],toe:[82,99],lean:128,hand:[61,38]},{ankle:[76,104],toe:[83,101],lean:112,hand:[61,40]}]},
 // Shoulders
 press:{load:'hand',elbow:E,f:[{...up,hand:[69,35]},{...up,hand:[60,9.5]}]},
 seatedPress:{props:seat+back,load:'hand',elbow:E,f:[{hip:[43,83],torso:90,ankle:[66,104],hand:[54,54]},{hip:[43,83],torso:90,ankle:[66,104],hand:[45,28.5]}]},
 bandPress:{cable:['hand',[58,106]],elbow:E,f:[{...up,hand:[69,35]},{...up,hand:[60,9.5]}]},
 frontRaise:{load:'hand',f:[{...up,arm:[-84,-80]},{...up,arm:[0,2]}]},
 lateralRaise:{front:1,load:'hands',f:[front({arm:[-96,-92],arm2:[-84,-88]}),front({arm:[-184,-180],arm2:[4,0]})]},
 shrug:{load:'hand',f:[{...up,arm:hang},{...up,shrug:6,arm:hang}]},
 uprightRow:{front:1,load:'center',elbow:E,f:[front({hand:[58,64],hand2:[62,64]}),front({hand:[57,44],hand2:[63,44]})]},
 uprightRowBar:{front:1,load:'bar',elbow:E,f:[front({hand:[54,65],hand2:[66,65]}),front({hand:[54,45],hand2:[66,45]})]},
 // Arms
 curl:{load:'hand',f:[{...up,arm:[-90,-82]},{...up,arm:[-86,62]}]},
 seatedCurl:{props:seat+back,load:'hand',f:[{hip:[43,83],torso:90,ankle:[66,104],arm:[-90,-82]},{hip:[43,83],torso:90,ankle:[66,104],arm:[-84,62]}]},
 cableCurl:{cable:['hand',[100,104]],f:[{...up,arm:[-90,-62]},{...up,arm:[-84,62]}]},
 pushdown:{cable:['hand',[78,2]],f:[{...up,torso:84,arm:[-92,42]},{...up,torso:84,arm:[-92,-76]}]},
 skull:{props:bench(26,74,84),load:'hand',f:[{...supine,arm:[92,90]},{...supine,arm:[100,200]}]},
 overheadExtension:{load:'hand',f:[{...up,arm:[84,88]},{...up,arm:[86,205]}]},
 kickback:{load:'hand',f:[{...hinge,arm:[196,-90]},{...hinge,arm:[196,198]}]},
 // Core
 plank:{plank:1,hold:1,elbow:E,f:[{ankle:[16,98],hip:[50,97],torso:24,hand:[80,103]},{ankle:[16,98],lean:21,hand:[82,102]}]},
 domePlank:{props:dome(78),plank:1,hold:1,elbow:E,f:[{...line180,lean:24,hand:[78,90]},{...line180,lean:30,hand:[78,90]}]},
 flatPlank:{props:flat(78),plank:1,hold:1,elbow:E,f:[{...line180,lean:24,hand:[78,91]},{...line180,lean:30,hand:[78,91]}]},
 forearmPlank:{plank:1,hold:1,f:[{ankle:[16,99],hip:[52,101],torso:20,arm:[-90,0]},{ankle:[16,99],lean:7.5,arm:[-90,0]}]},
 domeForearm:{props:dome(80),plank:1,hold:1,f:[{ankle:[16,98],hip:[52,92],torso:34,arm:[-85,0]},{ankle:[16,98],lean:19,arm:[-90,0]}]},
 shoulderTap:{plank:1,elbow:E,elbow2:E,ms:800,f:[{...line180,lean:21,hand:[82,102],hand2:[82,102]},{...line180,lean:21,hand:[86,79],hand2:[82,102]},{...line180,lean:21,hand:[82,102],hand2:[82,102]},{...line180,lean:21,hand:[82,102],hand2:[86,79]}]},
 plankRotation:{plank:1,load:'hand',f:[{...line180,lean:21,arm:[-90,-88],arm2:[-88,-88]},{...line180,lean:21,arm:[90,90],arm2:[-88,-88]}]},
 sidePlank:{plank:1,load:'hand',hold:1,f:[{ankle:[16,102],hip:[52,100],torso:24,arm2:[-90,0],arm:[200,195]},{ankle:[16,102],lean:10,arm2:[-90,0],arm:[190,190]}]},
 domeSidePlank:{props:dome(80),plank:1,hold:1,f:[{ankle:[16,102],hip:[51,96],torso:36,arm2:[-85,0],arm:[210,210]},{ankle:[16,102],lean:22,arm2:[-90,0],arm:[202,202]}]},
 sidePlankRaise:{plank:1,load:'hand',f:[{ankle:[16,102],lean:10,arm2:[-90,0],arm:[190,190]},{ankle:[16,102],lean:10,arm2:[-90,0],arm:[92,90]}]},
 birdDog:{ms:1000,f:['','n','','f'].map(x=>({hip:[46,81],torso:12,leg:x==='f'?[-180,-180]:[-90,-180],leg2:x==='n'?[-180,-180]:[-90,-180],arm:x==='n'?[6,6]:[-90,-88],arm2:x==='f'?[6,6]:[-90,-88]}))},
 deadBug:{ms:1000,load:'hand',load2:1,f:['','n','','f'].map(x=>({...floor,leg:x==='f'?[12,12]:[90,0],leg2:x==='n'?[12,12]:[90,0],arm:x==='n'?[172,172]:[90,90],arm2:x==='f'?[172,172]:[90,90]}))},
 bicycle:{ms:700,f:[{hip:[60,100],torso:150,leg:[118,-12],leg2:[18,18],arm:[35,172],arm2:[75,200]},{hip:[60,100],torso:150,leg:[18,18],leg2:[118,-12],arm:[75,200],arm2:[35,172]}]},
 flutter:{ms:420,f:[{...floor,leg:[32,30],leg2:[10,10],arm:[-8,-4]},{...floor,leg:[10,10],leg2:[32,30],arm:[-8,-4]}]},
 toeTouch:{load:'hand',f:[{...floor,leg:[8,8],arm:[172,176],head:180},{...floor,torso:146,leg:[80,82],arm:[48,48],head:135}]},
 crunch:{f:[{hip:[60,100],torso:180,ankle:[86,104],arm:[70,200],head:180},{hip:[60,100],torso:152,ankle:[86,104],arm:[50,180],head:128}]},
 sitUp:{f:[{hip:[56,100],torso:180,ankle:[82,104],arm:[70,200],head:180},{hip:[56,100],torso:104,ankle:[82,104],arm:[10,140],head:92}]},
 reverseCrunch:{f:[{...floor,leg:[75,-20],arm:[-8,-4],head:180},{hip:[56,95],torso:191,leg:[135,40],arm:[4,-4],head:180}]},
 russianTwist:{front:1,load:'center',legLen:13,f:[{hip:[60,99],torso:97,len:28,ankle:[45,104],ankle2:[75,104],hand:[38,88],hand2:[41,90]},{hip:[60,99],torso:83,len:28,ankle:[45,104],ankle2:[75,104],hand:[79,90],hand2:[82,88]}]},
 mountainClimber:{plank:1,ms:420,elbow:E,f:[{...line180,lean:21,hand:[82,102],foot:[16,98],ankle2:[56,97]},{...line180,lean:21,hand:[82,102],foot:[56,97],ankle2:[16,98]}]},
 // Carries and whole body
 carry:{load:'hand',walk:1,ms:420},walk:{props:treadmill,walk:1,swing:1,ms:420},run:{props:treadmill,walk:2,swing:1,ms:260},
 rowing:{props:rod([14,104],[106,104])+rod([92,78],[92,104]),cable:['hand',[94,76]],seat:1,ms:900,elbow:E,f:[{hip:[56,88],torso:68,ankle:[82,92],toe:[86,85],hand:[88,76]},{hip:[43.5,88],torso:78,ankle:[82,92],toe:[86,85],hand:[75,73]},{hip:[43.5,88],torso:112,ankle:[82,92],toe:[86,85],hand:[46,72]},{hip:[43.5,88],torso:78,ankle:[82,92],toe:[86,85],hand:[75,73]}]},
 sideBend:{front:1,load:'right',f:[front({arm:[-96,-92],arm2:[-86,-88]}),{...front({}),torso:66,arm:[-100,-96],arm2:[-90,-90]}]},
 woodchop:{front:1,load:'center',f:[{hip:[60,66],torso:84,ankle:[46,104],ankle2:[74,104],hand:[72,18],hand2:[76,18]},{hip:[57,72],torso:100,ankle:[46,104],ankle2:[74,104],hand:[39,65],hand2:[43,65]}]},
 orbit:{front:1,ms:700}
}
for(const x of [M.carry,M.walk,M.run]){
 const w=x.walk===2
 const contact=w?[[-50,-72],[-105,-165]]:[[-66,-78],[-108,-124]],pass=w?[[-88,-98],[-58,-140]]:[[-90,-90],[-78,-124]]
 const arms=a=>!x.swing?{arm:hang}:w?{arm:[-90-a,-20-a],arm2:[-90+a,-20+a]}:{arm:[-90-a,-82-a],arm2:[-90+a,-82+a]}
 const pose=(legs,hip,a)=>({hip:[54,hip],torso:w?82:88,leg:legs[0],leg2:legs[1],...arms(a)})
 const h=w?[63,65]:[66,64.1]
 x.f=[pose(contact,h[0],w?40:24),pose([...pass],h[1],0),pose([...contact].reverse(),h[0],w?-40:-24),pose([...pass].reverse(),h[1],0)]
}
{
 // The weight is passed hand to hand, so it follows its own path in front of and behind the body.
 const pose=(l,r,load,behind)=>front({hand:l,hand2:r,point:load,behind})
 M.orbit.f=[pose([56,60],[64,60],[60,61],0),pose([40,60],[80,58],[82,59],0),pose([56,60],[64,60],[60,61],1),pose([40,58],[80,60],[38,59],1)]
 M.orbit.load='point'
}

// Which exercises each movement shows correctly, by exact name. "|" limits it to one equipment.
const rows=`airSquat:Air squat
backSquat:Back squat,Barbell Full Squat,Olympic Squat,Narrow Stance Squats,Speed Squats
frontSquat:Front squat,Front Squat (Clean Grip)
goblet:Goblet squat,Plate squat
flywheelSquat:Flywheel squat
sumoSquat:Sumo squat
pistol:Single-leg squat|Bodyweight
pistolLoad:Single-leg squat,Kettlebell Pistol Squat
wallSit:Wall sit
bosuSquat:Squat|BOSU
flatSquatFree:Squat|Inverted BOSU
flatSquat:Squat
bosuForwardLunge:Forward lunge|BOSU,Forward lunge|BOSU + Dumbbell,Forward lunge|BOSU + Kettlebell
forwardLunge:Forward lunge
bosuReverseLunge:Reverse lunge|BOSU,Reverse lunge|BOSU + Dumbbell,Reverse lunge|BOSU + Kettlebell
reverseLunge:Reverse lunge
walkingLunge:Walking lunge
splitSquat:Split squat
bulgarian:Bulgarian split squat
lateralLunge:Lateral lunge
bosuLateralLunge:BOSU Lateral Lunge
stepUp:Step-up
boxJump:Box jumps
toeTap:BOSU Tap
weightShift:Weight shift
deadlift:Deadlift
rdl:Romanian deadlift,Stiff-Legged Barbell Deadlift,Stiff-Legged Dumbbell Deadlift
sumoDeadlift:Sumo deadlift
flywheelDeadlift:Flywheel deadlift
singleLegDeadlift:Single-leg deadlift
goodMorning:Good Morning,Stiff Leg Barbell Good Morning
swing:Swing
cleanPress:Clean & press
thruster:Thruster
pullThrough:Pull Through
hipThrust:Hip thrust
gluteBridge:Glute bridge,Barbell Glute Bridge
oneLegBridge:Single leg glute bridge
backExtension:Back extension,Hyperextensions (Back Extensions)
calfRaise:Standing calf raise
oneCalfRaise:Single leg calf raise
seatedCalf:Seated calf raise,Barbell Seated Calf Raise
legCurl:Leg curl,Lying Leg Curls
seatedLegCurl:Seated Leg Curl
legExtension:Leg Extensions
legPress:Leg press,Narrow Stance Leg Press
bench:Bench press,Dumbbell Bench Press with Neutral Grip,Close-Grip Barbell Bench Press,Wide-Grip Barbell Bench Press
incline:Incline bench press,Hammer Grip Incline DB Bench Press,Incline Dumbbell Bench With Palms Facing In
floorPress:Floor Press,Dumbbell Floor Press
fly:Chest fly
chestPress:Chest press,Machine Bench Press,Leverage Chest Press
pushUp:Push-up|Bodyweight,Push-Ups - Close Triceps Position,Push-Up Wide
domePushUp:Push-up|BOSU
flatPushUp:Push-up|Inverted BOSU
inclinePushUp:Incline push-up,Incline Push-Up Medium,Incline Push-Up Close-Grip,Incline Push-Up Wide
declinePushUp:Decline Push-Up,Push-Ups With Feet Elevated
pike:Pike push-up
suspendedPress:Suspended chest press,Suspended Push-Up
dip:Dips,Parallel Bar Dip,Dips - Chest Version
benchDip:Bench Dips
pullover:Pullovers
bentRow:Bent-over row,Reverse Grip Bent-Over Rows,Bent Over Two-Dumbbell Row With Palms In
oneArmRow:Single arm bent-over row
renegade:Renegade row
cableRow:Band row
seatedRow:Seated Cable Rows
facePull:Face pull
pulldown:Lat pulldown,Wide-Grip Lat Pulldown,Close-Grip Front Lat Pulldown,Underhand Cable Pulldowns,V-Bar Pulldown
bandPulldown:Band pulldown
straightPulldown:Straight-Arm Pulldown,Rope Straight-Arm Pulldown
pullUp:Pull-up
chinUp:Chin-up,V-Bar Pullup
hangLeg:Hanging Leg Raise
invertedRow:Inverted row
suspendedRow:Suspended row
press:Overhead press
seatedPress:Seated Dumbbell Press,Seated Barbell Military Press
bandPress:Band overhead press,Shoulder Press - With Bands
frontRaise:Front raise,Front Two-Dumbbell Raise,Front Plate Raise
lateralRaise:Lateral raise
shrug:Barbell Shrug,Dumbbell Shrug
uprightRow:Upright row|Kettlebell
uprightRowBar:Upright row|Barbell
curl:Biceps curl,Hammer curl,EZ-Bar Curl,Close-Grip Standing Barbell Curl,Wide-Grip Standing Barbell Curl,Reverse Barbell Curl,Standing Dumbbell Reverse Curl
seatedCurl:Seated Dumbbell Curl
cableCurl:Standing Biceps Cable Curl,Cable Hammer Curls - Rope Attachment,Reverse Cable Curl
pushdown:Triceps pushdown,Band triceps pushdown,Triceps Pushdown - Rope Attachment,Triceps Pushdown - V-Bar Attachment,Reverse Grip Triceps Pushdown
skull:Skull crusher,EZ-Bar Skullcrusher,Lying Triceps Press
overheadExtension:Standing Dumbbell Triceps Extension,Standing Overhead Barbell Triceps Extension,Kettlebell Overhead Triceps Extension
kickback:Tricep Dumbbell Kickback
plank:Plank|Bodyweight
domePlank:Plank|BOSU
flatPlank:Plank|Inverted BOSU
domeForearm:Forearm plank|BOSU
forearmPlank:Forearm plank
shoulderTap:Plank shoulder tap
plankRotation:Plank with side rotation
domeSidePlank:Side plank|BOSU
sidePlank:Side plank
sidePlankRaise:Side plank with lateral raise
birdDog:Bird dog
deadBug:Dead bug
bicycle:Bicycle crunch
flutter:Flutter kick
toeTouch:Leg raise with touching feet
crunch:Crunches
sitUp:Sit-Up
reverseCrunch:Reverse Crunch
russianTwist:Russian twists,Russian Twist
mountainClimber:Mountain Climbers
carry:Farmer carry,Suitcase carry
walk:Walk
run:Run,Jogging, Treadmill
rowing:Rowing
sideBend:Standing Side Bend
woodchop:Alternating woodchoppers
orbit:Around the World`
const index={}
for(const row of rows.split('\n')){const i=row.indexOf(':');for(const n of row.slice(i+1).split(/,(?! )/))index[n]=row.slice(0,i)}
const kindOf=eq=>/Dumbbell/.test(eq)?'dumbbell':/Kettlebell/.test(eq)?'kettlebell':/Plate|Barbell|EZ/.test(eq)?'plate':''

function solve(m,t){
 const n=m.f.length,i=Math.floor(t)%n,a=m.f[i],b=m.f[(i+1)%n],e=(1-Math.cos((t-Math.floor(t))*Math.PI))/2
 const p={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))p[k]=mix(a[k],b[k],e)
 // A foot without its own toe point gets a flat one, and steps lift off the floor.
 for(const k of ['','2']){
  const A=a['ankle'+k],B=b['ankle'+k],toe='toe'+k
  if(!A||!B)continue
  const flat=q=>q[toe]||[q['ankle'+k][0]+8,q['ankle'+k][1]+1]
  if(a[toe]||b[toe])p[toe]=mix(flat(a),flat(b),e)
  if(Math.abs(A[0]-B[0])>20&&!m.plank&&!m.jump){const h=6*Math.sin(e*Math.PI);p['ankle'+k]=[p['ankle'+k][0],p['ankle'+k][1]-h];if(p[toe])p[toe]=[p[toe][0],p[toe][1]-h]}
 }
 // Straight-body poses are set by the lean of the whole line from the ankles.
 if(m.plank){
  const whole=q=>q.lean===undefined?q:{...q,hip:polar(q.ankle,2*LEG,q.lean),torso:q.lean}
  const A=whole(a),Z=whole(b)
  if(a.lean!==undefined&&b.lean!==undefined){p.hip=polar(p.ankle,2*LEG,p.lean);p.torso=p.lean}
  else{p.hip=mix(A.hip,Z.hip,e);p.torso=mix(A.torso,Z.torso,e)}
 }
 const len=p.len??T,lift=p.shrug||0
 p.neck=polar(p.hip,len,p.torso)
 const mid=polar(p.hip,len-3+lift,p.torso)
 if(m.front){
  const cross=p.torso-90
  p.shoulder=polar(mid,-9,cross);p.shoulder2=polar(mid,9,cross);p.hipA=[p.hip[0]-4.5,p.hip[1]];p.hipB=[p.hip[0]+4.5,p.hip[1]]
 }else{p.shoulder=p.shoulder2=mid;p.hipA=p.hipB=p.hip}
 p.head=polar(p.neck,9,p.head??(m.front||m.plank||m.hang||m.straightHead||p.torso>=150?p.torso:p.torso>100?p.torso:p.torso*.7+27))
 const arm=(s,angles,hand,side)=>{
  if(angles){const elbow=polar(s,ARM,angles[0]);return [s,elbow,polar(elbow,ARM,angles[1])]}
  return hand&&[s,joint(s,hand,ARM,side),hand]
 }
 const leg=(h,angles,ankle,side,toe)=>{
  let pts
  if(angles){const knee=polar(h,LEG,angles[0]);ankle=polar(knee,LEG,angles[1]);pts=[h,knee,ankle];toe??=polar(ankle,7,angles[1]+(m.straightHead||m.hang?60:80))}
  else if(ankle){pts=[h,joint(h,ankle,m.legLen||LEG,side),ankle];toe??=m.front?[ankle[0]+(side<0?-4:4),ankle[1]+1.5]:m.plank?[ankle[0]-1,ankle[1]+4]:m.hang?[ankle[0]-6,ankle[1]+2]:[ankle[0]+8,ankle[1]+1]}
  return pts&&[...pts,toe]
 }
 p.armA=arm(p.shoulder,p.arm,p.hand,m.front?(m.elbow??1):(m.elbow??1))
 p.armB=arm(p.shoulder2,p.arm2,p.hand2,m.front?-(m.elbow??1):(m.elbow2??1))
 if(m.legs!==0){p.legA=leg(p.hipA,p.leg,p.foot??p.ankle,m.front?-1:m.knee??1,p.toe);p.legB=leg(p.hipB,p.leg2,p.ankle2,1,p.toe2)}
 return p
}
function draw(d,t){
 const m=find(d);if(!m)return ''
 const p=solve(m,t),kind=kindOf(d.eq==='Other'?d.name:d.eq),far=m.front?C:FAR,hand=p.armA&&p.armA[2],hand2=p.armB&&p.armB[2]
 const centre=hand&&hand2?mix(hand,hand2,.5):hand,low=-90
 const grip=(pts)=>m.along?Math.atan2(pts[1][1]-pts[2][1],pts[2][0]-pts[1][0])/rad:low
 let behind=(m.props===treadmill||m.seat?'':line([[6,109],[114,109]],'#cbd3db',2))+(m.props||''),top=''
 const spot=m.cable&&(m.cable[0]==='hand'?hand:p[m.cable[0]])
 if(spot)behind+=line([spot,m.cable[1]],G,2)
 if(m.board){const a=p.ankle,b=p.ankle2,g=(b[1]-a[1])/(b[0]-a[0]);behind+=disc([60,103],5,G)+line([[a[0]-12,a[1]+4-12*g],[b[0]+12,b[1]+4+12*g]],G,4)}
 if(m.seat)behind+=line([[p.hip[0]-7,97],[p.hip[0]+7,97]],G,5)
 if(m.plate){const q=mix(p.legA[2],p.legA[3],.5);behind+=line([polar([q[0]+5,q[1]],13,70),polar([q[0]+5,q[1]],13,250)],G,5)}
 if(m.pad){const a=p.legA;const o=m.pad*.28;top+=disc([a[2][0]+(a[2][1]-a[1][1])*o,a[2][1]-(a[2][0]-a[1][0])*o],3.5,G)}
 if(kind){
  if(m.load==='shoulder')behind+=weight(kind,polar(p.shoulder,5,p.torso+90),low)
  if(m.load==='hand'){const w=weight(kind,hand,grip(p.armA));kind==='plate'?behind+=w:top+=w}
  if(m.load==='hip')top+=weight(kind==='kettlebell'?'plate':kind,[p.hip[0],p.hip[1]-9],low)
  if(m.load==='knee')top+=weight(kind,[p.legA[1][0],p.legA[1][1]-6],low)
  if(m.load==='belt'){top+=line([p.hip,[p.hip[0]+6,p.hip[1]+12]],G,2)+weight(kind,[p.hip[0]+6,p.hip[1]+18],low)}
  if(m.load==='hands')top+=weight(kind,hand,low)+weight(kind,hand2,low)
  if(m.load==='right')top+=weight(kind,hand2,low)
  if(m.load==='center')top+=weight(kind,centre,low)
  if(m.load==='bar')top+=kind==='plate'&&d.eq==='Barbell'?longBar(centre):weight(kind,centre,low)
  if(m.load2)behind+=weight(kind,hand2,low)
 }
 if(m.load==='handle')top+=line([[hand[0],hand[1]-7],[hand[0],hand[1]+7]],G,4)+line([hand,[92,58]],G,3)
 if(m.load==='point'){const w=weight(kind,p.point,low);p.behind>.5?behind+=w:top+=w}
 const body=m.front?`<path d="M${[p.shoulder,p.shoulder2,p.hipB,p.hipA].map(f).join('L')}Z" fill="${D}" stroke="${D}" stroke-width="7" stroke-linejoin="round"/>`:line([p.hip,p.shoulder],D,13)
 const limb=(pts,c,w)=>pts?line(pts,c,w):''
 const armB=limb(p.armB,m.front?B:'#b4bfca',5),arms=limb(p.armA,B,5)+(m.front?armB:'')
 const backArms=m.load==='point'&&p.behind>.5
 return behind+(m.front?'':armB)+limb(p.legB,far,6)+limb(p.legA,C,6)+(backArms?arms:'')+body+disc(p.head,7.5,D)+(backArms?'':arms)+top
}
const find=d=>M[index[d.name+'|'+d.eq]||index[d.name]]
return {
 has:d=>!!find(d),
 // Position in the loop after a number of milliseconds. Holds rest in the working position.
 at(d,time){
  const m=find(d),ms=m.ms||1300,n=m.f.length
  if(m.hold){const s=time%7000;return s<1300?s/1300:s<5700?1:s<7000?1+(s-5700)/1300:0}
  return time/ms%n
 },
 draw,frames:d=>find(d).f.length,solve:(d,t)=>solve(find(d),t),index
}
})()
