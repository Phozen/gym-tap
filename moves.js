// Reuse one visual vocabulary across the picker, session editor and statistics.
const equipment = {
  bar: 'Barbell Bench Press|Incline Barbell Press|Barbell Overhead Press|Close-Grip Bench Press|Barbell Row|T-Bar Row|Deadlift|Barbell Shrug|Barbell Curl|Reverse Curl|Wrist Curl|Barbell Back Squat|Front Squat|Romanian Deadlift|Hip Thrust',
  pair: 'Dumbbell Bench Press|Incline Dumbbell Press|Chest Fly|Dumbbell Shoulder Press|Arnold Press|Dumbbell Lateral Raise|Front Raise|Overhead Triceps Extension|Single-Arm Dumbbell Row|Chest-Supported Row|Rear Delt Fly|Dumbbell Shrug|Dumbbell Curl|Hammer Curl|Incline Dumbbell Curl|Bulgarian Split Squat|Walking Lunge|Dumbbell Romanian Deadlift',
  curl: 'EZ-Bar Curl|Skull Crusher',
  bell: 'Goblet Squat',
  machine: 'Machine Chest Press|Pec Deck|Machine Shoulder Press|Assisted Pull-Up|Reverse Pec Deck|Leg Extension|Seated Leg Curl|Lying Leg Curl|Hip Abduction|Hip Adduction|Standing Calf Raise|Seated Calf Raise|Machine Crunch',
  bench:'Preacher Curl',
  cable:'Cable Fly|Cable Lateral Raise|Rope Pushdown|Straight Bar Pushdown|Seated Cable Row|Face Pull|Cable Curl|Cable Kickback|Cable Crunch|Pallof Press',
  lat:'Lat Pulldown|Close-Grip Lat Pulldown|Straight-Arm Pulldown',
  sled:'Hack Squat|Leg Press|Leg Press Calf Raise',
  dip:'Chest Dip|Triceps Dip',
  pull:'Pull-Up|Chin-Up|Hanging Leg Raise',
  box:'Step-Up',
  bridge:'Glute Bridge',
  walk:'Treadmill|Incline Walk',
  bike:'Stationary Bike|Cycling',
  elliptical:'Elliptical',
  stairs:'Stair Climber',
  row:'Rowing Machine',
  run:'Running',
  rope:'Jump Rope',
  swim:'Swimming',
  plank:'Plank',
  push:'Push-Up',
  side:'Side Plank',
  crunch:'Crunch',
  raise:'Lying Leg Raise',
  twist:'Russian Twist',
  wheel:'Ab Wheel Rollout',
  bug:'Dead Bug',
  climb:'Mountain Climbers'
}
const glyphFor=new Map(Object.entries(equipment).flatMap(([type,names])=>names.split('|').map(name=>[name,type])))
const glyphs=(()=>{
  const path=d=>'<path d="'+d+'"/>'
  const dot=(x,y,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="none" fill="currentColor"/>'
  const ring=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
  const bar=(x,y,short=false,ez=false)=>{
    const w=short?20:26,h=short?8:13
    return '<g transform="translate('+x+' '+y+')">'+
      path(ez?'M-26 0h15l5 -4 12 8 5-4h15':'M-'+w+' 0H'+w)+
      [-1,1].map(sign=>'<g transform="scale('+sign+' 1)" stroke="none" fill="currentColor"><rect x="'+(w-12)+'" y="-'+h+'" width="5.5" height="'+(h*2)+'" rx="2.5"/><rect x="'+(w-4.5)+'" y="-'+(h-3)+'" width="4" height="'+(2*h-6)+'" rx="2"/></g>').join('')+'</g>'
  }
  const tilt=(svg,degrees=-25)=>'<g transform="rotate('+degrees+' 32 32)">'+svg+'</g>'
  const pose=(x,y,d)=>dot(x,y,4.5)+'<path stroke-width="4.5" d="'+d+'"/>'
  return {
    bar:tilt(bar(32,32)),
    pair:tilt(bar(32,21,true)+bar(32,43,true),-19),
    curl:tilt(bar(32,32,false,true)),
    bell:path('M22 26C11 3 53 3 42 26M18 51C4 36 17 23 32 23S60 36 46 51Z'),
    machine:path('M8 53H55M15 52V11H43L53 23V31H46M18 18H9V43H18M9 26H15M9 34H15M26 23V39H44M34 39V52M26 25L15 15')+ring(42,12,3),
    bench:path('M9 52H55M18 51V41H9M35 51V32L47 20M29 17L47 35M33 13L51 31M49 41H56'),
    cable:path('M9 53H37M14 53V12H42M25 13V52M14 30H25M14 37H25M14 44H25M46 18V30L38 43M46 30L54 43')+ring(46,13,5)+dot(38,44,3)+dot(54,44,3),
    lat:path('M32 7V18M8 26L17 19H47L56 26M12 23L7 27M52 23L57 27M21 42H43M25 51H39M32 42V50')+ring(32,18,2.5),
    sled:path('M8 52H54M12 46L26 46 52 13M21 41L45 10M31 11L51 27M8 32L16 43H24M38 31L50 51')+ring(43,20,6),
    dip:path('M12 26V52M52 26V52M7 26H19M45 26H57')+pose(32,11,'M32 21V37L26 45 34 51M12 24L20 17 32 22 44 17 52 24'),
    pull:path('M7 11H57')+pose(32,21,'M13 12L19 26 32 30 45 26 51 12M32 30V42L25 52M32 42L39 52'),
    box:path('M9 49V26L23 16H55V40L42 49ZM9 26H42L55 16M42 26V49M20 33H30'),
    bridge:pose(11,40,'M19 44L38 28 49 45H55M20 45H30'),
    walk:path('M8 44H53Q60 44 56 51H8Z M43 44L51 14H38M28 27H47M36 21H48'),
    bike:ring(17,41,11)+ring(48,41,11)+path('M17 41L26 24 35 41H17M35 41L44 24H26M20 18H29M24 18L26 24M48 41L42 13H51'),
    elliptical:ring(43,42,10)+path('M8 53H56M11 12L24 43H43M26 11L15 36H32L43 42M14 36H24'),
    stairs:path('M9 52V42H21V31H33V20H45V10H55M13 28L32 9'),
    row:ring(48,37,9)+path('M8 44H49M13 45V51M46 45V51M12 38H24M18 38V44M37 42L32 29M41 31L35 20H29'),
    run:pose(40,12,'M16 27L25 19 36 21 26 36 16 47 7 45M26 36L41 40 47 53M36 21L42 29 54 26'),
    rope:path('M14 22C-2 63 66 63 50 22')+path('M12 11L15 22M52 11L49 22').replace('<path','<path stroke-width="6"'),
    swim:dot(45,26,5)+path('M13 34L36 29 22 19 37 11M6 40Q12 34 19 40T32 40T45 40T58 40M6 50Q12 44 19 50T32 50T45 50T58 50'),
    plank:pose(54,24,'M46 30L10 44H6M46 30L42 44H53'),
    push:pose(54,17,'M46 23L10 44H6M46 23L46 44H52'),
    side:pose(51,23,'M41 28L11 48H6M41 10V48H50'),
    crunch:pose(14,27,'M20 34L31 45 43 27 51 45H56M20 34L30 28'),
    raise:pose(11,39,'M19 44H33L46 12M22 44L28 39'),
    twist:pose(15,18,'M20 26L32 44 43 28 54 36M20 26L32 31')+dot(36,30,5),
    wheel:ring(32,32,18)+ring(32,32,10)+path('M6 32H21M43 32H58'),
    bug:pose(10,38,'M18 43H34L47 17M20 43L13 19M34 43V28H53M21 43L32 17'),
    climb:pose(54,20,'M46 26L23 30 7 47M23 30L36 38 25 47M46 26V47H51')
  }
})()
function movement(name){
  return '<svg aria-hidden="true" class="move" viewBox="0 0 64 64" fill="none" color="currentColor" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">'+glyphs[glyphFor.get(name)]+'</svg>'
}
