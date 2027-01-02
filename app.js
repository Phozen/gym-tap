const $=id=>document.getElementById(id), app=$('app'),modal=$('modal')
const paths={log:'M4 7v10m4-13v16m8-16v16m4-13v10M2 12h2m4 0h8m4 0h2',history:'M3 11a9 9 0 1 1 2 7M3 4v7h6m3-4v5l3 2',date:'M5 5h14q2 0 2 2v13H3V7q0-2 2-2m2-2v4m10-4v4M3 10h18',down:'m6 9 6 6 6-6',edit:'m4 16 12-12q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',add:'M12 4v16M4 12h16',x:'M6 6l12 12M18 6 6 18',check:'m4 12 5 5L20 6'}
paths.stats='M4 19V12m8 7V5m8 14V9'
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const day=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,'0')).join('-')
const date=k=>new Date(k+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
for(const item of catalog)item.group=item.part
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
const modeFor=name=>ex(name).mode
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
const motionAllowed=matchMedia('(prefers-reduced-motion: no-preference)')
function wheels(root,data,changed=()=>{}){
 root.innerHTML=''
 const sync=[],setters={}
 for(const k of data.mode==='min'?['time']:data.mode==='reps'?['reps']:['kg','reps']){
 const unit=k==='time'?'min':k,step=k==='kg'?2.5:k==='time'?0.25:1,low=k==='kg'?0:step,max={kg:400,reps:100,min:240}[unit]
 const col=document.createElement('div');col.className='col'
 const title=k==='kg'?(data.name==='Barbell Bench Press'?'Total plates':data.mode==='assist'?'Assistance':'Weight'):k==='time'?'Duration':'Reps'
 const values=Array.from({length:(max-low)/step+1},(_,i)=>low+i*step)
 if(root.closest('dialog')&&!values.includes(data[k]))values.push(data[k])
 values.sort((a,b)=>a-b)
 const n=values.length
 const label=title+(k==='reps'?'':' ('+unit+')')
 col.innerHTML='<label class="unit">'+label+icon('down')+'<select aria-label="'+label+'">'+values.map(v=>'<option value="'+v+'">'+v+' '+unit+'</option>').join('')+'</select></label><div class="track"><div class="wheel" aria-hidden="true"></div><i class="indexMark" aria-hidden="true"></i></div>'
 root.append(col)
 const w=col.querySelector('.wheel'),select=col.querySelector('select')
 w.innerHTML=values.map((v,i)=>'<div data-i="'+i+'">'+v+'</div>').join('')
 let picked=-1,kick
 function update(){
 const i=Math.min(n-1,Math.max(0,Math.round(w.scrollTop/58)))
 if(picked===i)return
 if(picked>=0){
   w.children[picked].className=''
   // Let native scroll snapping own the value. Only the index mark has inertia.
   const mark=w.nextElementSibling
   if(motionAllowed.matches&&mark.animate){
     const tilt=Math.sign(picked-i)*Math.min(28,12+Math.abs(i-picked)*4)
     kick?.cancel()
     kick=mark.animate([
       {transform:'rotate('+tilt+'deg)'},
       {transform:'rotate('+(-tilt*.3)+'deg)',offset:.56},
       {transform:'rotate(0deg)'}
     ],{duration:235,easing:'ease-out'})
   }
   if(standalone()&&navigator.vibrate)navigator.vibrate(7)
 }
 w.children[i].className='selected'
 picked=i;data[k]=values[i];select.selectedIndex=i
 changed()
 }
 function go(v){
   const i=values.indexOf(v)
   w.scrollTop=(i>=0?i:Math.min(n-1,Math.max(0,Math.round((v-low)/step))))*58
   update()
 }
 select.onchange=()=>go(Number(select.value))
 w.onscroll=update
 w.onclick=e=>{if(e.target.dataset.i!==undefined)go(values[e.target.dataset.i])}
 go(data[k])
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
const lastLiftKey='gymtap.lastLift.1'
let lastLift={}
try{
 const stored=JSON.parse(localStorage.getItem(lastLiftKey)||'{}')
 for(const group of Object.keys(groups)){
   const name=stored[group]
   if(ex(name)?.part===group)lastLift[group]=name
 }
 if(ex(stored.current))draft=fresh(stored.current)
}catch{}
function rememberLift(){
 lastLift[draft.group]=draft.name
 lastLift.current=draft.name
 try{localStorage.setItem(lastLiftKey,JSON.stringify(lastLift))}catch{}
}
function splitControls(){
 const main=['Push','Pull']
 const other=Object.keys(groups).filter(g=>!main.includes(g))
 const buttons=main.map(g=>'<button type="button" data-split="'+g+'" aria-pressed="'+(g===draft.group)+'" onclick="switchSplit(this.dataset.split)">'+g+'</button>').join('')
 return '<div class="split" role="group" aria-label="Workout type"><div class="splitTabs">'+buttons+'</div>'+
   '<label class="otherSplit">'+(other.includes(draft.group)?draft.group:'More')+icon('down')+
   '<select aria-label="Other workouts" onchange="switchSplit(this.value)"><option value="" disabled '+(main.includes(draft.group)?'selected':'')+'>More</option>'+opt(other,draft.group)+'</select></label></div>'
}
function switchSplit(group){
 if(group===draft.group||!Object.hasOwn(groups,group))return
 const matches=name=>ex(name)?.part===group
 const next=lastLift[group]||log.findLast(e=>matches(e.name))?.name||catalog.find(x=>x.part===group).name
 choose(next)
 const control=app.querySelector('[data-split="'+group+'"]')||app.querySelector('.otherSplit select')
 control.focus({preventScroll:true})
}
function choose(name){
 if(tab===0&&name===draft.name){if(history.state?.sheet)dismissSheet();return}
 leaveScreen()
 tab=0
 selections.set(draft.name,draft)
 draft=selections.get(name)||fresh(name)
 rememberLift()
 if(modal.open)modal.close()
 render('swap')
 $('choose').focus({preventScroll:true})
}
let library=catalog
function exerciseMenu(start=draft.name,callback=choose,muscle=''){
 const group=callback===choose?ex(start).part:''
 library=group?catalog.filter(x=>x.part===group):catalog
 const areas=group?[]:muscles.slice().sort()
 const equipment=unique(library.map(x=>x.type)).sort()
 target=muscle
 selectExercise=name=>{if(callback!==choose&&callback!==openLog)modal.close();callback(name)}
 setupDialog(group?group+' exercises':'Exercises','<div class="filters"><select id="muscle" '+(group?'hidden':'')+' aria-label="Muscle" onchange="refreshChoices()">'+opt(['All muscles',...areas],muscle)+'</select><select id="gear" '+(equipment.length===1?'hidden':'')+' aria-label="Equipment" onchange="refreshChoices()">'+opt(['All equipment',...equipment])+'</select></div><div id="choices"></div>')
 refreshChoices()
}
function refreshChoices(){
 const muscle=$('muscle'),gear=$('gear')
 target=muscle.selectedIndex?muscle.value:''
 const matches=x=>!target||x.primary===target||x.assist.includes(target)
 const base=library.filter(matches)
 for(const o of gear.options)o.disabled=o.index>0&&!base.some(x=>x.type===o.value)
 if(gear.selectedOptions[0].disabled)gear.selectedIndex=0
 const list=base.filter(x=>!gear.selectedIndex||x.type===gear.value)
 const row=x=>btn(movement(x.name)+'<span>'+x.name+'<small><b>'+x.primary+'</b>'+(x.assist.length?(x.primary==='Cardio'?' · ':' · Assisting ')+x.assist.join(', '):'')+'</small></span>',call('selectExercise',x.name),'row')
 const groups=unique(list.map(x=>target?(x.primary===target?'Primary':'Assisting'):x.primary))
 groups.sort((a,b)=>target?b.localeCompare(a):a.localeCompare(b))
 $('choices').innerHTML=groups.map(m=>{
 const items=list.filter(x=>target?(m==='Primary')===(x.primary===target):x.primary===m)
 return '<details class="station" '+(target||groups.length===1||list.length<=10?'open':'')+'><summary>'+m+'<small>'+items.length+'</small></summary>'+items.map(row).join('')+'</details>'
 }).join('')
}

function edit(id,copy){
 const index=log.findIndex(e=>e.id===id);if(index<0)return
 const d=copy||normalized(log[index])||fresh(log[index].name)
 modal.innerHTML='<div class="between"><h2 id="dialog-title">Edit set</h2><button class="icon" aria-label="Cancel">'+icon('x')+'</button></div><p class="note">'+date(log[index].day)+' · Originally '+fmt(log[index])+'</p><button class="choose">'+movement(d.name)+d.name+icon('down')+'</button><div class="picker"></div><button class="main">Save changes</button><button class="danger">Delete set</button>'
 modal.querySelector('.icon').onclick=dismissSheet
 openSheet()
 const sync=wheels(modal.querySelector('.picker'),d)
 modal.querySelector('.choose').onclick=()=>{sync();modal.close();resumeEdit=()=>edit(id,d);exerciseMenu(d.name,name=>{
 resumeEdit=null
 const next=fresh(name)
 if(next.mode===d.mode)Object.assign(next,{kg:d.kg,reps:d.reps,time:d.time})
 edit(id,next)})}
 function finish(){
   selections.delete(logName)
   persist();render();dismissSheet()
   if(tab===0)$('choose').focus({preventScroll:true})
 }
 const logName=log[index].name
 modal.querySelector('.main').onclick=()=>{sync();log[index]={...d,day:log[index].day,id};if(index===log.length-1&&draft.name===d.name)draft=fresh(d.name);selections.delete(d.name);finish();toast('Set updated')}
 const del=modal.querySelector('.danger');del.onclick=()=>{del.textContent='Confirm deletion';del.onclick=()=>{log.splice(index,1);finish();toast('Set deleted')}}
}
const selections=new Map()
function titleWords(name){
 return name.split(' ').map((word,i)=>'<span class="word" style="--i:'+i+'">'+word+'</span>').join(' ')
}
const mobileNav=matchMedia('(max-width:740px)')
const pageNames=['Today','History','Progress'],symbols=['log','history','stats']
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
// Only navigation state goes into browser history. Saved sets always come from the live log.
history.scrollRestoration='manual'
function screenState(){
 const details=[...app.querySelectorAll('details')]
 return {gymTap:true,tab,draft:{...draft},exercise,metric,selected,filter,liftFilter,historySplit,focusMuscle,axis,fixedLoad,
   scroll:document.body.scrollTop||window.scrollY,
   open:details.flatMap((el,i)=>el.open?[i]:[]),day:day()}
}
function updateBack(){
 const visible=!!history.state?.back
 $('back').hidden=!visible
 document.querySelector('.brand').hidden=visible
}
function leaveScreen(){
 if(!history.state?.sheet){
   history.replaceState({...screenState(),back:!!history.state?.back},'')
   history.pushState({gymTap:true,back:true},'')
 }else history.replaceState({gymTap:true,back:true},'')
}
// Capture the opener before showModal moves focus, including taps on iOS.
let sheetOrigin
document.addEventListener('click',event=>{
 const trigger=event.target.closest('button')
 if(!trigger||modal.open||!motionAllowed.matches)return
 const r=trigger.getBoundingClientRect()
 sheetOrigin={x:r.left+r.width/2,y:r.top+r.height/2}
 setTimeout(()=>{sheetOrigin=null},0)
},true)
function openSheet(){
 if(!history.state?.sheet){
   history.replaceState({...screenState(),back:!!history.state?.back},'')
   history.pushState({...history.state,sheet:true},'')
 }
 modal.showModal()
 modal.scrollTop=0
 if(sheetOrigin&&motionAllowed.matches&&modal.animate){
   const r=modal.getBoundingClientRect()
   const x=sheetOrigin.x-r.left-r.width/2,y=sheetOrigin.y-r.top-r.height/2
   modal.animate([
     {transform:'translate('+x+'px,'+y+'px) scale(.18)',opacity:0},
     {opacity:1,offset:.42},
     {transform:'none',opacity:1}
   ],{duration:270,easing:'cubic-bezier(.2,.85,.25,1)'})
 }
}
let resumeEdit=null
function dismissSheet(){
 if(resumeEdit){
   const resume=resumeEdit
   resumeEdit=null
   modal.close()
   resume()
   return
 }
 if(history.state?.sheet)history.back()
 else modal.close()
}
function restoreScreen(state){
 if(!state?.gymTap)return
 if(modal.open){
   if(resumeEdit){dismissSheet();return}
   modal.close()
   updateBack()
   return
 }
 if(!state.draft)return
 selections.set(draft.name,draft)
 ;({tab,exercise,metric,selected,filter,liftFilter,historySplit,focusMuscle,axis,fixedLoad}=state)
 historySplit=historySplit||''
 draft=state.day===day()?{...state.draft}:fresh(state.draft.name)
 selections.set(draft.name,draft)
 rememberLift()
 render()
 if(state.open){
   app.querySelectorAll('details').forEach((el,i)=>el.open=state.open.includes(i))
 }
 const title=app.querySelector('h1')
 if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
 document.body.scrollTop=state.scroll
 window.scrollTo(0,state.scroll)
}
$('back').onclick=()=>{if(nav.classList.contains('open'))menu(false);else if(history.state?.back)history.back()}
modal.addEventListener('cancel',event=>{event.preventDefault();dismissSheet()})
window.addEventListener('popstate',event=>{
 if(event.state?.sheet){
   // A discarded dialog cannot be submitted again with Forward.
   history.back()
   return
 }
 restoreScreen(event.state)
})
window.addEventListener('pagehide',()=>{
 if(!modal.open)history.replaceState({...screenState(),back:!!history.state?.back},'')
})
function scrollPageTop(){document.body.scrollTop=0;window.scrollTo(0,0)}
function goTab(i){
 if(i===tab)return
 const update=()=>{
   leaveScreen()
   tab=i
   if(i===2)resetTrend()
   render();scrollPageTop()
 }
 if(window.changePage)window.changePage(update)
 else update()
}
// The segmented controls are rebuilt on render. Carry the outgoing position across.
function segment(){
 const bar=app.querySelector('.splitTabs,.switch')
 if(!bar)return
 const buttons=[...bar.querySelectorAll('button')]
 const index=buttons.findIndex(b=>b.matches('.active,[aria-pressed=true]'))
 if(index>=0)return {bar,index,labels:buttons.map(b=>b.textContent).join('|')}
}
function stretchSegment(from){
 const to=segment()
 if(!to||from.labels!==to.labels||from.index===to.index)return
 const {bar,index}=to
 const bounds=i=>{
   const button=bar.children[i]
   return [button.offsetLeft,bar.clientWidth-button.offsetLeft-button.offsetWidth]
 }
 const [l,r]=bounds(from.index),[left,right]=bounds(index)
 const inset=(a,b)=>'inset(0 '+b+'px 0 '+a+'px round 30px)'
 const pill=document.createElement('i')
 pill.className='movingPill'
 pill.setAttribute('aria-hidden','true')
 if(Math.abs(index-from.index)===2){
   bar.children[1].animate({color:['var(--soft)','#311b29','#311b29','var(--soft)']},{duration:290})
 }
 bar.children[from.index].classList.add('departing')
 bar.append(pill)
 bar.classList.add('stretching')
 const animation=pill.animate([
   {clipPath:inset(l,r)},
   {clipPath:inset(Math.min(l,left),Math.min(r,right)),offset:.45},
   {clipPath:inset(left,right)}
 ],{duration:290,easing:'ease-in-out',fill:'both'})
 animation.onfinish=animation.oncancel=()=>{bar.classList.remove('stretching');bar.children[from.index].classList.remove('departing');pill.remove()}
}
function render(effect=''){
 const from=motionAllowed.matches&&app.animate&&segment()
 renderContent(effect)
 if(from)stretchSegment(from)
 if(!history.state?.sheet)history.replaceState({...screenState(),back:!!history.state?.back},'')
}
function renderContent(effect=''){
 renderedDay=day()
 updateBack()
 $('export').textContent=tab===1?'Export full log':'Export log'
 $('date').innerHTML=icon('date')+date(renderedDay)
 menu(false)
 ;[...pages.children].forEach((b,i)=>{
   b.classList.toggle('active',i===tab)
   b.setAttribute('aria-pressed',String(i===tab))
 })
 app.className='shell '+effect
 if(tab!==0){
   records=log.map(e=>({...e,n:e.name,d:e.day,r:e.mode==='sec'?e.time/60:e.mode==='min'?e.time:e.reps}))
   const control=app.contains(document.activeElement)?document.activeElement:null
   const index=control?.tagName==='SELECT'?[...app.querySelectorAll('select')].indexOf(control):-1
   app.innerHTML=tab===1?historyView():progress()
   if(index>=0)app.querySelectorAll('select')[index]?.focus({preventScroll:true})
   return
 }
 {
   const previous=log.filter(e=>e.name===draft.name&&e.day<renderedDay&&normalized(e))
   const latest=previous.reduce((d,e)=>e.day>d?e.day:d,'')
   const sets=previous.filter(e=>e.day===latest).map(normalized)
   app.innerHTML=splitControls()+
    '<div class="stage"><section class="hero"><h1><button id="choose" aria-label="Change exercise, '+draft.name+'" aria-haspopup="dialog"><span class="headline">'+titleWords(draft.name)+' <span class="chev">'+icon('down')+'</span></span></button></h1></section>'+
    '<section class="logger"><div class="between"><small>'+(sets.length?'Last session · '+date(latest):'First session')+'</small>'+btn('Progress '+icon('stats'),call('trend',draft.name),'link')+'</div>'+
    '<div class="chips" id="reuse">'+sets.map((e,i)=>'<button aria-label="Reuse set '+(i+1)+', '+fmt(e)+'">'+fmt(e)+'</button>').join('')+'</div>'+
    '<div class="picker" id="picker"></div><div id="compare"></div><button id="save" class="main">'+icon('add')+'Save set</button>'+
    '<div id="today"></div></section></div>'
   $('choose').onclick=()=>exerciseMenu()
   const weighted=['kg','assist'].includes(draft.mode)
   const best=new Map()
   if(weighted)for(const set of previous){
     const old=best.get(set.kg)
     if(!old||old.day<set.day||(old.day===set.day&&old.reps<set.reps))best.set(set.kg,set)
   }
   function compare(){
     const last=best.get(draft.kg)
     const delta=last?draft.reps-last.reps:0
     $('compare').textContent=last?'Last at '+draft.kg+' kg · '+last.reps+' reps · '+(delta?diff(delta,'reps'):'Same reps'):''
   }
   const sync=wheels($('picker'),draft,compare)
   ;[...$('reuse').children].forEach((b,i)=>b.onclick=()=>{sync.fill(sets[i]);toast('Pickers filled',fmt(draft))})
   showLatest()
   $('save').onclick=()=>{
     const save=$('save')
     if(save.getAttribute('aria-disabled')==='true')return
     save.setAttribute('aria-disabled','true')
     setTimeout(()=>save.removeAttribute('aria-disabled'),650)
     sync()
     log.push({...draft,id:Date.now()+'-'+serial++,day:day()});persist()
     if(local){
       toast('Set saved',fmt(draft))
       window.gymBurst?.($('save'))
     }else toast('Set in memory only. Storage unavailable.')
     if(renderedDay!==day())render()
     else{
       showLatest()
     }
   }
 }
}
function showLatest(){
 const sets=log.filter(e=>e.name===draft.name&&e.day===day())
 const undo=sets.length&&sets.at(-1)===log.at(-1)?btn('Undo last set','undoLast()','text'):''
 $('save').innerHTML=icon('add')+'Save set '+(sets.length+1)
 $('today').innerHTML=sets.length?'<div class="between"><h2>Today</h2>'+undo+'</div>'+
 sets.map((e,i)=>btn('<small>Set '+(i+1)+'</small><b>'+fmt(e)+'</b><span>Edit</span>',call('edit',e.id),'logged')).join(''):''
}
function undoLast(){
 if(log.at(-1)?.day!==day())return render()
 log.pop();persist();showLatest();$('save').focus({preventScroll:true});toast('Last set removed')
}
$('export').onclick=()=>downloadTextLog(log,day())
function downloadTextLog(sets,label){
 if(!sets.length)return toast('No sets to export yet')
 const text=[...new Set(sets.map(e=>e.day))].sort().reverse().map(d=>date(d)+'\n\n'+runs(sets.filter(e=>e.day===d)).map(r=>r[0].group+' · '+r[0].name+(r[0].name==='Barbell Bench Press'?' (total plates)':'')+'\n'+r.map(fmt).join('\n')).join('\n\n')).join('\n\n')
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));link.download='GymTap-'+label+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!modal.open&&day()!==renderedDay){selections.clear();render()}})
setInterval(()=>{if(!modal.open&&day()!==renderedDay){selections.clear();render()}},30000)
const initialView=new URLSearchParams(location.search).get('view')
if(initialView==='history')tab=1
if(initialView==='statistics'||initialView==='progress'){tab=2;resetTrend()}
const standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches
if(history.state?.sheet)history.replaceState({...history.state,sheet:false},'')
if(history.state?.gymTap&&history.state.draft)restoreScreen(history.state)
else render('enter')
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
let promptInstall=null
function setupDialog(title,html){
 modal.innerHTML='<div class="between"><h2 id="dialog-title">'+title+'</h2><button class="icon" aria-label="Close">'+icon('x')+'</button></div>'+html
 modal.querySelector('.icon').onclick=dismissSheet
 if(!modal.open)openSheet()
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
       storage();selections.clear();draft=fresh(log.at(-1).name);rememberLift();leaveScreen();modal.close();tab=1;render('enter');scrollPageTop();toast('Workouts restored')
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
