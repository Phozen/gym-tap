const names=['Chest','Front delts','Side delts','Rear delts','Triceps','Biceps','Forearms','Lats','Upper back','Lower back','Abs','Obliques','Quads','Glutes','Hamstrings','Calves','Adductors','Hip flexors']
const [C,F,S,R,T,B,W,L,U,D,A,O,Q,G,H,K,I,Y]=names
const catalog=[]
function add(name,muscle,part){
 let primary=muscle,assist=[]
 const has=re=>re.test(name)
 if(muscle==='Chest'){if(!has(/Fly|Pec Deck/)) assist=[F,T];else assist=[F]}
 if(muscle==='Shoulders'){
 primary=has(/Lateral/)?S:F
 if(has(/Press/))assist=[T,S]
 }
 if(muscle==='Triceps'&&has(/Bench|Dip/))assist=[C,F]
 if(muscle==='Back'){
 primary=L
 if(has(/Deadlift/)){primary=G;assist=[H,D,Q,U]}
 else if(has(/Row/)){primary=U;assist=[L,B,R]}
 else if(!has(/Straight/))assist=[B,U]
 }
 if(muscle==='Rear delts & traps'){primary=has(/Shrug/)?U:R;assist=primary===R?[U]:[]}
 if(muscle==='Biceps & forearms'){primary=has(/Wrist|Reverse/)?W:B;assist=primary===B?[W]:has(/Reverse/)?[B]:[]}
 if(muscle==='Quads'&&!has(/Extension/))assist=[G,I]
 if(muscle==='Hamstrings & glutes'){
 primary=has(/Leg Curl|Romanian/)?H:has(/Adduction/)?I:G
 if(has(/Romanian/))assist=[D,G]
 if(has(/Thrust|Bridge|Kickback/))assist=[H]
 }
 if(muscle==='Core'){primary=has(/Twist|Side Plank|Pallof/)?O:A;assist=has(/Raise|Climbers|Bug/)?[Y]:[primary===O?A:O]}
 if(part==='Cardio'){assist=has(/Swimming/)?[L,F,T]:has(/Rowing/)?[Q,U,L]:[Q,G,K]}
 const mode=part==='Cardio'||part==='Core'?'min':has(/^Assisted/)?'assist':has(/^(Push-Up|Chest Dip|Triceps Dip|Pull-Up|Chin-Up|Glute Bridge)$/)?'reps':'kg'
 catalog.push({name,primary,assist,part,mode})
}
for(const [part,parts] of Object.entries(groups))for(const [muscle,list] of Object.entries(Array.isArray(parts)?{[part]:parts}:parts))for(const item of list)add(item,muscle,part)
const muscles=[...new Set(catalog.flatMap(x=>[x.primary,...x.assist]))]
