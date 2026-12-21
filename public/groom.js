// Grow tapered locks on the scan itself. Both cameras use the same geometry.
export function groom(T,face){
 const {sin,cos,max,min,abs,sqrt}=Math
 const g=face.geometry,v=g.attributes.position,n=g.attributes.normal,idx=g.index
 const V=T.Vector3
 const pos=[],tint=[],tris=[]
 let seed=3127
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const read=(attr,i)=>new V().fromBufferAttribute(attr,idx?idx.getX(i):i)
 const dark=new T.Color(0x180e0b),light=new T.Color(0x724532)
 const mix=(a,b,c,u,w)=>a.clone().multiplyScalar(1-u-w).addScaledVector(b,u).addScaledVector(c,w)
 for(let i=0;i<(idx?idx.count:v.count);i+=3){
  const a=read(v,i),b=read(v,i+1),c=read(v,i+2)
  if(max(a.y,b.y,c.y)<1.8)continue
  const area=b.clone().sub(a).cross(c.clone().sub(a)).length()*.5
  const count=Math.floor(area*410+random())
  const na=read(n,i),nb=read(n,i+1),nc=read(n,i+2)
  for(let j=0;j<count;j++){
   const r=sqrt(random()),u=r*random(),w=r-u
   const root=mix(a,b,c,u,w),normal=mix(na,nb,nc,u,w).normalize()
   const x=root.x*.108+.01,y=root.y*.108,z=root.z*.108
   const front=min(1,max(0,(z-.04)*8))
   const edge=.225+front*(.092+.023*sin(18*x)**2)+.004*sin(x*130)+.023*(random()-.5)
   if(y<edge||normal.y<-.38)continue
   const crown=max(0,normal.y),flow=new V(.62*crown+.34*front+.19*(random()-.5),front*1.48-.84,-.83)
   flow.addScaledVector(normal,-normal.dot(flow)).normalize()
   const across=normal.clone().cross(flow).normalize()
   const fade=min(1,.18+(y-edge)*31)
   const length=(.31+.39*crown+.19*front)*(.54+.62*random())
   const lift=(.04+.135*crown+.105*front)*(.42+1.06*random())*fade
   const width=(.012+.033*random())*fade,curl=(random()-.5)*.17
   const col=dark.clone().lerp(light,.065+.52*random()**3)
   const start=pos.length/3
   for(let k=0;k<=4;k++){
    const t=k*.25,h=lift*(sin(t*2.9)+.38*t)-.009
    const center=root.clone().addScaledVector(normal,h).addScaledVector(flow,t*length).addScaledVector(across,curl*t*t)
    for(const sign of [-1,1]){
     const point=center.clone().addScaledVector(across,sign*width*((.33+.67*sin(2.8*t))*(1-t*t)))
     pos.push(point.x,point.y,point.z)
     const shade=.38+.72*t+.14*sign
     tint.push(col.r*shade,col.g*shade,col.b*shade)
    }
    const m=start+k*2
    if(k)tris.push(m-2,m-1,m,m,m-1,m+1)
   }
  }
 }
 const hair=new T.BufferGeometry()
 hair.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 hair.setAttribute('color',new T.Float32BufferAttribute(tint,3))
 hair.setIndex(tris);hair.computeVertexNormals()
 const locks=new T.Mesh(hair,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.77}))
 locks.receiveShadow=true
 face.add(locks)
}
