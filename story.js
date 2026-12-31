const $=s=>document.querySelector(s), scene=$('#scene'),world=$('#world')
const guest={girl:false,cab:false,coat:'teal',wedding:'ivory',party:'black'}
const titles=['New message','Invitation','Play as','Tickets','Road to Karjat','Dhol welcome','First buggy','Sangeet outfit','Sangeet','The bar','Midnight snack','Wedding outfit','Shaadi','Party outfit','Afterparty','Goodbye','A letter','Gift']
const media={welcome:'',sangeet:'',wedding:'varmala.mp4',party:'',photo:'wedding-family.webp'}
let current=0,seq=0,locked=false,tempo=0,music=true,audio,effects
const palettes={night:'#28236a,#6862b9',sunset:'#5644b9,#ffa2bc',dusk:'#658bf6,#e0ceff',party:'#28105e,#ab39d4',dawn:'#9581ff,#ffd3aa'}
function at(el,x,y,w,cls='',parent=scene){
 el.className='at '+cls;el.style.left=x+'%';el.style.top=y+'%';el.style.width='min('+w+'cqw,'+w*.56+'cqh)';parent.append(el);return el
}
function art(name,x,y,w,cls='',tint,parent){return at(sprite(name,tint),x,y,w,cls,parent)}
function label(t,y,small=false,w=96){let el=at(document.createElement(small?'p':'h1'),50,y,w);el.textContent=t;return el}
function tap(t,fn=next,x=50,y=82,w=55,cls='cta'){
 let el=at(document.createElement('button'),x,y,w,cls);el.textContent=t;el.onclick=()=>{if(!locked){chime();fn()}};return el
}
function timed(ms,fn){let id=seq;setTimeout(()=>{if(seq===id)fn()},ms)}
function next(){go(current+1)}
function backdrop(key,ground=true){
 world.replaceChildren();world.style.background=""
 $('#game').style.setProperty('--sky','linear-gradient('+(palettes[key]||'#3396fa,#9cdbff')+')')
 for(let i=0;i<4;i++){
 let cloud=art('cloud',[10,88,5,91][i],[13,10,66,74][i],i%2?17:13,'drift',null,world)
 cloud.style.animationDelay=-i*3+'s';if(key)cloud.style.opacity=.32
 let h=art('heart',[85,11,9,88][i],[22,37,77,60][i],4.6,'spark',null,world);h.style.animationDelay=-i*.5+'s'
 }
 if(ground){let a=art('grass',50,94,100,'',null,world);a.style.cssText='width:101%;height:12%;left:50%;top:94%';let b=document.createElement('div');b.style.cssText='position:absolute;inset:99% 0 0;background:#64a227';world.append(b)}
 if(key)for(let i=0;i<12;i++){let star=at(document.createElement('span'),(i*27+7)%100,8+(i*19)%70,3,'spark',world);star.textContent='+';star.style.animationDelay=-i*.3+'s'}
}
// Numeric entries identify sprite sheets. Each scene waits only for its own art.
const assets=[
 [],[],[],['ticket.svg','BOM.svg','NMI.svg'],[1,4],[1,6],[1,4],
 [1,4,5],[4,5,7,8],[9,'bar.webp'],[2],[2,4,5],[3,7],[3,4,5],
 [4,5,7],[1,4],[media.photo],[4]
]
const images=new Map()
function readyImage(key,priority='low'){
 const previous=images.get(key)
 if(previous){
  if(priority==='high')previous.image.fetchPriority='high'
  return previous.ready
 }
 const sheet=typeof key==='number'
 const image=new Image()
 image.fetchPriority=priority
 image.src=sheet?sheetNames[key]+'.webp':key
 const ready=image.decode().then(()=>{
  if(sheet)sheets[key]=image
 }).catch(error=>{images.delete(key);throw error})
 images.set(key,{image,ready})
 return ready
}
function warm(keys){
 for(const key of keys)readyImage(key).catch(()=>{})
}
let navigation=0
async function go(n){
 if(n<0||n>=screens.length)return
 const token=++navigation
 seq++
 locked=true
 $('#loading')?.remove()
 const notice=document.createElement('button')
 notice.id='loading'
 notice.disabled=true
 notice.textContent='Loading…'
 const timer=setTimeout(()=>{if(token===navigation)$('#game').append(notice)},300)
 try{
  await Promise.all([0,...assets[n]].map(k=>readyImage(k,'high')))
 }catch{
  clearTimeout(timer)
  if(token!==navigation)return
  notice.textContent='Tap to retry'
  notice.disabled=false
  notice.onclick=()=>go(n)
  $('#game').append(notice)
  return
 }
 clearTimeout(timer)
 notice.remove()
 if(token!==navigation)return
 requestAnimationFrame(()=>{
  if(token!==navigation)return
  warm(assets[n+1]||[])
  if(n===1||n===2)warm([1,4])
  if(n===9)warm(['sangeet-1.webp','5971.jpg','sangeet-selfie.webp'])
  if(n===12)warm(['varmala.jpg'])
  if(n===14)warm(['afterparty.webp',media.photo])
 })
 scene.querySelector("video")?.pause()
 stopNightSound()
 locked=false;current=n;tempo=0
 scene.replaceChildren();scene.style.animation='none';void scene.offsetWidth;scene.style.animation=''
 backdrop(n===17?'sunset':n===14?'party':n===13?'night':n===11?null:n===10?'night':n===9||n===8?'sunset':n===7?'dusk':null,n!==3&&n!==4)
 try{sessionStorage.setItem("karjatGuest",JSON.stringify(guest))}catch{};screens[n]();syncMusic();location.hash='screen-'+(n+1)
}
function burst(count=22){
 for(let i=0;i<count;i++){
 let h=sprite('heart');h.className='fall';h.style.left=Math.random()*95+'%';h.style.width=(3+Math.random()*4)+'%';h.style.animationDelay=Math.random()*.8+'s';scene.append(h);timed(3000,()=>h.remove())
 }}
function memory(k){
 if(!media[k])return
 let b=tap('Play memory',()=>{let vid=document.createElement('video');vid.muted=!music;vid.controls=true;vid.src=media[k];vid.playsInline=true;at(vid,50,45,95);let close=tap('Close',()=>{vid.pause();vid.remove();close.remove();syncVolume()},50,81,60);vid.play()},50,k==='sangeet'?29:70,58)
}
function choose(a,b,fn){tap(a,()=>fn(0),28,73,35);tap(b,()=>fn(1),72,73,35)}
function wardrobe(title,kind,a,b){
 label(title,20)
 if(!guest.girl)art(kind,50,46,89)
 else {
 let panel=at(document.createElement('div'),50,46,86,'panel');panel.style.cssText+=';height:31%;background:#fff1d4'
 let names=kind==='partyWear'?['silver','black']:['tealDress','goldDress']
 names.forEach((k,i)=>art(k,28+i*44,46,44,'',kind==='weddingWear'?(i?'rose':'ivory'):null))
 }
 choose(a,b,i=>{
 guest[{coats:'coat',partyWear:'party',weddingWear:'wedding'}[kind]]=[a,b][i].toLowerCase()
 locked=true;scene.replaceChildren()
 let wearing=kind==='coats'?guest.coat+(guest.girl?'Girl':'Boy'):kind==='partyWear'?(guest.girl?guest.party:guest.party==='black'?'dark':'shiny'):(guest.wedding==='ivory'?'teal':'gold')+(guest.girl?'Girl':'Boy')
 label('All set!',20);art(wearing,50,48,73,'bob',kind==='weddingWear'?guest.wedding:null)
 burst(9);timed(1250,next)
 })
}
function perform(el,txt,then,delay=1800){
 locked=true;el.textContent=txt;burst();timed(delay,then)
}
function person(x,y,w,cls){
 let female=guest.girl
 return art(guest.coat+(female?'Girl':'Boy'),x,y,w*1.28,cls)
}
let nightSound
function stopNightSound(){
 if(nightSound?.source)nightSound.source.stop()
 nightSound=null
}
async function playNightSound(file){
 stopNightSound()
 if(!audio||!music)return
 const cue=nightSound={}
 try{
  const response=await fetch(file)
  if(!response.ok)throw Error(response.status)
  const buffer=await audio.decodeAudioData(await response.arrayBuffer())
  if(nightSound!==cue||!music)return
  const source=cue.source=audio.createBufferSource(),gain=audio.createGain()
  source.buffer=buffer
  gain.gain.value=.58
  source.connect(gain).connect(effects)
  source.start()
 }catch(error){console.warn('Could not play',file,error)}
}
function sleepUntilShaadi(){
 playNightSound('sleep.wav')
 if(audio&&music)loadTrack(tracks[2]).catch(()=>{})
 locked=true
 scene.replaceChildren()
 const sky=document.createElement('canvas')
 sky.className='karjatSky'
 sky.setAttribute('aria-hidden','true')
 scene.append(sky)
 const paint=karjatSky(sky)
 for(const [x,y] of [[14,30],[85,63],[87,13],[11,69]])art('cloud',x,y,16,'drift')
 const sleep=label('Zzz',30)
 sleep.classList.add('zzz')
 sleep.setAttribute('aria-label','Sleeping')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const start=performance.now()
 function animate(now){
  if(!sky.isConnected)return
  const elapsed=now-start
  const t=Math.max(0,Math.min(1,(elapsed-2400)/2400))
  const progress=reduced?+(t>=.5):t*t*(3-2*t)
  paint(progress,reduced?0:elapsed/1000)
  sleep.style.opacity=Math.max(0,1-progress*5)
  if(t<1)requestAnimationFrame(animate)
  else{
   sleep.remove()
   const card=at(document.createElement('article'),50,49,80,'dayCard')
   card.innerHTML='<p>DAY 2</p><h1>Shaadi Day!</h1>'
   for(const x of [22,78])art('heart',x,32,6,'spark',null,card)
   locked=false
   stopNightSound()
   syncMusic()
   tap('Get ready',next,50,73,58)
   chime()
  }
 }
 animate(start)
}
const screens=[
 function message(){
 label('1 new message\nfrom Shilpa',25)
 let b=tap('',next,50,50,49,'bob');b.setAttribute('aria-label','Open message from Shilpa');b.append(sprite('envelope','honey'))
 tap('Open',next,50,76,42)
 },
 function invitation(){
 world.replaceChildren()
 let card=document.createElement('article')
 card.className='invite'
 card.innerHTML='<div class="ring" aria-hidden="true">✨ 💍 ✨</div><p class="prelude">Together with our families,<br>we invite you to celebrate<br>our wedding</p><h1>Shilpa<span>&amp;</span>Shubham</h1><div class="rosette" aria-hidden="true">🌸</div><p class="venue">Stone Water Resort<br><small>Karjat, Maharashtra</small></p>'
 scene.append(card)
 for(let edge of ['top','bottom']){
  let garland=document.createElement('canvas')
  garland.width=180;garland.height=48;garland.className=edge
  let ctx=garland.getContext('2d')
  function dot(x,y,r,c){ctx.fillStyle=c;for(let v=-r;v<=r;v++){let k=Math.round(Math.sqrt(r*r-v*v));ctx.fillRect(x-k,y+v,k*2+1,1)}}
  function bloom(x,y,r,pink){
   dot(x,y,r,pink?'#a0294a':'#b74a12')
   for(let [a,b] of [[0,-1],[1,0],[0,1],[-1,0]])dot(x+a*Math.floor(r/2),y+b*Math.floor(r/2),Math.ceil(r/2),pink?'#f06678':'#ff991c')
   dot(x,y,Math.floor(r/2),pink?'#ffbd7a':'#ffd349');dot(x-1,y-1,1,'#fff1ac')
  }
  for(let x=0;x<180;x+=2){
   let y=6+Math.round(10*Math.abs(Math.sin(x*Math.PI/90)))
   dot(x,y,3,'#27654c');dot(x,y-1,2,'#589341')
   if(x%10===0)dot(x,y+4,2,'#659b45')
  }
  for(let x=0;x<=180;x+=10)bloom(x,5+Math.round(10*Math.abs(Math.sin(x*Math.PI/90))),x%30?4:6,x%30===0)
  for(let x of [11,21,32,148,159,169]){
   let n=edge==='bottom'?5:Math.abs(x-90)>75?4:Math.abs(x-90)>60?7:5
   for(let j=0;j<n;j++)dot(x,18+j*3,1,'#c68d23')
   bloom(x,18+n*3,4,x===21||x===159)
  }
  card.append(garland)
 }
 tap('Accept invitation',next,50,82,74,'cta accept')
 },
 function avatar(){
 label('Play as',21)
 ;['boy','girl'].forEach((k,i)=>{let b=tap('',()=>{guest.girl=!!i;next()},28+i*44,46,i?29:27,'bob');b.setAttribute('aria-label','Choose '+k);b.append(sprite(k))})
 choose('Boy','Girl',i=>{guest.girl=!!i;next()})
 },
 function tickets(){
 ;['Mumbai','Navi Mumbai'].forEach((city,i)=>{
 let y=i?61:39
 let ticket=tap('Bengaluru\nto '+city,()=>{guest.cab=!!i;locked=true;let s=at(document.createElement('div'),50,y,58,'stamp');s.textContent='CONFIRMED';timed(700,next)},50,y,88,'ticket')
 let code=i?'NMI':'BOM'
 let stub=document.createElement('span')
 stub.className='stub'
 stub.setAttribute('aria-hidden','true')
 stub.innerHTML='<img alt="" src="'+code+'.svg">BLR-'+code
 ticket.append(stub)
 })
 },
 function journey(){
 label('Off to Karjat!',18);art('route',50,41,57)
 const rideDuration=animateRoad(guest.cab)
 label(guest.cab?"From Navi Mumbai":"From Mumbai",54,true)
 timed(rideDuration,next)
 },
 function welcome(){
 label('Welcome to\nStone Water',18)
 let group=art('welcome',50,0,89,'stage')
 group.style.top='auto'
 group.style.bottom='1.5%'
 group.style.translate='-50% 0'
 memory('welcome')
 let startWelcome=welcomePlayers(group,guest.girl)
 let b=tap('Tap a dhol',()=>{locked=true;b.textContent='Dhol time!';startWelcome();drum();timed(3900,next)},50,43,55)
 group.onclick=()=>b.click()
 },
 function buggy(){
 label('Your buggy\nis here!',18)
 const ride=document.createElement('div')
 ride.className='pickup'
 scene.append(ride)
 const passenger=sprite(guest.girl?'guest':'boy')
 passenger.className=guest.girl?'traveller girl':'traveller'
 const bag=sprite('suitcase'),cart=sprite('buggy')
 bag.className='luggage';cart.className='cart'
 ride.append(passenger,bag,cart)
 let b=tap('Hop in',()=>{
  locked=true;b.textContent='To the room!'
  boardCart(cart,passenger,bag,guest.girl)
  passenger.remove();bag.remove()
  ride.classList.add('departing')
  timed(2300,next)
 },50,43,55)
 },
 ()=>wardrobe('Sangeet time','coats','Teal','Gold'),
 function sangeet(){
  world.replaceChildren()
  const set=document.createElement('div')
  set.className='sangeet'
  set.innerHTML='<div class="beams"></div><div class="boards"></div>'
  scene.append(set)
  const bulbs=document.createElement('canvas')
  bulbs.width=180;bulbs.height=300;set.append(bulbs)
  const ctx=bulbs.getContext('2d')
  function dot(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  for(let i=0;i<68;i++){
   let x=(i*79)%180,y=8+(i*i*7+i*17)%149
   dot(x,y,1,1,'#ffefdba8')
   if(i%7===0){dot(x-1,y,3,1,'#fff9ca');dot(x,y-1,1,3,'#fff9ca')}
  }
  for(let x=0;x<180;x++){
   let y=Math.floor(21+10*Math.sin(Math.PI*(x%60)/60))
   dot(x,y,1,1,'#3c1548')
   if(x%6===0){
    dot(x-1,y+1,3,3,'#ff994d');dot(x,y+1,1,2,'#fffdd2')
    if(x%30===0){dot(x,y,1,7,'#ffbd55');dot(x-2,y+6,5,4,'#fc8643');dot(x-1,y+6,3,4,'#fff8a4');dot(x,y+10,1,2,'#ffa84b')}
   }
  }
  for(let x=3;x<180;x+=9){dot(x,184,4,3,'#f78638');dot(x+1,184,2,2,'#fff7b3')}
  label('Sangeet',20).classList.add('showTitle')
  const beginDance=performSangeet(set,guest)
  const moves=['Thumka','Bhangra','Spin'],done=new Set()
  const status=label('Pick a dance move!',68,true)
  let finish
  function showBar(){
   if(!finish)finish=tap('To the bar',next,50,90,63)
  }
  timed(5000,()=>{if(!set.dataset.busy)showBar()})
  moves.forEach((name,i)=>{
   const btn=tap(name,()=>{
    if(set.dataset.busy)return
    set.dataset.busy='yes'
    set.dataset.move=String(i)
    beginDance()
    btn.classList.add('playing')
    status.textContent=['A little more hip!','Balle balle!','Round we go!'][i]
    for(let j=0;j<6;j++)tone(j%2?156:78,j*.245,.15,'triangle',.14)
    timed(1560,()=>{
     delete set.dataset.move;delete set.dataset.busy
     btn.classList.remove('playing')
     if(!done.has(i)){
      done.add(i);if(done.size===3)burst(18)
      btn.append(sprite('heart'));btn.setAttribute('aria-label',name+' completed, replay')
     }
     status.textContent=done.size+' of 3 moves'
     showBar()
    })
   },[18,50,82][i],78,28,'cta move')
  })
  if(media.sangeet)memory('sangeet')
 },
 function bar(){
  world.replaceChildren()
  world.style.background='linear-gradient(#210f32,#490f32 39%,#32011f 70%,#220f38)'
  const title=label('The bar',15)
  title.classList.add('showTitle')
  const counter=document.createElement('div')
  counter.className='counter'
  scene.append(counter)
  const prompt=label('Pick your drink',76,true)
  const drinks=['Whisky','Martini','Mocktail']
  const buttons=drinks.map((drink,i)=>{
   const btn=tap(drink,()=>{
    buttons.forEach(b=>b.remove())
    counter.replaceChildren()
    const others=[0,1,2].filter(k=>k!==i)
    const order=[others[0],i,others[1]]
    title.textContent='Cheers!'
    prompt.textContent='To Shilpa & Shubham!'
    counter.setAttribute('role','img')
    counter.setAttribute('aria-label','Shilpa with '+drinks[order[0]]+', you with '+drink+' and Shubham with '+drinks[order[2]]+' raise your glasses and sip.')
    tone(1318,.8,.25,'sine',.06)
    tone(1760,.91,.25,'sine',.04)
    toastScene(counter,order,guest,()=>{
     burst(7)
     prompt.textContent=drink+' for the win!'
     const photo=tap('Take pics',instantCamera,50,86,60)
     photo.focus({preventScroll:true})
    })
   },[18,50,82][i],86,28,'cta move')
   const hot=document.createElement('button')
   hot.tabIndex=-1;hot.setAttribute('aria-label','Choose '+drink)
   hot.style.left=(i*100/3)+'%'
   hot.onclick=()=>btn.click()
   counter.append(hot)
   return btn
  })
  function instantCamera(){
   scene.replaceChildren()
   label('Say cheese!',16).classList.add('showTitle')
   const camera=at(document.createElement('div'),50,46,63,'instant')
   camera.setAttribute('role','img')
   camera.setAttribute('aria-label','Polaroid printing a photo')
   camera.innerHTML=`<svg aria-hidden="true" viewBox="0 0 80 68" shape-rendering="crispEdges">
    <path fill="#190e26" d="M6 8h6V4h5V2h42v2h5v4h9v3h3v47h-3v4H7v-4H4V11h2z"/>
    <path fill="#ffecc6" d="M8 12h8V7h44v5h12v30H8z"/>
    <path fill="#fffdf0" d="M8 12h8V7h44v3H19v5H8z"/>
    <path fill="#d59979" d="M68 12h4v30H8v-4h60z"/>
    <path fill="#3a2942" d="M8 42h64v15H8z"/>
    <path fill="#684662" d="M8 42h64v3H8z"/>
    <path fill="#110b23" d="M13 49h54v5H13zM12 17h13v10H12zM57 15h11v10H57z"/>
    <path fill="#91cfdf" d="M59 17h6v5h-6z"/>
    <path fill="#fff" d="M14 19h9v5h-9zM59 17h3v2h-3z"/>
    <path fill="#ff4866" d="M34 32h4v10h-4z"/><path fill="#ffbf37" d="M38 32h4v10h-4z"/><path fill="#39c8b4" d="M42 32h4v10h-4z"/>
    <circle fill="#24162e" cx="40" cy="24" r="14"/><circle fill="#795573" cx="40" cy="24" r="11"/>
    <circle fill="#10112b" cx="40" cy="24" r="9"/><circle fill="#315489" cx="40" cy="24" r="6"/>
    <path fill="#fff" d="M36 19h4v4h-4z"/><path fill="#9bd7ff" d="M42 26h2v2h-2z"/>
    <circle fill="#451534" cx="18" cy="33" r="5"/><circle class="shutterDot" fill="#fe4763" cx="18" cy="33" r="4"/>
    <path fill="#ff6882" d="M58 30h3v2h2v-2h3v5h-2v2h-4v-2h-2z"/>
   </svg>`
   const print=new Image()
   print.src='sangeet-1.webp';print.alt=''
   locked=true
   timed(500,()=>{
    tone(150,.02,.05,'triangle',.1)
    tone(650,.12,.08,'square',.03)
    const flash=document.createElement('div')
    flash.className='shutter';scene.append(flash)
    print.className='instantPrint';camera.append(print)
    timed(1150,()=>{locked=false;showAlbum()})
   })
  }
  function showAlbum(){
   scene.replaceChildren()
   const memories=[
    ['sangeet-1.webp','Shilpa and Shubham holding hands'],
    ['5971.mp4','Shilpa and Shubham dancing together'],
    ['5987.mp4','Shilpa twirling with friends on stage'],
    ['5988.mp4','The group dances in sync'],
    ['sangeet-2.webp','Applause for the couple'],
    ['6585.mp4','Dancing with the dupatta'],
    ['sangeet-group.webp','Friends together on the dance floor'],
    ['2168.mp4','Phone lights in the crowd'],
    ['sangeet-selfie.webp','Four friends smiling for a selfie under red lights']
   ]
   let index=0
   label('Sangeet snaps',13)
   const frame=document.createElement('figure')
   frame.className='snap'
   scene.append(frame)
   function show(i){
    frame.querySelector('video')?.pause()
    index=(i+memories.length)%memories.length
    const [src,description]=memories[index]
    warm([1,-1,2].map(offset=>memories[(index+offset+memories.length)%memories.length][0].replace('.mp4','.jpg')))
    const clip=src.endsWith('.mp4')
    const item=clip?document.createElement('video'):new Image()
    const count=document.createElement('figcaption')
    if(clip){
     item.controls=true
     item.playsInline=true
     item.muted=!music
     item.setAttribute('aria-label',description)
     item.poster=src.replace('.mp4','.jpg')
    }else item.alt=description
    frame.className='snap '+(clip?(src==='2168.mp4'?'wide':'vertical'):'still')
    item.src=src
    count.textContent=(clip?'Clip ':'Photo ')+(index+1)+' / '+memories.length
    frame.replaceChildren(item,count)
    syncVolume()
    frame.style.rotate=clip?'0deg':index?'1.5deg':'-1.5deg'
    if(clip)item.play().catch(()=>{})
   }
   show(0)
   for(const dir of [-1,1]){
    const btn=tap(dir<0?'<':'>',()=>show(index+dir),dir<0?12:88,87,13,'cta')
    btn.setAttribute('aria-label',dir<0?'Previous memory':'Next memory')
   }
   let start
   frame.ontouchstart=e=>start=e.touches[0].clientX
   frame.ontouchend=e=>{
    const dx=e.changedTouches[0].clientX-start
    if(Math.abs(dx)>40)show(index+(dx<0?1:-1))
   }
   tap('Get Maggi',next,50,87,47)
   frame.classList.add('develop')
  }
 },
 function maggi(){playNightSound('noodles.wav');label('Midnight\nsnack',19);art('noodles',50,50,66,'bob');tap('Back to bed',sleepUntilShaadi)},
 ()=>wardrobe('Shaadi time','weddingWear','Ivory','Rose'),
 function ceremony(){
 label('Shilpa &\nShubham',16)
 const group=at(weddingPortrait(),50,0,91)
 group.style.top='auto'
 group.style.bottom='2.5%'
 group.style.translate='-50% 0'
 const button=tap('Shower petals',()=>{
  button.remove()
  const clip=document.createElement('video')
  clip.playsInline=true
  clip.muted=true
  clip.preload='auto'
  clip.poster='varmala.jpg'
  clip.src=media.wedding
  clip.setAttribute('aria-label','Shilpa and Shubham exchanging garlands and raising their hands')
  for(let i=0;i<32;i++){
   const petal=document.createElement('span')
   petal.className='rosePetal'
   petal.style.left=(3+94*Math.random())+'%'
   petal.style.animationDelay=Math.random()*.55+'s'
   petal.style.animationDuration=(1.55+Math.random()*.5)+'s'
   petal.onanimationend=()=>petal.remove()
   scene.append(petal)
  }
  timed(2050,()=>{
   group.style.display='none'
   const frame=document.createElement('figure')
   frame.className='snap varmala'
   const caption=document.createElement('figcaption')
   caption.textContent='The moment'
   frame.append(clip,caption)
   scene.append(frame)
   tap('Get ready for the final party',next,50,82,88,'cta finalParty')
   function play(){
    clip.muted=!music
    clip.play().catch(()=>{
     if(!frame.isConnected)return
     clip.muted=true
     clip.play().catch(()=>{clip.controls=true})
    })
   }
   clip.onended=()=>{
    const replay=document.createElement('button')
    replay.textContent='Replay'
    replay.onclick=()=>{clip.currentTime=0;play()}
    caption.replaceChildren(replay)
   }
   clip.onpause=()=>{if(!clip.ended)clip.controls=true}
   clip.onplaying=()=>{clip.controls=false;caption.textContent='The moment'}
   play()
  })
 },50,43,77)
 },
 ()=>wardrobe('Afterparty fit','partyWear','Silver','Black'),
 function techno(){
 function nightPhoto(){
  scene.replaceChildren()
  backdrop('night')
  label("Afterparty's afterparty",12,true).style.fontSize='min(4.2cqw,2.1cqh)'
  const frame=document.createElement('figure')
  frame.className='snap nightPhoto'
  const photo=new Image()
  photo.alt='Shilpa and Shubham in casual clothes under the palm trees at night'
  photo.src='afterparty.webp'
  const caption=document.createElement('figcaption')
  caption.textContent='Best outfits of the wedding'
  frame.append(photo,caption)
  scene.append(frame)
  tap('Next morning',next,50,85,66)
  syncMusic()
 }
 const partyTime=label('12:30 AM',12);art('disco',50,25,36,'bob')
 let floor=document.createElement('div');floor.className='floor';scene.append(floor)
 const silver=guest.party==='silver'
 const shirt=silver?'shiny':'dark'
 const dress=silver?'silver':'black'
 const otherShirt=silver?'dark':'shiny'
 const otherDress=silver?'black':'silver'
 const shilpa=guest.girl?otherDress:dress
 const shubham=guest.girl?shirt:otherShirt
 const outfits=[guest.girl?dress:shirt,shilpa,shubham,'pyjamas']
 outfits.forEach((outfit,i)=>{
  const canvas=i===1||i===2?partyDancer(outfit,i===1?'shilpaDJ':'shubhamDJ'):sprite(outfit)
  const el=at(canvas,[12,37,62,87][i],51,42)
  partySteps(el,outfit,[0,.38,.1,2.46][i],()=>310-1.3*tempo,i>=2)
  if(i===1)el.style.scale='-1 1'
 })
 let slider=at(document.createElement('input'),50,74,78);slider.type='range';slider.max=180;slider.value=0;slider.setAttribute('aria-label','Techno Party time')
 label('Techno Party',67,true)
 let b=tap('Full power',()=>{slider.value=slider.max;slider.oninput()},50,84,60)
 slider.oninput=()=>{
 const elapsed=Number(slider.value)
 const minutes=30+elapsed
 partyTime.textContent=(Math.floor(minutes/60)||12)+':'+String(minutes%60).padStart(2,'0')+' AM'
 slider.setAttribute('aria-valuetext',partyTime.textContent)
 tempo=elapsed*100/Number(slider.max)
 world.style.background='linear-gradient('+ (tempo>50?'#1b0051,#9835ff':'#882162,#ff9562')+')'
 floor.style.filter='hue-rotate('+((100-tempo)*.85)+'deg)'
 if(tempo>=90&&!b.dataset.done){b.dataset.done=1;burst();b.textContent='Call it a night';b.onclick=nightPhoto;memory('party')}}
 slider.oninput()
 },
 function goodbye(){
 label('Until\nnext time',19)
 art(guest.girl?'guest':'boy',24,53,guest.girl?44:26,'bob');art('buggy',68,56,54)
 tap('Say goodbye',next,50,82,65)
 },
 function letter(){
 label('Shilpa & Shubham',12)
 let photo=media.photo?at(new Image(),50,30.5,60):art('couple',50,31,46)
 if(media.photo){photo.alt='Shilpa and Shubham in their wedding outfits with their cat';photo.src=media.photo;photo.style.maxHeight='29cqh';photo.style.imageRendering='auto';photo.style.objectFit='contain'}
 label('Shilpa and Shubham,\nhappy happy married life.\nBohut mazze aane wale hain\ntum dono ko iss beautiful\nchapter main. Maine toh bohut\nenjoy ki tumhari shaadi.\n\nTo many more dance floors\nwith you both!\nLove, Debanga',61,true).style.fontSize='min(4.25cqw,2.05cqh)'
 tap('Open your gift',next,50,84,70)
 },
 function gift(){
 label('For the two\nof you',18)
 burst()
 setupPrank()
 tap('Play again',()=>go(0))
 }
]
function tone(hz,t=0,d=.12,kind='square',volume=.026){
 if(!audio||!music||document.hidden)return
 let o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime+t
 o.type=kind;o.frequency.value=hz;o.connect(v);v.connect(effects);v.gain.setValueAtTime(volume,now);v.gain.exponentialRampToValueAtTime(.0001,now+d);o.start(now);o.stop(now+d)
}
function chime(){tone(523);tone(784,.08)}
function drum(){for(let i=0;i<20;i++){tone(i%2?164:88,i*.18,.19,'triangle',.23);tone(330,i*.18,.05,'square',.025)}}
// Keep a single loop across adjacent scenes. Balance the recordings by loudness.
const tracks=[
 {file:'Baraat-Express.mp3',level:.55},
 {file:'Pixel-Sangeet.mp3',level:.38},
 {file:'Shaadi-Ki-Subah.mp3',level:.70},
 {file:'Afterparty-Techno.mp3',level:.22}
]
let playing,requestId=0,bed
function soundtrack(){
 if(current<3)return null
 if(current<7)return tracks[0]
 if(current<=9)return tracks[1]
 if(current===10&&!scene.querySelector('.dayCard'))return null
 if(current===13||(current===14&&!scene.querySelector('.nightPhoto')))return tracks[3]
 return tracks[2]
}
function syncVolume(){
 if(!audio)return
 const quiet=!music||document.hidden||$('dialog').open
 const video=scene.querySelector('video')
 const now=audio.currentTime
 effects.gain.setValueAtTime(quiet?0:1,now)
 const silent=quiet||(video&&!video.paused&&!video.ended&&!video.error)
 bed.gain.setTargetAtTime(silent?0:1,now,silent ? .012 : .12)
}
function fadeOutTrack(now){
 if(!playing)return
 const old=playing.gain.gain
 old.cancelScheduledValues(now)
 old.setValueAtTime(old.value,now)
 old.linearRampToValueAtTime(0,now+.42)
 playing.source.stop(now+.43)
 playing=null
}
function loadTrack(track){
 return track.buffer??=fetch(track.file).then(r=>{
  if(!r.ok)throw Error(r.status)
  return r.arrayBuffer()
 }).then(bytes=>audio.decodeAudioData(bytes)).catch(error=>{
  delete track.buffer
  throw error
 })
}
async function syncMusic(){
 syncVolume()
 const id=++requestId,track=soundtrack()
 if(!track){
  if(playing)fadeOutTrack(audio.currentTime)
  return
 }
 if(!music||!audio||playing?.track===track)return
 try{
  const buffer=await loadTrack(track)
  if(id!==requestId||!music)return
  const source=audio.createBufferSource(),gain=audio.createGain(),now=audio.currentTime
  source.buffer=buffer
  source.loop=true
  source.connect(gain).connect(bed)
  gain.gain.setValueAtTime(0,now)
  gain.gain.linearRampToValueAtTime(track.level,now+.45)
  source.start(now)
  fadeOutTrack(now)
  playing={track,source,gain}
 }catch(error){
  console.warn('Could not load',track.file,error)
 }
}
for(const event of ['play','pause','ended','error'])scene.addEventListener(event,syncVolume,true)
document.addEventListener('visibilitychange',syncVolume)
$('dialog').addEventListener('close',syncVolume)
// Browsers may suspend Web Audio until the first trusted interaction.
function enableAudio(){
 if(!music||typeof AudioContext==='undefined')return
 if(!audio){
  audio=new AudioContext()
  bed=audio.createGain()
  effects=audio.createGain()
  bed.connect(audio.destination)
  effects.connect(audio.destination)
 }
 if(audio.state!=='running')audio.resume().catch(()=>{})
}
function unlockSound(event){
 if(!music||audio?.state==='running'||$('#sound').contains(event.target))return
 enableAudio()
 syncMusic()
}
for(const event of ['pointerdown','keydown','click'])document.addEventListener(event,unlockSound,true)
$('#sound').onclick=()=>{
 music=!music
 enableAudio()
 const clip=scene.querySelector('video');if(clip)clip.muted=!music
 syncMusic()
 $('#wave').setAttribute('d',music?'M16 9q4 4 0 8M19 6q7 7 0 14':'M16 10l6 6m0-6l-6 6')
 $('#sound').setAttribute('aria-label',music?'Mute':'Turn sound on');chime()
}
$('#menu').onclick=()=>{
 scene.querySelector('video')?.pause()
 $('#list').replaceChildren()
 titles.forEach((t,i)=>{let b=document.createElement('button');b.textContent=String(i+1).padStart(2,'0')+'  '+t;b.className=i===current?'current':'';b.onclick=()=>{$('dialog').close();go(i)};$('#list').append(b)})
 $('dialog').showModal();syncVolume()
}
$('#close').onclick=()=>$('dialog').close()
try{Object.assign(guest,JSON.parse(sessionStorage.getItem("karjatGuest")))}catch{}
function fromHash(){let n=Number(location.hash.split('-')[1]);go(n>=1&&n<=18?n-1:0)}
enableAudio()
fromHash()
window.onhashchange=()=>{if(location.hash!=='#screen-'+(current+1))fromHash()}
