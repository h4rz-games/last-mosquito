// Coordinates are in head space before the scan's shape keys deform it.
export function expression(T,material){
 const look=new T.Vector4()
 look.contact={value:0}
 material.onBeforeCompile=s=>{
  s.uniforms.look={value:look}
  s.uniforms.contact=look.contact
  s.vertexShader='varying vec3 rest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrest=position*.108;')
  s.fragmentShader='varying vec3 rest;uniform vec4 look;uniform float contact;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
  float roots=.225+clamp((rest.z-.04)*8.,0.,1.)*(.092+.023*pow(abs(sin(18.*(rest.x+.01))),2.));
  outgoingLight*=1.-.91*smoothstep(roots-.003,roots+.014,rest.y);
  // Anchor the stubble to the undeformed skin so it follows the smile.
  float cheek=abs(rest.x+.014);
  float beard=smoothstep(.025,.095,cheek)*smoothstep(.0,.06,rest.z);
  float border=.025+.09*beard+.005*sin(rest.x*95.);
  float whiskers=(1.-smoothstep(border-.032,border+.014,rest.y))*smoothstep(-.113,-.035,rest.y)*smoothstep(.005,.123,rest.z);
  vec2 pore=vec2(rest.x+.59*rest.z,rest.y+.25*rest.x)*435.;
  float grain=fract(sin(dot(floor(pore),vec2(79.21,31.83)))*4735.12);
  vec2 offset=vec2(grain,fract(grain*23.57))*.6+.2;
  float hair=1.-smoothstep(.025,.32,length(fract(pore)-offset));
  hair=mix(hair,.1,smoothstep(.47,1.,length(fwidth(pore))));
  vec3 dist=(rest-vec3(.096,.082,.16))/vec3(.088,.097,.115);
  outgoingLight*=1.-.54*contact*exp(-dot(dist,dist));
  outgoingLight*=1.-whiskers*(vec3(.22,.185,.16)+.38*hair*grain);
  if(rest.z>.154){
   float lightLevel=clamp(dot(outgoingLight,vec3(.9,1.3,1.1)),.09,.92);
   float side=sign(rest.x+.014);
   float u=(rest.x+.014-side*.060)/.034;
   float edge=max(0.,1.-u*u);
   float line=.182+.003*side*u-.003*edge+.0023*side;
   float v=(rest.y-line)/.034;
   float lid=look.x*edge;
   float d=min(v+.138*lid,.438*lid-v);
   float crease=abs(v-.438*lid-.133);
   outgoingLight*=1.-.19*(1.-smoothstep(.0,.08,crease))*lid;
   if(abs(u)<1. && d>-.09 && look.x>.01){
    vec2 p=vec2(u-look.y,v-.162*lid-look.z);
    float r=length(p);
    vec3 white=vec3(.365,.325,.31)*(.39+.61*edge);
    vec3 iris=mix(vec3(.088,.048,.019),vec3(.013,.009,.007),smoothstep(.24,.36,r));
    iris*=.12+.88*smoothstep(.135,.18,r);
    vec3 eye=mix(iris,white,smoothstep(.36,.423,r));
    eye*=.54+.46*smoothstep(.01,.20,d);
    eye*=.9+.1*cos(32.*atan(p.y,p.x+.00001)+r*11.);
    eye+=vec3(.79)*exp(-425.*dot(p-vec2(-.10,.07),p-vec2(-.10,.07)));
    outgoingLight=mix(outgoingLight,mix(outgoingLight*.49,eye*(.21+.77*lightLevel),smoothstep(0.,.05,d)),smoothstep(-.08,0.,d)*smoothstep(0.,.15,lid));
   }
   float lip=(rest.x+.015)/.05;
   float gap=max(0.,1.-lip*lip)*look.w;
   float h=.057-.005*lip*lip-rest.y;
   if(gap>0. && h>0.){
    vec3 teeth=lightLevel*vec3(.22,.18,.15)*(1.-smoothstep(.002,.005,h));
    outgoingLight=mix(outgoingLight,vec3(.009,.002,.002)+teeth*smoothstep(.32,.8,gap),smoothstep(0.,.002,min(h,.017*gap-h)));
   }
  }
  #include <opaque_fragment>`)
 }
 return look
}
