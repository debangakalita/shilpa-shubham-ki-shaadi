// Anchors on the original artwork in a common 256-unit coordinate system.
// Each row gives the supporting foot, hips, neck, elbows and lifted foot.
const stageAnchors={
 shilpaStage:[[122,249],[131,141],[131,93],[89,81],[176,134],[182,218]],
 shubhamStage:[[111,246],[135,159],[138,102],[94,99],[177,110],[170,221]],
 tealBoy:[[107,227],[135,165],[133,105],[103,126],[167,96],[161,194]],
 goldBoy:[[108,227],[126,165],[122,109],[93,119],[158,111],[156,193]],
 tealGirl:[[122,225],[144,144],[138,106],[102,136],[171,103],[181,191]],
 goldGirl:[[122,225],[140,144],[134,106],[99,136],[164,103],[175,191]]
}
function stageDancer(key){
 const art=sprite(key),[foot,hip,neck,left,right,toe]=stageAnchors[key]
 const scale=1.5,N=384,side=480
 const view=document.createElement('canvas')
 view.width=view.height=side
 const ctx=view.getContext('2d')
 ctx.drawImage(art,0,0,N,N)
 const pixels=new Uint32Array(ctx.getImageData(0,0,N,N).data.buffer)
 const frame=ctx.createImageData(N,N),out=new Uint32Array(frame.data.buffer)
 const {sin,cos,PI,max,min,round,hypot}=Math
 const smooth=v=>{v=min(1,max(0,v));return v*v*(3-2*v)}
 const dress=key==='shilpaStage'||key.endsWith('Girl')
 const compact=key.endsWith('Boy')||key.endsWith('Girl')
 // Cache the influence of each joint. Sample the intact sprite once per pixel,
 // including at the joints, so there are no cut seams or replacement clothes.
 const stride=6,cols=N/stride+1
 const grid=new Float32Array(cols*cols*2),weights=new Float32Array(cols*cols*7)
 for(let j=0,p=0;j<=N;j+=stride)for(let i=0;i<=N;i+=stride,p+=7){
  const x=i/scale,y=j/scale
  const torso=smooth((foot[1]-y-10)/(foot[1]-hip[1]-10))
  const shoulders=smooth((hip[1]-y)/(hip[1]-neck[1]))
  const head=smooth((neck[1]+10-y)/22)
  const distance=hypot(x-neck[0],y-neck[1]+(compact?30:42))
  const outside=smooth((distance-(compact?30:40))/14)
  weights[p]=torso*(1-shoulders)
  weights[p+1]=shoulders
  weights[p+2]=head*smooth(((compact?56:69)-distance)/22)
  weights[p+3]=outside*smooth((y-left[1]+65)/30)*smooth((left[0]+12-x)/24)*smooth((left[1]+44-y)/28)
  weights[p+4]=outside*smooth((y-right[1]+68)/30)*smooth((x-right[0]+14)/25)*smooth((right[1]+44-y)/28)
  weights[p+5]=smooth((x-foot[0]-9)/(toe[0]-foot[0]-9))*smooth((y-hip[1])/(toe[1]-hip[1]))
  weights[p+6]=dress?smooth((y-hip[1])/56)*smooth(Math.abs(x-foot[0])/54):0

 }
 function paint(t,move,u){
  const power=smooth(u*6)*smooth((1-u)*6)
  const hipPop=move===0?power:0,hop=move===1?power:0,turn=move===2?power:0
  const beat=t*2*PI/.98
  const roll=sin(beat),sway=sin(beat-.58)
  const f=(u*3)%1
  const air=max(0,1-((f-.5)/.32)**2)*hop
  const dip=hop*(max(0,1-Math.abs(f-.1)*11)+max(0,1-Math.abs(f-.9)*11))
  const a=2*PI*smooth(u)
  const arc=sin(a)*turn
  const rise=air*19+turn*6*sin(a)**2
  const bounce=1.6*sin(beat*2)+dip*5-air*2
  const hips=roll*(2+8*hipPop)+arc*5
  const chest=sway*(2-6*hipPop)-arc*5
  const nod=.035*sin(beat-.8)+.055*hipPop*sway-.08*arc
  const l=.07*roll+.18*hipPop*sway+.24*hop*cos(6*PI*u)-.13*arc
  const r=-.085*sway+.18*hipPop*roll-.26*hop*cos(6*PI*u)-.14*arc
  const kick=2*sin(beat-.4)+air*8+turn*6
  const flare=turn*9+hipPop*3*sin(beat-.9)
  // Joint rotations sampled on a small grid, interpolated at full pixel resolution.
  for(let j=0,q=0;j<=N;j+=stride)for(let i=0;i<=N;i+=stride){
   const x=i/scale,y=j/scale,p=q/2*7
   const wh=weights[p],wc=weights[p+1],wn=weights[p+2]*nod
   const wl=weights[p+3]*l,wr=weights[p+4]*r
   const hem=weights[p+6],free=weights[p+5]
   const dx=wh*hips+wc*chest-wn*(y-neck[1]+12)-wl*(y-left[1])-wr*(y-right[1])+hem*flare*(x-foot[0])/65+free*air*3
   const dy=(wh+wc)*bounce+wn*(x-neck[0])+wl*(x-left[0])+wr*(x-right[0])-free*kick-hem*turn*3
   grid[q++]=i-dx*scale;grid[q++]=j-dy*scale
  }
  for(let j=0,n=0;j<N;j++){
   let q=Math.floor(j/stride)*cols*2
   const v=(j%stride)/stride
   for(let i=0;i<N;i+=stride,q+=2){
    let x=grid[q]*(1-v)+grid[q+cols*2]*v,y=grid[q+1]*(1-v)+grid[q+cols*2+1]*v
    const dx=(grid[q+2]*(1-v)+grid[q+cols*2+2]*v-x)/stride
    const dy=(grid[q+3]*(1-v)+grid[q+cols*2+3]*v-y)/stride
    for(let k=0;k<stride;k++,x+=dx,y+=dy){
     const X=round(x),Y=round(y)
     out[n++]=X<0||X>=N||Y<0||Y>=N?0:pixels[Y*N+X]
    }
   }
  }
  ctx.clearRect(0,0,side,side)
  ctx.fillStyle='#55203d45';ctx.beginPath()
  ctx.ellipse(240,48+foot[1]*scale,scale*(35-air*10),5,0,0,2*PI);ctx.fill()
  // Trace the turn with a ring of stage lights, passing behind and in front.
  function lights(front){
   if(turn<=0)return
   for(let k=0;k<18;k++){
    const theta=a*2-k*.16
    if((sin(theta)>0)!==front)continue
    const x=round(240+cos(theta)*128),y=round(48+hip[1]*scale+sin(theta)*28+k*2)
    ctx.globalAlpha=turn*(1-k/19)
    ctx.fillStyle=k%3?'#ffdf93':'#fff9e5'
    ctx.fillRect(x-3,y-3,6,6)
    if(k%4===0){ctx.fillRect(x-7,y-1,14,2);ctx.fillRect(x-1,y-7,2,14)}
   }
   ctx.globalAlpha=1
  }
  sheetCtx.putImageData(frame,0,0)
  lights(false)
  ctx.save()
  ctx.translate(240+round(arc*15),48+foot[1]*scale-round(rise*scale))
  ctx.rotate(.12*arc)
  ctx.drawImage(sheet,-N/2,-foot[1]*scale)
  ctx.restore()
  lights(true)
 }
 const sheet=document.createElement('canvas');sheet.width=sheet.height=N
 const sheetCtx=sheet.getContext('2d')
 return {view,paint}
}
function performSangeet(set,guest){
 const keys=['shilpaStage',guest.coat+(guest.girl?'Girl':'Boy'),'shubhamStage']
 const group=keys.map(stageDancer)
 group.forEach(({view},i)=>{
  const w=[39,41*1.28,42][i]
  const shift=w*(stageAnchors[keys[i]][0][1]/256-.5)
  at(view,[17,50,82][i],0,w*1.25)
  view.style.top='calc('+(i===1?58:55)+'% - min('+shift+'cqw,'+shift*.56+'cqh))'
 })
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 let start=performance.now(),last=-100
 function frame(now){
  if(!set.isConnected)return
  if(now-last>=40){
   last=now
   group.forEach(({paint},i)=>{
    const delay=[56,0,90][i]
    const u=Math.max(0,Math.min(1,(now-start-delay)/1470))
    paint(still?0:(now-delay)/1000,Number(set.dataset.move),u)
   })
  }
  if(!still)requestAnimationFrame(frame)
 }
 frame(start)
 return ()=>{start=performance.now()}
}
