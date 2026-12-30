// Pixel jack-in-the-box. Draw the face at game resolution, including its laugh.
function paintJack(canvas,laugh){
 const ctx=canvas.getContext('2d'),ink='#200e24'
 function oval(x,y,w,h,color){
  ctx.fillStyle=color
  for(let i=-h;i<=h;i++){
   const dx=Math.round(w*Math.sqrt(1-i*i/(h*h)))
   ctx.fillRect(x-dx,y+i,2*dx+1,1)
  }
 }
 function puff(x,y,w,h,base,light){
  oval(x,y,w,h,ink)
  oval(x,y,w-2,h-2,base)
  oval(x-1,y-2,w-3,h-4,light)
 }
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 ctx.clearRect(0,0,97,100)
 for(const side of [-1,1]){
  for(const [x,y,r] of [[27,40,12],[35,43,11],[36,54,11],[31,63,10],[28,32,10]]){
   puff(48+side*x,y,r,r,'#aa103e','#fc3b35')
   oval(45+side*x,y-4,3,2,'#ff9664')
  }
  for(let i=3;i>=0;i--)puff(48+side*(5+i*6),88-i*2,9,9,'#34749d','#6df2ec')
 }
 puff(48,89,8,8,'#b40e42','#ff364b')
 puff(48,52,30,32,'#d6adcc','#fff3da')
 for(const dir of [-1,1]){
  const x=48+dir*12
  oval(x,46,8,12,'#35aecc')
  oval(x,46,8,9,ink)
  oval(x,46,6,7,'white')
  oval(x-dir,47,laugh?4:3,5,ink)
  box(x-dir-2,44,2,2,'white')
  for(let i=0;i<12;i++)box(x+dir*(i-6),34-Math.round(5*Math.sin(i*.2)),3,3,ink)
  oval(48+dir*21,57,5,4,'#fc897c')
 }
 for(let i=-21;i<=21;i++){
  const a=Math.abs(i)/21,top=63-Math.round(6*a*a),h=Math.round((laugh?14:10)*Math.sqrt(1-a*a))
  box(48+i,top-3,1,h+6,'#d71342')
  if(a<.94)box(48+i,top,1,h+1,ink)
  if(a<.79&&Math.abs(i)%6!==3)box(48+i,top+1,1,Math.min(5,h-2),'#fff')
 }
 oval(48,laugh?74:71,6,2,'#ff627d')
 puff(48,55,9,8,'#b80e38','#ff3138')
 oval(46,52,3,2,'#ffdfab')
 ctx.save();ctx.translate(41,22);ctx.rotate(-.23)
 box(-13,-18,26,19,ink);box(-10,-16,20,14,'#593478');box(-8,-15,4,10,'#8958a1')
 box(-11,-7,22,5,'#ffbe29');box(-17,-2,34,6,ink);box(-14,-1,28,2,'#774382')
 ctx.restore()
}
function setupPrank(){
 const gift=at(document.createElement('button'),50,45,55,'jack bob')
 gift.setAttribute('aria-label','Tap on the gift')
 const prompt=label('Tap on the gift',68,true)
 prompt.style.cursor='pointer'
 const lid=sprite('gift'),base=sprite('gift'),face=document.createElement('canvas')
 face.width=97;face.height=100
 face.className='jackFace';lid.className='jackLid';base.className='jackBase'
 const spring=document.createElement('span')
 spring.className='jackSpring'
 gift.append(spring,face,base,lid)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let busy=false
 prompt.onclick=()=>gift.click()
 gift.onclick=()=>{
  if(busy)return
  busy=true
  gift.className='jack at winding'
  prompt.style.visibility='hidden'
  tone(165,0,.09,'triangle',.06)
  timed(350,()=>{
   paintJack(face,true)
   gift.className='jack at sprung'
   // A short cartoon spring sound through the game's mute switch.
   if(audio&&music&&!document.hidden){
    const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
    o.type='triangle'
    o.connect(g).connect(effects)
    for(const [dt,f] of [[0,95],[.07,930],[.17,245],[.26,590],[.36,280],[.51,410]])o.frequency.exponentialRampToValueAtTime(f,t+dt)
    g.gain.setValueAtTime(.14,t);g.gain.exponentialRampToValueAtTime(.001,t+.55)
    o.start(t);o.stop(t+.56)
   }
   if(!reduced){
    for(let i=1;i<=5;i++)timed(165*i,()=>paintJack(face,i%2===0))
    burst(16)
   }
   timed(930,()=>{
    prompt.textContent='Gotcha!'
    prompt.style.visibility='visible'
    gift.setAttribute('aria-label','Replay gift prank')
    busy=false
   })
  })
 }
}
