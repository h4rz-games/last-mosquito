import {land} from './ricochet.js'
// A prank is resolved at the point the palm lands. Its motion is evaluated
// from the time of impact so a replay follows exactly the same trajectory.
export function dressRoom({T,group,scene,mat,mesh,ball,box,tube,steel,brass,oak,phone,fan,shade,flat}){
 const {sin,cos,PI,min,max,exp}=Math
 const clamp=u=>min(1,max(0,u))
 const glass=group(scene),crystal=mat(0xa5dbff,{transparent:true,opacity:.28,roughness:.13,side:T.DoubleSide,depthWrite:false})
 const rim=mat(0xdaefff,{metalness:.22,roughness:.1})
 const liquid=mat(0x74cafa,{transparent:true,opacity:.62,roughness:.15})
 const ring=(parent,r,y,m,w=.005)=>{const o=mesh(parent,new T.TorusGeometry(r,w,8,48),m,0,y,0);o.rotation.x=PI/2}
 mesh(glass,new T.CylinderGeometry(.104,.085,.325,48,1,true),crystal,0,.165,0)
 ring(glass,.104,.328,rim);ring(glass,.088,.011,rim,.009)
 const water=tube(glass,liquid,0,.125,0,.173,.217,.173)
 const meniscus=group(glass);ring(meniscus,.094,.235,rim,.002)
 const coaster=mat(0x603621)
 tube(scene,coaster,-2.20,.966,.072,.28,.022,.28)
 const spill=ball(scene,liquid,-1.97,.965,.102,.62,.012,.20)
 const wet=mat(0x88dcff,{roughness:.12,metalness:.18})
 const drops=Array.from({length:60},(_,i)=>{
  const r=.008+.011*(i%8)/8
  return ball(scene,wet,0,0,0,r,r*1.9,r)
 })
 const crack=group(phone)
 const line=new T.LineBasicMaterial({color:0xbbebff,transparent:true,opacity:.84})
 for(let j=0;j<14;j++){
  const a=j*2.4,points=[]
  for(let i=0;i<=7;i++){
   let u=.026+i*.023*cos(a)+.007*sin(i*3+j)*i/7,v=.058+i*.023*sin(a)
   if(Math.abs(u)>.104||Math.abs(v)>.18)break
   points.push(new T.Vector3(u,v,.024))
  }
  crack.add(new T.Line(new T.BufferGeometry().setFromPoints(points),line))
 }
 const books=[]
 for(let i=0;i<5;i++){
  const h=.285+.072*cos(i*5.2),book=group(scene)
  const cover=mat([0x823524,0x203747,0x97763a,0x2f2026,0x314958][i])
  if(i===0){
   const canvas=document.createElement('canvas')
   canvas.width=448;canvas.height=504
   const c=canvas.getContext('2d')
   c.fillStyle='#8c2417';c.fillRect(0,0,448,504)
   c.strokeStyle='#edbf69';c.lineWidth=5;c.strokeRect(19,19,410,466)
   c.fillStyle='#ffe5a1';c.textAlign='center'
   c.font='bold 33px Georgia';c.fillText('THE ART OF',224,112)
   c.font='bold 90px Georgia';c.fillText('STAYING',224,223,373)
   c.font='bold 124px Georgia';c.fillText('CALM',224,343,373)
   c.font='italic 28px Georgia';c.fillText('A practical guide',224,434)
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
   const print=mat(0xffffff,{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.49})
   box(book,mat(0xdbc499),.048,h/2,0,.084,h-.013,.305)
   box(book,cover,.048,h/2,.151,.096,h,.018)
   for(const side of [-1,1]){
    box(book,cover,.048+.045*side,h/2,0,.007,h,.32)
    mesh(book,new T.PlaneGeometry(.32,h),print,.048+.049*side,h/2,0).rotation.y=side*PI/2
   }
  }else box(book,cover,.048,h/2,0,.096,h,.32)
  box(book,mat(0xc9b798),.048,h,.002,.083,.005,.29)
  for(const y of [.035,.05,h-.04])box(book,brass,.048,y,.161,.084,.004,.003)
  books.push(book)
 }
 const hardcover=group(scene)
 hardcover.add(books[0])
 // Warm practical lighting and a soft falloff around the shade.
 const glow=document.createElement('canvas');glow.width=glow.height=128
 const ctx=glow.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'#fff5cf');gradient.addColorStop(.34,'#ffab5055');gradient.addColorStop(1,'#ff803000')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(glow),blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 halo.position.set(-1.96,1.65,.04);halo.scale.set(1.35,1.19,1);scene.add(halo)
 for(let i=0;i<2;i++){
  const trim=mesh(scene,new T.TorusGeometry(i?.212:.31,.004,6,60),brass,-1.96,1.68+(i?.182:-.182),-.26)
  trim.rotation.x=Math.PI/2
 }
 const specks=new T.BufferGeometry()
 specks.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:630},(_,i)=>[2.48*sin(54*i),1.65+.88*sin(33.2*i),.4+.76*cos(4*i)][i%3]),3))
 const dust=new T.Points(specks,new T.PointsMaterial({size:.004,color:0xffedcd,opacity:.37,transparent:true,depthWrite:false}))
 scene.add(dust)
 return function animate(t,clockTime,hit,flash,shots){
  const age=i=>hit[i]<0?0:max(0,t-hit[i])
  const a=age(0),p=age(1),f=age(2)
  const roll=clamp(a/.39)
  glass.position.set(-2.20+.31*roll,.982+.1*roll+.062*Math.abs(sin(roll*2*PI))*(1-roll),.072+.213*roll)
  glass.rotation.z=-PI/2*roll-.22*sin(18*a)*exp(-4*a)
  water.scale.y=.217*max(.002,1-2.7*a);water.position.y=.015+.5*water.scale.y
  meniscus.visible=a<.08;spill.visible=a>.1;spill.scale.x=.62*clamp(a)
  for(let i=0;i<drops.length;i++){
   const d=drops[i],s=a-.003*i
   d.visible=s>0&&s<1.2
   if(!d.visible)continue
   const u=.3+.92*(.5+.5*sin(i*36)),v=.55+.93*cos(i*2.11)
   d.position.set(-2.1+s*u,1.28+s*(v+.24)-3.18*s*s,.14+s*(.43+.35*sin(i*23)))
   if(d.position.z<.232&&d.position.y<.97)d.visible=false
   d.rotation.z=-Math.atan2(u,Math.abs(v-5.72*s))
  }
  crack.visible=p>0
  const bounce=p<.55?sin(PI*p/.55):0
  phone.position.set(-.79+.14*clamp(p/.55),1.21+.32*bounce,.182+.124*bounce)
  phone.rotation.set(-.54+2*PI*clamp(p/.55),.36*bounce,.024*clamp(flash-t-3)*sin(clockTime*54)-.33*clamp(p/.55))
  const tilt=-.12*clamp(f*4)-.47*sin(f*12)*exp(-3.4*f)
  fan.rotation.z=tilt
  fan.position.set(1.32-.426*sin(tilt),1.144+.426*cos(tilt),-.14)
  for(let i=0;i<books.length;i++){
   const b=books[i],age=max(0,f-.08*i)
   b.position.set(1.68+.104*i+.049*clamp(age*3),1.125,-.18)
   b.rotation.set(0,0,0)
   b.rotation.z=-clamp(age*3)*(.28+.06*i)-.06*exp(-3*age)*sin(age*21)
  }
  hardcover.position.set(0,0,0);hardcover.rotation.set(0,0,0)
  for(const shot of shots){
   const model=shot.id===1?phone:hardcover
   land(model,shot,t)
   if(shot.id===2){
    books[0].position.set(-.048,-.178,0)
    books[0].rotation.set(0,0,0)
   }
  }
  dust.position.set(.064*sin(clockTime*.6),.1*sin(clockTime*.28),0)
  halo.material.opacity=.43+.02*sin(clockTime*1.9)
 }
}
