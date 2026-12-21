// Ten positions per second, plus the four impact times in centiseconds.
// The fragment stays in the browser. Scores are friendly challenges, not verified records.
export function encodeRun(points,impacts){
 const bytes=impacts.flatMap(t=>{const n=Math.round(t*100);return [n>>8,n&255]})
 for(const [x,y] of points)bytes.push(Math.round((x+2.4)*60),Math.round((y-1)*200))
 return btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
}
export function decodeRun(token){
 if(!token||!/^[A-Za-z0-9_-]{50,820}$/.test(token))return null
 try{
  const data=Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
  const splits=[0,2,4,6].map(i=>(data[i]*256+data[i+1])/100)
  const sorted=[...splits].sort((a,b)=>a-b),time=sorted[3]
  if(sorted.some((n,i)=>n-(sorted[i-1]||0)<.27)||time>30||data.length%2||Math.abs((data.length-8)/2-time*10)>1.1)return null
  const points=[]
  for(let i=8;i<data.length;i+=2)points.push([data[i]/60-2.4,data[i+1]/200+1])
  function position(t){
   const index=Math.min(Math.floor(t*10),points.length-1),a=points[index],b=points[index+1]||a
   return a.map((v,i)=>v+(b[i]-v)*(t*10-index))
  }
  return {time,splits,position}
 }catch{return null}
}
