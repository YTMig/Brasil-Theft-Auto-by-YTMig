import * as THREE from 'three';
// l,w: tamanho; h: cintura; t: teto; c: cabine [traseira, frente]; v: km/h; a: aceleração
export const CARS=[
{n:'Fiat Fastback',col:0x7d8590,l:4.4,w:1.8,h:1.05,t:1.6,c:[-1.6,.7],v:190,a:9},
{n:'Fastback Abarth',col:0x22252a,l:4.4,w:1.84,h:1,t:1.5,c:[-1.6,.7],v:220,a:13,abarth:1},
{n:'VW Gol',col:0xc4161c,l:3.8,w:1.65,h:1,t:1.5,c:[-1.8,.6],v:170,a:9,grip:9},
{n:'VW Fusca',col:0x3b82c4,l:3.9,w:1.55,h:.95,t:1.65,c:[-1.3,.6],v:135,a:6,round:1},
{n:'Uno com Escada',col:0xf5f5f0,l:3.6,w:1.6,h:1,t:1.65,c:[-1.75,.8],v:420,a:34,ladder:1,grip:10},
{n:'Chevrolet Celta',col:0xd8b400,l:3.6,w:1.62,h:.98,t:1.5,c:[-1.6,.65],v:165,a:8},
{n:'VW Saveiro',col:0x2f7d4f,l:4.3,w:1.7,h:1,t:1.55,c:[-.4,.9],v:180,a:10,bed:1},
{n:'Honda Civic G10',col:0x8b0f1a,l:4.6,w:1.86,h:.92,t:1.4,c:[-1.3,.8],v:230,a:12},
{n:'Jeep Renegade',col:0x4b5a3a,l:4.2,w:1.85,h:1.18,t:1.85,c:[-1.95,.75],v:185,a:10,jeep:1}];
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,...o});
const black=M(0x111111),chrome=M(0xcccccc,{metalness:1,roughness:.25}),red=M(0xcc0000),glass=M(0x88bbdd,{transparent:true,opacity:.28,metalness:.6,roughness:.1,side:2,depthWrite:false});
function box(g,m,w,h,d,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o}
function side(g,m,w,draw){const s=new THREE.Shape();draw(s);const geo=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});geo.rotateY(-Math.PI/2);geo.translate(w/2,0,0);const o=new THREE.Mesh(geo,m);o.castShadow=true;g.add(o);return o}
export function makeCar(i){
 const d=CARS[i],car=new THREE.Group(),b=new THREE.Group();car.add(b);
 const paint=new THREE.MeshPhysicalMaterial({color:d.col,metalness:.55,roughness:.3,clearcoat:1});
 const{l,w,h,t}=d,[r,f]=d.c,L=l/2,y=d.abarth?.27:d.jeep?.45:.36;
 side(b,paint,w,s=>{s.moveTo(-L,y);s.lineTo(L,y);
  if(d.round){s.quadraticCurveTo(L,h,f,h);s.lineTo(r,h);s.quadraticCurveTo(-L,h,-L,y)}
  else{s.lineTo(L,h-.25);s.lineTo(f,h);if(d.bed){s.lineTo(r,h);s.lineTo(r,.65);s.lineTo(-L,.65)}else{s.lineTo(r,h);s.lineTo(-L,h-.08)}}});
 side(b,glass,w-.2,s=>{s.moveTo(r,h);s.lineTo(f,h);if(d.round){s.quadraticCurveTo(f-.2,t,(r+f)/2,t);s.quadraticCurveTo(r,t,r,h)}else{s.lineTo(f-.5,t);s.lineTo(r+(d.abarth||i<1?.8:.2),t)}});
 const rz=r+(i<2?.8:.2),fz=f-.5;box(b,paint,w-.2,.07,d.round?.8:fz-rz,0,t,d.round?(r+f)/2:(rz+fz)/2);
 box(b,black,w-.25,.18,.35,0,h+.02,f-.25);
 const wheel=new THREE.Mesh(new THREE.TorusGeometry(.17,.03,8,24),black);wheel.position.set(.38,h+.13,f-.48);b.add(wheel);box(wheel,chrome,.32,.03,.02,0,0,0);
 for(const s of[-1,1]){box(b,paint,.22,.14,.12,s*(w/2+.14),h+.12,f-.15);box(b,chrome,.18,.1,.01,s*(w/2+.14),h+.12,f-.22);box(b,black,.45,.55,.12,s*.38,h,r+.5)}
 box(b,black,w+.04,.18,.2,0,y+.12,L);box(b,black,w+.04,.18,.2,0,y+.12,-L);
 const lamp=(c,x,ly,z,round)=>{const m=M(0x222222,{emissive:c,emissiveIntensity:0});const o=box(b,m,.28,.14,.08,x,ly,z);if(round){o.geometry=new THREE.SphereGeometry(.14,12,8)}return m};
 const head=[],tail=[],rev=[],blink={1:[],[-1]:[]},fz2=d.round?L-.22:L+.06;
 for(const s of[-1,1]){head.push(lamp(0xfff2cc,s*(w/2-.3),h-.3,fz2,d.round||d.jeep));tail.push(lamp(0xff0000,s*(w/2-.25),d.bed?.55:h-.22,-L-(d.round?-.18:.06)));rev.push(lamp(0xffffff,s*(w/2-.56),y+.14,-L-.12));blink[s].push(lamp(0xff8800,s*(w/2-.03),h-.3,fz2-.05),lamp(0xff8800,s*(w/2-.03),y+.25,-L-.08))}
 if(d.jeep)for(let k=-3;k<4;k++)box(b,black,.07,.3,.06,k*.12,h-.3,L+.06);
 if(d.round)for(const s of[-1,1])for(const z of[L*.65,-L*.65]){const o=new THREE.Mesh(new THREE.SphereGeometry(.5,16,8,0,7,0,1.6),paint);o.scale.set(.5,.8,1.1);o.position.set(s*w/2,.45,z);b.add(o)}
 if(d.abarth){for(const s of[-1,1]){box(b,red,.03,.07,l*.7,s*(w/2+.06),y+.12,0);const e=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.2),chrome);e.rotation.x=Math.PI/2;e.position.set(s*.5,y,-L-.1);b.add(e)}box(b,red,w,.04,.1,0,y+.03,L+.08);box(b,black,w-.3,.07,.3,0,h+.05,-L+.2)}
 if(d.ladder){for(const s of[-1,1]){box(b,chrome,.06,.06,3,s*.3,t+.25,-.2);box(b,black,w-.2,.06,.08,0,t+.1,s*.6-.4)}for(let z=-1.6;z<1.3;z+=.32)box(b,chrome,.6,.04,.05,0,t+.25,z)}
 if(d.bed){for(const s of[-1,1]){box(b,paint,.12,.35,r+L,s*(w/2-.02),.82,(r-L)/2);box(b,black,.08,.7,.08,s*(w/2-.15),1.2,r-.35)}box(b,paint,w,.35,.1,0,.82,-L);box(b,black,w-.22,.08,.08,0,1.55,r-.35)}
 const wheels=[],fronts=[],tg=new THREE.CylinderGeometry(.36,.36,.26,20).rotateZ(Math.PI/2);
 for(const z of[L*.65,-L*.65])for(const s of[-1,1]){const p=new THREE.Group(),sp=new THREE.Group();p.position.set(s*(w/2-.04),.36,z);const m=new THREE.Mesh(tg,black);m.castShadow=true;sp.add(m);for(let k=0;k<3;k++)box(sp,d.abarth?black:chrome,.29,.4,.07,0,0,0).rotation.x=k*1.05;if(d.abarth)box(sp,red,.3,.09,.09,0,0,0);p.add(sp);car.add(p);wheels.push(sp);if(z>0)fronts.push(p)}
 return{car,body:b,wheels,fronts,steer:wheel,head,tail,rev,blink,d}
}
