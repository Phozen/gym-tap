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
function choose(name){
 selections.set(draft.group,draft)
 const next=fresh(name),cached=selections.get(next.group)
 draft=cached?.name===name?cached:next
 selections.set(draft.group,draft)
 if(modal.open)modal.close()
 render('swap')
}
function exerciseMenu(start=draft.name,callback=choose,muscle=''){
 target=muscle
 selectExercise=name=>{modal.close();callback(name)}
 setupDialog('Exercises','<div class="filters"><select id="muscle" aria-label="Muscle" onchange="refreshChoices()">'+opt(['All muscles',...muscles.slice().sort()],muscle)+'</select><select id="gear" aria-label="Equipment" onchange="refreshChoices()">'+opt(['All equipment','Machine','Cable','Smith machine','Free weights','Bodyweight','Cardio'])+'</select></div><div id="choices"></div>')
 refreshChoices()
}
function refreshChoices(){
 const muscle=$('muscle'),gear=$('gear')
 target=muscle.selectedIndex?muscle.value:''
 const matches=x=>!target||x.primary===target||x.assist.includes(target)
 const base=catalog.filter(matches)
 for(const o of gear.options)o.disabled=o.index>0&&!base.some(x=>x.type===o.value)
 if(gear.selectedOptions[0].disabled)gear.selectedIndex=0
 const list=base.filter(x=>!gear.selectedIndex||x.type===gear.value)
 const row=x=>btn(movement(x.name)+'<span>'+x.name+'<small>'+x.primary+(x.assist.length?' · Assisting '+x.assist.join(', '):'')+'</small></span>',call('selectExercise',x.name),'row')
 const groups=unique(list.map(x=>target?(x.primary===target?'Primary':'Assisting'):x.primary))
 groups.sort((a,b)=>target?b.localeCompare(a):a.localeCompare(b))
 $('choices').innerHTML=groups.map(m=>{
 const items=list.filter(x=>target?(m==='Primary')===(x.primary===target):x.primary===m)
 return '<details class="station" '+(target||list.length<=10?'open':'')+'><summary>'+m+'<small>'+items.length+'</small></summary>'+items.map(row).join('')+'</details>'
 }).join('')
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
function goTab(i){
 if(i===tab)return
 const update=()=>{
   tab=i
   if(i===2)resetTrend()
   render();window.scrollTo(0,0)
 }
 if(window.changePage)window.changePage(update)
 else update()
}
function render(effect=''){
 renderedDay=day()
 $('date').innerHTML=icon('date')+date(renderedDay)
 menu(false)
 ;[...pages.children].forEach((b,i)=>{
   b.classList.toggle('active',i===tab)
   b.setAttribute('aria-pressed',String(i===tab))
 })
 app.className='shell '+effect
 if(tab!==0){
   records=log.map(e=>({...e,n:e.name,d:e.day,r:e.mode==='sec'?e.time/60:e.mode==='min'?e.time:e.reps}))
   app.innerHTML=tab===1?historyView():progress()
   return
 }
 {
   const previous=log.filter(e=>e.name===draft.name&&e.day<renderedDay&&normalized(e))
   const latest=previous.reduce((d,e)=>e.day>d?e.day:d,'')
   const sets=previous.filter(e=>e.day===latest).map(normalized)
   const x=ex(draft.name)
   const focus=m=>'<button data-focus="'+m+'">'+m+'</button>'
   const quick=unique([draft.name,...log.slice().reverse().map(e=>e.name),'Barbell Bench Press','Lat Pulldown','Leg Press','Chest Fly','Dumbbell Shoulder Press']).slice(1,6)
   app.innerHTML='<div class="quick">'+btn('All exercises '+icon('down'),'exerciseMenu()','link')+quick.map(n=>btn(n,call('choose',n))).join('')+'</div>'+
    '<div class="stage"><section class="hero"><h1><button id="choose" aria-haspopup="dialog"><span class="headline">'+titleWords(draft.name)+' <span class="chev">'+icon('down')+'</span></span></button></h1>'+
    '<div class="anatomy"><div class="scene"><canvas id="mannequin" tabindex="0" aria-label="Drag to rotate, pinch to zoom or use arrow and plus or minus keys"></canvas></div><div class="targets"><small>'+(x.primary==='Cardio'?'Activity':'Primary')+'</small>'+focus(x.primary)+(x.assist.length?'<small class="assisting">'+(x.primary==='Cardio'?'Involved':'Assisting')+'</small>'+x.assist.map(focus).join(''):'')+'</div></div></section>'+
    '<section class="logger"><div class="between"><small>'+(sets.length?'Last session · '+date(latest):'First session')+'</small>'+btn('Progress ↗',call('trend',draft.name),'link')+'</div>'+
    '<div class="chips" id="reuse">'+sets.map(e=>'<button>'+fmt(e)+'</button>').join('')+'</div>'+
    '<div class="picker" id="picker"></div><button id="save" class="main">'+icon('add')+'Save set</button>'+
    '<div id="today"></div></section></div>'
   figure3D.attach(x)
   $('choose').onclick=()=>exerciseMenu()
   const sync=wheels($('picker'),draft)
   ;[...$('reuse').children].forEach((b,i)=>b.onclick=()=>sync.fill(sets[i]))
   showLatest()
   $('save').onclick=()=>{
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
 const prev=log.findLast(e=>e.name===draft.name&&e.day===day())
 $('today').innerHTML='<div class="between">'+(prev?btn('Last set · '+fmt(prev),call('edit',prev.id),'text'):'')+
 (prev&&prev===log.at(-1)?btn('Undo last set','undoLast()','text'):'')+'</div>'
}
function undoLast(){
 if(log.at(-1)?.day!==day())return render()
 log.pop();persist();render();toast('Last set removed')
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
if(initialView==='statistics'||initialView==='progress'){tab=2;resetTrend()}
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
