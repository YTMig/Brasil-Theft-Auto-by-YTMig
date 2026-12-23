import * as THREE from 'three';
import{CARS,makeCar}from'./cars.js';import{buildCity}from'./cities.js';import{speedo,drawMap}from'./ui.js';import*as audio from'./audio.js';
const $=id=>document.getElementById(id),R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setSize(innerWidth,innerHeight);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,2500);
addEventListener('resize',()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();if(paused)map()});
const hemi=new THREE.HemisphereLight(0xcfe4ff,0x55504a,1),sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-70,right:70,top:70,bottom:-70,far:400});sun.shadow.bias=-.0005;scene.add(hemi,sun,sun.target);
const skyU={a:{value:new THREE.Color()},b:{value:new THREE.Color()}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(1800),new THREE.ShaderMaterial({uniforms:skyU,side:1,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;varying vec3 p;void main(){gl_FragColor=vec4(mix(b,a,pow(max(normalize(p).y,0.),.6)),1.);\n#include <colorspace_fragment>\n}'}));scene.add(sky);scene.fog=new THREE.Fog(0,150,900);
let time=0,dark=0;
function setTime(i){const[a,b,sc,si,hi,y]=[[0x3b7fd4,0xbfdcf0,0xfff4e0,2.5,1.2,120],[0x3a3f7a,0xf59a5a,0xff9a50,1.8,.7,35],[0x02040c,0x131c35,0x8899cc,.3,.25,100]][time=i];skyU.a.value.set(a);skyU.b.value.set(b);scene.fog.color.set(b);sun.color.set(sc);sun.intensity=si;hemi.intensity=hi;sun.userData.y=y;dark=[0,.4,1][i];$('time').value=i}
let city,car,ci=0,traffic=[],paused=true,started=false,cm=0,lights=0,sigL=false,sigR=false,haz=false,dest=null,phase=false,bt=0;
const P={x:0,z:0,h:Math.PI/2,vx:0,vz:0},keys={},view={x:0,z:0,s:1};
const spots=[-.6,.6].map(x=>{const s=new THREE.SpotLight(0xfff0d0,0,60,.5,.5,1);s.userData.x=x;scene.add(s,s.target);return s});
function setCar(i){if(car)scene.remove(car.car);car=makeCar(ci=i);scene.add(car.car);$('car').value=i}
function setCity(id){if(city)scene.remove(city.group);city=buildCity(id);scene.add(city.group);[P.x,P.z]=city.start;P.h=Math.PI/2;P.vx=P.vz=0;dest=null;$('city').value=id;
 traffic.forEach(t=>scene.remove(t.o));traffic=Array.from({length:10},(_,i)=>{const o=makeCar([2,5,0,3][i%4]).car,z=city.zs[i%city.zs.length],dir=i%2?1:-1;o.rotation.y=dir*Math.PI/2;o.position.set(i*63-300,0,z-dir*4);scene.add(o);return{o,dir}})}
CARS.forEach((c,i)=>$('car').add(new Option(`${i+1}. ${c.n}`,i)));
function route(){if(!dest)return null;const near=(a,v)=>a.reduce((p,q)=>Math.abs(q-v)<Math.abs(p-v)?q:p);const ax=near(city.xs,P.x),az=near(city.zs,P.z),bx=near(city.xs,dest[0]),bz=near(city.zs,dest[1]);return[[P.x,P.z],[ax,P.z],[ax,az],[bx,az],[bx,bz],[dest[0],bz],dest]}
function map(){const c=$('big');c.width=c.clientWidth;c.height=c.clientHeight;drawMap(c,city,view,P,dest,route())}
function pause(v){if(!started)return;paused=v;$('pause').hidden=!v;audio.engine(0,false);audio.honk(false);for(const k in keys)keys[k]=false;if(v){view.x=P.x;view.z=P.z;map()}}
document.querySelectorAll('[data-city]').forEach(b=>b.onclick=()=>{audio.init();setCity(b.dataset.city);$('menu').hidden=true;started=true;paused=false});
$('resume').onclick=()=>pause(false);$('bmap').onclick=()=>{view.x=view.z=0;view.s=1;map()};
$('car').onchange=e=>{setCar(+e.target.value);e.target.blur()};$('city').onchange=e=>{setCity(e.target.value);view.x=P.x;view.z=P.z;map();e.target.blur()};$('time').onchange=e=>{setTime(+e.target.value);e.target.blur()};
const zoom=k=>{view.s=Math.min(6,Math.max(.6,view.s*k));map()};$('zin').onclick=()=>zoom(1.3);$('zout').onclick=()=>zoom(1/1.3);$('clear').onclick=()=>{dest=null;map()};
let drag;const big=$('big');big.onwheel=e=>zoom(e.deltaY<0?1.15:1/1.15);
big.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,m:0};big.setPointerCapture(e.pointerId)};
big.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.m+=Math.abs(dx)+Math.abs(dy);view.x+=dx/view.s;view.z+=dy/view.s;map()};
big.onpointerup=e=>{if(drag&&drag.m<6){dest=[view.x-(e.offsetX-big.clientWidth/2)/view.s,view.z-(e.offsetY-big.clientHeight/2)/view.s];map()}drag=null};
function press(k){if(!started)return;
 if(k==='KeyP'||k==='Escape')return pause(!paused);if(paused)return;keys[k]=true;
 if(k==='KeyL')lights=(lights+1)%3;if(k==='KeyV')cm=(cm+1)%4;if(k==='KeyZ'){sigL=!sigL;sigR=false}if(k==='KeyC'){sigR=!sigR;sigL=false}if(k==='KeyX')haz=!haz;
 const n=/^Digit([1-9])$/.exec(k);if(n)setCar(n[1]-1)}
addEventListener('keydown',e=>{const k=e.code;if(started&&(k==='Space'||k.startsWith('Arrow')))e.preventDefault();if(!e.repeat)press(k)});
addEventListener('keyup',e=>keys[e.code]=false);
document.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k,off=()=>keys[k]=false;b.onpointerdown=e=>{e.preventDefault();audio.init();if(k==='Next')setCar((ci+1)%9);else press(k)};b.onpointerup=b.onpointercancel=b.onpointerleave=off;b.oncontextmenu=e=>e.preventDefault()});
const pad={turn:0,gas:0,brake:0},prev={};
// índices do padrão: A B X Y LB RB Start cruz
const binds={0:'Space',1:'KeyF',2:'KeyL',3:'KeyV',4:'KeyZ',5:'KeyC',9:'KeyP',12:'KeyX',15:'Next'};
function gamepad(){const p=[...(navigator.getGamepads?.()||[])].find(Boolean);if(!p){pad.turn=pad.gas=pad.brake=0;return}
 const x=p.axes[0];pad.turn=Math.abs(x)>.12?-x:0;pad.gas=p.buttons[7]?.value||0;pad.brake=p.buttons[6]?.value||0;
 if(!started){const c=p.buttons[0].pressed?'sp':p.buttons[1].pressed?'rj':0;if(c){document.querySelector(`[data-city=${c}]`).click();prev[0]=prev[1]=true}return}
 for(const i in binds){const on=!!p.buttons[i]?.pressed;if(on!==!!prev[i]){prev[i]=on;const k=binds[i];if(k==='Next'){if(on&&!paused)setCar((ci+1)%9)}else if(on)press(k);else keys[k]=false}}}addEventListener('blur',()=>pause(true));
let rpm=900,gear='N',steer=0,roll=0,pitch=0,spin=0,lastF=0;
function drive(dt){
 const d=car.d,up=keys.KeyW||keys.ArrowUp?1:pad.gas>.05?pad.gas:0,down=keys.KeyS||keys.ArrowDown?1:pad.brake>.05?pad.brake:0,hb=keys.Space,turn=(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0)||pad.turn;
 let sx=Math.sin(P.h),sz=Math.cos(P.h),f=P.vx*sx+P.vz*sz,l=P.vx*sz-P.vz*sx;const max=d.v/3.6;
 if(up)f+=up*(f<-.5?30:d.a*(1-Math.max(0,f)/max*.7))*dt;
 if(down)f-=down*(f>.5?28:d.a*.6)*dt;
 f*=1-(up||down?.02:.25)*dt;if(hb)f-=Math.sign(f)*Math.min(Math.abs(f),8*dt);f=Math.max(-12,Math.min(max,f));
 steer+=(turn*.55/(1+Math.abs(f)/28)-steer)*Math.min(1,dt*8);
 const yaw=Math.max(-2,Math.min(2,f*Math.tan(steer)/2.7))*(hb?1.5:1);
 l*=Math.exp(-(hb?1.2:d.grip||7)*dt);
 P.vx=sx*f+sz*l;P.vz=sz*f-sx*l;P.h+=yaw*dt;
 const n=Math.ceil(Math.hypot(P.vx,P.vz)*dt/.5)||1;
 for(let i=0;i<n;i++){P.x+=P.vx*dt/n;P.z+=P.vz*dt/n;collide()}
 const u=Math.abs(f)/max*5,g=Math.min(4,u|0);gear=f<-.3?'R':Math.abs(f)<.3&&!up?'N':g+1;
 rpm+=((Math.abs(f)<.3?900:2200+Math.min(1,u-g)*4800)-rpm)*Math.min(1,dt*10);
 const acc=(f-lastF)/Math.max(dt,.001);lastF=f;
 roll+=(Math.max(-.07,Math.min(.07,yaw*f*.003))-roll)*dt*6;pitch+=(Math.max(-.05,Math.min(.05,-acc*.002))-pitch)*dt*6;spin+=f*dt/.36;
 car.body.rotation.set(pitch,0,roll);car.wheels.forEach(w=>w.rotation.x=spin);car.fronts.forEach(w=>w.rotation.y=steer);car.steer.rotation.z=-steer*4;
 car.tail.forEach(m=>m.emissiveIntensity=hb||down&&f>0?4:lights?1:.1);car.rev.forEach(m=>m.emissiveIntensity=f<-.3?3:0);
 return f}
function collide(){const r=1.5,hit=(nx,nz,p)=>{P.x+=nx*p;P.z+=nz*p;const v=P.vx*nx+P.vz*nz;if(v<0){P.vx-=nx*v*1.3;P.vz-=nz*v*1.3}};
 for(const[a,b,c,e]of city.boxes){const qx=Math.max(a,Math.min(P.x,c)),qz=Math.max(b,Math.min(P.z,e)),q=Math.hypot(P.x-qx,P.z-qz);if(q<r&&q>0)hit((P.x-qx)/q,(P.z-qz)/q,r-q)}
 for(const[x,z]of[...city.posts,...traffic.map(t=>[t.o.position.x,t.o.position.z])]){const q=Math.hypot(P.x-x,P.z-z);if(q<r&&q>0)hit((P.x-x)/q,(P.z-z)/q,r-q)}
 P.x=Math.max(city.min[0],Math.min(city.max[0],P.x));P.z=Math.max(city.min[1],Math.min(city.max[1],P.z))}
const clock=new THREE.Clock(),want=new THREE.Vector3(),look=new THREE.Vector3();
setTime(0);setCar(0);setCity('sp');
R.setAnimationLoop(()=>{const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime;let f=0;gamepad();
 if(!paused){f=drive(dt);
  for(const c of traffic){const p=c.o.position,ahead=(P.x-p.x)*c.dir;if(!(ahead>0&&ahead<9&&Math.abs(P.z-p.z)<3))p.x+=c.dir*9*dt;if(Math.abs(p.x)>325)p.x=-c.dir*325}
  bt+=dt;if(bt>.4){bt=0;phase=!phase;if(sigL||sigR||haz)audio.tick(phase)}
  audio.engine(rpm,true);audio.honk(keys.KeyF)}
 const L=(sigL||haz)&&phase,Rr=(sigR||haz)&&phase;car.blink[1].forEach(m=>m.emissiveIntensity=L?4:0);car.blink[-1].forEach(m=>m.emissiveIntensity=Rr?4:0);
 car.head.forEach(m=>m.emissiveIntensity=[0,2,5][lights]);
 car.car.position.set(P.x,0,P.z);car.car.rotation.y=P.h;car.car.updateMatrixWorld();
 const at=(v,x,y,z)=>car.car.localToWorld(v.set(x,y,z)),{l,h,t:top,c:[,front]}=car.d;
 for(const s of spots){at(s.position,s.userData.x,.8,l/2+.2);at(s.target.position,s.userData.x,0,l/2+(lights===2?35:14));s.intensity=[0,120,350][lights];s.distance=lights===2?90:40}
 if(cm===0){at(want,0,3.2,-7.5-Math.abs(f)*.04);cam.position.lerp(want,1-Math.exp(-6*dt));at(look,0,1.2,3)}
 else if(cm===1){at(cam.position,.38,Math.min(top-.12,h+.42),front-1.15);at(look,.3,h+.15,front+5)}
 else if(cm===2){at(cam.position,0,h+.45,front+.2);at(look,0,h,front+10)}
 else{at(cam.position,Math.sin(t*.25)*9,2.5,Math.cos(t*.25)*9);at(look,0,1,0)}
 cam.lookAt(look);sky.position.copy(cam.position);sun.target.position.set(P.x,0,P.z);sun.position.set(P.x+60,sun.userData.y,P.z-50);
 city.update(t,dark);R.render(scene,cam);
 if(started){speedo($('speedo'),{rpm,kmh:Math.round(Math.abs(f)*3.6),gear,name:car.d.n,l:L,r:Rr});if(!paused){drawMap($('mini'),city,{x:P.x,z:P.z,s:1.5},P,dest,route());if(dest&&Math.hypot(P.x-dest[0],P.z-dest[1])<12)dest=null}}
});
