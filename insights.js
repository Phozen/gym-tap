// Views read the same saved sets as the logger. Timed records are compared in minutes.
const ex=n=>catalog.find(x=>x.name===n)
let records=[],exercise,metric='muscle',selected='',filter='',liftFilter='',target='',selectExercise
const unique=a=>[...new Set(a)]
const by=(m,d,type)=>records.filter(r=>r.d===d&&(type==='direct'?ex(r.n).primary===m:ex(r.n).assist.includes(m)))
function resetTrend(){exercise=draft.name;focusMuscle=ex(exercise).primary;metric='muscle';axis='top';fixedLoad=null}
function go(v){tab=v==='Progress'?2:1;render();scrollPageTop()}
function openLog(n){choose(n);scrollPageTop()}
function browse(m){exerciseMenu(draft.name,openLog,m)}
function editSet(i){edit(records[i].id)}
const count=n=>n+' set'+(n===1?'':'s')
const opt=(a,v)=>a.map(n=>'<option '+(n===v?'selected':'')+'>'+n+'</option>').join('')
const btn=(label,action,cl='',accessible='')=>'<button '+(accessible?'aria-label="'+accessible+'" ':'')+'class="'+cl+'" onclick="'+action+'">'+label+'</button>'
const call=(fn,n)=>fn+"('"+n+"')"
const heading=(title,sub)=>'<div class="title"><h1>'+title+'</h1><small>'+sub+'</small></div>'
function sessions(a){
 if(!a.length)return '<p>No sets logged here yet.</p>'
 return unique(a.map(r=>r.n)).map(n=>'<article><div class="line">'+btn(movement(n)+n,call('openLog',n),'name')+btn('Progress',call('trend',n),'link')+'</div>'+a.filter(r=>r.n===n).map((r,i)=>btn('<small>Set '+(i+1)+'</small> '+fmt(r)+'<span class="edit">Edit</span>',"editSet("+records.indexOf(r)+")",'set')).join('')+'</article>').join('')
}
let historySplit='',historyMatches=[]
function splitHistory(split){
 if(split===historySplit)return
 leaveScreen()
 historySplit=split
 filter=liftFilter=selected=''
 render()
 $('historySplit').querySelector('[aria-pressed=true]').focus({preventScroll:true})
}
function exportHistory(d=''){
 const sets=d?historyMatches.filter(e=>e.day===d):historyMatches
 const label=[d,historySplit,filter,liftFilter].filter(Boolean).join('-').replace(/[^a-zA-Z0-9.-]+/g,'-')
 downloadTextLog(sets,label||day())
}
function historyView(){
 const involved=n=>[ex(n).primary,...ex(n).assist]
 if(historySplit&&!records.some(r=>r.group===historySplit))historySplit=''
 const source=historySplit?records.filter(r=>r.group===historySplit):records
 const options=unique(source.flatMap(r=>involved(r.n))).sort()
 const lifts=unique(source.filter(r=>!filter||involved(r.n).includes(filter)).map(r=>r.n)).sort()
 if(!lifts.includes(liftFilter))liftFilter=''
 if(filter&&!options.includes(filter)){filter='';liftFilter='';return historyView()}
 const matches=source.filter(r=>liftFilter?r.n===liftFilter:lifts.includes(r.n))
 historyMatches=matches
 const dates=unique(matches.map(r=>r.d)).sort().reverse()
 if(!dates.includes(selected))selected=dates[0]
 const select=(label,items,key,value)=>'<label>'+label+'<select onchange="leaveScreen();'+key+'=this.selectedIndex?this.value:\'\';selected=\'\';'+(key==='filter'?'liftFilter=\'\';':'')+'render()">'+opt(['All '+label.toLowerCase()+'s',...items],value)+'</select></label>'
 const splits=['','Push','Pull'].filter(g=>!g||records.some(r=>r.group===g))
 const tabs=splits.length>1?'<div id="historySplit" class="switch" role="group" aria-label="Workout type">'+splits.map(g=>'<button class="'+(historySplit===g?'active':'')+'" aria-pressed="'+(historySplit===g)+'" onclick="'+call('splitHistory',g)+'">'+(g||'All')+'</button>').join('')+'</div>':''
 const filtered=historySplit||filter||liftFilter
 const exportLink=filtered&&matches.length?btn('Export '+(filter||liftFilter?'filtered':historySplit),'exportHistory()','link','Export '+(filter||liftFilter?'filtered':historySplit)+', '+count(matches.length)+' across matching days'):''
 const total=dates.length+' workout day'+(dates.length===1?'':'s')
 return '<div class="single history">'+heading('History',total)+tabs+'<div class="inputs">'+select('Muscle',options,'filter',filter)+select('Exercise',lifts,'liftFilter',liftFilter)+'</div>'+(exportLink?'<div class="line scopeExport"><small>'+count(matches.length)+'</small>'+exportLink+'</div>':'')+
 (dates.map(d=>{
 const a=matches.filter(r=>r.d===d)
 const breakdown=unique(a.flatMap(r=>involved(r.n))).map(m=>{
 const direct=a.filter(r=>ex(r.n).primary===m).length,assist=a.filter(r=>ex(r.n).assist.includes(m)).length
 return '<div class="line">'+btn(m,call('muscleTrend',m),'link')+'<small>'+[direct&&direct+' direct',assist&&assist+' assisting'].filter(Boolean).join(' · ')+'</small></div>'
 }).join('')
 return '<details class="day" name="workouts" ontoggle="if(this.open)selected=this.dataset.date" data-date="'+d+'" '+(d===selected?'open':'')+'><summary>'+(d===day()?'Today · '+stamp(d):date(d))+'<small>'+count(a.length)+'</small></summary><div class="dayActions"><details><summary>Muscle breakdown</summary>'+breakdown+'</details>'+btn('Export day',call('exportHistory',d),'link','Export day, '+date(d)+', '+count(a.length))+'</div>'+sessions(a)+'</details>'
 }).join('')||'<p>No workouts yet.</p>')+'</div>'
}
let focusMuscle=C
let axis='top',fixedLoad=null
function series(n){
 const t=new Map()
 for(const r of records)if(r.n===n&&normalized(r)){
  if(!t.has(r.d))t.set(r.d,[])
  t.get(r.d).push(r)
 }
 const mode=ex(n).mode
 return [...t].sort(([a],[b])=>a.localeCompare(b)).map(([d,sets])=>{
  const top=[...sets].sort((a,b)=>(mode==='kg'?b.kg-a.kg:mode==='assist'?a.kg-b.kg:0)||b.r-a.r)[0]
  const reps=sets.reduce((sum,r)=>sum+r.r,0)
  const volume=sets.reduce((sum,r)=>sum+r.kg*r.r,0)
  return {d,sets,top,reps,volume,mode}
 })
}
const stamp=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})
const summary=s=>!s?'—':s.mode==='min'?s.reps+' min':fmt(normalized(s.top))
const diff=(n,unit)=>n===0?'Same '+(unit==='kg'?'weight':unit):(n>0?'+':'−')+Math.abs(n)+' '+(Math.abs(n)===1&&unit==='reps'?'rep':unit)
function change(a,b){
 if(!b)return 'First session'
 if(a.mode==='min')return diff(a.reps-b.reps,'minutes')
 const w=a.top.kg-b.top.kg,r=a.top.r-b.top.r
 if(a.mode==='reps')return diff(r,'reps')
 if(!w&&!r)return 'Same top set'
 return (a.mode==='assist'?(w?diff(w,'kg')+' assistance':'Same assistance'):diff(w,'kg'))+' · '+diff(r,'reps').toLowerCase()
}
function muscleTrend(m){if(tab===2&&metric==="muscle"&&focusMuscle===m)return;leaveScreen();focusMuscle=m;metric='muscle';go('Progress')}
function trend(n){if(tab===2&&metric==="exercise"&&exercise===n)return;leaveScreen();exercise=n;focusMuscle=ex(n).primary;metric='exercise';fixedLoad=null;axis='top';go('Progress')}
function compareTable(a,b){
 const cell=s=>s?fmt(normalized(s)):'—'
 return '<div class="grid"><small>Set</small><small>'+(b?stamp(b.d):'Previous')+'</small><small>'+stamp(a.d)+'</small>'+
 Array.from({length:Math.max(a.sets.length,b?.sets.length||0)},(_,i)=>'<small>'+(i+1)+'</small><span>'+cell(b?.sets[i])+'</span><b>'+cell(a.sets[i])+'</b>').join('')+
 (a.mode==='kg'?'<small>Volume</small><span>'+(b?b.volume+' kg':'—')+'</span><b>'+a.volume+' kg</b>':'')+'</div>'
}
function overview(){
 const m=focusMuscle,byName=catalog.filter(x=>x.primary===m).map(x=>({n:x.name,seq:series(x.name)})).filter(o=>o.seq.length).sort((a,b)=>b.seq.at(-1).d.localeCompare(a.seq.at(-1).d))
 const dates=unique(byName.flatMap(o=>o.seq.map(s=>s.d))).sort()
 const totals=dates.map(d=>({d,y:by(m,d,'direct').length}))
 const current=totals.at(-1),support=unique(records.filter(r=>ex(r.n).assist.includes(m)).map(r=>r.d)).sort().map(d=>({d,y:by(m,d,'assisting').length}))
 return '<p class="caption">Top set for each exercise on the last two days you did it. Tap a lift for its full trend.</p>'+
 (byName.map(({n,seq})=>{
 const a=seq.at(-1),b=seq.at(-2)
 return '<article class="lift">'+btn(movement(n)+'<span>'+n+'</span><small>Trend</small>',call('trend',n),'name')+
 '<div class="pair"><div><small>'+(b?date(b.d):'Previous')+'</small><b>'+summary(b)+'</b></div><div><small>'+date(a.d)+'</small><b>'+summary(a)+'</b></div></div><div class="line"><strong>'+change(a,b)+'</strong><details><summary>Sets</summary>'+compareTable(a,b)+'</details></div></article>'
 }).join('')||'<p>No direct exercises logged for this muscle yet.</p>')+
 btn('Log an exercise',call('browse',m),'primary')+
 (current?'<h2 class="separator">Direct sets per day</h2>'+chart(totals,'sets'):'')+(support.length?'<h2 class="separator">Assisting sets per day</h2>'+chart(support,'sets'):'')
}
function chart(data,unit){
 const points=data.slice(-7),max=Math.max(1,...points.map(p=>p.y||0))
 return '<div class="chart">'+points.map(p=>btn('<b>'+(p.y??'–')+'</b><i style="height:'+(p.y===null?0:Math.max(3,p.y/max*105))+'px"></i><small>'+p.d.slice(8)+'/'+Number(p.d.slice(5,7))+'</small>',call('inspect',p.d),'','View '+date(p.d)+', '+(p.y===null?'no matching set':p.y+' '+unit))).join('')+'</div>'
}
function setAxis(kind){if(axis===kind)return;leaveScreen();axis=kind;render()}
function liftView(){
 const seq=series(exercise),x=ex(exercise),a=seq.at(-1),b=seq.at(-2)
 if(!a)return '<p>Log a set to start tracking this exercise.</p>'+btn('Log exercise',call('openLog',exercise),'primary')
 const weighted=['kg','assist'].includes(x.mode)
 const loads=unique(seq.flatMap(s=>s.sets.map(r=>r.kg))).sort((a,b)=>a-b)
 if(!loads.includes(fixedLoad))fixedLoad=a.top.kg
 const options={top:weighted?(x.mode==='assist'?'Assistance':'Weight'):x.mode==='min'?'Minutes':'Reps'}
 if(weighted)options.reps='Reps at weight'
 if(x.mode==='kg')options.volume='Volume'
 if(!options[axis])axis='top'
 const data=seq.map(s=>{
 const same=s.sets.filter(r=>r.kg===fixedLoad)
 return {d:s.d,y:axis==='reps'?(same.length?Math.max(...same.map(r=>r.r)):null):axis==='volume'?s.volume:weighted?s.top.kg:x.mode==='min'?s.reps:s.top.r}
 })
 const description=axis==='reps'?'Most reps in one set at this weight. A dash means no matching set.':axis==='volume'?'Sum of kg × reps across all logged sets, including warm-ups.':({kg:'Heaviest set in kg. If tied, the set with more reps wins.',assist:'Lowest assistance in kg.',min:'Total minutes per day.',reps:'Most reps in one set.'})[x.mode]
 const older=seq.slice(0,-1).flatMap(s=>s.sets)
 const same=older.filter(r=>r.kg===a.top.kg)
 const sameText=weighted&&same.length?'<p class="caption">At '+a.top.kg+' kg'+(x.mode==='assist'?' assistance':'')+', your previous best was '+Math.max(...same.map(r=>r.r))+' reps.</p>':''
 return '<div class="line"><small>Latest · '+date(a.d)+'</small>'+btn('All '+focusMuscle.toLowerCase()+' lifts',call('muscleTrend',focusMuscle),'link')+'</div><div class="score">'+summary(a)+'</div><strong>'+change(a,b)+'</strong>'+sameText+
 compareTable(a,b)+btn('Log this exercise',call('openLog',exercise),'primary')+
 '<h2 class="separator">Trend</h2><div class="chips">'+Object.keys(options).map(k=>btn(options[k],call('setAxis',k),axis===k?'chosen':'')).join('')+'</div>'+
 (axis==='reps'?'<label>Compare at (kg)<select onchange="leaveScreen();fixedLoad=Number(this.value);render()">'+opt(loads,fixedLoad)+'</select></label>':'')+
 '<small>'+description+'</small>'+chart(data,axis==='reps'?'reps':axis==='volume'?'kg volume':weighted?'kg':x.mode==='min'?'minutes':'reps')+
 '<h2>Every session</h2>'+seq.slice().reverse().map(s=>btn('<span>'+date(s.d)+'<small>'+s.sets.map(fmt).join(' · ')+'</small></span>',call('inspect',s.d),'row')).join('')
}
function progress(){
 if(metric==='exercise')focusMuscle=ex(exercise).primary
 const m=metric==='muscle',choice=catalog.find(x=>x.primary===focusMuscle&&series(x.name).length)?.name||catalog.find(x=>x.primary===focusMuscle)?.name||exercise
 return '<div class="single">'+heading('Progress','')+'<div class="switch">'+btn('Muscle',call('muscleTrend',focusMuscle),m?'active':'')+btn('Exercise',call('trend',m?choice:exercise),m?'':'active')+'</div><select aria-label="Progress for" onchange="'+(m?'muscleTrend':'trend')+'(this.value)">'+opt(m?muscles:catalog.map(x=>x.name),m?focusMuscle:exercise)+'</select>'+(m?overview():liftView())+'</div>'
}
function inspect(d){leaveScreen();historySplit='';selected=d;liftFilter=metric==='exercise'?exercise:'';filter=metric==='muscle'?focusMuscle:'';go('History')}
