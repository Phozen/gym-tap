const groups = {
  Push: {
    Chest: ["Barbell Bench Press","Dumbbell Bench Press","Incline Dumbbell Press","Incline Barbell Press","Machine Chest Press","Chest Fly","Cable Fly","Pec Deck","Push-Up","Chest Dip"],
    Shoulders: ["Dumbbell Shoulder Press","Barbell Overhead Press","Machine Shoulder Press","Arnold Press","Dumbbell Lateral Raise","Cable Lateral Raise","Front Raise"],
    Triceps: ["Rope Pushdown","Straight Bar Pushdown","Overhead Triceps Extension","Skull Crusher","Close-Grip Bench Press","Triceps Dip"]
  },
  Pull: {
    Back: ["Lat Pulldown","Close-Grip Lat Pulldown","Pull-Up","Assisted Pull-Up","Chin-Up","Seated Cable Row","Barbell Row","Single-Arm Dumbbell Row","Chest-Supported Row","T-Bar Row","Straight-Arm Pulldown","Deadlift"],
    "Rear delts & traps": ["Face Pull","Reverse Pec Deck","Rear Delt Fly","Dumbbell Shrug","Barbell Shrug"],
    "Biceps & forearms": ["Dumbbell Curl","Hammer Curl","Barbell Curl","EZ-Bar Curl","Preacher Curl","Cable Curl","Incline Dumbbell Curl","Reverse Curl","Wrist Curl"]
  },
  Legs: {
    Quads: ["Barbell Back Squat","Front Squat","Goblet Squat","Hack Squat","Leg Press","Leg Extension","Bulgarian Split Squat","Walking Lunge","Step-Up"],
    "Hamstrings & glutes": ["Romanian Deadlift","Dumbbell Romanian Deadlift","Seated Leg Curl","Lying Leg Curl","Hip Thrust","Glute Bridge","Cable Kickback","Hip Abduction","Hip Adduction"],
    Calves: ["Standing Calf Raise","Seated Calf Raise","Leg Press Calf Raise"]
  },
  Cardio: ["Treadmill","Incline Walk","Stationary Bike","Elliptical","Stair Climber","Rowing Machine","Running","Cycling","Jump Rope","Swimming"],
  Core: ["Plank","Side Plank","Crunch","Cable Crunch","Machine Crunch","Hanging Leg Raise","Lying Leg Raise","Russian Twist","Ab Wheel Rollout","Dead Bug","Pallof Press","Mountain Climbers"]
}

const $=id=>document.getElementById(id), app=$('app'),modal=$('modal')
const paths={log:'M4 7v10m4-13v16m8-16v16m4-13v10M2 12h2m4 0h8m4 0h2',history:'M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v5l3 2',date:'M5 5h14q2 0 2 2v13H3V7q0-2 2-2m2-2v4m10-4v4M3 10h18',down:'m6 9 6 6 6-6',edit:'m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',add:'M12 4v16M4 12h16',x:'M6 6l12 12M18 6 6 18',check:'m4 12 5 5L20 6'}
paths.stats='M4 19V12m8 7V5m8 14V9'
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const day=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,'0')).join('-')
const date=k=>new Date(k+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
const catalog=[]
for(const [group,parts] of Object.entries(groups))for(const [muscle,names] of Object.entries(Array.isArray(parts)?{[group]:parts}:parts))for(const name of names)catalog.push({name,group,muscle})
const key='gymtap.web.1'
let log=[],local=true,tab=0,serial=0,timer,renderedDay
function storage(){ $('storage').textContent=local?'Saved on this device':'Temporary session · Export before closing';$('storage').className=local?'':'warn'}
try{log=JSON.parse(localStorage.getItem(key)||'[]');localStorage.setItem(key,JSON.stringify(log))}catch{local=false}
storage()
function persist(){try{localStorage.setItem(key,JSON.stringify(log));local=true}catch{local=false}storage()}
function toast(msg,detail=''){
 const el=$('toast')
 clearTimeout(timer)
 el.replaceChildren()
 if(detail)el.innerHTML=icon('check')
 el.append(msg)
 if(detail){const info=document.createElement('span');info.textContent=detail;el.append(info)}
 el.getAnimations().forEach(a=>a.cancel())
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)el.animate([
   {opacity:0,transform:'translate(-50%,-15px) scale(.88)'},
   {opacity:1,transform:'translate(-50%,2px) scale(1.02)',offset:.13},
   {transform:'translate(-50%,0)',offset:.21},
   {opacity:1,transform:'translate(-50%,0)',offset:.84},
   {opacity:0,transform:'translate(-50%,-9px) scale(.96)'}
 ],{duration:1900,easing:'ease-out',fill:'forwards'})
 timer=setTimeout(()=>el.replaceChildren(),1900)
}
const modeFor=name=>{
 const i=catalog.findIndex(e=>e.name===name)
 if(i>=70)return 'min'
 if(i===26)return 'assist'
 return [8,9,22,25,27,63].includes(i)?'reps':'kg'
}
function normalized(e){
 const mode=modeFor(e.name)
 if(mode==='min')return ['sec','min'].includes(e.mode)?{...e,mode,time:e.time/(e.mode==='sec'?60:1)}:null
 if(['sec','min'].includes(e.mode))return null
 if(mode==='reps'&&e.mode==='kg'&&e.kg>0)return null
 return {...e,mode}
}
const last=name=>normalizedLast(name)
function normalizedLast(name){const e=log.findLast(e=>e.name===name&&normalized(e));return e&&normalized(e)}
const fmt=e=>e.mode==='reps'?e.reps+' reps':e.mode==='assist'?e.kg+' kg assist × '+e.reps:e.mode==='kg'?(e.kg+' kg')+' × '+e.reps:Number((e.mode==='sec'?e.time/60:e.time).toFixed(2))+' min'
function fresh(name){
 const item=catalog.find(e=>e.name===name),prev=last(name)
 return {name,group:item.group,kg:prev?.kg??(name==='Barbell Bench Press'?20:0),reps:prev?.reps??10,time:prev?.time??(item.group==='Cardio'?10:1),mode:modeFor(name)}
}
let draft=fresh(log.at(-1)?.name||catalog[0].name)
function wheels(root,data){
 root.innerHTML=''
 const sync=[],setters={}
 for(const k of data.mode==='min'?['time']:data.mode==='reps'?['reps']:['kg','reps']){
 const unit=k==='time'?'min':k,step=k==='kg'?2.5:k==='time'?0.25:1,low=k==='kg'?0:step,max={kg:400,reps:100,min:240}[unit]
 const col=document.createElement('div');col.className='col'
 const title=k==='kg'?(data.name==='Barbell Bench Press'?'Total plates':data.mode==='assist'?'Assistance':'Weight'):k==='time'?'Duration':'Reps'
 col.innerHTML='<div class="unit">'+title+(k==='reps'?'':' <em>('+unit+')</em>')+'</div><div class="track"><div class="wheel" role="spinbutton" tabindex="0" aria-label="'+title+'" aria-valuemin="'+low+'" aria-valuemax="'+max+'"></div></div>'
 root.append(col)
 const w=col.querySelector('.wheel'),n=(max-low)/step+1
 w.innerHTML=Array.from({length:n},(_,i)=>'<div data-i="'+i+'">'+(low+i*step)+'</div>').join('')
 let picked=-1
 function update(){
 const i=Math.min(n-1,Math.max(0,Math.round(w.scrollTop/58)))
 if(picked===i)return
 if(picked>=0){
   w.children[picked].className=''
   w.children[picked].textContent=low+picked*step
   if(standalone()&&navigator.vibrate)navigator.vibrate(7)
 }
 w.children[i].className='selected';picked=i;data[k]=low+i*step;w.setAttribute('aria-valuenow',data[k])
 }
 function go(v){w.scrollTop=Math.min(n-1,Math.max(0,Math.round((v-low)/step)))*58;update()}
 w.onscroll=update;w.onclick=e=>{if(e.target.dataset.i!==undefined)go(low+Number(e.target.dataset.i)*step)}
 w.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();go(data[k]+(e.key==='ArrowUp'?step:-step))}}
 // A reps-only edit should preserve a historical off-grid weight.
 const original=data[k]
 go(original)
 if(root.closest('dialog')&&k==='kg'&&original%step!==0){
   data.kg=original
   w.children[picked].textContent=original
   w.setAttribute('aria-valuenow',original)
 }
 sync.push(update);setters[k]=go

 }
 const read=()=>sync.forEach(fn=>fn())
 read.fill=entry=>Object.entries(setters).forEach(([key,set])=>set(entry[key]))
 return read
}
function runs(records){
 const out=[]
 for(const e of records){if(out.at(-1)?.[0].name!==e.name)out.push([]);out.at(-1).push(e)}
 return out
}
function session(d){
 const entries=log.filter(e=>e.day===d)
 if(!entries.length)return ''
 const undo=tab===0&&log.at(-1)?.day===d?'<button class="text" id="undo">Undo last set</button>':''
 return '<section class="session"><div class="between"><div class="row"><h2>'+(tab===1?date(d):'Today')+'</h2><span class="count">'+entries.length+' set'+(entries.length===1?'':'s')+'</span></div>'+undo+'</div>'+
 runs(entries).map(r=>'<div class="exercise"><div class="row">'+movement(r[0].name)+'<div><h3>'+r[0].name+'</h3><small>'+r[0].group+(r[0].name==='Barbell Bench Press'?' · Total plates':'')+'</small></div></div><div class="setlist">'+r.map((e,i)=>'<button class="set" data-id="'+e.id+'"><span>Set '+(i+1)+'</span><b>'+fmt(e)+'</b>'+icon('edit')+'</button>').join('')+'</div></div>').join('')+'</section>'
}
function choose(name){
 selections.set(draft.group,draft)
 const next=fresh(name),cached=selections.get(next.group)
 draft=cached?.name===name?cached:next
 selections.set(draft.group,draft)
 if(modal.open)modal.close()
 render('swap')
}
function exerciseMenu(start=draft.name,callback=choose,scoped=false){
 const item=catalog.find(e=>e.name===start)
 let group=item.group,muscle=item.muscle
 modal.innerHTML='<div class="between"><h2>'+ (scoped?group+' exercises':'Choose exercise') +'</h2><button class="icon" aria-label="Close">'+icon('x')+'</button></div><input placeholder="Search all 92 exercises" aria-label="Search all exercises" type="search"><div id="filters"></div><div id="list"></div>'
 modal.querySelector('button').onclick=()=>modal.close()
 const input=modal.querySelector('input')
 function fill(){
 const q=input.value.trim().toLowerCase()
 const muscles=[...new Set(catalog.filter(e=>e.group===group).map(e=>e.muscle))]
 const strip=(names,active,cls)=>'<div class="'+cls+'">'+names.map(n=>'<button class="'+(n===active?'active':'')+'">'+n+'</button>').join('')+'</div>'
 $('filters').innerHTML=q?'':(scoped?'':strip(Object.keys(groups),group,'cats'))+(muscles.length>1?strip(muscles,muscle,'muscles'):'')
 $('filters').querySelectorAll('.cats button').forEach(b=>b.onclick=()=>{group=b.textContent;muscle=catalog.find(e=>e.group===group).muscle;fill()})
 $('filters').querySelectorAll('.muscles button').forEach(b=>b.onclick=()=>{muscle=b.textContent;fill()})
 const items=catalog.filter(e=>q?q.split(/\s+/).every(term=>[e.name,e.muscle,e.group].join(' ').toLowerCase().includes(term)):e.group===group&&e.muscle===muscle)
 $('list').innerHTML=items.map(e=>'<button class="'+(e.name===start?'active':'')+'">'+movement(e.name)+'<span>'+e.name+'</span>'+(e.name===start?icon('check'):'')+'</button>').join('')||'<p class="note">No matches</p>'
 $('list').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{modal.close();callback(items[i].name)});$('list').scrollTop=0}
 input.oninput=fill;fill();modal.showModal()
}
function edit(id,copy){
 const index=log.findIndex(e=>e.id===id);if(index<0)return
 const d=copy||normalized(log[index])||fresh(log[index].name)
 modal.innerHTML='<div class="between"><h2>Edit set</h2><button class="icon" aria-label="Cancel">'+icon('x')+'</button></div><p class="note">'+date(log[index].day)+' · Originally '+fmt(log[index])+'</p><button class="choose">'+movement(d.name)+d.name+icon('down')+'</button><div class="picker"></div><button class="main">Save changes</button><button class="danger">Delete set</button>'
 modal.querySelector('.icon').onclick=()=>modal.close()
 modal.showModal()
 const sync=wheels(modal.querySelector('.picker'),d)
 modal.querySelector('.choose').onclick=()=>{sync();modal.close();exerciseMenu(d.name,name=>{
 const next=fresh(name)
 if(next.mode===d.mode)Object.assign(next,{kg:d.kg,reps:d.reps,time:d.time})
 edit(id,next)})}
 function finish(){persist();modal.close();render()}
 modal.querySelector('.main').onclick=()=>{sync();log[index]={...d,day:log[index].day,id};if(index===log.length-1&&draft.name===d.name)draft=fresh(d.name);selections.delete(d.group);finish();toast('Set updated')}
 const del=modal.querySelector('.danger');del.onclick=()=>{del.textContent='Confirm deletion';del.onclick=()=>{log.splice(index,1);finish();toast('Set deleted')}}
}
let statName
function points(name){
 const days=new Map(),mode=modeFor(name)
 for(const entry of log){
 if(entry.name!==name)continue
 const e=normalized(entry);if(!e)continue
 const d=days.get(e.day)||{day:e.day,sets:[],value:0}
 d.sets.push(e)
 if(mode==='min')d.value+=e.time
 else if(mode==='reps')d.value=Math.max(d.value,e.reps)
 else if(mode==='assist')d.value=d.sets.length===1?e.kg:Math.min(d.value,e.kg)
 else d.value=Math.max(d.value,e.kg)
 days.set(e.day,d)
 }
 return [...days.values()].sort((a,b)=>a.day.localeCompare(b.day))
}
function stats(){
 const name=statName,series=points(name),mode=modeFor(name)
 const unit=mode==='min'?'min':mode==='reps'?'reps':'kg'
 const metric={kg:name==='Barbell Bench Press'?'Heaviest set · total plates':'Heaviest set',assist:'Least assistance · lower is better',reps:'Most reps in one set',min:'Total minutes'}[mode]
 const skips=log.filter(e=>e.name===name&&!normalized(e)).length
 app.innerHTML='<div class="stats"><section class="progress"><button id="choose" class="choose"><span class="row"><span class="tile">'+movement(name)+'</span><span><strong>'+name+'</strong><small>'+metric+' per day</small></span></span>'+icon('down')+'</button><div id="graph"></div>'+(skips?'<p class="note">'+skips+' older entries use different units. Edit them in History to include them.</p>':'')+'</section><div id="detail"></div></div>'
 $('choose').onclick=()=>exerciseMenu(name,n=>{statName=n;stats()})
 const g=$('graph'),n=series.length
 if(!n){g.innerHTML='<div class="empty"><strong>No sessions yet</strong><p>Log a set to begin tracking '+name+'.</p><button class="text">Log exercise</button></div>';g.querySelector('button').onclick=()=>{tab=0;choose(name)};return}
 const vals=series.map(p=>p.value),lo=Math.min(...vals),hi=Math.max(...vals),delta=vals[n-1]-vals[0]
 const num=v=>Number(v.toFixed(2))
 const x=i=>n===1?170:20+i*300/(n-1),y=v=>hi===lo?78:138-(v-lo)*112/(hi-lo)
 const d=vals.map((v,i)=>(i?'L':'M')+x(i)+' '+y(v)).join(' ')
 const short=i=>date(series[i].day).split(' ').slice(0,2).join(' ')
 g.innerHTML='<div class="between summary">'+[['Latest',num(vals[n-1])],['Best',num(mode==='assist'?lo:hi)],['Change',n===1?'—':(delta>0?'+':'')+num(delta)]].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+' <small>'+(v==='—'?'':unit)+'</small></strong></div>').join('')+'</div><svg class="plot" viewBox="0 0 340 178"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#fbb5d2" stop-opacity=".23"/><stop offset="100%" stop-color="#fbb5d2" stop-opacity="0"/></linearGradient></defs>'+[26,82,138].map(h=>'<path d="M12 '+h+'H328" stroke="#544250" stroke-dasharray="4 4"/>').join('')+'<path d="'+d+' L'+x(n-1)+' 150 L'+x(0)+' 150Z" fill="url(#fade)"/><path pathLength="1" d="'+d+'" stroke="#fbb5d2" stroke-width="3" fill="none" stroke-linejoin="round"/>'+vals.map((v,i)=>'<circle cx="'+x(i)+'" cy="'+y(v)+'" r="'+(n>50?2:4)+'" fill="#fbb5d2"/>').join('')+'<circle id="marker" r="8" fill="#241925" stroke="#ffc1d8" stroke-width="4"/><text x="6" y="172">'+short(0)+'</text>'+(n>1?'<text x="334" y="172" text-anchor="end">'+short(n-1)+'</text>':'')+'</svg>'+(n===1?'<small>Log another day to see your trend.</small>':'')
 function show(i){
 $('marker').setAttribute('cx',x(i));$('marker').setAttribute('cy',y(vals[i]))
 $('detail').innerHTML='<div class="between"><button class="icon" aria-label="Previous workout" '+(!i?'disabled':'')+'>‹</button><strong>'+date(series[i].day)+' · '+num(series[i].value)+' '+unit+'</strong><button class="icon" aria-label="Next workout" '+(i===n-1?'disabled':'')+'>›</button></div>'+series[i].sets.map((e,j)=>'<button class="set"><span>Set '+(j+1)+'</span><b>'+fmt(e)+'</b>'+icon('edit')+'</button>').join('')
 const buttons=$('detail').querySelectorAll('button')
 buttons[0].onclick=()=>show(i-1);buttons[1].onclick=()=>show(i+1)
 series[i].sets.forEach((e,j)=>buttons[j+2].onclick=()=>edit(e.id))
 }
 show(n-1)
 const plot=g.querySelector('.plot')
 plot.onclick=e=>{const r=plot.getBoundingClientRect();show(Math.max(0,Math.min(n-1,Math.round(((e.clientX-r.left)*340/r.width-20)*(n-1)/300))))}
}
const selections=new Map()
function switchGroup(group){
 if(group===draft.group)return
 selections.set(draft.group,draft)
 draft=selections.get(group)||fresh(log.findLast(e=>e.group===group)?.name||catalog.find(e=>e.group===group).name)
 render('swap')
 $('categories').querySelector('.active')?.focus({preventScroll:true})
}
function titleWords(name){
 return name.split(' ').map((word,i)=>'<span class="word" style="--i:'+i+'">'+word+'</span>').join(' ')
}
const mobileNav=matchMedia('(max-width:740px)')
const pageNames=['Workout','History','Statistics'],symbols=['log','history','stats']
const nav=$('tabs'),bud=$('bud'),pages=$('pages')
pages.innerHTML=pageNames.map((name,i)=>'<button aria-label="'+name+'">'+icon(symbols[i])+'<span>'+name+'</span></button>').join('')
function menu(open){
 nav.classList.toggle('open',open)
 bud.setAttribute('aria-expanded',String(open))
 bud.setAttribute('aria-label',open?'Close menu':'Open menu, current page '+pageNames[tab])
 bud.innerHTML=icon(open?'x':symbols[tab])
 pages.inert=mobileNav.matches&&!open
}
bud.onclick=()=>menu(!nav.classList.contains('open'))
$('shade').onclick=()=>menu(false)
mobileNav.addEventListener('change',()=>menu(false))
nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget))menu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);bud.focus({preventScroll:true})}
})
;[...pages.children].forEach((b,i)=>b.onclick=()=>{
 goTab(i)
 if(mobileNav.matches){menu(false);bud.focus({preventScroll:true})}
})
function goTab(i){
 if(i===tab)return
 const update=()=>{
   tab=i
   if(i===2)statName=draft.name
   render();window.scrollTo(0,0)
 }
 if(window.changePage)window.changePage(update)
 else update()
}
const markerObserver=new ResizeObserver(()=>positionMarker())
function positionMarker(from){
 const categories=$('categories')
 if(!categories)return
 const active=categories.querySelector('.active'),mark=$('branchMark')
 const to=active.offsetLeft+active.offsetWidth/2
 mark.style.left=to+'px'
 if(Number.isFinite(from)&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
   mark.animate([{transform:'translateX('+(from-to)+'px) rotate(-90deg)'},{transform:'none'}],{duration:360,easing:'cubic-bezier(.2,.75,.2,1)'})
}
function render(effect=''){
 const from=effect==='swap'?$('branchMark')?.offsetLeft+10:null
 markerObserver.disconnect()
 renderedDay=day()
 $('date').innerHTML=icon('date')+date(renderedDay)
 menu(false)
 ;[...pages.children].forEach((b,i)=>{
   b.classList.toggle('active',i===tab)
   b.setAttribute('aria-pressed',String(i===tab))
 })
 app.className='shell '+effect
 if(tab===2)return stats()
 if(tab===1){
   const days=[...new Set(log.map(e=>e.day))].sort().reverse()
   app.innerHTML='<div class="hist">'+(days.map(session).join('')||'<div class="empty"><h1>No workouts yet</h1><p>Save your first set to start your history.</p><button id="start" class="text">Start workout</button></div>')+'</div>'
   if(!days.length)$('start').onclick=()=>goTab(0)
 }else{
   const previousDay=log.filter(e=>e.name===draft.name&&e.day<renderedDay&&normalized(e)).sort((a,b)=>a.day.localeCompare(b.day)).at(-1)
   const previous=previousDay&&normalized(previousDay)
   const prev=log.findLast(e=>e.day===renderedDay&&e.name===draft.name),item=catalog.find(e=>e.name===draft.name)
   const sub=prev?'Last set · '+fmt(prev):item.muscle===item.group?'First set':item.muscle
   const tabs=Object.keys(groups).map(g=>'<button aria-pressed="'+(g===draft.group)+'" class="'+(g===draft.group?'active':'')+'">'+g+'</button>').join('')
   app.innerHTML='<div class="cats" id="categories" role="group" aria-label="Workout category">'+tabs+'<i id="branchMark" aria-hidden="true"></i></div>'+
   '<div class="stage"><section class="hero"><h1 class="'+(draft.name.length>23||draft.name.split(' ').some(w=>w.length>10)?'long':'')+'"><button id="choose" aria-haspopup="dialog" aria-label="Change exercise, '+draft.name+'">'+
   '<span class="art">'+movement(draft.name)+'</span><span class="headline">'+titleWords(draft.name)+' <span class="chev">'+icon('down')+'</span></span></button></h1>'+
   '<p class="previous">'+sub+'</p></section>'+
   '<section class="logger"><div class="picker" id="picker"></div></section></div>'+
   (previous?'<button id="repeat" aria-label="Fill pickers with last session, '+fmt(previous)+'">Last time: <b>'+fmt(previous)+'</b>'+icon('history')+'</button>':'')+
   '<div id="today">'+session(renderedDay)+'</div>'+
   '<div class="dock"><button id="save" class="main">'+icon('add')+'Save set</button></div>'
   ;[...$('categories').querySelectorAll('button')].forEach(b=>b.onclick=()=>switchGroup(b.textContent))
   positionMarker(from)
   markerObserver.observe($('categories'))
   $('choose').onclick=()=>exerciseMenu(draft.name,choose,true)
   const sync=wheels($('picker'),draft)
   if($('repeat'))$('repeat').onclick=()=>{sync.fill(previous);toast('Pickers filled · '+fmt(draft))}
   $('save').onclick=()=>{
     sync()
     log.push({...draft,id:Date.now()+'-'+serial++,day:day()});persist()
     if(local){
       toast('Set saved',fmt(draft))
       window.gymBurst?.($('save'))
     }else toast('Set in memory only. Storage unavailable.')
     if(renderedDay!==day())render()
     else{
       document.querySelector('.previous').textContent='Last set · '+fmt(draft)
       $('today').innerHTML=session(day())
       bindSession()

     }
   }
 }
 bindSession()
}
function bindSession(){
 document.querySelectorAll('.set[data-id]').forEach(b=>b.onclick=()=>edit(b.dataset.id))
 if($('undo'))$('undo').onclick=()=>{
   if(log.at(-1)?.day!==day())return render()
   log.pop();persist();render();toast('Last set removed')
 }
}
$('export').onclick=()=>{
 if(!log.length)return toast('No sets to export yet')
 const text=[...new Set(log.map(e=>e.day))].sort().reverse().map(d=>date(d)+'\n\n'+runs(log.filter(e=>e.day===d)).map(r=>r[0].group+' · '+r[0].name+(r[0].name==='Barbell Bench Press'?' (total plates)':'')+'\n'+r.map(fmt).join('\n')).join('\n\n')).join('\n\n')
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));link.download='GymTap-'+day()+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!modal.open&&day()!==renderedDay)render()})
setInterval(()=>{if(!modal.open&&day()!==renderedDay)render()},30000)
const initialView=new URLSearchParams(location.search).get('view')
if(initialView==='history')tab=1
if(initialView==='statistics'){tab=2;statName=draft.name}
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches
render('enter')
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
let promptInstall=null
function setupDialog(title,html){
 modal.innerHTML='<div class="between"><h2>'+title+'</h2><button class="icon" aria-label="Close">'+icon('x')+'</button></div>'+html
 modal.querySelector('.icon').onclick=()=>modal.close()
 if(!modal.open)modal.showModal()
}
function installHelp(){
 const steps=ios?'<li>Open this page in <b>Safari</b> and tap <b>Share</b>. If needed, tap the menu first.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Turn on <b>Open as Web App</b> if shown, then tap <b>Add</b>.</li>':'<li>Open your browser menu.</li><li>Choose <b>Install Gym Tap</b>, <b>Install page as app</b> or <b>Add to Home Screen</b>, if supported.</li>'
 setupDialog('Install Gym Tap',(log.length?'<p class="note">Save a backup first. If your installed app opens with an empty history, restore the file there.</p><button class="main transfer" id="beforeInstall">Save backup</button>':'')+'<ol class="guide">'+steps+'</ol><p class="note">Open Gym Tap from its icon while online once. Check for “Ready offline” at the bottom.</p>')
 if($('beforeInstall'))$('beforeInstall').onclick=downloadBackup
}
$('install').hidden=standalone()
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e})
window.addEventListener('appinstalled',()=>{$('install').hidden=true;promptInstall=null})
$('install').onclick=async()=>{
 if(!promptInstall)return installHelp()
 const prompt=promptInstall;promptInstall=null
 try{await prompt.prompt();await prompt.userChoice}catch{installHelp()}
}
function downloadBackup(){
 const file=new Blob([JSON.stringify({format:'gymtap-1',sets:log})],{type:'application/json'})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(file);link.download='GymTap-backup-'+day()+'.json'
 document.body.appendChild(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
function readBackup(text,existing){
 const file=JSON.parse(text)
 if(file?.format!=='gymtap-1'||!Array.isArray(file.sets))throw Error('Unsupported file')
 const ids=new Set(existing.map(e=>e.id)),pending=[]
 for(const e of file.sets){
   const item=catalog.find(a=>a.name===e.name)
   if(!item||typeof e.id!=='string'||!/^\d{10,16}-\d+$/.test(e.id)||typeof e.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(e.day)||day(new Date(e.day+'T12:00'))!==e.day||!['kg','assist','reps','min','sec'].includes(e.mode))throw Error('Invalid set')
   if(!Number.isFinite(e.kg)||e.kg<0||e.kg>400||!Number.isInteger(e.reps)||e.reps<1||e.reps>100||!Number.isFinite(e.time)||e.time<=0||e.time>600)throw Error('Invalid values')
   if(ids.has(e.id))continue
   ids.add(e.id)
   const {name,mode,day:date,id,kg,reps,time}=e
   pending.push({name,group:item.group,mode,day:date,id,kg,reps,time})
 }
 return pending
}
$('backup').onclick=()=>{
 setupDialog('Backup & restore','<p class="note">Workouts stay in this app or browser. Save a file to move them to another device or restore them later.</p><button id="downloadLog" class="main transfer" '+(log.length?'':'disabled')+'>Save backup</button><button id="importLog" class="file">Restore from file</button><input id="sourceFile" type="file" accept=".json,application/json" hidden><p id="message" role="status"></p>')
 $('downloadLog').onclick=downloadBackup
 const source=$('sourceFile'),msg=$('message')
 $('importLog').onclick=()=>source.click()
 source.onchange=async()=>{
   const file=source.files[0];if(!file)return
   source.value=''
   try{
     if(file.size>15000000)throw Error()
     const pending=readBackup(await file.text(),log)
     if(!modal.open||!source.isConnected)return
     if(!pending.length){msg.textContent='No new sets in this backup.';return}
     setupDialog('Restore workouts?','<p class="note">Add '+pending.length+' new sets? Your existing sets stay unchanged. Duplicates are skipped.</p><button id="mergeLog" class="main transfer">Restore</button><p id="message" role="status"></p>')
     $('mergeLog').onclick=()=>{
       try{
         const saved=JSON.parse(localStorage.getItem(key)||'[]')
         if(JSON.stringify(saved)!==JSON.stringify(log))throw Error()
         const merged=[...log,...pending].sort((a,b)=>a.day.localeCompare(b.day)||Number(a.id.split('-')[0])-Number(b.id.split('-')[0]))
         localStorage.setItem(key,JSON.stringify(merged))
         log=merged;local=true
       }catch{$('message').textContent='Could not save. Check storage and reopen Gym Tap before retrying.';return}
       storage();selections.clear();draft=fresh(log.at(-1).name);modal.close();tab=1;render('enter');window.scrollTo(0,0);toast('Workouts restored')
     }
   }catch{msg.textContent='Choose a valid Gym Tap JSON backup.'}
 }
}
const statusNode=$('offline')
let ready=false
function displayAvailability(){
 statusNode.textContent=ready?(navigator.onLine?'Ready offline':'Offline · Ready to log'):(navigator.onLine?'Preparing offline access…':'Connect to finish setup')
}
async function checkOffline(){
 const worker=navigator.serviceWorker.controller
 if(!worker)return
 const channel=new MessageChannel()
 channel.port1.onmessage=({data})=>{
   ready=!!data;displayAvailability()
   if(!ready)statusNode.textContent='Offline files incomplete. Reopen online.'
   channel.port1.close()
 }
 worker.postMessage('check-offline',[channel.port2])
}
if('serviceWorker' in navigator && location.protocol==='https:'){
 displayAvailability()
 navigator.serviceWorker.addEventListener('controllerchange',checkOffline)
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(checkOffline).catch(()=>{statusNode.textContent='Offline setup unavailable'})
 window.addEventListener('online',()=>{displayAvailability();checkOffline()})
 window.addEventListener('offline',displayAvailability)
 setTimeout(()=>{if(!ready)statusNode.textContent='Offline access unconfirmed. Reopen online.'},20000)
}else statusNode.textContent='Offline access unavailable'
