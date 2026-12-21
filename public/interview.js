// The morning call uses the same actor, photographed by a fixed webcam.
export function makeCall({T,cloth,look,face,bug,keys,mat,mesh,box,ball,group,fx,touch,perform,jaw,finish}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.01,12)
 const $=id=>document.getElementById(id)
 const actor=group(scene),head=group(actor),model=face.clone(),insect=bug.clone()
 // Tuck the scanned shoulders inside the jacket without changing the night model.
 head.add(model);scene.add(insect)
 model.geometry=face.geometry.clone()
 const vertices=model.geometry.attributes.position
 for(let i=0;i<vertices.count;i++){
  const weight=Math.min(1,Math.max(0,(-vertices.getY(i)-.86)/.84))
  vertices.setX(i,vertices.getX(i)*(1-.72*weight))
  vertices.setZ(i,vertices.getZ(i)*(1-.34*weight))
 }
 const navy=mat(0x1d2a3f),linen=mat(0xe7e1d6),tie=mat(0x933d36),oak=mat(0x885a37),rubber=mat(0x191b23)
 // A jacket with sloping shoulders and overlapping lapels.
 const shirt=mat(0xb9b9bc,{side:T.DoubleSide})
 const suit=mat(0x1e2939,{bumpMap:cloth,bumpScale:.075,side:T.DoubleSide})
 const fold=mat(0x303c50,{bumpMap:cloth,bumpScale:.064,side:T.DoubleSide})
 linen.side=tie.side=T.DoubleSide
 function panel(m,rows){
  const geom=new T.BufferGeometry(),indices=[]
  for(let i=2;i<rows.length;i+=2)indices.push(i-2,i-1,i,i-1,i+1,i)
  geom.setAttribute('position',new T.Float32BufferAttribute(rows.flat(),3))
  geom.setIndex(indices);geom.computeVertexNormals()
  geom.setAttribute('uv',new T.Float32BufferAttribute(rows.flatMap(([x,y])=>[x*1.8,y*1.8]),2))
  return mesh(actor,geom,m,0,0,0)
 }
 for(const side of [-1,1]){
  const piece=(m,pts)=>panel(m,pts.map(([x,y,z])=>[side*x,y,z]))
  piece(suit,[[0,-.089,.015],[.126,-.09,.006],[0,-.146,.10],[.257,-.139,.028],
   [0,-.222,.172],[.398,-.177,.02],[0,-.302,.205],[.47,-.238,.017],
   [0,-.425,.238],[.50,-.40,.006],[0,-.76,.21],[.52,-.75,.023]])
  piece(shirt,[[0,-.114,.126],[.108,-.097,.096],[0,-.159,.189],[.154,-.156,.134],
   [0,-.24,.212],[.157,-.25,.19],[0,-.44,.25],[.086,-.44,.224]])
  piece(fold,[[.117,-.09,.092],[.146,-.092,.076],[.124,-.15,.165],[.238,-.169,.14],
   [.117,-.19,.192],[.19,-.183,.165],[.112,-.201,.201],[.242,-.207,.149],
   [.084,-.297,.235],[.17,-.309,.204],[.026,-.50,.262],[.07,-.49,.247]])
  piece(linen,[[.09,-.076,.055],[.119,-.087,.03],[.065,-.116,.15],[.143,-.131,.117],
   [.009,-.145,.228],[.11,-.213,.214],[.07,-.235,.23],[.08,-.244,.229]])
  const sleeve=ball(actor,suit,.395*side,-.438,-.025,.227,.565,.344)
  sleeve.rotation.z=side*.2
  ball(head,rubber,.176*side,.101,.031,.09,.175,.155)
  ball(head,navy,.217*side,.101,.031,.023,.115,.106)
 }
 const hoop=mesh(head,new T.TorusGeometry(.188,.016,12,64,Math.PI),rubber,0,.103,.01)
 hoop.scale.y=1.69
 const knot=panel(tie,[[-.044,.036,.004],[.044,.036,.004],[-.041,.006,.021],[.041,.006,.021],[-.022,-.036,.007],[.022,-.036,.007]])
 knot.position.set(0,-.191,.222)
 const blade=panel(tie,[[-.021,0,0],[.021,0,0],[-.03,-.046,.015],[.03,-.046,.015],[-.046,-.25,.045],[.046,-.25,.045]])
 blade.position.set(0,-.22,.228)
 const boom=new T.CatmullRomCurve3([new T.Vector3(.204,.106,.08),new T.Vector3(.193,.025,.21),new T.Vector3(.115,.01,.285)])
 mesh(head,new T.TubeGeometry(boom,20,.006,8,false),rubber,0,0,0)
 ball(head,rubber,.115,.01,.285,.077,.037,.044)
 box(scene,mat(0xa6b2ad),0,0,-1.4,9,6,.05)
 for(let i=0;i<3;i++){
  box(scene,oak,.7,i*.39-.55,-1,.91,.026,.31)
  for(let j=0;j<8;j++){
   const height=.19+.09*Math.sin(j*14+i)
   box(scene,[navy,tie,linen,oak][(j+i)%4],.44+j*.075,i*.39-.53+height/2,-.98,.069,height,.18)
  }
 }
 const sky=new T.MeshBasicMaterial({color:0xfff2df})
 box(scene,sky,-1,0,-1.23,1.12,3,.08)
 for(let j=0;j<20;j++)box(scene,linen,-1,j*.11-.99,-1.17,1.2,.033,.09).rotation.x=.45
 scene.add(new T.HemisphereLight(0xfff3e7,0xb4bbde,1.15))
 const trim=mat(0x40291e)
 for(let j=0;j<3;j++){
  for(let i=0;i<8;i++){
   for(const h of [.036,.049])box(scene,trim,.44+i*.075,j*.39-.53+h,-.887,.064,.004,.003)
  }
 }
 const sun=new T.DirectionalLight(0xffe2bb,2.35);sun.position.set(-2,2,1);scene.add(sun)
 const rim=new T.DirectionalLight(0x91cfff,1.8);rim.position.set(2,.5,-2);scene.add(rim)
 let t,x,y,vx,vy,credit,side,result,at
 const movingWings=insect.children.filter(o=>o.isGroup)
 const fallback=['“Can somebody wake the candidate?”','“What’s your greatest weakness?”','“Could you tell us about a time you showed initiative?”']
 let held=0
 for(const [id,sign] of [['wake',-1],['mute',1]]){
  const button=$(id)
  button.onpointerdown=e=>{
   if(!e.isPrimary)return
   e.preventDefault()
   button.setPointerCapture(e.pointerId)
   held=sign
  }
  button.onlostpointercapture=()=>{held=0}
  button.oncontextmenu=e=>e.preventDefault()
 }
 window.addEventListener('blur',()=>held=0)
 let lines=fallback
 const fracture=group(camera)
 scene.add(camera)
 for(let i=0;i<9;i++){
  const points=[]
  for(let j=0;j<8;j++)points.push(new T.Vector3(.034+.0045*j*Math.cos(i*2.4)+.001*Math.sin(j*2+i),.016+.0045*j*Math.sin(i*2.4),-.1))
  fracture.add(new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xc9efff,transparent:true,opacity:.42})))
 }
 function start(hit){
  look.contact.value=0
  model.geometry.setAttribute('color',face.geometry.attributes.color)
  fracture.visible=hit[1]>=0
  lines=[hit[1]>=0?'“Is that crack on your end or ours?”':fallback[0],
   hit[3]>=0?'“Did you get hit in the face?”':hit[0]>=0?'“Is that water dripping?”':fallback[1],
   hit[2]>=0?'“Tell us about your organizational skills.”':fallback[2]]

  held=t=x=vx=vy=credit=side=at=0;y=.16;result=''
  keys.clear();fx(620,970,.22);$('room').hidden=false
 }
 function frame(dt,renderer){
  t+=dt
  const ratio=innerWidth/innerHeight
  camera.aspect=ratio;camera.position.set(0,.052,Math.max(1.59,.84/ratio));camera.updateProjectionMatrix()
  const width=Math.min(.205,.29*ratio)
  const targetY=sign=>(sign<0?.009:-.14)-.023*Math.sin(t*2.1)
  const limit=Math.min(.6,ratio*.43)
  if(!result){
   const dx=Number(keys.has('d'))-Number(keys.has('a')),dy=Number(keys.has('w'))-Number(keys.has('s'))
   vx+=(dx*.68-vx)*(1-Math.exp(-dt*6));vy+=(dy*.68-vy)*(1-Math.exp(-dt*6))
   x=Math.max(-limit,Math.min(limit,x+vx*dt));y=Math.max(-.27,Math.min(.31,y+vy*dt))
   if(held){
    vx=vy=0
    const move=1-Math.exp(-dt*8)
    x+=(held*width-x)*move
    y+=(targetY(held)-y)*move
   }
   const close=Math.hypot(Math.abs(x)-width,y-targetY(x))<Math.min(.089,ratio*.16)
   const act=close&&(held||keys.has('b'))
   if(Math.sign(x)!==side)credit=0
   if(act){vx*=Math.exp(-12*dt);vy*=Math.exp(-12*dt)}
   side=Math.sign(x)
   credit=Math.max(0,credit+(act?dt: -dt*1.4))
   if(credit>=.82||t>15){
    result=credit>=.82?(side<0?'wake':'mute'):'nap';at=t;perform(result==='wake'?'hello':result==='nap'?'groan':'');fx(result==='wake'?330:610,result==='wake'?880:147,.36)
   }
  }
  const elapsed=t-at,awake=result==='wake'||result==='mute'
  const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
  const wake=awake?ease(elapsed/.22):0
  const startle=wake*Math.exp(-elapsed*3.8)*Math.sin(elapsed*12)
  const panic=result==='mute'?ease((elapsed-.84)/.3):0
  const slump=result==='nap'?ease(elapsed/1.18):0
  const nod=(1-wake)*(.21+.085*Math.sin(t*2.1))+.27*slump
  head.rotation.set(nod+.025*wake-.27*startle+.14*panic+.03*Math.sin(t*3),.09*Math.sin(t*1.6)-.14*startle+.21*panic,.075*Math.cos(t*2)+.18*slump)
  head.position.y=-nod*.22+.036*startle
  const speech=result==='mute'?(.48+.35*Math.cos(elapsed*21)+.14*Math.sin(elapsed*13))*(1-panic):result?jaw():.14+.14*Math.sin(t*2.1)
  model.morphTargetInfluences[0]=speech+.33*panic
  model.morphTargetInfluences[1]=-.47*wake+.57*panic
  model.morphTargetInfluences[2]=result==='wake'?ease((elapsed-.53)/.5):0
  const blink=1-Math.exp(-(((elapsed-.68)/.065)**2))
  look.set(wake*blink,-.12*Math.sin(t*1.6)+.18*panic-.07*startle+.046*Math.tanh(14*Math.sin(3.2*elapsed)),-.063*panic+.013*wake,speech+.33*panic)
  actor.position.y=.006*Math.sin(t*1.72)+.024*wake+.037*startle-.034*slump
  actor.rotation.z=.04*slump-.034*startle
  knot.rotation.z=.01+.11*startle
  blade.rotation.z=-.03+.26*startle
  const f=camera.position.z*.669
  insect.position.set(x*f*.52,.052+y*f*.52,camera.position.z*.48)
  insect.rotation.set(.18*Math.sin(t*55),vx<0?Math.PI:0,.18*Math.cos(t*23))
  insect.scale.setScalar(.046*f)
  movingWings.forEach((w,i)=>w.rotation.x=(i?1:-1)*Math.sin(t*143))
  for(const [id,sign] of [['wake',-1],['mute',1]]){
   const el=$(id)
   el.style.left=(innerWidth/2+sign*width*innerHeight)+'px'
   el.style.top=(.5-targetY(sign))*innerHeight+'px'
   el.hidden=!!result
   el.style.setProperty('--fill',side===sign?Math.min(100,credit/.82*100)+'%':'0%')
  }
  $('callTime').textContent=result?result==='mute'?'MIC OFF':'LIVE':'00:'+String(Math.ceil(15-t)).padStart(2,'0')
  $('question').textContent=result?({wake:'“Hello!”',mute:'“Great answer, probably. You’re on mute.”',nap:'“Do we count that as a no?”'})[result]:lines[Math.floor(t/5)]
  $('callHelp').textContent=result?'':'Hold either choice, or let him sleep'
  renderer.render(scene,camera)
  if(result&&elapsed>3)finish(result)
 }
 function picture(renderer){
  const prev=camera.aspect
  camera.aspect=1200/630;camera.position.set(-.30,.052,1.58);camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  camera.aspect=prev;camera.updateProjectionMatrix()
 }
 return {start,frame,picture}
}
