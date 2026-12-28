// Each anatomical surface is a loft through horizontal elliptical sections.
// The camera orbits the shared mesh. Z-buffering keeps the far side occluded.
const figure3D=(()=>{
const verts=[],tris=[],pi=Math.PI,TAU=2*pi
function form(label,sections,side=1,round=1){
 const first=verts.length,N=20,rows=[]
 for(let j=0;j<sections.length-1;j++){
  const a=sections[Math.max(j-1,0)],b=sections[j],c=sections[j+1],d=sections[Math.min(j+2,sections.length-1)]
  for(let i=0;i<3;i++){
   const t=i/3
   rows.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(-a[k]+3*v-3*c[k]+d[k])))))
  }
 }
 rows.push(sections.at(-1))
 const pow=n=>Math.sign(n)*Math.abs(n)**round
 for(const [y,x,z,rx,rz] of rows)for(let i=0;i<N;i++){
  const an=i*TAU/N
  verts.push([side*(x+Math.max(.05,rx)*pow(Math.sin(an))),y,z+Math.max(.05,rz)*pow(Math.cos(an)),label])
 }
 for(let j=0;j<rows.length;j++)for(let i=0;i<N;i++){
  let p=first+j*N+i,q=first+j*N+(i+1)%N
  let a=verts[q],b=verts[first+j*N+(i+N-1)%N],c=verts[j? p-N:p],d=verts[j===rows.length-1?p:p+N]
  let u=a[0]-b[0],v=a[2]-b[2],x=d[0]-c[0],y=d[1]-c[1],z=d[2]-c[2]
  const norm=side/Math.hypot(-v*y,v*x-u*z,u*y)
  verts[p].push(-v*y*norm,(v*x-u*z)*norm,u*y*norm)
  if(j)tris.push(p-N,q-N,p,p,q-N,q)
 }
}
const skin=(...s)=>form('',s)
// Head, neck, ribcage and pelvis
skin([0,0,-1,.5,.6],[1,0,-1,4.7,6],[4,0,-1,7.7,8.2],[9,0,-.4,8.2,9.5],[13,0,.3,7.6,9.3],[17,0,1.7,6.7,7.8],[21,0,4,4.3,5.1],[22,0,6,1.6,2])
skin([13,0,-1,5.2,6],[23,0,-2,6.2,7.4],[30,0,-2,9,8],[35,0,-2,13,8])
skin([25,0,-2,6,5],[30,0,-2,18,9],[36,0,-1,25,12],[46,0,-.6,23,13],[55,0,-.3,20,12],[65,0,0,16,10],[76,0,0,15.7,10],[86,0,-1,18,12],[95,0,-1,19,12],[102,0,0,12,9],[107,0,0,.5,1])
for(const side of [-1,1]){
 const m=(name,...s)=>form(name,s,side)
 m('',[9,7.5,-.3,.2,1],[12,8.1,-.5,1.2,2],[16,7,-.5,.8,.8])
 m(U,[19,5,-6,.5,1],[26,8,-6,4,3],[32,12,-7,10,5],[39,10,-10,9.8,5],[49,6,-12,5.5,4],[61,1.6,-10,1,1])
 m(U,[33,18,-8,1,1],[39,17,-9,6,4],[46,13,-11,6,4],[51,10,-12,2,2])
 m(L,[38,21,-4,2,2],[45,18,-7,7.4,5.4],[53,15,-8,7.5,5.5],[62,11,-8,6.4,4.2],[72,6,-9,3.8,2.8],[81,4,-10,1,1])
 m(D,[52,3,-11,1,1],[64,4,-10,3.7,3],[74,5,-9,5,4],[84,5,-10,4,3],[90,3,-11,1,1])
 form(C,[[30,8,8,1,1],[32,11,8,9,3.8],[36,13,9,12.8,6],[42,11.7,10,11.3,6.8],[46,10.5,10,10.2,5.5],[48,8,11,7.5,3.3],[48.7,7,12,2,1]],side,.78)
 for(const [j,y] of [49,56.4,64,71.6].entries()){
  let z=[11.2,10.9,10,9.8][j],h=j===3?14:7
  form(A,[[y,5.2,z,4.3,1.3],[y+h*.34,5,z,4.7,3],[y+h*.78,4.6,z,4.3,2.6],[y+h,4,z,3.5,1]],side,.76)
 }
 m(O,[48,19,6,1,1],[54,14,7,5,3.6],[61,13,7,4,3.5],[70,12,6,4.1,3.3],[77,12,6,4.8,3.6],[85,9,8,2.5,1])
 m('',[30,24,0,1,1],[35,25,0,8,9],[45,27,0,7.2,7.2],[54,30,0,6.5,6.2],[66,34,-1,4.6,5],[70,35,-1,4.6,4.8],[76,38,.5,5.6,5.6],[87,43,3,4.6,4.5],[99,48,5,3.3,3])
 m(F,[30,20,4,.5,1],[33,24,5,5.9,5],[39,26,5,5.7,4.7],[47,29,4,2,1])
 m(S,[30,24,0,.3,.5],[32,27,0,5,6],[38,30,0,5.5,7.3],[44,31,1,4,4],[49,32,1,1,1])
 m(R,[30,23,-3,.4,.4],[34,24,-5,7,5],[40,27,-5,6,5],[46,30,-4,2,1])
 m(B,[42,26,4,1,1],[48,28,4,4.5,4.4],[55,30,4,5,4.6],[61,31,4,3.3,3],[66,33,3,.4,.4])
 m(T,[41,25,-4,1,1],[47,28,-4,6,4],[55,30,-4,6.8,4.5],[62,33,-4,4.8,4],[68,34,-4,1,1])
 m(W,[64,35,0,1,2],[70,36,0,6,5.8],[76,38,1,6.3,6.7],[86,43,3,5.2,5],[98,48,5,3,3])
 m('',[96,48,5,2.9,2.9],[102,49,6,4.6,3],[107,50,7,4.5,2.5],[110,51,7,3,1])
 for(let k=-1.5;k<2;k++)m('',[106,50+k*2,7,1.1,1.6],[111,51+k*2,7,1,1.3],[118-Math.abs(k)*2,51+k*2,6,.8,.8])
 m('',[100,46,6,1.3,1],[104,45,7,1.5,2],[109,43,9,.7,.9])
 m(G,[80,8,-9,2,1],[86,10,-8,8.5,6],[95,10,-7,10,9.5],[102,10,-7,9.4,8],[106,10,-6,5,3])
 m('',[85,10,-1,7,8],[96,10,0,10,11],[108,11,0,10,11],[124,12,1,8.8,9],[138,13,1,6.4,7],[144,13,1,6.8,6],[149,13,0,6,6],[160,14,-1,7.4,7.5],[173,15,-.5,5.4,6],[187,16,0,3.8,4],[194,16,0,4.6,5])
 m(Y,[80,14,3,.5,1],[86,14,5,4.6,4.5],[94,14,6,5,5],[108,12,8,1,1])
 m(I,[96,5,2,1,1],[104,5,4,4.4,5.5],[117,6,4,4,5],[130,8,4,1,1])
 m(Q,[90,16,2,2,3],[100,15.6,4,6,6],[112,16,4.5,6,7],[126,16,5,4.8,6],[139,16,4,2,2])
 m(Q,[94,11,9,1,1],[107,11,10,5,4],[121,12,9,4.6,4],[139,13,6,2.4,2])
 m(Q,[111,9,8,1,2],[125,9,7,4,5],[134,9,6,4.6,4],[141,11,5,1.4,1])
 m(H,[100,10,-7,4,3],[108,11,-6,9.6,6],[120,11.7,-6,8.5,5.7],[135,13,-4,6,4],[143,13,-4,2,1])
 m(K,[145,13,-3,3,1],[154,13,-4,7,5.5],[163,14,-4,7.6,6.4],[175,15,-3,4.5,4],[186,16,-3,1,1])
 m('',[188,16,1,3,4],[194,17,2,5,7],[197,18,5,6,11],[200,18,5,6,11])
}
const targets={
 [C]:[-.25,42,88],[F]:[-.55,42,96],[S]:[-1.23,44,96],[R]:[-2.58,44,96],[T]:[-2.58,54,102],[B]:[-.54,54,105],[W]:[-.7,77,118],[U]:[-2.98,44,97],[L]:[-2.82,56,98],[D]:[3,71,103],[A]:[.18,66,93],[O]:[-.73,65,98],[Q]:[-.21,118,107],[I]:[.08,117,102],[Y]:[-.38,100,97],[G]:[2.91,101,101],[H]:[3.27,126,106],[K]:[2.71,158,98],Cardio:[-.23,100,216]
}
const shade=[[42,33,55,254,245,244],[96,15,53,255,113,164],[60,34,97,189,158,255]]
const proj=new Float32Array(verts.length*6),idx=new Uint16Array(tris)
let pose=[-1.12,95,219,-20,220],frame,canvas,ctx,z,pixels,model,was
function draw(){
 if(!canvas?.isConnected)return
 const width=canvas.width,height=canvas.height,[angle,y0,h]=pose,scale=height/h,co=Math.cos(angle),si=Math.sin(angle)
 z.fill(-Infinity)
 let buf=pixels.data;buf.fill(0)
 for(let i=0,j=0;i<verts.length;i++,j+=6){
  const p=verts[i],x=co*p[0]+si*p[2],d=-si*p[0]+co*p[2],k=scale*410/(410-d)
  proj[j]=width/2+x*k;proj[j+1]=height/2+(p[1]-y0)*k;proj[j+2]=d
  const nx=co*p[4]+si*p[6],ny=p[5],nz=-si*p[4]+co*p[6]
  const id=p[3]===model.primary?1:model.assist.includes(p[3])?2:0,col=shade[id]
  const key=Math.max(0,-.46*nx-.52*ny+.71*nz),rim=(1-Math.abs(nz))**3
  const light=.22+.62*key+.18*Math.max(0,nz)+.29*rim
  const gloss=46*Math.max(0,-.24*nx-.32*ny+.91*nz)**18
  for(let u=0;u<3;u++)proj[j+3+u]=col[u]+(col[u+3]-col[u])*light+gloss+rim*(u===1?0:24)
 }
 for(let i=0;i<idx.length;i+=3){
  if(pose[3]>50&&Math.abs(verts[idx[i]][0])>25)continue
  const a=idx[i]*6,b=idx[i+1]*6,c=idx[i+2]*6,ax=proj[a],ay=proj[a+1],bx=proj[b],by=proj[b+1],cx=proj[c],cy=proj[c+1]
  const top=Math.max(0,Math.ceil(Math.min(ay,by,cy))),bottom=Math.min(height-1,Math.floor(Math.max(ay,by,cy)))
  if(top>bottom)continue
  const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),right=Math.min(width-1,Math.floor(Math.max(ax,bx,cx)))
  const den=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
  if(Math.abs(den)<.0001)continue
  const ux=(cy-ay)/den,uy=(ax-cx)/den,vx=(ay-by)/den,vy=(bx-ax)/den
  for(let y=top;y<=bottom;y++){
   let u=(left-ax)*ux+(y-ay)*uy,v=(left-ax)*vx+(y-ay)*vy
   for(let x=left,t=y*width+x;x<=right;x++,t++,u+=ux,v+=vx){
    const w=1-u-v
    if(w<-.00001||u<-.00001||v<-.00001)continue
    const depth=w*proj[a+2]+u*proj[b+2]+v*proj[c+2]
    if(depth<=z[t])continue
    z[t]=depth
    for(let f=0;f<3;f++)buf[t*4+f]=w*proj[a+3+f]+u*proj[b+3+f]+v*proj[c+3+f]
    buf[t*4+3]=255
   }
  }
 }
 // Fade the cut edges of the anatomical study, independent of canvas aspect ratio.
 const low=height/2+(pose[3]-y0)*scale,high=height/2+(pose[4]-y0)*scale
 for(let y=0;y<height;y++){
  const alpha=Math.max(0,Math.min(1,(y-low)/(8*scale),(high-y)/(8*scale)))
  if(alpha<1)for(let t=y*width*4+3;t<(y+1)*width*4;t+=4)buf[t]*=alpha
 }
 ctx.putImageData(pixels,0,0)
}
function move(to,zoom=0){
 cancelAnimationFrame(frame)
 const start=performance.now(),from=[...pose],delta=to.map((a,i)=>a-from[i])
 if(Math.abs(delta[0])>pi)delta[0]=Math.atan2(Math.sin(delta[0]),Math.cos(delta[0]))
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){pose=[...to];draw();return}
 function step(now){
  if(!canvas.isConnected)return
  const t=Math.max(0,Math.min(1,(now-start)/(zoom?820:520))),e=t*t*(3-2*t)
  pose=from.map((a,i)=>a+delta[i]*e)
  pose[2]+=zoom*Math.sin(t*pi)**2
  draw()
  if(t<1)frame=requestAnimationFrame(step)
 }
 frame=requestAnimationFrame(step)
}
function aim(m){
 const areas=m===model.primary?[m,...model.assist]:[m]
 const muscle=m==='Cardio'?model.assist[0]:m
 const angle=targets[muscle][0]
 const ys=verts.filter(p=>areas.includes(p[3])).map(p=>p[1])
 const top=Math.min(...ys),bottom=Math.max(...ys)
 const low=top-14,high=bottom+14
 const span=areas.includes(W)?108:areas.some(v=>[F,S,R,T,B].includes(v))?79:areas.some(v=>[C,U,L].includes(v))?62:51
 const h=Math.max(high-low+4,span*canvas.height/canvas.width)
 move([angle,(top+bottom)/2,h,low,high],was?28:0)
 was=true
 document.querySelectorAll('[data-focus]').forEach(b=>b.classList.toggle('focused',b.dataset.focus===m))
}
function attach(x){
 cancelAnimationFrame(frame)
 canvas=document.querySelector('#mannequin')
 ctx=canvas.getContext('2d')
 const ratio=Math.min(1.65,520/Math.max(canvas.clientWidth,canvas.clientHeight))
 canvas.width=Math.round(canvas.clientWidth*ratio);canvas.height=Math.round(canvas.clientHeight*ratio)
 pixels=ctx.createImageData(canvas.width,canvas.height);z=new Float32Array(canvas.width*canvas.height)
 model=x
 const points=new Map()
 function repaint(){
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(draw)
 }
 function zoomBy(scale,anchor=0,pan=0){
  const h=Math.min(232,Math.max(46,pose[2]*scale))
  const y=pose[1]+anchor*(pose[2]-h)-pan*h
  const limit=(232-h)/2
  pose[1]=Math.max(0,100-limit,Math.min(200,100+limit,y))
  pose[2]=h
  if(scale>1){pose[3]=Math.min(pose[3],pose[1]-h/2);pose[4]=Math.max(pose[4],pose[1]+h/2)}
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||points.size>=2)return
  canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId,e)
  repaint()
 }
 canvas.onpointermove=e=>{
  const prev=points.get(e.pointerId)
  if(!prev)return
  points.set(e.pointerId,e)
  if(points.size===1){
   pose[0]+=(e.clientX-prev.clientX)*TAU/canvas.clientWidth
  }else{
   const other=[...points.values()].find(p=>p.pointerId!==e.pointerId)
   const distance=p=>Math.max(8,Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY))
   const rect=canvas.getBoundingClientRect()
   const anchor=((prev.clientY+other.clientY)/2-rect.top)/rect.height-.5
   zoomBy(distance(prev)/distance(e),anchor,(e.clientY-prev.clientY)/(2*rect.height))
  }
  repaint()
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>points.delete(e.pointerId)
 canvas.onwheel=e=>{
  if(!e.ctrlKey)return
  e.preventDefault()
  zoomBy(Math.exp(e.deltaY*.01),e.offsetY/canvas.clientHeight-.5)
  repaint()
 }
 canvas.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')pose[0]+=e.key==='ArrowLeft'?-.24:.24
  else if(['+','=','-'].includes(e.key))zoomBy(e.key==='-'?1.2:1/1.2)
  else return
  e.preventDefault()
  repaint()
 }
 document.querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>aim(b.dataset.focus))
 aim(x.primary)
}
return {attach}
})()
