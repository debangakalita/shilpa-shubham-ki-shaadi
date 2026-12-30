// Rectangles in the concept sheets. Sky pixels around each sprite are keyed out.
const sheets=['0a10','40e3','2ba2','1461','more','cast','guests','newlyweds','shilpa','toast'].map(name=>{let im=new Image();im.src=name+'.png';return im})
const sprites={
 shilpaStage:[8,0,0,1254,1254,'raw'],shubhamStage:[7,0,512,512,512,'raw'],
 shilpaDJ:[7,512,0,512,512,'raw'],shubhamDJ:[7,512,512,512,512,'raw'],
 shilpaBride:[7,1024,0,512,512,'raw'],shubhamGroom:[7,1024,512,512,512,'raw'],
 cloud:[0,33,76,102,40],heart:[0,60,457,26,24],grass:[0,29,759,415,103,'grass'],
 envelope:[0,150,304,204,158],boy:[0,993,326,109,221],girl:[0,1116,325,106,230],
 busTicket:[0,1365,270,382,155],cabTicket:[0,1365,458,382,157],
 route:[1,127,290,240,140],bus:[1,116,590,249,159,'bus'],welcome:[1,476,292,391,305],
 buggy:[1,1071,375,230,191],suitcase:[1,1021,478,46,86],coats:[1,1350,282,376,268],
 dancer:[2,134,393,162,216],pal:[2,673,396,161,219],disco:[2,588,286,140,121],
 noodles:[2,987,330,285,284],weddingWear:[2,1352,282,376,268],
 wedding:[3,54,288,367,320],partyWear:[3,479,284,369,274],party:[3,903,329,395,269,'raw'],
 goodbye:[3,1340,341,402,311,'raw'],blackShirt:[3,903,368,84,189,'raw']
}
;['tealGirl','goldGirl','guest','tealDress','goldDress','cab','silver','black','gift'].forEach((k,i)=>sprites[k]=[4,i%3*418,Math.floor(i/3)*418,418,418,'green'])
function sprite(name,tint){
 const [i,x,y,w,h,mode]=sprites[name],c=document.createElement('canvas');c.width=w;c.height=h
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(sheets[i],x,y,w,h,0,0,w,h)
 if(mode==='raw')return c
 const img=ctx.getImageData(0,0,w,h),a=img.data
 function clear(p){
 let r=a[p],g=a[p+1],b=a[p+2]
 if(mode==='green')return g>140&&g>r*1.55&&g>b*1.55
 if(mode==='grass')return b>g
 if(mode==='bus')return b>r+35||g>r+14&&g>b||Math.abs(g-r)<12&&r>100&&p/4/w>0.83
 const row=Math.floor(p/4/w)*w*4
 return Math.min(...[row,row+(w-1)*4].map(j=>Math.abs(a[j]-r)+Math.abs(a[j+1]-g)+Math.abs(a[j+2]-b)))<64 && b>135
 }
 const todo=[],seen=new Uint8Array(w*h)
 function expand(j){if(j>=0&&j<w*h&&!seen[j]){seen[j]=1;if(clear(j*4))todo.push(j)}}
 for(let j=0;j<w;j++){expand(j);expand(w*(h-1)+j)}
 for(let j=0;j<h;j++){expand(j*w);expand(j*w+w-1)}
 while(todo.length){let j=todo.pop();a[4*j+3]=0;expand(j-1);expand(j+1);expand(j-w);expand(j+w)}
 for(let p=0;p<a.length;p+=4){
 let r=a[p],g=a[p+1],b=a[p+2]
 if(tint==='honey' && p/4/w>29 && r>140 && g>r*.80 && b<g && r>b+10){
   a[p]=r+5;a[p+1]=g*.88;a[p+2]=b*.47
 }
 // Key out enclosed sky and cool blue cast shadows, including between shoes.
 if(['welcome','buggy','suitcase','wedding'].includes(name) && b>r+10 && b>g+4 && g>r && b>38)a[p+3]=0
 if(mode==='green'&&clear(p))a[p+3]=0
 if(tint==='gold'&&g>r*1.2&&b>r*1.1){a[p]=Math.min(255,g*1.6);a[p+1]=g;a[p+2]=r*.7}
 if(tint==='rose'&&r>g*1.12&&g>b*1.35&&p/4/w>.39){a[p+1]=g*.52;a[p+2]=g*.78}
 if(tint==='ivory'&&g>r*1.2&&b>r*1.1){a[p]=g+115;a[p+1]=g+92;a[p+2]=g+45}
 }
 ctx.putImageData(img,0,0)
 // Match the faded eye to the other eye along the dancer's tilted face.
 if(name==='tealGirl')ctx.drawImage(c,210,123,10,20,242,117,10,20)
 return c
}
;['tealBoy','goldBoy','pal','dark','shiny','bride','pyjamas','disco','couple'].forEach((k,i)=>sprites[k]=[5,i%3*418,Math.floor(i/3)*418,418,418,'green'])

// A shared ground plane keeps the tyres, lane and grass together on every viewport.
function animateRoad(cab){
 const view=document.createElement('canvas')
 view.width=320;view.height=200
 view.style.cssText='position:absolute;bottom:0;left:0;width:100%;height:min(62.5cqw,40cqh)'
 scene.append(view)
 const g=view.getContext('2d')
 g.imageSmoothingEnabled=false
 const vehicle=sprite(cab?'cab':'bus'),faces=cab?[]:[sprite('boy'),sprite('girl')]
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const start=performance.now(),duration=cab?3000:4200
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 const strip=(x,y,c)=>{rect(x-3,y,7,3,c);rect(x-1,y-2,3,7,c);rect(x-1,y,3,2,'#ffb223')}
 function dance(x,t,i){
  const beat=t*Math.PI*4+i*Math.PI*.73
  const sway=Math.round(Math.cos(beat/2)*3)
  const lift=Math.round((1+Math.sin(beat))*3)
  g.save();g.beginPath();g.rect(x,34,35,34);g.clip()
  rect(x,34,35,34,'#8ec6eb')
  g.drawImage(faces[i%2],x+3+sway,40-lift,29,59)
  for(let side of [-1,1]){
   const up=Math.round(8+8*Math.sin(beat+side*1.4))
   let px=x+(side<0?2:28),py=57-up
   rect(px-1,py,7,24,'#392031');rect(px,py,5,22,i%2?'#f27789':'#58abe8')
   rect(px-2,py-3,9,9,'#3a2130');rect(px,py-1,5,5,'#ffcb99')
  }
  g.restore()
 }
 function paint(now){
  if(!view.isConnected)return
  const t=still?0:(now-start)/1000
  const progress=still ? 0.5 : (now-start)/duration
  const x=Math.round(progress<.16?-112+242*progress/.16:progress>.84?181+(progress-.84)*248/.16:130+(progress-.16)*75)
  g.clearRect(0,0,320,200)
  for(let i=0;i<320;i+=2){
   let k=i+t*14,top=91+Math.round(10*Math.sin(k/33)+6*Math.cos(k/13))
   rect(i,top,2,139-top,'#7eb67a')
   let y=107+Math.round(8*Math.cos(k/20))
   rect(i,y,2,134-y,'#568d55')
  }
  rect(0,120,320,80,'#79b337')
  for(let i=0;i<9;i++){
   let p=i*44-Math.floor(t*45)%44
   rect(p,115,21,8,'#367934');rect(p+3,111,13,9,'#4c982f');rect(p+5,110,7,4,'#8ec744')
  }
  rect(0,129,320,34,'#423f4e');rect(0,132,320,28,'#716e78')
  for(let i=0;i<10;i++)rect(i*38-Math.floor(t*108)%38,151,22,2,'#fff4cd')
  rect(0,163,320,4,'#99c845')
  for(let i=0;i<15;i++){
   let p=i*25-Math.floor(t*136)%25,y=174+(i*17%22)
   rect(p,y,3,3,'#529331');rect(p+4,y-2,2,4,'#529331')
   if(i%3===1)strip(p+9,y-4,i%2?'#fff5cc':'#ffabb1')
  }
  rect(x-84,142,169,4,'#46434f')
  if(cab){g.drawImage(vehicle,22,87,348,215,x-80,49,160,100)}
  else{
   g.save();g.translate(x-93,33);g.scale(.75,.75)
   g.drawImage(vehicle,0,0,249,148,0,0,249,148)
   ;[23,69,116,163].forEach((left,i)=>dance(left,t,i))
   g.restore()
   for(let i=0;i<3;i++){
    let phase=(t*1.25+i/3)%1
    let nx=x-69+i*54+Math.sin(phase*5)*5,ny=27-17*phase
    let ink=['#912455','#493290','#b52749'][i]
    g.globalAlpha=Math.min(1,(1-phase)*4)
    rect(nx,ny,6,4,ink);rect(nx+4,ny-9,2,10,ink);rect(nx+5,ny-9,5,3,ink)
   }
   g.globalAlpha=1
  }
  if(!still)requestAnimationFrame(paint)
 }
 paint(start)
 return duration
}

// Stone Water welcome. All joint coordinates use a 782 x 610 design grid.
function welcomePlayers(view,girl){
 const g=view.getContext('2d')
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 const base=document.createElement('canvas')
 base.width=view.width;base.height=view.height
 const bg=base.getContext('2d')
 bg.drawImage(view,0,0);bg.scale(.5,.5)
 // Keep the arch, posts, feet and cast shadows planted.
 bg.clearRect(252,228,264,372)
 const ink='#20121a'
 function oval(ctx,x,y,w,h,fill){
  ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,2*Math.PI)
  ctx.fillStyle=fill;ctx.fill()
 }
 function limb(ctx,x,y,u,v,width,color){
  ctx.lineCap='round'
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
  ctx.lineWidth=width+9;ctx.strokeStyle=ink;ctx.stroke()
  ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
 }
 // Restore the skin of each dhol beneath its original hand.
 for(let mirror of [false,true]){
  bg.save()
  if(mirror){bg.translate(774,0);bg.scale(-1,1)}
  bg.clearRect(0,425,49,38)
  oval(bg,79,451,26,42,ink)
  oval(bg,79,451,21,36,'#dda462')
  oval(bg,77,451,18,33,'#ffe6b5')
  bg.restore()
 }
 const gender=girl?'girl':'boy'
 const poses=[0,1].map(col=>{
  const key=gender+'Dance'+col
  sprites[key]=[6,col*512,girl?512:0,512,512,'green']
  return sprite(key)
 })
 g.imageSmoothingEnabled=false
 // Keep the same guest under the arch before the first drum strike.
 g.clearRect(126,114,132,186)
 const waiting=sprite(gender)
 g.drawImage(waiting,195-waiting.width*0.40,295-waiting.height*.8,waiting.width*.8,waiting.height*.8)
 function drummer(mirror,beat){
  g.save()
  if(mirror){g.translate(774,0);g.scale(-1,1)}
  const lift=(1-Math.cos(beat))*.5
  const wx=45-24*lift,wy=446-56*lift
  limb(g,23,414,wx,wy,23,'#fff0c5')
  const tx=80-26*lift,ty=451-99*lift
  limb(g,wx,wy,tx,ty,5,'#f3af53')
  oval(g,wx,wy,16,15,ink);oval(g,wx,wy,11,10,'#ffbe92')
  if(lift<.1){
   for(const offset of [-1,0,1]){
    limb(g,90,450+offset*14,104,450+offset*22,3,'#ffd24f')
   }
  }
  g.restore()
 }
 function danceGuest(beat){
  const {step,lift,sway}=dholStep(beat)
  g.save()
  g.translate(390-sway,586-lift)
  if(step===2)g.scale(-1,1)
  g.drawImage(poses[step%2],-198,girl?-368:-357,396,396)
  g.restore()
 }
 let origin=0
 function draw(now){
  if(!view.isConnected)return
  const ms=Math.max(0,now-origin)
  const beat=still?1.3:Math.floor(ms/40)*40*Math.PI/180
  g.clearRect(0,0,view.width,view.height);g.drawImage(base,0,0)
  g.save();g.scale(.5,.5)
  drummer(false,beat);drummer(true,beat+Math.PI)
  danceGuest(beat)
  g.restore()
  if(ms<3650&&!still)requestAnimationFrame(draw)
 }
 return ()=>{origin=performance.now();draw(origin)}
}

// Compose inside the cart's native 230 x 191 grid so the pose scales with it.
function boardCart(cart,person,bag,girl){
 const ctx=cart.getContext('2d')
 const front=document.createElement('canvas')
 front.width=cart.width;front.height=cart.height
 front.getContext('2d').drawImage(cart,0,0)
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(bag,163,63,32,60)
 const ink='#201621',skin='#ffc294',cloth=girl?'#ff837c':'#a3d6ff'
 function stroke(points,color,width){
  ctx.beginPath()
  for(const [x,y] of points)ctx.lineTo(x,y)
  ctx.lineJoin=ctx.lineCap='round'
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
 }
 function limb(points,color,width){
  stroke(points,ink,width+4);stroke(points,color,width)
 }
 // Bent knees above the footwell and hips resting on the front cushion.
 limb([[125,108],[98,108],[93,130]],girl?'#dd5757':'#292632',13)
 limb([[130,109],[104,109],[98,130]],girl?'#ff8076':'#484049',14)
 if(girl)stroke([[130,114],[108,114],[103,126]],'#ffbf95',2)
 limb([[117,84],[102,93],[83,86]],skin,6)
 ctx.save()
 ctx.translate(125,0);ctx.scale(-1,1)
 if(girl){
  ctx.drawImage(person,111,63,131,110,-30,34,60,50)
  ctx.drawImage(person,140,173,82,60,-17,83,38,28)
 }else{
  ctx.drawImage(person,3,3,85,88,-27,34,54,56)
  ctx.drawImage(person,19,91,53,57,-18,89,34,22)
 }
 ctx.restore()
 limb([[132,89],[119,101],[96,95]],skin,7)
 limb([[132,89],[126,95]],cloth,9)
 limb([[94,95],[92,94]],skin,9)
 // The white bonnet and side panel cover the shins.
 ctx.save()
 ctx.beginPath()
 ctx.moveTo(0,109);ctx.lineTo(80,109);ctx.lineTo(91,116)
 ctx.lineTo(106,135);ctx.lineTo(139,135);ctx.lineTo(139,191)
 ctx.lineTo(0,191);ctx.clip();ctx.drawImage(front,0,0);ctx.restore()
}

// Reuse the marigold arch, keeping the couple in the same coordinate system.
function weddingPortrait(){
 const arch=sprite('wedding'),ctx=arch.getContext('2d')
 ctx.clearRect(78,86,220,249)
 ctx.clearRect(0,306,367,42)
 const feet=ctx.getImageData(0,285,367,21)
 for(let i=0;i<feet.data.length;i+=4){
  const [r,g,b]=feet.data.subarray(i,i+3)
  if(b>g+10||b>r+10)feet.data[i+3]=0
 }
 ctx.putImageData(feet,0,285)
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(sprite('shubhamGroom'),23,91,225,225)
 ctx.drawImage(sprite('shilpaBride'),128,116,200,200)
 return arch
}

// Each glass pivots around its rim (the straw tip for the cooler).
function toastScene(host,order,guest,ready){
 const stage=document.createElement('canvas')
 stage.width=360;stage.height=300
 host.classList.add('toasting');host.append(stage)
 const c=stage.getContext('2d'),ink='#260e20'
 c.imageSmoothingEnabled=false
 const faces=[0,guest.girl?3:2,1].map((id,j)=>{
  const face=document.createElement('canvas'),g=face.getContext('2d')
  face.width=face.height=240
  g.drawImage(sheets[9],id%2*627,id>1?632:0,627,610,0,0,240,240)
  if(j===1&&guest.coat==='gold'){
   const img=g.getImageData(0,0,240,240),d=img.data
   for(let p=240*135*4;p<d.length;p+=4){
    if(d[p+1]>d[p]+10&&d[p+2]>d[p]+10){
     let v=d[p+1];d[p]=v*1.65;d[p+1]=v*.96;d[p+2]=v*.15
    }
   }
   g.putImageData(img,0,0)
  }
  return face
 })
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function line(points,w,color){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath()
  for(let p of points)c.lineTo(...p)
  c.stroke()
 }
 function glass(k){
  if(k===0){
   rect(-15,-2,30,32,ink);rect(-13,0,26,28,'#fff5d9')
   rect(-11,2,22,23,'#905036');rect(-11,10,22,15,'#f7850e')
   rect(-9,7,9,9,'#ffd782');rect(2,12,8,9,'#ffbf36')
   rect(-8,8,5,3,'white');rect(4,13,4,3,'white')
  }else if(k===1){
   rect(-2,16,5,24,'#fff7e9');rect(-11,39,23,3,'#ffd6ef')
   for(let y=0;y<20;y+=2){
    rect(-20+y,y,40-2*y,3,ink)
    rect(-18+y,y,36-2*y,2,y<5?'#ffe0e8':'#ff337c')
   }
   rect(-20,-1,40,3,'#ffefe7');rect(8,-7,8,8,'#d51c45');rect(10,-6,3,3,'white')
   rect(-10,6,6,2,'#ffb2c9')
  }else{
   line([[0,0],[5,1],[0,22]],4,'#fff6e2')
   rect(-14,12,28,39,ink);rect(-12,14,24,35,'#ecffdd')
   rect(-10,17,20,29,'#a3cd26');rect(-9,18,7,10,'#edffac')
   rect(2,31,7,9,'#ddff85');rect(-6,35,4,5,'#489328')
   rect(-18,7,13,14,'#579423');rect(-16,9,9,10,'#f7ffa7')
  }
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const clamp=v=>Math.max(0,Math.min(1,v))
 function draw(ms){
  c.clearRect(0,0,360,300)
  const people=faces.map((face,j)=>{
   const x=[58,180,302][j],w=j===1?144:134
   const y=238-w
   c.drawImage(face,x-w/2,y,w,w)
   return {x,y:y+w*[.50,.48,.51][j],mx:x+[7,guest.girl?-2:5,-3][j]}
  })
  rect(0,234,360,66,'#47152b');rect(0,235,360,33,'#8d3634')
  rect(0,237,360,3,'#eb8951');rect(0,266,360,4,'#ffab60')
  rect(0,272,360,3,'#230e20')
  people.forEach(({x,y,mx},j)=>{
   const t=ms-j*85,k=order[j],side=j===2?-1:1
   const raise=clamp((t-300)/480)-clamp((t-1930)/520)
   const sip=clamp((t-860)/350)-clamp((t-1580)/330)
   const base=[30,42,51][k]
   const gx=mx+side*(1-sip)*(12+raise*17)
   const gy=251-base+(y+7-(251-base))*raise-6*sip
   const angle=-side*sip*[.63,.47,.12][k]
   // Work in the tilted glass's coordinates so the fingers stay on the stem or rim.
   const reach=clamp(t/275)-clamp((t-2450)/260)
   const edge=[11,1,10][k],hold=[19,28,35][k]
   const cos=Math.cos(angle),sin=Math.sin(angle)
   const hx=gx+side*(edge+4)*cos-hold*sin,hy=gy+hold*cos+side*(edge+4)*sin
   const wx=hx+(x+side*34-hx)*(1-reach),wy=hy+(248-hy)*(1-reach)
   const skin='#ffc08d',shade='#dd845e'
   const cloth=['#f2b2b2',guest.coat==='gold'?'#dc9f20':'#006062','#69213e'][j]
   const sleeve=j===2||(j===1&&!guest.girl)
   const trim=j===2?'#fff4e2':'#ffdc85'
   const ex=x+side*(34+raise*6),ey=231-raise*6-sip*4
   const shoulder=[x+side*(j===1?32:29),j===1?206:209]
   c.lineCap=c.lineJoin='round'
   c.save()
   c.beginPath();c.rect(0,0,360,234);c.clip()
   if(reach>0){
    const arm=[shoulder,[ex,ey],[wx,wy]]
    line(arm,17,ink);line(arm,14,sleeve?cloth:skin)
    line([[shoulder[0]-side,shoulder[1]-4],shoulder],15,cloth)
   }
   c.restore()
   if(reach>0){
    c.save()
    c.beginPath();c.rect(0,0,360,234+reach*24);c.clip()
    const path=[[ex,ey],[wx,wy]]
    line(path,17,ink);line(path,13,sleeve?cloth:skin)
    const a=Math.atan2(wy-ey,wx-ex)
    c.translate(wx,wy);c.rotate(a)
    rect(-12,-6,4,12,trim)
    if(!sleeve)rect(-15,-6,2,12,'#d4873c')
    line([[-6,0],[0,0]],12,skin)
    c.restore()
   }
   c.save();c.translate(gx,gy);c.rotate(angle);glass(k);c.restore()
   if(reach>0){
    c.save()
    c.translate(Math.round(wx),Math.round(wy));c.rotate(angle);c.scale(side,1)
    // Thumb and curled fingers overlap the front of the glass.
    rect(-10,-5,17,10,ink);rect(-8,-7,13,14,ink)
    rect(-6,-9,9,4,ink);rect(-4,-7,6,3,skin)
    rect(-8,-3,13,6,skin);rect(-6,-5,10,10,skin)
    rect(-6,3,9,2,shade);rect(-8,-1,6,1,shade);rect(-7,1,5,1,shade)
    rect(-6,-4,6,2,'#ffe0b5')
    c.restore()
   }
  })
 }
 draw(0)
 if(reduce){ready();return}
 const start=performance.now()
 function frame(now){
  if(!stage.isConnected)return
  const ms=Math.floor((now-start)/55)*55
  draw(ms)
  if(ms<2890)requestAnimationFrame(frame)
  else ready()
 }
 requestAnimationFrame(frame)
}

// The hills stay fixed while the moon sets and the morning light rolls in.
function karjatSky(canvas){
 canvas.width=180;canvas.height=336
 const c=canvas.getContext('2d')
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 function disk(x,y,r,color){
  for(let j=-r;j<=r;j++){
   const a=Math.round(Math.sqrt(r*r-j*j))
   rect(x-a,y+j,2*a+1,1,color)
  }
 }
 const mix=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')'
 function face(x,y,day){
  const ink='#422445'
  for(let side of [-1,1]){
   const u=x+side*10
   rect(u-5,y+5,10,3,day?'#fa9365':'#f3bdad')
   if(day){rect(u-1,y-4,3,6,ink);rect(u,y-4,1,1,'white')}
   else {rect(u-3,y,7,2,ink);rect(u-4,y-2,2,2,ink);rect(u+3,y-2,2,2,ink)}
  }
  if(day){rect(x-3,y+5,7,2,ink);rect(x-4,y+3,2,2,ink);rect(x+3,y+3,2,2,ink)}
  else disk(x,y+6,2,ink)
 }
 return (p,time)=>{
  const dawn=Math.min(1,p*2),day=Math.max(0,2*p-1)
  const color=(a,b,d)=>p<.5?mix(a,b,dawn):mix(b,d,day)
  const sky=c.createLinearGradient(0,0,0,308)
  sky.addColorStop(0,color([21,18,66],[104,75,162],[52,151,250]))
  sky.addColorStop(.66,color([59,57,138],[250,136,153],[139,211,255]))
  sky.addColorStop(1,color([130,103,180],[255,215,135],[255,235,183]))
  c.fillStyle=sky;c.fillRect(0,0,180,336)
  c.globalAlpha=1-dawn
  for(let i=1;i<67;i++){
   const x=(i*79)%180,y=(i*i*17+i*43)%265
   rect(x,y,1,1,'#ffe7b8')
   if(i%5===0&&Math.sin(time*4+i)>-.5){rect(x-1,y,3,1,'white');rect(x,y-1,1,3,'white')}
  }
  const mx=81-27*dawn,my=156+106*dawn+Math.round(2*Math.sin(time*3))
  disk(mx,my,34,'#a6a5ec');disk(mx,my,32,'#ffe7a3');disk(mx-1,my-2,30,'#fff5d5')
  for(let [x,y,r] of [[-16,-16,5],[-7,-20,2],[18,13,4],[14,18,2]])disk(mx+x,my+y,r,'#f9e4ba')
  face(mx,my,false)
  c.globalAlpha=1
  const sy=Math.round(303-228*p)
  for(let i=0;i<12;i++){
   let a=i*Math.PI/6
   for(let j=29;j<36;j++)rect(89+j*Math.cos(a),sy+j*Math.sin(a)-1,3,3,'#ffdf74')
  }
  disk(90,sy,25,'#ff9b42');disk(90,sy-1,23,'#ffd655');disk(90,sy-3,21,'#ffe67b')
  face(90,sy,true)
  for(let x=0;x<180;x++){
   const h=234+Math.round(18*Math.sin(x/31-1.2)+6*Math.cos(x/9))
   const f=260+Math.round(12*Math.sin(x/24)+4*Math.cos(x/12))
   rect(x,h,1,336-h,color([44,40,99],[159,93,147],[99,168,157]))
   rect(x,f,1,336-f,color([31,28,75],[89,66,113],[66,142,90]))
   rect(x,289+5*Math.sin(x/20),1,56,color([21,20,58],[57,48,87],[112,179,60]))
  }
  for(let i=0;i<24;i++){
   const x=i*23%180,y=301+i*11%35
   rect(x,y,1,5,color([40,35,83],[85,67,100],[43,117,53]))
   if(i%3===0){rect(x-2,y,5,1,'#fff4d7');rect(x,y-2,1,5,'#fff4d7');rect(x,y,1,1,'#ff9452')}
  }
 }
}

// Keep the couple's faces while using the exact outfits from the wardrobe.
function partyDancer(outfit, person){
 const body=sprite(outfit)
 const ctx=body.getContext('2d')
 const dress=person==='shilpaDJ', silver=outfit==='silver'||outfit==='shiny'
 const dx=dress&&!silver?-10:0
 ctx.translate(dx,0)
 ctx.beginPath()
 const cut=dress?[[130,0],[272,0],[272,131],[242,138],[196,137],[144,145],[130,118]]:
 silver?[[158,0],[275,0],[275,148],[227,157],[177,150],[155,134],[161,99]]:
 [[130,0],[256,0],[256,140],[224,155],[182,155],[130,131]]
 for(const [x,y] of cut)ctx.lineTo(x,y)
 ctx.save()
 ctx.clip()
 ctx.clearRect(0,0,418,418)
 ctx.restore()
 ctx.translate(dress?219:silver?213:200,dress?141:158)
 ctx.scale(dress ? .68 : .62,dress ? .68 : .62)
 ctx.translate(-253,dress?-199:-213)
 const mask=dress?[[139,12],[344,12],[348,196],[337,214],[298,214],[284,204],[230,204],[211,215],[169,215],[161,173],[164,146],[135,124]]:
 [[140,10],[352,10],[349,146],[338,158],[313,178],[295,211],[193,214],[164,183],[163,142],[171,131],[135,114]]
 ctx.beginPath()
 for(const [x,y] of mask)ctx.lineTo(x,y)
 ctx.clip()
 ctx.drawImage(sprite(person),0,0)
 return body
}

// A two-foot landing between the left and right knee lifts.
function partyLanding(source,outfit,player){
 const pose=document.createElement('canvas')
 pose.width=pose.height=418
 const g=pose.getContext('2d')
 g.drawImage(source,0,0)
 function reflect(axis,points){
  g.save()
  g.beginPath()
  for(const [x,y] of points)g.lineTo(x,y)
  g.clip()
  g.clearRect(0,0,418,418)
  g.translate(axis*2,0)
  g.scale(-1,1)
  g.drawImage(source,0,0)
  g.restore()
 }
 if(outfit==='pyjamas'){
  reflect(220,[[130,125],[175,125],[191,146],[190,203],[198,203],[198,232],[130,232]])
  return pose
 }
 const axis={silver:225,black:215,shiny:196,dark:224}[outfit]
 const waist=outfit==='shiny'?236:outfit==='dark'?230:200
 reflect(axis,[[axis,waist],[418,waist],[418,418],[axis,418]])
 if(outfit==='shiny'){
  reflect(204,[[234,158],[249,141],[255,140],[255,75],[340,75],[340,236],[231,236]])
 }else if(outfit==='dark'){
  reflect(211,[[190,159],[167,146],[149,128],[146,74],[90,74],[90,230],[211,230],[211,192],[184,183]])
 }else{
  const d=axis-225
  if(player)g.clearRect(260+d,106,40,39)
  g.clearRect(274+d,70,60,60)
  g.clearRect(274+d,125,58,22)
  reflect(axis,[[248+d,149],[280+d,147],[280+d,140],[300+d,140],[350+d,135],[350+d,200],[254+d,200]])
 }
 return pose
}

function dholStep(beat){
 return {step:Math.round(beat/Math.PI)%4,lift:Math.round(9*Math.sin(beat/2)**2),sway:12*Math.cos(beat/2)}
}

// As at the dhol welcome, alternate a lifted knee with a landing, then switch sides.
function partySteps(view,outfit,offset,speed,arms=false){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const lift=document.createElement('canvas')
 lift.width=lift.height=418
 lift.getContext('2d').drawImage(view,0,0)
 const land=partyLanding(lift,outfit,offset===0)
 const g=view.getContext('2d')
 // The costume renderer clips to the face. Reset before painting whole poses.
 view.width=418
 g.imageSmoothingEnabled=false
 const pivot={silver:225,black:215,shiny:196,dark:224,pyjamas:220}[outfit]
 const waist=outfit==='shiny'?236:230
 // Keep both feet planted during the arm pumps.
 if(arms && outfit!=='pyjamas'){
  const ctx=lift.getContext('2d')
  ctx.clearRect(0,waist,418,418-waist)
  ctx.drawImage(land,0,waist,418,418-waist,0,waist,418,418-waist)
  // Finish both poses with the same continuous hem over the trouser line.
  const dark=outfit==='dark'
  const raised=land.getContext('2d')
  const shift=dark?13:-8
  const top=raised.getImageData(0,0,418,waist)
  raised.clearRect(0,0,418,waist)
  raised.putImageData(top,shift,0)
  for(const frame of [lift,land]){
   const pen=frame.getContext('2d')
   if(dark){
    // Centre the asymmetric one-arm pose, retaining the whole bent elbow.
    const single=frame===lift
    if(single){
     const shirt=pen.getImageData(0,0,418,waist)
     pen.clearRect(0,0,418,waist)
     pen.putImageData(shirt,9,0)
    }
    // Continue the shirt down over the trousers with a rounded pixel hem.
    const elbow=single?pen.getImageData(150,209,74,15):null
    pen.clearRect(130,209,165,21)
    for(let y=209;y<246;y++){
     const half=y<212?44:y<216?46:y<236?47:y<240?45:y<243?39:29
     pen.fillStyle='#100e13'
     pen.fillRect(224-half,y,half*2,1)
     if(y>=241)continue
     const inner=y<235?half-4:y<238?38:28
     pen.fillStyle=y<236?'#262426':'#211f21'
     pen.fillRect(224-inner,y,2*inner,1)
     pen.fillStyle='#19171b'
     pen.fillRect(224-inner,y,5,1)
     pen.fillRect(single?234:223,y,3,1)
    }
    pen.fillStyle='#555154'
    pen.fillRect(single?234:223,226,4,4)
    if(single)pen.putImageData(elbow,150,209)
    continue
   }
   const wide=frame===land
   const x=wide?146:153, y=231, width=wide?100:86
   pen.clearRect(x-36,y,36,21)
   pen.clearRect(x+width,y,32,21)
   pen.fillStyle='#130e13'
   pen.fillRect(x,y,width,16)
   pen.fillStyle='#bcb9ba'
   pen.fillRect(x+4,y,width-8,11)
   pen.fillStyle='#8c8789'
   pen.fillRect(x+width/2,y,3,13)
   pen.fillStyle='#fff'
   pen.fillRect(x+width/2-1,y+4,4,4)
  }
 }
 let phase=offset,previous=performance.now()
 function draw(now){
  if(!view.isConnected)return
  const elapsed=now-previous
  if(elapsed>=40){
   previous=now
   phase=(phase+Math.min(elapsed,100)/speed())%4
   const {step,sway,lift:height}=dholStep(phase*Math.PI)
   g.clearRect(0,0,418,418)
   g.save()
   if(outfit==='pyjamas'){
    // Crouch, spring up, tuck the knees at the apex, then absorb the landing.
    const t=(phase%2)/2
    const air=Math.max(0,1-((t-.5)/.32)**2)
    const bend=Math.round(18*air+17*Math.max(0,1-Math.abs(t-.91)*11)+13*Math.max(0,1-Math.abs(t-.09)*11))
    const rise=Math.round(65*air)
    g.fillStyle='rgba(39,5,56,.33)'
    g.beginPath()
    g.ellipse(209,357,73-28*air,8-3*air,0,0,Math.PI*2)
    g.fill()
    g.translate(209,357-rise)
    if(phase>=2)g.scale(-1,1)
    g.drawImage(land,0,waist,418,115,-pivot,-113+bend,418,115-bend)
    g.drawImage(air>0?land:lift,0,0,418,waist+1,-pivot,-343+bend,418,waist+1)
   }else if(arms){
    const feet=354
    const dip=Math.round(13*Math.cos(phase*Math.PI/2)**2)
    const pose=step%2?land:lift
    g.translate(209,357)
    // Lean the complete pose around its soles so the shirt and trousers stay joined.
    g.transform(step===2?-1:1,0,-sway*.006,1-dip/feet,0,0)
    g.drawImage(pose,-pivot,-feet)
   }else{
    g.translate(209-Math.round(sway),357-height)
    if(step===2)g.scale(-1,1)
    g.drawImage(step%2?land:lift,-pivot,-357)
   }
   g.restore()
  }
  requestAnimationFrame(draw)
 }
 requestAnimationFrame(draw)
}
