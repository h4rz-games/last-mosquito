import {launch,arc} from './ricochet.js'
import {buildHand,flex} from './hand.js'
import {groom} from './groom.js'
import {encodeRun,decodeRun} from './race.js'
import {expression} from './expression.js'
import {dressRoom} from './mischief.js'
import {makeCall} from './interview.js'
import * as T from './three.module.js'
import {GLTFLoader} from './GLTFLoader.js'
const $=id=>document.getElementById(id),{sin,cos,PI,abs,min,max,hypot}=Math,V=T.Vector3
const renderer=new T.WebGLRenderer({antialias:true})
document.body.prepend(renderer.domElement)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.19
const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.01,20)
scene.background=new T.Color(0x0b1222)
const loader=new T.TextureLoader()
const [scan,skin,norm,wood,cloth]=await Promise.all([new GLTFLoader().loadAsync('LeePerrySmith.glb'),...['Map-COL','Infinite-Level_02_Tangent_SmoothUV','wood_table_001','fabric_leather_02'].map(n=>loader.loadAsync(n+'.jpg'))])
skin.colorSpace=wood.colorSpace=T.SRGBColorSpace
skin.flipY=norm.flipY=true
for(const m of [wood,cloth]){m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(3,3);m.anisotropy=8}
function group(parent=scene){let g=new T.Group;parent.add(g);return g}
const boxGeo=new T.BoxGeometry(),ballGeo=new T.SphereGeometry(.5,28,18),tubeGeo=new T.CylinderGeometry(.5,.5,1,32)
const mat=(color,extra={})=>new T.MeshStandardMaterial({color,...extra})
const flat=color=>new T.MeshBasicMaterial({color,toneMapped:false})
function mesh(g,geo,m,x,y,z,w=1,h=1,d=1){
 let o=new T.Mesh(geo,m.isMaterial?m:mat(m));g.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);o.receiveShadow=true;return o
}
const box=(p,...a)=>mesh(p,boxGeo,...a),ball=(p,...a)=>mesh(p,ballGeo,...a),tube=(p,...a)=>mesh(p,tubeGeo,...a)
let seed=8821
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const oak=mat(0xb08766,{map:wood}),dark=mat(0x19121b),brass=mat(0xc39359,{metalness:.67,roughness:.28})
const fabric=c=>mat(c,{bumpMap:cloth,bumpScale:.18,roughness:1,side:T.DoubleSide})
const wall=mat(0x374458,{bumpMap:cloth,bumpScale:.08})
box(scene,wall,0,2,-1.7,11,6,.08)
box(scene,oak,0,.31,1,3,.55,4.2)
box(scene,fabric(0xc7c5c6),0,.66,1,3.05,.29,4.3)
box(scene,oak,0,1,-.66,3.15,1.65,.14)
for(let i=0;i<13;i++)box(scene,fabric(0x354359),-1.38+i*.23,1.21,-.54,.222,1.05,.13)
box(scene,brass,0,1.755,-.565,3.16,.02,.09)
const city=group();city.position.set(-1.92,1.9,-1.59)
box(city,flat(0x1e4166),0,0,0,2.6,3,.05)
for(let i=0;i<12;i++){
 let h=.44+rand()*1.56
 box(city,flat(0x101e37),i*.22-1.2,-1.5+h/2,.05,.22,h,.05)
 for(let j=0;j<h*9;j++)if(rand()>.56)box(city,flat(rand()>.45?0x699abd:0xffb677),i*.22-1.22,-1.46+j*.108,.083,.038,.05,.008)
}
for(let i=0;i<18;i++)box(city,dark,0,-1.4+i*.166,.145,2.63,.037,.12).rotation.x=.3
for(let x of [-1.3,0,1.3])box(city,dark,x,0,.2,.055,3,.08)
const bed=group()
function pillow(x,y,z,angle,tint){
 const shape=new T.SphereGeometry(1,90,54),v=shape.attributes.position
 for(let i=0;i<v.count;i++){
 let a=v.getX(i),b=v.getY(i),c=v.getZ(i),round=n=>Math.sign(n)*abs(n)**.59
 v.setXYZ(i,.66*round(a),.41*round(b),.22*round(c)+.009*sin(21*a+sin(b*8))*sin(b*12)+.007*sin(38*b+4*a))
 }
 shape.computeVertexNormals()
 const p=mesh(bed,shape,fabric(tint),x,y,z);p.rotation.set(-.74,.08,angle);p.castShadow=true
}
pillow(-.67,1.04,-.26,-.025,0xb5b3b4);pillow(.56,1.10,-.21,.08,0xe8dcd2)
const sleeper=group()
let face
scan.scene.traverse(o=>{if(o.isMesh)face=o})
face.material=mat(0xfff5ed,{map:skin,normalMap:norm,normalScale:new T.Vector2(.66,.66),roughness:.57})
groom(T,face)
const look=expression(T,face.material)
sleeper.add(face);face.position.set(0,0,0);face.rotation.set(0,0,0);face.scale.setScalar(.108);face.castShadow=true
sleeper.position.set(.47,1.29,.055);sleeper.rotation.set(-.71,-.32,-.11,'YXZ')
const shirt=fabric(0x364050)
const chest=ball(bed,shirt,.48, .912,.62,1.23,.49,1.49)
const sheetGeo=new T.PlaneGeometry(3.16,3.7,112,106);sheetGeo.rotateX(-PI/2)
const sp=sheetGeo.attributes.position
for(let i=0;i<sp.count;i++){
 const x=sp.getX(i),z=sp.getZ(i)+2.22,u=x+.08*sin(z*6),fold=sin(18*u+3*z)+.38*cos(43*u-z*7)+.48*sin(13*z+x*4)
 sp.setXYZ(i,x,.89+.40*Math.exp(-2.8*(x-.46)**2)*(.88+.12*sin(z*3))+.022*fold+.023*cos(6*x-5*z)-max(0,abs(x)-1.43)*1.7,z+.075+.028*sin(4*x)+.015*cos(9*x))
}
sheetGeo.computeVertexNormals()
const blanket=mesh(bed,sheetGeo,fabric(0x425672),0,0,0);blanket.castShadow=true
const seam=[]
for(let i=0;i<113;i++)seam.push(new V().fromBufferAttribute(sp,i))
mesh(blanket,new T.TubeGeometry(new T.CatmullRomCurve3(seam),112,.017,7,false),fabric(0x8594a5),0,0,0)
// Deform the piping and duvet together over the ribcage and striking shoulder.
for(const cloth of [blanket,blanket.children[0]]){
 const g=cloth.geometry,v=g.attributes.position
 g.morphTargetsRelative=true
 g.morphAttributes.position=[0,1].map(shoulder=>{
  const delta=new T.BufferAttribute(new Float32Array(v.count*3),3)
  for(let i=0;i<v.count;i++){
   const x=v.getX(i),z=v.getZ(i)
   const w=Math.exp(-(((x-(shoulder?.87:.46))/(shoulder?.31:.6))**2+((z-.45)/.66)**2))
   delta.setXYZ(i,shoulder?.033*w:0,(shoulder?.071:.033)*w,-.022*w)
  }
  return delta
 })
 cloth.updateMorphTargets()
}
const table=group();table.position.set(-1.9,0,-.18)
box(table,oak,0,.45,0,.86,.9,.77)
box(table,oak,0,.92,0,.95,.065,.83)
for(let i=0;i<3;i++){box(table,oak,0,.24+i*.25,.39,.79,.23,.045);box(table,brass,0,.24+i*.25,.44,.19,.024,.056)}
tube(table,brass,-.06,.98,-.08,.4,.054,.4)
tube(table,brass,-.06,1.31,-.08,.036,.69,.036)
const shade=mesh(table,new T.CylinderGeometry(.212,.31,.365,64,1,true),mat(0xffdb9e,{emissive:0xff8a38,emissiveIntensity:.32,side:T.DoubleSide,bumpMap:cloth,bumpScale:.2}),-.06,1.68,-.08)
const clock=document.createElement('canvas');clock.width=384;clock.height=124
const ink=clock.getContext('2d')
ink.fillStyle='#0b0b0c';ink.fillRect(0,0,384,124);ink.font='bold 112px monospace';ink.textAlign='center';ink.fillStyle='#ff4b31';ink.shadowBlur=14;ink.shadowColor='red';ink.fillText('3:17',192,101)
const clockTex=new T.CanvasTexture(clock);clockTex.colorSpace=T.SRGBColorSpace
box(table,dark,.14,1.06,.24,.49,.2,.15)
mesh(table,new T.PlaneGeometry(.46,.15),new T.MeshBasicMaterial({map:clockTex,toneMapped:false}),.14,1.06,.318)
const moon=new T.DirectionalLight(0x81bbff,2.1)
moon.position.set(-3,3,-2);moon.castShadow=true;moon.shadow.mapSize.set(1536,1536)
Object.assign(moon.shadow.camera,{top:2,bottom:-2,left:-2,right:2,near:.1,far:12});moon.shadow.camera.updateProjectionMatrix();moon.shadow.normalBias=.003
scene.add(moon,new T.HemisphereLight(0x97b5fc,0x543045,.55))
const lamp=new T.PointLight(0xff9a4b,6.5,6,2)
lamp.position.set(-1.85,1.55,.19);scene.add(lamp)
const fill=new T.PointLight(0x84abff,1.9,4)
fill.position.set(1.3,1.92,.99);scene.add(fill)
// A single articulated insect, viewed against the plane of the face.
const bug=group(),black=mat(0x231612,{roughness:.45}),amber=mat(0x94381b)
function rod(p,a,b,r,m){
 const v=new V(...a),w=new V(...b),mid=v.clone().lerp(w,.5)
 const o=tube(p,m,mid.x,mid.y,mid.z,r,v.distanceTo(w),r)
 o.quaternion.setFromUnitVectors(new V(0,1,0),w.sub(v).normalize());return o
}
const wings=[]
ball(bug,black,0,0,0,.19,.23,.24)
ball(bug,black,.12,-.015,0,.147,.134,.143)
rod(bug,[.17,-.035,0],[.44,-.19,0],.015,black)
const abdomen=ball(bug,amber,-.222,.045,0,.38,.102,.1);abdomen.rotation.z=-.25
for(let j=0;j<5;j++)rod(bug,[-.123-j*.048,.022+j*.011,0],[-.141-j*.048,.026+j*.011,0],.103,black)
for(let side of [-1,1]){
 const wing=group(bug);wings.push(wing)
 const glass=new T.MeshPhysicalMaterial({color:0xcceaff,transparent:true,opacity:.61,side:T.DoubleSide,roughness:.22})
 const leaf=ball(wing,glass,-.185,.185,.165*side,.17,.54,.025);leaf.rotation.z=.78;leaf.rotation.x=side*.53
 rod(wing,[0,0,0],[-.361,.34,.27*side],.008,black)
 for(let j=-1;j<=1;j++){
 let k=[j*.22-.04,.055,.21*side],u=[j*.28-.06,-.195,.285*side]
 rod(bug,[0,0,0],k,.014,black);rod(bug,k,u,.012,black);rod(bug,u,[j*.32-.14,-.263,.364*side],.008,black)
 }
}
// A thin backlight keeps the insect visible when it crosses the window frame.
for(const material of [black,amber]){
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float edge=pow(1.0-abs(dot(normal,normalize(vViewPosition))),2.35);
   outgoingLight+=vec3(1.0,0.69,0.32)*edge*0.93;
   #include <opaque_fragment>`)
 }
}
const hand=group()
const {fingers,thumb}=buildHand(T,hand,mesh,group,ball,mat)
const fan=group();fan.position.set(1.32,1.57,-.14)
const steel=mat(0x73899e,{metalness:.68,roughness:.34})
for(let i=0;i<5;i++)mesh(fan,new T.TorusGeometry(.04+i*.033,.0019,5,54),steel,0,0,.03)
for(let i=0;i<12;i++)box(fan,steel,0,0,.032,.003,.348,.003).rotation.z=i*PI/12
const rotor=group(fan)
for(let i=0;i<3;i++){
 const b=group(rotor);b.rotation.z=i*PI*2/3
 ball(b,steel,0,.09,0,.087,.155,.017).rotation.z=.35
}
ball(fan,dark,0,0,.04,.069,.069,.054)
box(fan,steel,0,-.26,-.04,.023,.29,.021)
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(min(1.5,devicePixelRatio))
}
onresize=resize;resize()
const hud=$('hud'),keys=new Set()
let mode='menu',t=0,clockTime=0,x,y,vx,vy,progress,swat,swX,swY,swDuration,ready,tipTime,wingTime=0,wasBiting=false,best=0,muted=false,audio,buzz,vol,wind=0,nearMiss=0,phaseSeed=0
let air,noise,pan,breathing;let dir=1,impact=0,flinch=0,finalText=''
let chase=false,volley=0,nerve=0,bonus=0,callPaused=false,outcome='',unlocked=false
try{unlocked=localStorage.mosquitoMorning==='yes'}catch{}
const traps=[
 ['Spill the water',-2.2,1.2,'I just watered my alarm clock.','ohno'],
 ['Crack his screen',-.79,1.21,'Great. Now there are three alarms.','failed'],
 ['Topple the books',1.33,1.56,'That was alphabetical.','comeon'],
 ['Make him slap himself',.44,1.45,'I just lost a fight with my own hand.','oof']]
let feast=false,meal=0,deadline=0,secured=false
let shots=[],lastCrash=-10,bonk=-10
const finishTime=()=>max(...broken)
const flying=()=>shots.length&&shots.at(-1).end>t
const combo=()=>total()-clips.length
const pathNames=()=>[0,1,2,3].filter(i=>broken[i]>=0).sort((a,b)=>broken[a]-broken[b]).map(i=>checkpoints[i])
let alertness=0
let previousEscape=0,repeatEscape=0,blockX=0,blockY=0
let broken=[-1,-1,-1,-1],lure=0,intent=-1,recap=-1,recapAt=-10
const total=()=>broken.filter(v=>v>=0).length
// Google Analytics events; the tag itself loads in index.html.
const track=(name,params)=>{try{window.gtag?.('event',name,params)}catch{}}
function closestTrap(){
 let n=-1,dist=.29
 traps.forEach(([,a,b],i)=>{
 const d=at(a,b)
 if(d<dist&&broken[i]<0){n=i;dist=d}
 })
 return n
}
const tape=[],clips=[]
let curtain=null,showing=false
let clipIndex=-1,clipSound=false
const inReel=()=>mode==='replay'&&clipIndex>=0
const names=['Water damage','Screen time','Shelf life','Self defense']
let cursor=0
function capture(){
 tape.push([t,x,y,vy,dir,progress,swat,swX,swY,swDuration,flinch,impact,wasBiting,clockTime,depth,awake,score,job,raid,quote,until,charge,stage,fanOff,flash,wind,ready,bluff,saidAt,beat,action,chapterAt,turn,bank,nerve,bonus,chase,volley,broken,lure,intent,recap,recapAt,blockX,blockY,alertness,shots,lastCrash,bonk,feast,meal,deadline,secured])
 while(tape[0][13]<clockTime-2.6)tape.shift()
 if(recap<0)return
 const lastClip=clips.at(-1)
 if(lastClip?.id!==recap)clips.push({id:recap,hit:clockTime,frames:tape.filter(f=>f[13]>=clockTime-1.2)})
 else if(clockTime-lastClip.hit<2.15||t-lastCrash<1.22||flying())lastClip.frames.push(tape.at(-1))
}
$('review').onclick=()=>{track('replay_watch');play(-1)}
$('highlights').onclick=()=>play(0)
$('leave').onclick=finishReplay
function play(index){
 curtain=null
 if(!tape.length)return
 clipIndex=index;clipSound=false;hush()
 const frames=index<0?tape:clips[index].frames
 cursor=frames[0][13];mode='replay';hud.classList.add('replay')
 hud.classList.toggle('cinema',index>=0)
 $('menu').hidden=$('credits').hidden=true;hud.hidden=$('leave').hidden=false
}
function restore(frame){
 ;[t,x,y,vy,dir,progress,swat,swX,swY,swDuration,flinch,impact,wasBiting,clockTime,depth,awake,score,job,raid,quote,until,charge,stage,fanOff,flash,wind,ready,bluff,saidAt,beat,action,chapterAt,turn,bank,nerve,bonus,chase,volley,broken,lure,intent,recap,recapAt,blockX,blockY,alertness,shots,lastCrash,bonk,feast,meal,deadline,secured]=frame
 jobs[8][1]=broken[1]<0?-.79:-.65
}
function finishReplay(){
 restore(tape.at(-1));hush()
 clipIndex=-1;mode='end';hud.classList.remove('replay','cinema');hud.hidden=$('leave').hidden=true
 $('menu').hidden=$('credits').hidden=false
}
function playback(dt){
 const clip=clips[clipIndex],frames=clip?.frames||tape
 const prior=t
 const speed=flying()?.38:Math.abs(t-lastCrash)<.17?.46:.93
 cursor+=dt*(clip?(Math.abs(cursor-clip.hit)<.24?.48:speed):.5)
 restore(frames.find(s=>s[13]>=cursor)||frames.at(-1))
 if(clip&&lastCrash>prior&&lastCrash<=t&&prior>=recapAt){
  smack();fx(bonk===lastCrash?174:1310,62,.34,.16)
 }
 if(clip&&cursor>=clip.hit&&!clipSound){
  clipSound=true;smack();perform(traps[clip.id][4])
 }
 if(cursor>frames.at(-1)[13]+.25){
  if(clip&&clipIndex+1<clips.length)play(clipIndex+1)
  else finishReplay()
 }
}
const touch=matchMedia('(pointer:coarse)').matches
function sound(){
 if(!audio){
 audio=new AudioContext();buzz=audio.createOscillator();vol=audio.createGain()
 buzz.type='triangle';vol.gain.value=0;buzz.connect(vol);pan=audio.createStereoPanner();vol.connect(pan);pan.connect(audio.destination);buzz.start()
 noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate)
 const samples=noise.getChannelData(0)
 for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter()
 air=audio.createGain();air.gain.value=0;filter.frequency.value=550
 src.buffer=noise;src.loop=true;src.connect(filter);filter.connect(air);air.connect(audio.destination);src.start()
 breathing=audio.createGain();breathing.gain.value=0;breathing.connect(audio.destination)
 startTakes()
 }
 audio.resume()
}
function smack(){
 if(!audio||muted)return
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain(),now=audio.currentTime
 src.buffer=noise;filter.type='bandpass';filter.frequency.value=raid?3800:870
 g.gain.value=.73;g.gain.exponentialRampToValueAtTime(.0001,now+(raid?.49:.21))
 src.connect(filter);filter.connect(g);g.connect(audio.destination);src.start();src.stop(now+.55)
}
function fx(hz,end,d=.22,v=.095){
 if(!audio||muted)return
 const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime
 o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(end,now+d)
 g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,now+d)
 o.connect(g);g.connect(audio.destination);o.start();o.stop(now+d)
}
$('sound').onclick=()=>{sound();muted=!muted;$('sound').textContent=muted?'Sound off':'Sound on';fx(440,520)}
$('credits').onclick=()=>$('about').showModal()
function say(text,d=1.8){$('tip').textContent=text;tipTime=d}
let dash=true,fastest=Infinity
try{fastest=Number(localStorage.fourPranks)||Infinity}catch{}
const challengeId=new URLSearchParams(location.hash.slice(1)).get('race')
// Reference run recorded with pointer controls.
const demoTrack='BB0BQQKYAG6qWqlZpVefVZlUklSLVINTe1N0U2xTZVNgU11SXFJbUltRXEteO181XzNfMl82Xj9dR1xNXFFeU2JTZ1NtU3RTfFODUotSk1KbUaNRqlGyUbdRulG8Ub1SvVK9Ur1Tv1jDYMlnz2zZb95w33DgcOBw4HDgb-Bv4G_gb-Bv3mvZZtRhzV3GWr9Yt1evVqdWnlaUVopWgFZ5VXVVc1VyVHFUb1BqRWI6WDFOLEMpOSguJyQoGygRKA0oDCgLKAsoCigJKAgoCCgIJwkpDS8SNRg6Hj4jQg'
const chainTrack='AcgBkQFBAG6qWqxasFq1Wrxbw1zKXdJd2V7gX-Vg6GDqYeth62DsYOxf6mHlaOJs4W7gb-Bv4G_gcOBw33HbctVzz3TIdMF1uXaxdql2oXWbdZV0kXONcopxiHGGcIVwhHCCcA'
const challenge=new URLSearchParams(location.search).get('race')
const rival=decodeRun(challengeId||(challenge==='demo'?demoTrack:challenge==='chain'?chainTrack:''))
let flight=[],personal,pace,runToken=''
try{personal=decodeRun(localStorage.sprintPath)}catch{}
if(rival){
 $('menu').classList.add('race')
 $('start').firstElementChild.textContent='Race the ghost'
 $('tag').textContent='Wreck the room   /   Beat '+seconds(rival.time)
 $('desc').innerHTML='Make him slap himself and wreck his room.<br>Beat the blue mosquito.'
 $('join').hidden=true
}
function seconds(n){return n.toFixed(2)+'s'}
$('copyRace').onclick=async()=>{
 const field=$('raceUrl')
 field.focus();field.select()
 try{
  if(navigator.clipboard)await navigator.clipboard.writeText(field.value)
  else if(!document.execCommand('copy'))throw Error()
  track('share',{method:'copy',mode:feast?'last_bite':'wreck_room'})
  $('copyStatus').textContent='Link copied'
 }catch{$('copyStatus').textContent='Select and copy the link above'}
}
// A click fixes a destination in the room, independent of camera tracking.
let aim=null,waiting=false,dragId=null
const steering=()=>['a','d','w','s'].some(k=>keys.has(k))
function flyTo(e){
 const u=e.clientX/innerWidth,v=e.clientY/innerHeight
 const ray=new V(2*u-1,1-2*v,.5).unproject(camera).sub(camera.position)
 const point=camera.position.clone().addScaledVector(ray,(.36-camera.position.z)/ray.z)
 aim=[clamp(point.x,-2.38,1.68),clamp(point.y,1.01,2.17)]
 if(feast){
  if(swat&&camera.aspect<1&&(u<.15||u>.85)){
   aim[0]=clamp(x+(u<.15?-.66:.66),-2.38,1.68)
   return
  }
  const dot=project(.36,1.555)
  dot.x=clamp(dot.x,-.77,.77);dot.y=clamp(dot.y,-.57,.57)
  if(hypot(e.clientX-(1+dot.x)*innerWidth/2,e.clientY-(1-dot.y)*innerHeight/2)<max(44,innerHeight*.095))aim=[.36,1.555]
  return
 }
 if(!dash){
  const r=$('target').getBoundingClientRect()
  if(!swat&&!chase&&!$('target').hidden&&hypot(r.x+r.width/2-e.clientX,r.y+r.height/2-e.clientY)<max(38,r.width*.7)){
   const [,a,b]=jobs[job]
   aim=[a,b]
   if(flyby()){
    const length=max(.01,at(a,b))
    aim=[a+.27*(a-x)/length,b+.27*(b-y)/length]
   }
  }
  return
 }
 for(const [i,el] of markers.entries()){
  if(el.hidden||broken[i]>=0)continue
  const r=el.getBoundingClientRect()
  if(Math.abs(e.clientX-r.left-r.width/2)<Math.max(35,r.width/2)&&Math.abs(e.clientY-r.top-r.height/2)<32){
   aim=traps[i].slice(1,3);break
  }
 }
 if(swat&&camera.aspect<1&&(u<.14||u>.86)){
  if(waiting)aim=traps[u<.14?1:2].slice(1,3)
  else aim[0]=u<.14?-2.38:1.68
 }
 if(waiting&&at(...aim)<.38)aim=[-.79,1.21]
}
addEventListener('pointerdown',e=>{
 if(mode!=='play'||e.target.closest('button,dialog')||!e.isPrimary)return
 dragId=e.pointerId;flyTo(e)
})
addEventListener('pointermove',e=>{
 if(dragId===e.pointerId&&mode==='play')flyTo(e)
})
for(const type of ['pointerup','pointercancel'])addEventListener(type,()=>{dragId=null})
const checkpoints=['Glass','Phone','Books','Face']
const route=[0,1,3,2].map(i=>{
 const el=document.createElement('b')
 el.textContent=checkpoints[i];$('route').append(el)
 return {el,i}
})
const markers=checkpoints.map(name=>{
 const marker=document.createElement('div')
 marker.className='otherTarget';marker.hidden=true;marker.textContent=name
 hud.append(marker)
 return marker
})
const ghostBug=bug.clone()
const glow=new T.MeshBasicMaterial({color:0x63e7ff,transparent:true,opacity:.58,depthWrite:false})
ghostBug.traverse(o=>{if(o.isMesh){o.castShadow=false;o.material=glow}})
const ghostWings=ghostBug.children.filter(o=>o.isGroup)
scene.add(ghostBug)
const pointer=document.createElement('i')
$('route').append(pointer)

$('bite').onclick=()=>{
 track('game_start',{mode:'last_bite'})
 curtain=null;feast=true;meal=0;secured=false;deadline=t+16
 aim=null;keys.clear();dragId=null;mode='play';tape.length=0
 x=-.08;y=1.51;vx=vy=0;awake=18;flinch=0;next=t+2.05;volley=0;repeatEscape=0
 $('bite').hidden=$('menu').hidden=$('credits').hidden=$('route').hidden=true
 $('ghost').hidden=$('pace').hidden=$('review').hidden=$('share').hidden=$('highlights').hidden=true
 hud.classList.add('feast');hud.hidden=$('pause').hidden=false
 $('metric').textContent='One last bite'
 talk('Go on. I dare you.',true,'comeon')
}
function leaveFeast(){
 feast=false;meal=0;secured=false;deadline=0;hud.classList.remove('feast');$('bite').hidden=true
}
$('dash').onclick=()=>{
 if(dash&&mode==='end'&&total()===4&&(!feast||secured)){
  volley=0;raid=0;previousEscape=repeatEscape=blockX=blockY=0;wasBiting=false
  leaveFeast()
  // The short run is also a playable opening to the full night.
  track('game_start',{mode:'night'})
  dash=false;curtain=null;runToken='';aim=null;dragId=null;pace=null
  mode='play';keys.clear();job=0;seq=1;next=t+7;ready=0
  $('metric').textContent='Sleep stolen';$('count').style.color=''
  $('dash').textContent='Wreck the room'
  $('route').hidden=$('ghost').hidden=$('pace').hidden=true
  $('share').hidden=$('highlights').hidden=$('review').hidden=true
  markers.forEach(el=>el.hidden=true)
  hud.classList.remove('dash')
  $('menu').hidden=$('credits').hidden=true;hud.hidden=$('pause').hidden=false
  talk('I still have that interview at eight.',true,'ohno')
  say('Steal 120 min · Fly through his ear · Survive till 7',4)
  return
 }
 dash=!dash;begin()
}
$('start').onclick=()=>mode==='pause'?resume():begin()
function menu(tag,title,desc,cta,help){
 $('menu').classList.remove('opening','race')
 $('dash').hidden=mode==='pause'
 $('menu').hidden=$('credits').hidden=false;hud.hidden=$('pause').hidden=true
 $('tag').textContent=tag;$('title').innerHTML=title;$('desc').innerHTML=desc;$('start').textContent=cta;$('help').textContent=help
}
function pause(){
 dragId=null
 if(mode==='call'){
 callPaused=true;hush();mode='pause';keys.clear();hud.hidden=true;$('room').hidden=true
 menu('Interview paused','On<span>hold</span>','Fly to either ring and hold to choose his fate.','Resume','Esc to resume')
 return
 }
 if(mode!=='play')return
 mode='pause';hush();keys.clear()
 menu('Time frozen','On<span>hold</span>',feast?'Stay on his nose to feed. Dodge the swats and get away with a full belly.':dash?'Hover near his things until he swings. Fly out of the red zone so his hand hits them instead.':'Fly through arrows. Hold to land on gold. Hide in blue. Escape the red ring before impact.','Resume','Esc to resume　·　R to restart')
}
function resume(){mode=callPaused?'call':'play';$('room').hidden=!callPaused;callPaused=false;$('menu').hidden=$('credits').hidden=true;hud.hidden=$('pause').hidden=false}
$('pause').onclick=pause;onblur=pause
const controls={KeyQ:'q',KeyA:'a',KeyD:'d',KeyW:'w',ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',Space:'b',KeyS:'s',ArrowDown:'s'}
onkeydown=e=>{
 if($('about').open||$('card').open)return
 const k=e.code
 if((k==='Space'||k==='Enter')&&mode==='menu'){
  if(e.target.closest('button'))return
  e.preventDefault()
  if(!e.repeat)$(rival?'start':'dash').click()
  return
 }
 if(controls[k])e.preventDefault()
 if(e.repeat)return
 if(k==='Escape'){if(mode==='replay')finishReplay();else if(mode==='pause')resume();else pause();return}
 if(k==='KeyR'||((k==='Space'||k==='Enter')&&['menu','end'].includes(mode))){begin();return}
 if((mode==='play'||mode==='call')&&controls[k])keys.add(controls[k])
}
onkeyup=e=>keys.delete(controls[e.code])
for(let button of document.querySelectorAll('[data-k]')){
 button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);keys.add(button.dataset.k);button.classList.add('on')}
 button.onlostpointercapture=()=>{keys.delete(button.dataset.k);button.classList.remove('on')}
 button.oncontextmenu=e=>e.preventDefault()
}
function coords(u,v,depth){
 return new V(u*2*Math.tan(camera.fov*PI/360)*depth,v*2*Math.tan(camera.fov*PI/360)*depth,-depth).applyMatrix4(camera.matrixWorld)
}
function position(el,u,v,r=0){
 el.style.left=(innerWidth*.5+u*innerHeight)+'px';el.style.top=(.5-v)*innerHeight+'px'
 if(r)el.style.width=el.style.height=2*r*innerHeight+'px'
}
const clamp=(n,a,b)=>max(a,min(b,n))
const jobs=[
 ['Buzz his ear',.292,1.45],['Bite his nose',.414,1.45],['Buzz his ear',.687,1.46],
 ['Bite his forehead',.468,1.58],['Trip the alarm',-1.76,1.10],['Hide in the shade',-1.98,1.64],
 ['Cut the fan',1.33,1.57],['Bait a slap',.42,1.34],['Wake his phone',-.79,1.21]]
const circuits=[[0,1,2,7,3,8],[4,0,7,2,5,8,3],[6,1,0,7,8,2,4],[5,7,2,8,6,0,4,3],[0,1,7,8,2,3,4]]
let routes
const jeers=[
 ['Mm. Five more minutes.', 'I can hear you breathing.', 'That’s my good ear.'],
 ['Ow! Right on the tip.', 'I have to be on camera.', 'That’s going to show.'],
 ['Wait. There’s two of you?', 'No. You just flew round.', 'Pick a side.'],
 ['Please tell me that’s a freckle.', 'I’ll comb it forward.', 'That’s even worse.'],
 ['Seven already?!', 'Oh. That’s the other alarm.', 'I unplugged that.'],
 ['Where’d you go?', 'Good. Stay there.', 'Shh. I think it’s gone.'],
 ['Who turned that off?', 'That was on three.', 'You can work a switch?'],
 ['Ow. That was me.', 'Same cheek. Again.', 'I’m going to have to explain that.'],
 ['Oh, a reminder. Interview at eight.', 'Sleep score. Two.', 'No, I’m not enjoying this app.']]
const chapters=['','You can have the room. I’m going under.','Let’s see you fly in this.','Found it. Batteries still work.','Tell me about yourself. Come on. Practice.']
const callbacks=[
 ['I have to be up at seven.', 'I’ll just sleep on this side.'],
 ['Biggest weakness? I’m a light sleeper.', 'No. Don’t say that.'],
 ['Can I work under pressure?', 'Apparently I can’t.'],
 ['That’s a gap in my résumé.', 'I spent it hunting one mosquito.'],
 ['Where do I see myself in five years?', 'Asleep.']]
let saidAt=-20,beat=-20,action=-1,chapterAt=-20,glance=0,turn=0,bank=0
x=0;y=1.4;vx=vy=swat=progress=0;let depth=0,awake=0,score=0,job=0,raid=0,quote='',until=0,charge=0,next=0,stage=0,seq=0,fanOff=0,flash=0,chain=0,last=-10,lines=[],hits=0
let bluff=false,roast=0
const duration=180,minute=223/duration
function time(){
 const n=197+Math.floor(t*minute+.0001)
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
const chapter=()=>dash?0:t<28?0:t<64?1:t<103?2:t<151?3:4

// One fetch, decoded once. Clip times are in seconds. See recordings.txt.
const takes={
"huh": [0.0,0.41258],
"what": [0.56258,0.63313],
"no": [1.34571,0.39867],
"ohno": [1.89437,0.63379],
"comeon": [2.67817,0.79721],
"failed": [3.62538,1.27],
"victory": [5.04537,1.11521],
"try": [6.31058,0.61079],
"might": [7.07137,1.08683],
"lets": [8.30821,1.46962],
"interesting": [9.92783,0.88333],
"never": [10.96117,1.28521],
"oof": [12.39638,0.27275],
"ah": [12.81912,0.25804],
"found": [13.22717,0.53587],
"notnow": [13.91304,0.58808],
"groan": [14.65113,0.59396],
"laugh": [15.39508,0.41333],
"wait": [15.95842,0.39146],
"okay": [16.49987,0.65342],
"think": [17.30329,0.79092],
"hmm": [18.24421,1.28854],
"doubt": [19.68275,0.81492],
"hello": [20.64767,0.51238],
"damn": [21.31004,0.32417],
"nooo": [21.78421,0.69833],
"nope": [22.63254,0.19025],
"chuckle": [22.97279,0.51967],
"sleep": [23.64246,
13.375]
}
const files=fetch('performances.mp3').then(r=>r.arrayBuffer()).catch(()=>null)
const responses=[
 ['groan','what','notnow'],['ah','ohno','comeon'],['huh','no','nope'],
 ['oof','hmm','chuckle'],['nooo','okay','doubt'],['hello','might','hmm'],
 ['what','never','interesting'],['oof','ah','failed'],['wait','ohno','no']]
const transitions=['','might','lets','found','think']
const asides=[['notnow','okay'],['laugh','no'],['hmm','nope'],['think','chuckle'],['wait','groan']]
let bankAudio,activeTake,started=0,queued=0,mouth=[],cue=''
async function startTakes(){
 try{
  const bytes=await files
  if(!bytes)return
  bankAudio=await audio.decodeAudioData(bytes)
  const source=audio.createBufferSource(),[offset,len]=takes.sleep
  source.buffer=bankAudio;source.loop=true;source.loopStart=offset;source.loopEnd=offset+len
  source.connect(breathing);source.start(0,offset)
  if(cue&&audio.currentTime-queued<.6)perform(cue)
 }catch(e){console.warn('Voice track unavailable',e)}
}
function hush(){
 if(activeTake){activeTake.stop();activeTake=null}
 cue='';mouth=[]
}
function perform(id){
 hush()
 if(!id||muted||!audio)return
 cue=id;queued=audio.currentTime
 if(!bankAudio)return
 const [offset,len]=takes[id]
 const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
 source.buffer=bankAudio
 filter.type='lowpass'
 const distance=mode==='call'?0:Math.min(1,Math.abs(x-.47)/2)
 filter.frequency.value=mode==='call'?4900:9300-distance*4700
 gain.gain.value=(stage===0&&mode==='play'?.56:.78)*(1-.35*distance)
 source.connect(filter);filter.connect(gain);gain.connect(audio.destination)
 const echo=audio.createDelay(.1),wet=audio.createGain()
 echo.delayTime.value=.031;wet.gain.value=.068
 gain.connect(echo);echo.connect(wet);wet.connect(audio.destination)
 const samples=bankAudio.getChannelData(0),hz=bankAudio.sampleRate
 for(let frame=0;frame<len*40;frame++){
  const from=Math.floor((offset+frame/40)*hz),to=Math.min(from+Math.floor(.025*hz),samples.length)
  let energy=0
  for(let i=from;i<to;i++)energy+=samples[i]*samples[i]
  mouth.push(Math.min(1,4.6*Math.sqrt(energy/Math.max(1,to-from))))
 }
 activeTake=source;started=audio.currentTime
 source.start(started,offset,len)
}
function jaw(){
 if(!mouth.length)return 0
 const i=Math.floor((audio.currentTime-started)*40)
 return .25*(mouth[i-1]||0)+.5*(mouth[i]||0)+.25*(mouth[i+1]||0)
}
function talk(line,priority=false,id){
 if(!line||(!priority&&quote&&t<until+.55))return
 quote=line;saidAt=t
 until=t+clamp(.83+line.length*.058,1.65,3.9)
 perform(id)
}
function aside(){
 const n=roast++
 talk(callbacks[stage][n],false,asides[stage][n])
}
function react(i){
 if(quote&&t<until+.55||stage===4&&roast<2)return
 const n=lines[i]++
 if(n<jeers[i].length){talk(jeers[i][n],false,responses[i][n]);return}
 if(stage!==4&&roast<2&&t-chapterAt>4)aside()
}
$('sound').addEventListener('click',hush)
function begin(){
 leaveFeast()
 track('game_start',{mode:dash?'wreck_room':'night'})
 shots=[];lastCrash=bonk=-10
 curtain=null
 aim=null;dragId=null;waiting=dash
 flight=[];pace=rival||personal;runToken=''
 $('ghost').hidden=$('pace').hidden=true

 hud.classList.toggle('dash',dash)
 $('swat').classList.remove('tracking');$('tip').classList.remove('urgent')
 $('count').style.color=''
 markers.forEach(marker=>marker.hidden=true)
 $('metric').textContent=dash?'Wreck the room':'Sleep stolen'
 $('route').hidden=!dash
 $('dash').textContent=dash?'Survive till 7 AM':'Wreck the room'

 alertness=previousEscape=repeatEscape=blockX=blockY=0
 clipIndex=-1;clips.length=0;$('highlights').hidden=$('leave').hidden=true;hud.classList.remove('cinema')
 broken=[-1,-1,-1,-1];jobs[8][1]=-.79;jobs[8][2]=1.21;lure=0;recap=intent=-1;recapAt=-10;callPaused=false;chase=false;volley=nerve=bonus=0;outcome=''
 $('room').hidden=$('join').hidden=true
 hud.classList.remove('calling')
 hush();sound();tape.length=0;hud.classList.remove('replay');$('review').hidden=$('share').hidden=true
 mode='play';keys.clear();t=progress=swat=tipTime=ready=nearMiss=wind=depth=awake=score=job=raid=until=charge=stage=fanOff=flash=chain=hits=0
 saidAt=beat=-20;action=-1;chapterAt=0;turn=glance=bank=0;routes=circuits.slice();bluff=false;roast=0;seq=1;next=10;last=-10;quote='';lines=jobs.map(()=>0)
 swX=swY=vx=vy=0;x=camera.aspect<1?.061:-.08;y=1.43;dir=1;phaseSeed=rand()*PI*2;wasBiting=false
 impact=flinch=0
 if(dash){x=.44;y=1.45;strike(3);swat=swDuration=1.10;next=4}
 $('menu').hidden=$('credits').hidden=true;hud.hidden=$('pause').hidden=false
 say(touch?'Fly right through his ear':'Fly right through his ear · WASD or arrows',4)
}
function join(){
 dash=false;curtain=null;hud.classList.remove('dash')
 if(!t){
 try{
 const win=JSON.parse(localStorage.mosquitoWin||'null')
 if(win){({score,hits,nearMiss,bonus,broken=[-1,-1,-1,-1]}=win);best=+localStorage.stolen||Math.floor(score)}
 }catch{}
 }
 $('highlights').hidden=true;hush();sound();mode='call';callPaused=false
 track('interview_start',{minutes_stolen:Math.floor(score)})
 $('menu').hidden=$('credits').hidden=true;hud.hidden=$('pause').hidden=false
 hud.classList.add('calling');tint(broken[3]>=0?.75:0);morning.start(broken)
}
$('join').onclick=join
$('join').hidden=!unlocked||!!rival
function end(won){
 hush();capture();$('highlights').hidden=!clips.length;mode='end';keys.clear()
 track('game_end',{mode:feast?'last_bite':dash?'wreck_room':'night',result:feast?(secured?'fed':'failed'):dash?(total()===4?'won':t>=30?'time_up':'swatted'):won?'won':t>=duration?'slept':raid?'zapped':'swatted',seconds:Math.round(t),minutes_stolen:Math.floor(score),interruptions:hits,close_calls:nearMiss,pranks:total()})
 if(feast){
  $('review').hidden=false
  $('share').hidden=!secured
  if(!secured){runToken='';$('dash').textContent='Survive till 7 AM'}
  fx(secured?440:120,secured?1100:28,.4,.2)
  menu('One last bite   /   '+Math.floor(meal*100)+'% full',secured?'Dinner<span>served.</span>':t>=deadline?'Still<span>hungry.</span>':'Too<span>greedy.</span>',secured?'Four hits. One full belly. Still alive.':'He got the last word.<br>Your best sprint time is safe.',touch?'Fly again':'Retry　R',secured?'Perfect night   ·   '+seconds(finishTime()):'Fill up on his nose, then escape the final swat.')
  return
 }
 if(dash){
  won=total()===4
  $('bite').hidden=!won
  if(won&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const clip=clips.find(c=>c.id===3)
   if(clip)curtain={clip,at:clip.hit-.42}
  }
  const timeUp=t>=30&&!won
  if(won)$('dash').textContent='Keep going till 7 AM →'
  const record=won&&Number(finishTime().toFixed(2))<fastest
  if(won)runToken=encodeRun(flight,broken)
  if(record){
   fastest=Number(finishTime().toFixed(2));personal=decodeRun(runToken)
   try{localStorage.fourPranks=fastest;localStorage.sprintPath=runToken}catch{}
  }
  $('dash').hidden=$('share').hidden=false
  $('review').hidden=won
  fx(won?392:142,won?1046:32,.41)
  const line=won?'Four hits in '+(4-combo())+' swats · '+seconds(finishTime())+'<br>'+(combo()?pathNames().join(' → '):'Can you do it in two? Launch a book left.'):total()+' of 4 hits.<br>'+(timeUp?'Hover by his things until he takes a swing.':blocking()?'He anticipated your dodge. Change direction.':'Fly out of the red zone before his hand lands.')
  menu(won&&pace?(+finishTime().toFixed(2)<pace.time?'Ghost beaten':+finishTime().toFixed(2)===pace.time?'Photo finish':'Ghost won')+'   /   '+seconds(abs(finishTime()-pace.time))+' gap':record?'Personal best':'Wreck the room   /   30 seconds',won?(combo()===2?'Chain<span>reaction.</span>':'Damage<span>done.</span>'):timeUp?'Time<span>up.</span>':'Swatted<span>again.</span>',line,touch?'Try again':'Retry　R',fastest<Infinity?'Fastest clean sweep   ·   '+seconds(fastest):'Water   ·   Phone   ·   Face   ·   Books')
  return
 }
 if(won){
 try{localStorage.mosquitoWin=JSON.stringify({score,hits,nearMiss,bonus,broken})}catch{}
 unlocked=true
 try{localStorage.mosquitoMorning='yes'}catch{}
 }
 $('join').hidden=!won
 $('join').textContent='Join interview →'
 const points=Math.floor(score)
 try{best=max(points,+localStorage.stolen||0);localStorage.stolen=best}catch{best=max(points,best)}
 $('review').hidden=$('share').hidden=false
 fx(won?423:104,won?845:17,.43,.3)
 if(!won&&t<duration)perform(raid?'victory':'chuckle')
 if(t>=duration)for(let i=0;i<6;i++)setTimeout(()=>{if(mode==='end')fx(1220,1220,.095,.08)},i*175)
 finalText=won?'He fell asleep on the call. You have 15 seconds to decide his fate.':t>=duration&&score<120?'He slept through your best work. Steal 120 minutes.':raid?'Electrocuted. Fly across the narrow side of the racket.':blocking()?'He learned your dodge. Escape both red zones.':'Swatted. Release and fly outside the red circle.'
 menu(time()+' AM   /   '+hits+' interruptions',won?'Sleep<span>denied.</span>':t>=duration?'He<span>slept.</span>':raid?'Bug<span>zapped.</span>':'Swatted<span>again.</span>',points+' min stolen · '+nearMiss+(nearMiss===1?' close call<br>':' close calls<br>')+finalText,touch?'Fly again':'Retry　R','Best '+best+' min   ·   '+total()+'/4 pranks   ·   '+bonus+(bonus===1?' successful bait':' successful baits'))
}
$('closeCard').onclick=$('backCard').onclick=()=>$('card').close()
$('card').onclick=e=>{const card=$('card'),r=card.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)card.close()}
$('share').onclick=()=>{
 const c=document.createElement('canvas');c.width=1200;c.height=630
 const g=c.getContext('2d')
 const previousAspect=camera.aspect,previousWidth=innerWidth,previousHeight=innerHeight
 renderer.setSize(1200,630,false)
 if(outcome)morning.picture(renderer)
 else{
 camera.aspect=1200/630;camera.updateProjectionMatrix();renderer.render(scene,camera)
 camera.aspect=previousAspect;camera.updateProjectionMatrix()
 }
 g.drawImage(renderer.domElement,0,0,1200,630)
 renderer.setSize(previousWidth,previousHeight,false)
 const fade=g.createLinearGradient(0,0,1200,0);fade.addColorStop(0,'#050718');fade.addColorStop(1,'#05071866');g.fillStyle=fade;g.fillRect(0,0,1200,630)
 g.fillStyle='white';g.font='bold 35px monospace';g.fillText('THE LAST MOSQUITO   /   '+(outcome?'8:00':time())+' AM',65,97)
 g.font='italic bold 142px Arial';g.fillStyle='#ffd653';g.fillText(dash?(total()===4?seconds(finishTime()):total()+' / 4'):Math.floor(score)+' MIN',60,292)
 g.fillStyle='white';g.font='bold 62px Arial';g.fillText(secured?'PERFECT NIGHT':dash?'WRECK THE ROOM':'OF SLEEP STOLEN',65,372)
 g.font='32px monospace';g.fillText(dash?(pathNames().join('  >  ')||'No damage done'):outcome?({wake:'HIRED AS HIS ALARM CLOCK',mute:'THE ENTIRE INTERVIEW WAS ON MUTE',nap:'SLEPT THROUGH THE INTERVIEW'})[outcome]:hits+' interruptions   /   '+nearMiss+(nearMiss===1?' close call':' close calls'),65,526)
 $('cardImage').src=$('saveCard').href=c.toDataURL()
 $('cardImage').alt=dash?total()+' of four hits':Math.floor(score)+' minutes stolen, '+hits+' interruptions'
 $('cardTitle').textContent='Score card  /  '+$('title').innerText.replace(/\s+/g,' ')
 $('marks').textContent=traps.map(([name],i)=>(broken[i]>=0?'✓ ':'○ ')+name).join('   ·   ')
 $('record').textContent=dash?(fastest<Infinity?seconds(fastest):'—'):best+' min'
 $('grazes').previousElementSibling.textContent=dash?'Hits':'Close calls'
 $('baits').previousElementSibling.textContent=dash?'Time':'Successful baits'
 $('grazes').textContent=dash?total()+' / 4':nearMiss
 $('baits').textContent=dash?seconds(total()===4?finishTime():t):bonus
 $('challenge').hidden=!runToken
 $('raceUrl').value=runToken?location.origin+location.pathname+'#race='+runToken:''
 $('copyStatus').textContent='Anyone with access to this game can race your run.'
 $('card').showModal()
 track('scorecard_open',{mode:outcome?'interview':feast?'last_bite':dash?'wreck_room':'night'})
}
const phone=group();phone.position.set(-.79,1.21,.182);phone.rotation.x=-.54
box(phone,dark,0,0,0,.226,.39,.032)
const display=document.createElement('canvas')
display.width=384;display.height=656
const glass=display.getContext('2d')
const lockTex=new T.CanvasTexture(display);lockTex.colorSpace=T.SRGBColorSpace
const screen=flat(0xffffff);screen.map=lockTex
let shown=''
function lockScreen(){
 const active=flash>t
 const key=time()+active+(broken[1]>=0)
 if(shown===key)return
 shown=key
 const bg=glass.createLinearGradient(0,0,300,656)
 bg.addColorStop(0,active?'#354c90':'#121934');bg.addColorStop(1,active?'#8a4958':'#30233b')
 glass.fillStyle=bg;glass.fillRect(0,0,384,656)
 glass.textAlign='center';glass.fillStyle='#ebf0ff';glass.font='bold 108px Arial'
 glass.fillText(time(),192,163)
 glass.fillStyle='#f2f4ff';glass.fillRect(18,222,348,142)
 glass.fillStyle='#2a3452';glass.font='bold 28px Arial'
 glass.fillText('8 AM   /   INTERVIEW',192,279)
 glass.font='25px Arial';glass.fillText(broken[1]>=0?'Face ID failed':active?'Camera required':'Reminder set',192,323)
 glass.fillStyle='#eee';glass.fillRect(130,625,124,6);lockTex.needsUpdate=true
}

box(phone,screen,0,0,.019,.21,.365,.006)

const light=new T.PointLight(0xa7daff,0,2);light.position.set(-.73,1.26,.45);scene.add(light)
const racket=group(),rim=mat(0xff5a10),wire=flat(0xb6eeff)
mesh(racket,new T.TorusGeometry(.29,.023,12,72),rim,0,0,0)
for(let i=-8;i<=8;i++){
 const a=i*.032,b=Math.sqrt(.29**2-a*a)
 box(racket,wire,a,0,0,.004,b*2,.004);box(racket,wire,0,a,0,b*2,.004,.004)
}
box(racket,dark,0,-.74,0,.088,.95,.067);box(racket,rim,0,-.39,0,.099,.23,.08)
const warm=new T.PointLight(0xffdec0,0,5);warm.position.set(.2,2.45,1.46);scene.add(warm)
const at=(a,b)=>hypot(a-x,b-y)
const flyby=()=>[0,2,7].includes(job)
const radius=()=>job===5?.15:job===4||job===6||job===8?.112:.098-stage*.008
const blocking=()=>blockX!==0||blockY!==0
const guardDistance=()=>hypot((x-swX-blockX)/(blockX?.46:.26),(y-swY-blockY)/(blockY?.46:.26))
const danger=()=>min(hypot((x-swX)/(raid?.175:.26),(y-swY)/(raid?.325:.26)),blocking()?guardDistance():Infinity)
// Amber follows the mosquito. Red is the point of no return.
function escapeWindow(){
 return .83-.096*total()+(touch?.09:0)+(broken[1]>=0?.075:0)
}
const tracking=()=>dash&&intent>=0&&total()>0&&swat>escapeWindow()
function strike(target=-1){
 intent=target
 raid=chase?Number(++volley%2===0):Number(stage>=3&&hits%3!==1)
 if(intent>=0)raid=0
 blockX=blockY=0
 if(!raid&&repeatEscape>=2){
  if(abs(previousEscape)===1)blockX=previousEscape*.6
  else blockY=previousEscape*.3
 }
 nerve=0;swX=x;swY=y;swDuration=(chase?1.02-.036*volley:1.02-stage*.078)+(touch?.14:0)+(raid?.08:0)
 if(feast){
  raid=Number(++volley%2===0)
  swDuration=.98-.17*meal+(touch?.1:0)
 }else if(dash)swDuration=escapeWindow()+(target>=0?.24+.095*total():.12)
 swat=swDuration;fx(raid?970:130,raid?220:370,.19)
}
function advance(){
 const row=routes[stage]
 if(seq>=row.length){
 seq=0
 // Change the next circuit without repeating the same task at the seam.
 const offset=1+Math.floor(rand()*(row.length-2))
 routes[stage]=row.slice(offset).concat(row.slice(0,offset))
 }
 job=routes[stage][seq++]
 progress=0
}
function trick(){
 const i=job
 tipTime=0;hits++;chain=t-last<7?chain+1:1;last=t
 beat=t;action=i
 if(i===7)bluff=true
 else react(i)
 if(i===6)fanOff=max(fanOff,t+13)
 if(i===8||i===4)flash=t+4
 if(i===4)fx(1120,1120,.48)
 if(i===8)fx(784,1174,.36,.105)
 if(i===5){next=t+6;awake=max(awake,1)}
 else{
 if(i!==7)awake=max(awake,(i===4||i===8?3.5:flyby()?1.55:2.5)+min(.4,chain*.06))
 if(i===7||i<=3)strike()
 else next=t+2
 }
 fx(444,900,.17);ready=1.1;advance()
}
function crash(shot){
 lastCrash=t
 const id=shot.target
 if(id===3){
  bonk=t;fx(133,38,.34,.25)
  talk(shot.id===1?'My phone just unlocked.':'I should have bought the audiobook.',true,'oof')
  return
 }
 if(id<0||broken[id]>=0){fx(121,53,.16);return}
 broken=broken.slice();broken[id]=t;hits++
 fx(990,100,.27,.21)
 if(id===1){
  flash=t+5;jobs[8][1]=-.65
  shots=[...shots,launch(1,t,-1,0,true,broken)]
  talk('That was a hardcover.',true,'ohno')
 }else{
  next=t+5.5
  talk(recap===2?'One book. My phone. My alarm.':'I hope that’s waterproof.',true,'failed')
  fx(1650,48,.73,.13)
 }
}
function tick(dt){
 alertness+=(Number(awake>0)-alertness)*(1-Math.exp(-dt*(awake>0?7:2.6)))
 if(dash&&total()<4&&flight.length<=t*10+.00001)flight.push([x,y])
 const previous=t
 if(dash&&total()<4)dt=min(dt,30-t)
 t=min(duration,t+dt)
 if(t>176&&Math.floor(t)!==Math.floor(previous)&&t<duration)fx(820,775,.085,.065)
 tipTime-=dt;ready=max(0,ready-dt);flinch=max(0,flinch-dt);
 if(stage!==chapter()&&!swat&&!wasBiting){
 stage=chapter();seq=0;advance()
 chapterAt=t;roast=0
 talk(chapters[stage],true,transitions[stage])
 }
 if(!chase&&t>=166&&!swat){
 chase=true;next=t+1.9;progress=ready=0;wasBiting=false;tipTime=0;fanOff=duration
 talk('I’m up. I’m up! Where are you?',true,'comeon')
 awake=duration-t
 fx(92,460,.6)
 }
 if(awake>0){score+=min(dt,awake)*minute;awake=max(0,awake-dt)}
 const shot=shots.at(-1)
 if(dash&&shot&&previous<shot.end&&t>=shot.end)crash(shot)
 if(dash&&!feast&&total()===4){if(t-max(recapAt,lastCrash)>=1.65)end(true);return}
 const [name,a,b]=jobs[job],dist=at(a,b),inside=dist<radius()
 const dive=!dash&&(keys.has('b')||(!swat&&!chase&&dragId!==null&&inside&&job!==5&&!flyby()))
 depth+=(Number(dive)-depth)*(1-Math.exp(-dt*6))
 if(feast){
  const feeding=at(.36,1.555)<.112&&meal<1
  if(feeding){
   const old=meal
   meal=min(1,meal+dt/3.35)
   if(Math.floor(old*8)!==Math.floor(meal*8))fx(240+meal*220,192,.12,.08)
   if(meal===1&&!swat)strike()
  }
  if(!swat&&t>=next)strike()
  if(t>=deadline){end(false);return}
 }
 const target=closestTrap(),calling=!chase&&!swat&&target>=0&&(dash?!flying()&&t-lastCrash>.38&&t-recapAt>.58&&at(traps[target][1],traps[target][2])<.236:keys.has('q'))
 if(calling){
  lure+=dt
  if(lure>=(dash?.46:.38)){strike(target);if(dash){swX=traps[target][1];swY=traps[target][2]}lure=0;progress=0;ready=1.25}
 }else lure=0
 const available=!dash&&!calling&&!chase&&inside&&!swat&&!ready
 const steady=flyby()||wasBiting||hypot(vx,vy)<(touch?.69:.54)
 if(available&&!steady&&dive)say('Too fast · brake to land',.45)
 const feed=available&&steady&&(job===5?!dive:flyby()?hypot(vx,vy)>.32:dive&&depth>.65)
 wind=feast?0:dash&&broken[2]>=0?-(.7+.54*sin((t-broken[2])*5))*smooth((t-broken[2])/.68):stage>=2&&t>fanOff?(.61+.19*stage)*sin(t*2.1+phaseSeed)*Math.exp(-abs(x-.75)*.63):0
 let dx=+keys.has('d')-keys.has('a'),dy=+keys.has('w')-keys.has('s')
 if(steering())aim=null
 if(aim){
  dx=clamp((aim[0]-x)*6-vx*.79,-1,1)
  dy=clamp((aim[1]-y)*6-vy*.79,-1,1)
 }
 if(dx)dir=Math.sign(dx)
 const power=(feast?1.13-.21*meal:1)*(1-.55*(swat?Number(dive):depth))*5.9
 vx+=(dx*power+wind*2.6-vx*4.45)*dt
 vy+=(dy*power+sin(t*3)*.24-vy*4.45)*dt
 if(calling&&(!dash||(!steering()&&(!aim||at(...aim)<.27)))){
  vx*=1-dt*10;vy*=1-dt*10
  if(dash){x+=(traps[target][1]-x)*dt*7;y+=(traps[target][2]-y)*dt*7}
 }
 if(feed&&!flyby()){vx*=1-7*dt;vy*=1-7*dt;x+=(a-x)*dt*1.7;y+=(b-y)*dt*1.7}
 x=clamp(x+vx*dt,-2.38,1.68);y=clamp(y+vy*dt,1.01,2.17)
 if(feed)progress+=flyby()?1:dt/([0,1.06,0,.96,.69,1.15,.87,0,.72][job])
 else progress=max(0,progress-dt*1.9)
 wasBiting=feed||(feast&&at(.36,1.555)<.112)
 if(progress>=1){trick();wasBiting=false}
 const looking=awake>0||swat>0
 glance+=((looking?clamp((x-.47)*1.8,-1,1):0)-glance)*dt*6
 turn+=(glance-turn)*dt*4
 bank+=(vx-bank)*dt*10
 if(!chase&&stage===4&&roast<2&&t-chapterAt>6+roast*5&&t>until+.7)aside()
 charge=clamp(charge+dt*(at(-1.97,1.63)<.21?1:-1.6),0,5)
 if(!feast&&!calling&&!swat&&t>next&&(chase?t<duration-1.2:at(-1.97,1.63)>.21||charge>=5))strike()
 if(swat){
 if(!dash&&!chase&&keys.has('b')&&danger()<1&&nerve<1){
 nerve=min(1,nerve+dt/(swDuration*.34))
 if(nerve===1)fx(630,920,.12)
 }
 // The palm follows the start of a dodge, then commits to the marked spot.
 if(tracking()){
  swX=x;swY=y
  if(swat-dt<=escapeWindow())fx(915,183,.16,.18)
 }else if(!(dash&&intent>=0)&&swat>swDuration*(intent>=0?.87:raid?.57:.71)){
 const track=raid?3.5:2.8
 swX+=(x-swX)*dt*track;swY+=(y-swY)*dt*track
 }
 swat=max(0,swat-dt)
 if(!swat){
 smack();const d=danger();flinch=.47;next=t+(chase?1.17-volley*.073:max(2.4,7-stage))
 if(d<1){impact=.52;mode='impact';fx(raid?1500:160,24,.37,.33);return}
 if(feast){
  if(meal>=1){secured=true;end(true);return}
  next=t+1.73-.34*meal
  if(volley===2)talk('You came BACK?',true,'what')
  if(volley===4)talk('I’m not a buffet.',true,'no')
 }
 const escape=abs(x-swX)>abs(y-swY)?Math.sign(x-swX):2*Math.sign(y-swY)
 repeatEscape=escape===previousEscape?repeatEscape+1:1
 previousEscape=escape
 if(!chase&&!raid){
 const victim=traps.findIndex(([,a,b],i)=>broken[i]<0&&hypot(a-swX,b-swY)<.26&&(dash||intent===i||nerve===1))
 if(victim>=0){
  broken=broken.slice();broken[victim]=t;recap=victim;recapAt=t
  hits++;awake=max(awake,14/minute);next=t+4
  if(dash){
   const projectile=launch(victim,t,x-swX,y-swY,false,broken)
   if(projectile)shots=[...shots,projectile]
   if(victim===0){fx(1630,38,.77,.14);fx(600,22,.85,.1)}
   if(victim===1){fx(1130,1160,.38);fx(1695,1720,.36)}
   if(victim===2)fx(42,154,1.12,.13)
  }
  if(victim===1){flash=t+5;jobs[8][1]=-.65}
  if(victim===2)fanOff=dash?0:t+24
  if(dash)next=t+(broken[0]>=0?5.5:3.35)
  talk(dash?['That alarm was my only backup.','Why is the camera on?','I turned it UP?','I just lost a fight with my own hand.'][victim]:traps[victim][3],true,traps[victim][4])
  fx([1180,1870,164,99][victim],83,.38,.15)
  say(traps[victim][0]+'   ·   14 min awake',2.3)
 }else if(intent>=0)say('Missed! Get closer before you buzz.',1.4)
 }
 intent=-1
 if(bluff){
 react(7);awake=max(awake,2.3);bluff=false
 }
 if(nerve>=1&&recapAt!==t){
 bonus++;awake=max(awake,8/minute);say('Baited!  8 min awake',1.5);fx(490,1090,.23)
 }
 if(chase){
 if(d<1.4)nearMiss++
 if(volley===3)talk('There goes the lamp.',true,'failed')
 if(volley===5)talk('The interview!',true,'ohno')
 }
 else if(d<1.4&&recapAt!==t){nearMiss++;awake=max(awake,(nerve===1?13:5)/minute);say(nerve===1?'Bait + graze   13 min awake':'Grazed!  5 min awake',1.5);fx(760,1260,.2)}
 if(t-recapAt>2&&!chase&&t>150&&t<175&&d>=1.4&&nearMiss===0)say('Dodge close for a 5 min bonus',1.25)
 fx(raid?728:115,37,.18,.24)
 }
 }
 if(dash&&total()<4&&t>=30){end(false);return}
 if(t>=duration){
 end(score>=120)
}
}
// Silk eye mask on the scanned head, cut around the bridge of the nose.
const mask=group(sleeper)
const silk=fabric(0x17162b)
const band=new T.PlaneGeometry(1,1,64,14),bv=band.attributes.position
const edge=[[],[]]
for(let i=0;i<bv.count;i++){
 const u=2*bv.getX(i),v=2*bv.getY(i)
 const lift=Math.exp(-u*u*35)
 const w=.14+.009*lift+v*(.055-.019*lift-.034*u**6)
 const z=.239-.093*u*u-.058*u**8+.026*lift-.009*v*v
 bv.setXYZ(i,.173*u,w,z)
 if(abs(v)>.999)edge[v>0?1:0].push(new V(.173*u,w,z))
}
band.computeVertexNormals();mesh(mask,band,silk,0,0,0)
for(const row of edge)mesh(mask,new T.TubeGeometry(new T.CatmullRomCurve3(row),64,.002,6,false),brass,0,0,0)
for(const side of [-1,1]){
 const strap=box(mask,silk,.162*side,.144,-.018,.016,.035,.227)
 strap.rotation.y=side*.095
 const star=group(mask);star.position.set(side*.082,.145,.224);star.rotation.y=side*.44
 for(let i=0;i<3;i++){
 const z=group(star);z.position.set(.026*i*side,.018*i,0);z.scale.setScalar(1-i*.2)
 for(let y of [-.011,.011])box(z,brass,0,y,0,.017,.003,.003)
 box(z,brass,0,0,0,.003,.027,.003).rotation.z=-.63
 }
}
box(scene,oak,1.82,.54,-.21,1.49,1.08,.68)
box(scene,oak,1.82,1.10,-.21,1.54,.05,.72)
tube(fan,dark,0,-.426,-.04,.35,.042,.26)
const guard=hand.clone()
scene.add(guard)
const rubbingHand=hand.clone()
scene.add(rubbingHand)
const knuckles=rubbingHand.children.filter(o=>o.isGroup)
const blockingDigits=guard.children.filter(o=>o.isGroup)
const props=dressRoom({T,group,scene,mat,mesh,ball,box,tube,steel,brass,oak,phone,fan,shade,flat})
let lastTime=''
const project=(a,b,z=.36)=>new V(a,b,z).project(camera)
function place(id,a,b,z=.36){
 const p=project(a,b,z);position($(id),p.x*.5*camera.aspect,p.y*.5)
 return p
}
// Shape keys are relative offsets in the original scan's coordinate system.
const base=face.geometry.attributes.position
const shapes=[0,1,2].map(()=>new T.BufferAttribute(new Float32Array(base.count*3),3))
const bell=u=>Math.exp(-u*u)
for(let i=0;i<base.count;i++){
 const x=base.getX(i)*.108,y=base.getY(i)*.108,z=base.getZ(i)*.108
 const front=clamp((z-.09)/.1,0,1)
 const jaw=front*bell((x+.015)/.117)*bell((y-.013)/.09)*clamp((.061-y)/.028,0,1)
 const brow=front*bell((abs(x+.014)-.064)/.046)*bell((y-.212)/.026)
 const cheek=front*bell((abs(x)-.069)/.035)*bell((y-.083)/.048)
 shapes[0].setXYZ(i,0,-.128*jaw,-.047*jaw)
 shapes[1].setXYZ(i,-.034*Math.sign(x)*brow,-.074*brow,.019*brow)
 shapes[2].setXYZ(i,.031*Math.sign(x)*cheek,.065*cheek,.02*cheek)
}
face.geometry.morphTargetsRelative=true
face.geometry.morphAttributes.position=shapes
face.updateMorphTargets()
// A flushed cheek follows the facial vertices in both scenes.
const blush=new T.BufferAttribute(new Float32Array(base.count*3).fill(1),3)
const tones=[]
for(let i=0;i<base.count;i++){
 const weight=bell((base.getX(i)*.108-.096)/.059)*bell((base.getY(i)*.108-.072)/.05)
 if(base.getZ(i)>.8&&weight>.01)tones.push([i,weight])
}
face.geometry.setAttribute('color',blush);face.material.vertexColors=true
let lastBlush=-1
function tint(amount){
 if(lastBlush===amount)return
 lastBlush=amount
 for(const [i,w] of tones)blush.setXYZ(i,1+w*amount*.15,1-w*amount*.72,1-w*amount*.58)
 blush.needsUpdate=true
}
const morning=makeCall({T,cloth,look,face,bug,keys,mat,mesh,box,ball,group,fx,touch,perform,jaw,finish(result){
 outcome=result;mode='end';keys.clear();$('room').hidden=true;hud.classList.remove('calling')
 track('interview_end',{ending:result})
 const endings={
 wake:['You’re<span>hired.</span>','He got the job. You’re his new alarm clock.'],
 mute:['On<span>mute.</span>','He gave the best answer of his life. Nobody heard it.'],
 nap:['Deep<span>sleep.</span>','His first full minute of sleep was billable.']
 }
 const [title,line]=endings[result]
 menu('8 AM   /   Interview over',title,line,'New night　R',Math.floor(score)+' min stolen   ·   '+nearMiss+' close calls')
 $('join').hidden=false;$('join').textContent='Replay interview'
 $('share').hidden=!score;$('review').hidden=true
 fx(330,result==='wake'?880:165,.44)
}})
function smooth(u){u=clamp(u,0,1);return u*u*(3-2*u)}
function pose(){
 const home=mode==='menu',portrait=camera.aspect<1,lit=awake>0&&stage>0,day=clamp((t-128)/52,0,1)
 const follow=dash?(portrait?.97:.68):portrait?.964:.844,zoom=feast?(portrait?2.43:1.91):dash?(portrait?3.16:2.48):(portrait?2.76:2.13)-depth*.65
 if(showing){
  const cut=curtain.at-curtain.clip.hit
  camera.position.set(.19+.13*smooth((cut+.4)/2),1.59,portrait?2.14:1.79)
  camera.lookAt(portrait?.44:.045,portrait?1.12:1.427,.29)
 }else if(home&&portrait){camera.position.set(-.28,1.96,2.75);camera.lookAt(.34,.86,.09)}else if(home||mode==='end'){camera.position.set(-.46,1.92,home?2.58:2.29);camera.lookAt(portrait?.44:-.13,portrait?1.09:1.25,.09)}
 else{
 const linger=t-recapAt,focus=recap>=0?smooth(linger/.13)*(1-smooth((linger-.42)/.68))*.66:0
 let cx=(follow*x+(1-follow)*.06)*(1-focus)+(traps[recap]?.[1]||0)*focus,cy=(1.48+(y-1.45)*.45)*(1-focus)+(traps[recap]?.[2]||0)*focus
 if(inReel()){
  const clip=clips[clipIndex],a=traps[clip.id],u=smooth((cursor-clip.hit+.93)/2.5)
  cx=a[1]+.1;cy=a[2]+.015
  camera.position.set(cx-.14+.28*u,cy+.16,(portrait?2.34:1.81)-u*.23)
 }else camera.position.set(cx+.09,cy+.23,zoom-(dash?focus*.68:0));camera.lookAt(cx,cy,.31)
 }
 // Follow the actual path, including a second projectile after a collision.
 const shot=shots.at(-1)
 if(shot&&!showing&&t-shot.end<.85&&mode!=='end'){
  const [a,b]=arc(shot,t)
  const weight=smooth((t-recapAt)/.22)*(1-smooth((t-shot.end-.31)/.54))
  const distance=portrait?2.84:2.15
  const goal=new V(a,b+.17,distance)
  camera.position.lerp(goal,weight)
  const prev=camera.quaternion.clone()
  camera.lookAt(a,b,.22)
  camera.quaternion.slerp(prev,1-weight)
 }
 camera.updateMatrixWorld()
 const age=t-beat, start=t-chapterAt
 const jerk=sin(min(.42,t-bonk)*15)*Math.exp(-5*(t-bonk))
 const breath=sin(clockTime*1.43+.18*sin(clockTime*.73))
 const load=swat?1-swat/swDuration:0
 const brace=swat?smooth(load/.65):smooth(flinch/.47)
 const hitTime=t-recapAt
 const surprise=recap<0?0:smooth(hitTime/.16)*(1-smooth((hitTime-1.13)/.88))
 const stare=surprise*(recap===2?1:recap===3?0:-1)
 const rise=alertness
 const recoil=flinch>0?sin((.47-flinch)*13.37)*(flinch/.47)**1.5:0
 const twitch=age<1.6?sin(11*age)*Math.exp(-age*2.8):0
 const side=action===0?1:action===2?-1:0
 const wince=action===1||action===3?Math.exp(-age*3):0
 const since=broken[3]<0?100:t-broken[3]
 const rub=smooth((since-.12)/.32)*(1-smooth((since-1.41)/.61))
 // Follow the slap with the same wrist trajectory through contact, rub and release.
 const contact=since<2.15&&!swat&&t-next<0&&hypot(swX-.44,swY-1.45)<.26
 look.contact.value=contact?rub:0
 rubbingHand.visible=contact
 if(contact){
  const settle=smooth(since/.21),leave=smooth((since-1.48)/.67)
  const stroke=sin(13*since)*rub
  rubbingHand.position.set(swX+(.545-swX)*settle+.65*leave+.016*stroke,
   swY+(1.31-swY)*settle-.84*leave+.032*stroke,.367-.059*settle+.21*leave)
  rubbingHand.rotation.set(.13*rub,-.21*rub,.74-.31*settle+.08*stroke)
  rubbingHand.scale.setScalar(.93-.24*settle)
  for(let i=0;i<4;i++){
   const f=knuckles[i],pulse=sin(13*since+i*.55)
   f.rotation.x=rub*(-.13+.07*pulse)
   f.rotation.z=(1.5-i)*(.063+.025*rub)
   flex(f,rub*(.33+.055*i-.088*pulse))
  }
  flex(knuckles[4],.36*rub)
 }
 tint(broken[3]<0?0:smooth(since/.27)*(.6+.4*Math.exp(-since/7)))
 const open=max(jaw(),abs(jerk),.65*surprise*(1-smooth((hitTime-.29)/.45)))
 const blink=1-bell(sin(clockTime*1.1)*16)
 look.set(stage>0?0:blink*(1-rub)*(1-min(1,abs(jerk)*4))*clamp(.55*rise+.64*brace+.85*surprise-abs(recoil)*2,0,1),.16*turn+.095*stare,-.035*surprise,open)
 face.morphTargetInfluences[0]=open+.18*(1-rise)*(1+breath)
 face.morphTargetInfluences[1]=clamp(.4*rise+.45*brace-.72*surprise+wince+abs(recoil)-.28*open,-.9,1)
 face.morphTargetInfluences[2]=clamp(.32*open+wince+abs(twitch),0,1)
 chest.position.y=.912+.011*breath+.032*rise
 chest.rotation.z=.058*brace+.024*recoil
 blanket.morphTargetInfluences[0]=.5+.37*breath+.32*rise
 blanket.morphTargetInfluences[1]=brace+.33*recoil
 blanket.position.y=.005*breath+.009*rise
 const drop=stage===1?1-smooth(start/.72):0
 mask.visible=!home&&stage>0
 mask.position.set(0,.158*drop,.042*sin(PI*drop))
 mask.rotation.z=.045+.14*recoil+.13*drop
 sleeper.position.x=.47+.026*brace-.038*rub+.021*stare
 sleeper.position.y=1.29+.032*brace+.029*surprise+.005*breath+.026*rise-.018*recoil
 sleeper.rotation.x=-.71-.39*jerk+.21*rise+.115*brace+.18*surprise-.10*recoil+.09*wince+.032*open+.06*twitch
 sleeper.rotation.y=-.32+.3*jerk-.29*rub+.45*turn*(1-surprise)+.62*stare+.16*recoil+.39*side*twitch+.027*sin(clockTime*1.24)
 sleeper.rotation.z=-.11+.21*rub-.082*brace+.12*recoil-.16*side*twitch+.05*sin(t*1.8)*rise
 lamp.intensity=home?6.5:chase&&volley>=3?.28+flinch*abs(sin(t*54))*9:3+(lit?4:0)
 warm.intensity=(lit?2.8:0)+day*4+(impact&&raid?12*abs(sin(clockTime*60)):0)
 moon.intensity=2.1+day*3;moon.color.setRGB(.24+.76*day,.51+.23*day,1-.55*day)
 lockScreen()
 screen.color.setScalar(flash>t?1:.34)
 const ring=clamp(flash-t-3,0,1)
 props(t,clockTime,broken,flash,shots)
 // Share the resting place between the 3D prop, its light and the night objective.
 if(!dash){
  jobs[8][1]=broken[1]<0?-.79:clamp(phone.position.x,-2.32,1.63)
  jobs[8][2]=max(1.08,phone.position.y)
 }
 light.position.set(phone.position.x,phone.position.y+.05,phone.position.z+.26)
 light.intensity=flash>t?.48+.14*ring*sin(clockTime*54):0
 rotor.rotation.z=broken[2]>=0&&t>fanOff?(t-broken[2])*34:stage>=2&&t>fanOff?(t-fanOff)*28:0
 const clockFace=broken[0]>=0&&t-broken[0]>.32?'--:--':time()
 if(lastTime!==clockFace){
 lastTime=clockFace;ink.fillStyle='#090910';ink.fillRect(0,0,384,124);ink.fillStyle='#ff4b31';ink.fillText(lastTime,192,101);clockTex.needsUpdate=true
 }
}
function drawSprint(){
 if(feast){
  $('count').style.color='#ff9477'
  const q=project(.36,1.555)
  position($('target'),clamp(q.x,-.77,.77)*camera.aspect*.5,clamp(q.y,-.57,.57)*.5,.071)
  $('target').hidden=!!swat||!!impact
  $('target').className=''
  $('target').style.background='conic-gradient(#ff614840 '+360*meal+'deg,#40142833 0)'
  $('spot').textContent=abs(q.x)>.77?(q.x<0?'← Nose':'Nose →'):wasBiting?'Feeding…':'Land here'
  $('count').textContent=Math.floor(meal*100)+'%'
  $('timer').textContent=max(0,deadline-t).toFixed(1)+'s left'
  $('tip').textContent=impact?'Swatted!':swat?danger()>=1?'Stay clear!':meal>=1?'Last swat! Get away!':blocking()?'Two hands! Change direction':raid?'Racket! Dodge sideways':'Dodge!':wasBiting?'Stay until he swings':'Fly to his nose to fill up. Dodge on red.'
  $('tip').classList.toggle('urgent',!!swat&&danger()<1)
  return
 }
 const all=total()===4
 const left=max(0,30-t)
 $('count').textContent=all?seconds(finishTime()):left.toFixed(1)+'s'
 $('count').style.color=all?'#94ffca':left<6?'#ff8469':''
 let closest=-1,distance=Infinity
 for(const {el,i} of route){
  const d=at(traps[i][1],traps[i][2])
  el.className=broken[i]>=0?'done':''
  if(pace&&pace.splits[i]<=t)el.classList.add('passed')
  if(broken[i]<0&&d<distance){distance=d;closest=i}
 }
 const reveal=t-recapAt>.77&&!flying()&&t-lastCrash>.6
 markers.forEach((marker,i)=>{
  const [,a,b]=traps[i],dot=project(a,b)
  const edge=abs(dot.x)>.8,active=i===closest
  marker.hidden=!!impact||broken[i]>=0||i===intent||!reveal||(edge&&!active)||!!swat
  if(marker.hidden)return
  marker.className='otherTarget'+(active?' nearest':'')+(edge?' edge':'')
  marker.textContent=edge?(dot.x<0?'← '+checkpoints[i]:checkpoints[i]+' →'):checkpoints[i]
  position(marker,clamp(dot.x,-.77,.77)*.5*camera.aspect,clamp(dot.y,-.42,.32)*.5+.105)
 })
 $('pace').hidden=!pace
 $('ghost').hidden=!pace||all||t>pace.time
 if(pace){
  const [a,b]=pace.position(t)
  const dot=project(a,b)
  ghostBug.visible=!$('ghost').hidden&&mode==='play'&&abs(dot.x)<.9&&at(a,b)>.06
  ghostBug.position.set(a,b,.36);ghostBug.scale.setScalar(.098)
  ghostBug.quaternion.copy(camera.quaternion)
  if(pace.position(t+.08)[0]<a)ghostBug.rotateY(PI)
  ghostWings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(.35+.92*sin(wingTime+.9)))
  const ghost=$('ghost')
  position(ghost,clamp(dot.x,-.89,.89)*.5*camera.aspect,clamp(dot.y,-.58,.58)*.5)
  ghost.textContent=abs(dot.x)>.89?(dot.x<0?'‹':'›'):''
  ghost.classList.toggle('offscreen',!!ghost.textContent)
  $('pace').textContent=(rival?'Rival':'Best')+'   '+seconds(pace.time)+'   ·   '+pace.splits.filter(v=>v<=t).length+'/4'
 }
 pointer.style.left=clamp(12+(x+2.2)*21,2,98)+'%'
 $('target').hidden=true
 const tip=$('tip')
 $('swat').classList.toggle('tracking',tracking())
 tip.classList.toggle('urgent',!!swat&&!tracking()&&danger()<1&&!waiting)
 $('timer').textContent=total()+' / 4 hits'+(wind<-.5?' · Wind ←':'')
 if(flying()){tip.textContent=shots.at(-1).id===2?'Hardcover incoming!':'There goes the phone!';return}
 if(t-lastCrash<1.14&&t-bonk<1.14){tip.textContent='Right in the face!';return}
 if(t-lastCrash<1.14&&combo()>0){tip.textContent=combo()===2?'Triple hit! Books → Phone → Glass':'Double hit! '+pathNames().slice(-2).join(' → ');return}
 if(all){tip.textContent='Four for four!';return}
 if(impact){tip.textContent='Too late!';return}
 if(swat){
  if(waiting)tip.textContent=touch?'Tap away from his face to dodge':'Click away or press ← to dodge'
  else if(tracking())tip.textContent='Wait for red…'
  else if(danger()>=1)tip.textContent=intent>=0?'Stay clear. He’s going to hit '+['the glass','his phone','the books','himself'][intent]+'!':'Stay clear!'
  else if(!blocking())tip.textContent=intent===1?'Dodge! ← Glass   /   Face →':intent===2?'Dodge left to launch a book!':'Dodge! Get out of the red zone'
  return
 }
 route.find(o=>o.i===closest).el.classList.add('active')
 if(lure){
  tip.textContent=closest===2?'On red, fly left to launch a book':closest===1?'On red, fly left for glass or right for his face':'He hears you…'
  const el=markers[closest]
  el.textContent='Stay here'
  el.style.setProperty('--fill',(lure/.46*100)+'%')
  el.classList.add('baiting')
 }else if(t-recapAt<1.24)tip.textContent=['Alarm dead · More time to hide','Camera on · Slower reactions','Fan on high · Wind blows left','He slapped himself!'][recap]
 else tip.textContent=(touch?'Tap':'Fly to')+' '+['the glass','his phone','the books','his cheek'][closest]+'. Hover until he swings.'

}
function draw(){
 ghostBug.visible=false
 const intro=mode==='menu',play=showing||['play','impact','replay'].includes(mode)
 if(audio){
 pan.pan.setTargetAtTime(clamp((x-.47)*1.25,-.87,.87),audio.currentTime,.08)
 breathing.gain.setTargetAtTime(!awake&&!muted&&mode==='play'?.24:0,audio.currentTime,.09)
 air.gain.setTargetAtTime(mode==='play'&&!muted?.014+abs(wind)*.07+.10*sin(PI*(swat||0)/(swDuration||1)):0,audio.currentTime,.045)
 vol.gain.setTargetAtTime(mode==='play'&&!muted?(.013+depth*.025+lure*.08)*(jaw()>.01?.4:1):0,audio.currentTime,.04)
 buzz.frequency.setTargetAtTime(380+lure*390+abs(vx||0)*67+sin(clockTime*23)*9+depth*106,audio.currentTime,.04)
 }
 abdomen.scale.set(.38+.10*meal,.102+.13*meal,.1+.13*meal)
 amber.color.setRGB(.295+.47*meal,.04-.03*meal,.011)
 bug.visible=intro||play
 bug.position.copy(intro?coords((camera.aspect<1?-.093:min(.16,camera.aspect*.14))+.023*cos(clockTime*1.7),(camera.aspect<1?(innerHeight<=680?.302:.237):.092)+.028*sin(clockTime*2.2),.56):new V(x,y,.36))
 if(play){
 // Travel along the sightline so approaching a target preserves aim.
 const dz=(.29*(1-depth))/(camera.position.z-.36)
 bug.position.lerp(camera.position,dz)
 }
 if(feast&&wasBiting){
  const nose=sleeper.localToWorld(new V(-.01,.122,.28))
  nose.x-=dir*.015;nose.y+=.048;nose.z+=.039
  bug.position.lerp(nose,smooth((.112-at(.36,1.555))/.074))
 }
 bug.quaternion.copy(camera.quaternion);bug.rotateY(dir===1?0:PI);bug.rotateX(bank*.36);bug.rotateZ(wasBiting?-.86:(vy||0)*.31)
 bug.scale.setScalar(intro?min(.116,camera.aspect*.174):(.104-.032*depth)*(impact?.28:1))
 wings.forEach((o,i)=>o.rotation.x=(i?1:-1)*(.35+.92*sin(wingTime)))
 guard.visible=hand.visible=racket.visible=false
 if(play){
 const [name,a,b]=jobs[job],r=radius(),p=project(a,b)
 const off=abs(p.x)>.8||abs(p.y)>.65
 const px=abs(project(a+r,b).x-p.x)*innerWidth
 position($('target'),clamp(p.x,-.76,.76)*.5*camera.aspect,clamp(p.y,-.58,.58)*.5,max(.031,px/innerHeight*.5))
 $('target').hidden=t-recapAt<1.4||lure>0||chase||!!swat||!!impact||ready>.5
 $('target').classList.toggle('away',off);$('target').dataset.dir=p.x<0?'←':'→'
 $('target').style.background='conic-gradient(#ffce4a40 '+progress*360+'deg,#ffdc7317 0)'
 $('target').style.borderColor=wasBiting?'#fff':'#ffdc69'
 $('spot').textContent=wasBiting?Math.floor(progress*100)+'%':name
 place('bug',x,y);$('bug').hidden=!(swat&&nerve>0)
 $('bug').style.setProperty('--bait',nerve*360+'deg')
 $('count').textContent=score>=120?Math.floor(score)+' min ✓':Math.floor(score)+' / 120'
 $('timer').textContent=time()+' AM'
 $('state').textContent=awake>0?'Awake · '+Math.ceil(awake*minute)+' min':'Sleeping'
 $('alert').value=awake*10
 $('quote').textContent=t<until?quote:''
 $('guard').hidden=!swat||!blocking()
 $('swat').hidden=!swat
 if((swat||impact||flinch>.13)&&!rubbingHand.visible){
 const ratio=impact?0:swat?swat/swDuration:clamp((.47-flinch)/.34,0,1)
 const e=swat?ratio**1.48*(dash&&intent>=0?.27:1):smooth(ratio)
 const arc=sin(PI*e)
 const closeSlap=!raid&&hypot(swX-.44,swY-1.45)<.26
 const obj=raid?racket:hand;obj.visible=true
 obj.position.set(swX+max(1.86,camera.aspect*1.5)*e,swY-1.55*e+.28*arc,(.46-(closeSlap?.093:0))+.23*arc)
 if(dash&&!raid&&intent>=0&&!tracking()){
  const sweep=clamp((x-swX)*2,-1,1)
  obj.position.x-=sweep*arc*.46
 }
 obj.rotation.set(.46*ratio-.14*arc,.48*arc,raid?-.2*arc:.74+.27*arc)
 if(raid){obj.scale.set(.57,1.05,1);wire.color.set(flinch||impact?0xffffff:0x74dfff)}
 else{thumb.rotation.z=.71+.21*arc;flex(thumb,.23+.27*e);hand.scale.setScalar(closeSlap?.93:1.48);fingers.forEach((f,i)=>{flex(f,.06+smooth((e+.05*i)*1.45)*(.41+.1*i));f.rotation.x=-smooth((e-.04*i)*1.5)*(.28+i*.095);f.rotation.z=(1.5-i)*(.084+.074*arc)})}
 if(blocking()){
  const a=swX+blockX,b=swY+blockY
  guard.visible=true
  guard.position.set(a-max(1.86,camera.aspect*1.5)*e,b-1.35*e+.25*arc,.46+.21*arc)
  guard.rotation.set(.3*ratio,-.4*arc,blockX?-1.25:-.22)
  guard.scale.set(-1.48,1.94,1.48)
  blockingDigits.forEach((digit,i)=>flex(digit,.07+e*(.28+.07*i)))
  place('guard',a,b)
  $('guard').style.width=abs(project(a+(blockX?.46:.26),b).x-project(a,b).x)*innerWidth+'px'
  $('guard').style.height=abs(project(a,b+(blockY?.46:.26)).y-project(a,b).y)*innerHeight+'px'
 }
 place('swat',swX,swY)
 $('swat').style.width=abs(project(swX+(raid?.175:.26),swY).x-project(swX,swY).x)*innerWidth+'px'
 $('swat').style.height=abs(project(swX,swY+(raid?.325:.26)).y-project(swX,swY).y)*innerHeight+'px'
 $('swat').firstChild.style.transform='scale('+ratio+')'
 }
 const hold=touch?'IN':'Space'
 const hint=job===5?'Release '+hold+' and stay in the shade':flyby()?'Fly through at speed':at(a,b)<r?'Hold '+hold:'Press and hold the gold target'
 $('target').style.borderColor=job===5?'#8efbee':flyby()?'#fff6ca':'#ffdc69'
 $('target').classList.toggle('rush',flyby())
 const trap=closestTrap()
 $('prank').hidden=chase||!!swat||!!impact||t-recapAt<1.5
 $('prank').textContent=trap<0?(total()===4?'All four pranks landed':(touch?'Buzz':'Q')+' near water, phone, fan or face   ·   '+total()+'/4'):(lure?'Luring… '+Math.round(lure/.38*100)+'%':'Hold '+(touch?'Buzz':'Q')+'  ·  '+traps[trap][0])
 $('prank').classList.toggle('armed',trap>=0)
 $('risk').hidden=chase||!swat||danger()>=1
 $('risk').textContent=nerve>=1?'8 MIN   ·   GET OUT':nerve>0?'BAIT   '+Math.floor(nerve*100)+'%':'Hold '+hold+' to bait   8 min'
 if(swat||wasBiting||tipTime<=0)$('tip').textContent=swat?(danger()<1?(raid?'Racket! Dodge sideways':bluff?'Bait him! Fly out of red':'Release and dodge!'):'Stay clear'):wasBiting?(job===5?'Stay quiet…':'Hold…'):job!==5&&at(-1.97,1.63)<.21?charge>=4?'Too hot! Get out':('Hidden · heat '+Math.floor(charge*20)+'%'):(abs(wind)>.45?(wind>0?'Wind →   ·   ':'← Wind   ·   '):'')+hint
 if(swat&&blocking()){
  $('risk').hidden=true
  $('tip').textContent=danger()<1?'Two hands! '+(blockY?'Dodge sideways':'Fly up or down'):'Stay clear of both hands'
 }else if(swat&&intent>=0)$('risk').hidden=true
 $('bar').classList.toggle('chase',chase)
 if(chase){
 $('state').textContent='Alarm in '+Math.ceil(duration-t)+' s'
 $('alert').value=100*(duration-t)/14
 if(!swat)$('tip').textContent=next>duration-1.2?'Listen…':volley===0?'He’s up! Survive the last 14 seconds':volley%2?'Racket coming · move sideways':'Palm coming · keep moving'
 }
 if(intent>=0&&swat)$('risk').textContent='Fly out! Let him hit it.'
 if(lure>0)$('tip').textContent='Get ready to dodge'
 if(dash&&!showing){
  hud.classList.toggle('feast',feast)
  drawSprint()
 }
 if(mode==='replay')$('tip').textContent=inReel()&&flying()?(shots.at(-1).id===2?'The art of staying calm':'Incoming call'):inReel()?((clipIndex+1)+' / '+clips.length+'   ·   '+names[clips[clipIndex].id]):'Replay   ½×'
 }
 renderer.render(scene,camera)
}
let prev=performance.now()
function frame(now){
 let dt=clamp((now-prev)/1000,0,.1);prev=now
 if(mode!=='pause')clockTime+=dt
 wingTime+=dt*(wasBiting?49:141)
 if(mode==='call'||callPaused){
 if(audio){air.gain.setTargetAtTime(0,audio.currentTime,.03);breathing.gain.setTargetAtTime(0,audio.currentTime,.03);vol.gain.setTargetAtTime(muted||callPaused?0:.012,audio.currentTime,.03)}
 if(!callPaused)morning.frame(dt,renderer)
 return
 }
 if(mode==='replay')playback(dt)
 if(mode==='impact'){impact=max(0,impact-dt);if(!impact)end(false)}
 if(!dash&&mode==='play'&&t-recapAt<.48)dt*=.53
 if(!dash&&mode==='play'&&swat&&swat<.17&&danger()<1.45)dt*=.61
 if(mode==='play'&&waiting){
  if(!aim&&!steering())dt=0
  else waiting=false
 }
 if(mode==='play')while(dt>0&&mode==='play'){const d=min(.01,dt);tick(d);dt-=d}
 if(mode==='play'||mode==='impact')capture()
 // Render the opening slap behind the buttons without changing the scored run.
 if(mode==='end'&&curtain){
  const {clip}=curtain
  curtain.at=min(clip.hit+1.84,curtain.at+dt*(abs(curtain.at-clip.hit)<.17?.33:.67))
  const now=clockTime
  restore(clip.frames.find(f=>f[13]>=curtain.at)||clip.frames.at(-1))
  showing=true;pose();draw();showing=false
  restore(tape.at(-1));clockTime=now
 }else{pose();draw()}
}
$('dash').disabled=$('start').disabled=false
$('help').textContent=touch?'Tap to fly · Dodge on red':'Click or use WASD to fly · Dodge on red'
renderer.setAnimationLoop(frame)
