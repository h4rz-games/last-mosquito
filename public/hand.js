// A continuous skin surface bends at the middle and distal finger joints.
export function buildHand(T,hand,mesh,group,ball,mat){
 const {sin,cos,exp,PI,max,min}=Math
 const flesh=mat(0xd59b83,{roughness:.63,vertexColors:true})
 flesh.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 skinPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nskinPoint=position;')
  shader.fragmentShader='varying vec3 skinPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 cell=floor(skinPoint*535.);
   float grain=fract(sin(dot(cell,vec3(37.1,99.7,215.3)))*4208.);
   diffuseColor.rgb*=.94+.12*grain;
  `)
 }
 const nail=mat(0xd9a292,{roughness:.41})
 const bump=u=>exp(-u*u)
 const clamp=x=>min(1,max(0,x))
 let seed=3401
 function rand(){return (seed=seed*16807%2147483647)/2147483647}
 function sculpt(parent,sections,length=0){
  const geo=new T.BufferGeometry(),pos=[],faces=[],colors=[],n=36
  const curves=sections[0].map((_,k)=>new T.SplineCurve(sections.map(row=>new T.Vector2(row[0],row[k]||0))))
  const rows=(sections.length-1)*4
  for(let j=0;j<=rows;j++){
   const t=j/rows,[y,w,d,dx,dz]=curves.map(c=>c.getPoint(t).y)
   for(let i=0;i<n;i++){
    const a=i*2*PI/n,back=max(0,sin(a)),x=dx+w*cos(a)
    let z=dz+d*sin(a),crease=0,flush=0
    if(length){
     const u=y/length
     flush=bump((u-.435)/.088)+.65*bump((u-.735)/.07)+.53*bump((u-.95)/.08)
     crease=.12*bump((u-.425)/.016)+.09*bump((u-.46)/.014)+.095*bump((u-.732)/.015)
     z+=back*(.003*flush-.009*crease)
    }else{
     for(let k=0;k<4;k++){
      const s=(k-1.5)*.069
      const tendon=bump((x-s*(.82+y*1.8))/.02)*bump((y+.014)/.155)
      const knuckle=bump((x-s)/.034)*bump((y-.082)/.044)
      z+=back*(.006*tendon+.014*knuckle)
      flush+=knuckle*.76
     }
     crease=.08*bump((y+.152+.025*x)/.006)
    }
    const noise=.985+.03*rand()-crease
    colors.push(noise,noise-.15*flush,noise-.125*flush)
    pos.push(x,y,z)
    if(j){const k=j*n+i,h=j*n+(i+1)%n;faces.push(k-n,k,h,h,h-n,k-n)}
   }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(faces);geo.computeVertexNormals()
  if(length){
   const bent=[]
   for(let i=0;i<pos.length;i+=3)bent.push(...bend(pos[i],pos[i+1],pos[i+2],length))
   const flex=new T.BufferGeometry()
   flex.setAttribute('position',new T.Float32BufferAttribute(bent,3))
   flex.setIndex(geo.index);flex.computeVertexNormals()
   geo.morphAttributes.position=[flex.attributes.position]
   geo.morphAttributes.normal=[flex.attributes.normal]
  }
  mesh(parent,geo,flesh,0,0,0)
 }
 function bend(x,y,z,l){
  for(const [point,angle] of [[.73,.39],[.44,.67]]){
   const dy=y-l*point,a=-angle*clamp(dy/(l*.075)+.5)
   y=l*point+dy*cos(a)-z*sin(a)
   z=dy*sin(a)+z*cos(a)
  }
  return [x,y,z]
 }
 sculpt(hand,[[-1.8,.205,.17,.1,-.13],[-.65,.171,.146,.045,-.08],[-.36,.124,.097,.015,-.035],[-.18,.097,.067,.008,-.01],[-.144,.098,.062],[-.117,.111,.061],[-.045,.148,.066,-.007],[.026,.148,.057,-.005],[.09,.14,.041],[.115,.129,.028],[.126,.102,.002]])
 const fingers=[]
 function digit(x,y,z,l,r,splay){
  const joint=group(hand)
  joint.position.set(x,y,z);joint.rotation.z=splay
  const rings=[[0,1.04,1.13],[.15,1,.99],[.32,.9,.90],[.44,.99,.97],[.54,.89,.84],[.67,.81,.76],[.73,.86,.80],[.82,.81,.75],[.91,.76,.69],[.964,.56,.51],[.992,.3,.28],[1,.05,.05]]
  sculpt(joint,rings.map(([u,w,d])=>[u*l,r*w,r*d,0,-.011*u*u]),l)
  const yz=[0,.87*l,r*.706-.008]
  const plate=ball(joint,nail,...yz,1.19*r,.191*l,.008)
  plate.rotation.x=-.19
  joint.userData={rest:yz,curled:bend(...yz,l)}
  return joint
 }
 for(let i=0;i<4;i++)fingers.push(digit((i-1.5)*.069,[.077,.082,.076,.06][i],.009,[.251,.278,.256,.206][i],[.036,.037,.035,.031][i],(1.5-i)*.055))
 const thumb=digit(-.086,-.085,-.012,.233,.047,.74)
 hand.traverse(o=>{if(o.isMesh)o.castShadow=true})
 return {fingers,thumb}
}
export function flex(joint,u){
 const [skin,nail]=joint.children,{rest,curled}=joint.userData
 skin.morphTargetInfluences[0]=u
 nail.position.set(0,rest[1]+u*(curled[1]-rest[1]),rest[2]+u*(curled[2]-rest[2]))
 nail.rotation.x=-.19-1.06*u
}
