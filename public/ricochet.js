// Metres in the flight plane, time in simulation seconds. Keep immutable
// launch records so seeking a replay never has to integrate physics again.
const gravity=9.8
const objects=[
 [-2.20,1.18,.12],[-.79,1.21,.18],[1.71,1.27,.05],[.44,1.49,.3]
]
export function arc(shot,time){
 const dt=Math.max(0,Math.min(time,shot.end)-shot.start)
 const [x,y,z]=objects[shot.id]
 const u=dt/(shot.end-shot.start)
 return [x+dt*shot.vx,y+dt*(shot.vy-.5*gravity*dt),z+(shot.z-z)*u+.18*Math.sin(Math.PI*u)]
}
export function launch(id,time,dx,dy,fromBook=false,hit=[]){
 if(id!==1&&id!==2)return null
 const book=id===2
 if(book?dx>-.25:Math.abs(dx)<.22)return null
 const speed=fromBook?2.32:Math.min(1,Math.abs(dx)*1.72)
 const vx=fromBook?-speed:book?-2.08-.88*speed:Math.sign(dx)*(1.34+.98*speed)
 const vy=(book?3.91:2.89)+(fromBook?0:Math.max(-.53,Math.min(.65,dy*1.9)))
 const shot={id,start:time,end:time+1.3,vx,vy,z:.25,target:-1}
 // Sweep the moving object against the other props and the sleeper.
 for(let i=1;i<=130;i++){
  const [x,y]=arc(shot,time+i*.01)
  for(const k of book?[3,1]:[0,3]){
   if(k!==3&&hit[k]>=0)continue
   const [tx,ty,tz]=objects[k]
   if(Math.hypot(x-tx,y-ty)<(k===3?.31:.235)){
    shot.end=time+i*.01;shot.z=tz;shot.target=k
    return shot
   }
  }
  if(y<1.01||x< -2.46){shot.end=time+i*.01;break}
 }
 return shot
}
export function land(model,shot,t){
 const [x,y,z]=arc(shot,t)
 const age=Math.max(0,t-shot.end),spin=Math.sign(shot.vx)
 const u=Math.min(1,(t-shot.start)/(shot.end-shot.start))
 const settle=1-Math.exp(-age*7)
 const bounce=Math.abs(Math.sin(age*13))*Math.exp(-age*5)
 const recoil=shot.target===3?-.39*spin:.17*spin
 const floor=shot.target===0?1.015:1.11
 model.position.set(x+recoil*settle,y+(floor-y)*settle+.28*bounce,z+.09*settle)
 if(shot.id===2){
  const reveal=Math.min(1,u*3)
  model.rotation.set(-.16*reveal-1.34*settle,1.57*reveal+.34*settle,1.14*(u-.5)*reveal+.55*settle)
 }else model.rotation.set(-.54-1.03*settle+Math.PI*2*u,.52*Math.sin(Math.PI*u),-spin*(Math.PI*2*u+.5*settle))
}
