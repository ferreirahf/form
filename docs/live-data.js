const muscles='Chest Shoulders Triceps Biceps Lats Upper-back Core Quads Glutes Hamstrings Calves Forearms Lower-back'.split(' ')
const moves='Squat|Hip hinge|Horizontal push|Horizontal pull|Vertical push|Vertical pull|Lunge|Core stability'.split('|')
const db=`Bench press|Barbell|0|1 2|2|bench
Back squat|Barbell|7 8|9 6 12|0|squat
Deadlift|Barbell|8 9|12 7 11 5|1|hinge
Overhead press|Dumbbell|1|2 5 6|4|press
Bent-over row|Barbell|4 5|3 1 12|3|row
Pull-up|Bodyweight|4|3 5 11|5|pull
Biceps curl|Dumbbell|3|11|Elbow flexion|curl
Reverse lunge|Dumbbell|7 8|9 6|6|lunge|2
Push-up|Bodyweight|0|1 2 6|2|push
Goblet squat|Kettlebell|7 8|6 9|0|squat
Romanian deadlift|Dumbbell|9 8|12 11|1|hinge
Overhead press|Barbell|1|2 5 6|4|press
Bench press|Dumbbell|0|1 2|2|bench
One-arm row|Dumbbell|4 5|3 1 11|3|row|2
Lat pulldown|Cable|4|3 5|5|pull
Dead bug|Bodyweight|6||7|bug|2
Standing calf raise|Dumbbell|10|11|Ankle extension|stand
Lateral raise|Dumbbell|1|5|Shoulder abduction|raise
Triceps pushdown|Cable|2|11|Elbow extension|curl
Glute bridge|Bodyweight|8|9 6|Hip extension|bridge
Air squat|Bodyweight|7 8|6|0|squat
Walking lunge|Bodyweight|7 8|9 10|6|lunge|2
Swing|Kettlebell|8 9|6 12 11|1|swing
Front squat|Barbell|7 8|6 12|0|squat
Bird dog|Bodyweight|6|8 12 1|7|dog|2
Chin-up|Bodyweight|4 3|5 11|5|pull
Hammer curl|Dumbbell|3 11||Elbow flexion|curl
Sumo deadlift|Barbell|8 7|9 12 11|1|hinge
Split squat|Dumbbell|7 8|9 6|6|lunge|2
Bent-over row|Dumbbell|4 5|3 1 12|3|row
Back extension|Bodyweight|12|8 9|Back extension|bridge
Standing calf raise|Bodyweight|10||Ankle extension|stand
Chest press|Machine|0|2 1|2|push
Leg press|Machine|7 8|9|0|bug
Leg curl|Machine|9|10|Knee flexion|dog
Face pull|Cable|5 1|3|3|row
Pallof press|Band|6|1|7|swing|2
Band row|Band|4 5|3 1|3|row
Band overhead press|Band|1|2 6|4|press
Goblet squat|Dumbbell|7 8|6 9|0|squat
Clean & press|Kettlebell|1 8|9 2 6|1 4|press|2
Incline bench press|Dumbbell|0 1|2|2|bench
Hip thrust|Barbell|8|9 6|Hip extension|bridge
Pike push-up|Bodyweight|1|2 6|4|push
Single-leg deadlift|Bodyweight|9 8|6 12|1|hinge|2
Seated calf raise|Machine|10||Ankle extension|seatedCalf
Parallel bar dip|Dip Station|2 0|1|Vertical push|dip
Plate front raise|Plates|1|5 11|Shoulder flexion|front
Plate squat|Plates|7 8|6 9|0|squat
Squat|Bosu|7 8|6 10|0|balance
Weight shift|Balance Board|10 6|8|7|balance
Flywheel squat|Flywheel K-Box|7 8|9 6|0|fly
Flywheel deadlift|Flywheel K-Box|8 9|12 11 6|1|hinge
Suspended row|Suspension Trainer|4 5|3 6|3|suspend
Suspended chest press|Suspension Trainer|0 2|1 6|2|push
Walk|Treadmill|7 8 10|9|Walking|walk
Run|Treadmill|7 8 10|9 6|Running|walk
Rowing|Rowing Machine|7 8 4|9 5 3 6|Rowing|erg
Incline push-up|Bench|0|2 1 6|2|push
Seated calf raise|Dumbbell|10||Ankle extension|seatedCalf
Band pulldown|Band|4|3 5|5|pull
Band triceps pushdown|Band|2||Elbow extension|curl`.split('\n').map((line,id)=>{
let [name,eq,p,s,m,pose,k]=line.split('|'),groups=x=>x?x.split(' ').map(i=>muscles[i]):[]
return {id,name,eq,p:groups(p),s:groups(s),m:/^\d/.test(m)?m.split(' ').map(i=>moves[i]):[m],pose,k:+k||1}})

// Keep the original indices stable for device storage and exported workouts.
// Equipment chosen on this device. Empty until the user selects it in My Equipment.
const inventory=[]
// Gear left out of workout suggestions.
const uncommonGear=['Cable','Machine','Plyo box','Lat pulldown machine']
const equipmentAlias={Dumbbell:'Dumbbells',Kettlebell:'Kettlebells',Band:'Resistance Bands'}
const benchLifts=['Bench press','Incline bench press','Hip thrust','Seated calf raise']
for(const d of db){
 d.tags=[equipmentAlias[d.eq]||d.eq]
 if(d.eq!=='Machine'&&benchLifts.includes(d.name))d.tags.push('Bench')
 if(['Pull-up','Chin-up'].includes(d.name))d.tags.push('Pull-up Station')
 if(['Dip Station','Bench'].includes(d.eq))d.tags.push('Bodyweight')
 if(d.eq==='Barbell')d.tags.push('Plates')
 d.timed=['Treadmill','Rowing Machine'].includes(d.eq)
}
// Each line declares a curated exercise family. Existing entries are reused and new IDs
// are appended in declaration order. Keep this table append-only for backups.
const loads={B:'Barbell',D:'Dumbbell',K:'Kettlebell',P:'Plates',W:'Bodyweight',M:'Machine'}
const families=`Overhead press|BDK|1|2 5 6|4|press
Biceps curl|BDK|3|11|Elbow flexion|curl
Bent-over row|BDK|4 5|3 1 12|3|row
Bench press|BDK|0|1 2|2|bench||Bench
Incline bench press|BDK|0 1|2|2|incline||Bench
Deadlift|BDK|8 9|12 7 11 5|1|hinge
Romanian deadlift|BDK|9 8|12 11|1|hinge
Pull-up|WP|4|3 5 11|5|pull||Pull-up Station
Chin-up|WP|4 3|5 11|5|pull||Pull-up Station
Dips|WP|2 0|1|Vertical push|dip||Dip Station
Reverse lunge|DKP|7 8|9 6|6|lunge|2
Forward lunge|DKP|7 8|9 6|6|lunge|2
Push-up|W|0|1 2 6|2|push
Incline push-up|W|0|2 1 6|2|inclinePush||Bench
Goblet squat|DKP|7 8|6 9|0|squat
Sumo squat|DKP|7 8|9 6|0|squat
Air squat|W|7 8|6|0|squat
Single arm bent-over row|DKP|4 5|3 1 11|3|row|2
Dead bug|WD|6||7|bug|2
Standing calf raise|WDKP|10||Ankle extension|stand
Single leg calf raise|WDKP|10|6|Ankle extension|calf|2
Lateral raise|DKP|1|5|Shoulder abduction|raise
Glute bridge|DKP|8|9 6|Hip extension|bridge
Single leg glute bridge|DKP|8|9 6|Hip extension|oneBridge|2
Walking lunge|DKP|7 8|9 10|6|lunge|2
Lateral lunge|DKP|7 8|9 6|6|lateral|2
Swing|DKP|8 9|6 12 11|1|swing
Back squat|B|7 8|9 6 12|0|squat
Front squat|B|7 8|6 12|0|squat
Bird dog|W|6|8 12 1|7|dog|2
Hammer curl|DK|3 11||Elbow flexion|curl
Sumo deadlift|BDKP|8 7|9 12 11|1|hinge
Split squat|DKP|7 8|9 6|6|lunge|2
Front raise|DKP|1|5 11|Shoulder flexion|front
Plank|W|6|1 2 8|7|push|s
Forearm plank|W|6|1 8|7|plank|s
Side plank|WD|6|1 8|7|side|s2
Plank pass through|D|6|1 2 8|7|push|2
Plank shoulder tap|W|6|1 2 8|7|tap|2
Russian twists|DKP|6||Trunk rotation|twist|2
Bicycle crunch|W|6||Trunk rotation|bug|2
Skull crusher|DPK|2|1|Elbow extension|skull||Bench
Chest fly|D|0|1|Shoulder adduction|bench||Bench
Pullovers|DPB|4 0|2 6|Shoulder extension|pullover||Bench
Step-up|WDK|7 8|9 10 6|6|step|2|Bench
Hip thrust|WBDK|8|9 6|Hip extension|bridge||Bench
Renegade row|D|4 5 6|3 1 2|3 7|tap|2
Side plank with lateral raise|D|6 1|8|7|side|2
Farmer carry|DKP|11 5|6 8 10|7|carry|s
Suitcase carry|DKP|6 11|5 8|7|carry|s2
Plank with side rotation|DW|6|1 2|7|side|2
Leg raise with touching feet|WD|6||Trunk flexion|toe
Flutter kick|W|6|7|7|flutter|2
Single-leg squat|WD|7 8|9 6 10|0|pistol|2
Clamshell|W|8|6|Hip external rotation|clam|2
Bulgarian split squat|DKP|7 8|9 6|6|split|2|Bench
Wall sit|W|7|8 10|Squat hold|wall|s
Box jumps|W|7 8 10|9 6|Jump|step||Plyo box
Inverted row|W|4 5|3 1 6|3|inverted||Suspension Trainer
Lat pulldown|M|4|3 5|5|pull||Lat pulldown machine`
const reused={'Dips:W':46,'Incline push-up:W':58,'Front raise:P':47,'Single arm bent-over row:D':13}
const curated=[]
for(const line of families.split('\n')){
 const [name,codes,primary,secondary,pattern,pose,mode='',support]=line.split('|')
 const groups=ids=>ids?ids.split(' ').map(i=>muscles[i]):[]
 for(const code of codes){
  const eq=loads[code]
  let d=db[reused[name+':'+code]]||db.find(x=>x.name===name&&x.eq===eq)
  if(!d){
   d={id:db.length,name,eq,p:groups(primary),s:groups(secondary),m:/^\d/.test(pattern)?pattern.split(' ').map(i=>moves[i]):[pattern],tags:[equipmentAlias[eq]||eq]}
   db.push(d)
  }
  Object.assign(d,{name,eq,pose,k:mode.endsWith('2')?2:1,seconds:mode.startsWith('s'),curated:true,support})
  if(support&&!d.tags.includes(support))d.tags.push(support)
  if(eq==='Barbell'&&!d.tags.includes('Plates'))d.tags.push('Plates')
  d.extra=support&&uncommonGear.includes(support)
  curated.push(d)
 }
}
const catalogue=[...curated,...db.filter(d=>!d.curated&&!d.tags.some(tag=>tag==='Bosu'||uncommonGear.includes(tag)))]
