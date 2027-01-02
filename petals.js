// Only create a layer while a successful save is blooming.
;(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let layer
 window.gymBurst=button=>{
   if(reduced.matches||!button.animate)return
   layer?.remove()
   const r=button.getBoundingClientRect(),rand=Math.random
   const burst=document.createElement('div')
   layer=burst
   burst.setAttribute('aria-hidden','true')
   burst.className='burst'
   burst.style.left=r.left+r.width/2+'px'
   burst.style.top=r.top+r.height/2+'px'
   document.body.appendChild(burst)
   button.classList.add('saved')
   setTimeout(()=>button.classList.remove('saved'),500)
   button.animate([{transform:'scale(.95)'},{transform:'scale(1.045)',offset:.42},{transform:'none'}],{duration:360,easing:'ease-out'})
   for(let i=0;i<44;i++){
     const bit=document.createElement('i')
     const a=(i+rand())*Math.PI/22,far=i%2===0
     const d=(far?.76:.36)+rand()*.28
     const x=Math.cos(a)*Math.min(innerWidth*.61,315)*d
     const y=(Math.sin(a)*235-94)*d
     const size=(far?13:7)+rand()*12
     bit.style.width=size+'px'
     bit.style.backgroundColor=['#ffbad4','#ffe3ed','#f08db6','#fff3f5'][i%4]
     burst.appendChild(bit)
     const spin=rand()*540-270
     const pose=(t,drop,scale)=>'translate('+x*t+'px,'+(y*t+drop)+'px) rotate('+(a*57+spin*t)+'deg) scale('+scale+')'
     bit.animate([
       {transform:pose(0,0,.1),opacity:0},
       {transform:pose(.44,0,1),opacity:1,offset:.14},
       {transform:pose(.86,8,.95),opacity:.96,offset:.42},
       {transform:pose(1,48,.64),opacity:.76,offset:.7},
       {transform:pose(1.08,118,.28),opacity:0}
     ],{duration:860+rand()*430,delay:far?0:110,fill:'both'})
   }
   setTimeout(()=>{burst.remove();if(layer===burst)layer=null},1450)
 }
})()

// Only the saved-set celebration uses transient elements.
window.changePage=update=>{
 document.querySelectorAll('.burst').forEach(el=>el.remove())
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!document.startViewTransition)return update()
 document.startViewTransition(update)
}
