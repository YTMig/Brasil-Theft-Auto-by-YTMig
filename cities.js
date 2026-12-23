import * as THREE from 'three';
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.85,...o});
function tex(w,h,draw,rx=1,ry=1){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=1000;t.repeat.set(rx,ry);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function windows(wall,lit){return tex(128,128,g=>{g.fillStyle=lit?'#000':wall;g.fillRect(0,0,128,128);for(let x=0;x<8;x++)for(let y=0;y<8;y++){g.fillStyle=lit?((x*7+y*13)%5<2?'#ffd98a':'#000'):'#35506b';g.fillRect(x*16+3,y*16+3,10,10)}},2,3)}
export function buildCity(id){
 const g=new THREE.Group(),rj=id==='rj',night=[];let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const xs=[-320,-240,-160,-80,0,80,160,240,320],zs=rj?[0,80,160,240,320]:xs;
 const data={id,xs,zs,half:(axis,v)=>v===0&&axis==='z'?14:8,boxes:[],posts:[],min:[-330,rj?-45:-330],max:[330,330],start:[20,rj?5:6],
  pois:rj?[['Posto 9',-160,-35],['Calçadão',0,-20],['Praia de Copacabana',120,-60],['Copacabana Palace',40,40]]:[['MASP',40,40],['Av. Paulista',-120,0],['Trianon',40,-40],['Consolação',-280,40]]};
 const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o};
 const flat=(m,w,d,x,y,z)=>{const o=add(new THREE.PlaneGeometry(w,d),m,x,y,z);o.rotation.x=-Math.PI/2;return o};
 const box=(m,w,h,d,x,y,z)=>{const o=add(new THREE.BoxGeometry(w,h,d),m,x,y,z);o.castShadow=true;return o};
 flat(M(0x9a968e),700,rj?360:700,0,0,rj?160:0);
 const asphalt=tex(128,128,c=>{c.fillStyle='#34363a';c.fillRect(0,0,128,128);for(let i=0;i<1500;i++){c.fillStyle=rnd()<.5?'#2b2d30':'#44464a';c.fillRect(rnd()*128,rnd()*128,2,2)}},2,80);
 const am=M(0xffffff,{map:asphalt}),white=M(0xdddddd),yellow=M(0xe8b400);
 const road=(axis,v)=>{const h=data.half(axis,v),z=axis==='z',len=z?660:(rj?336:660),mid=!z&&rj?160:0;
  const s=(m,off,wd,y,ln=len,c=mid)=>{const o=flat(m,wd,ln,z?c:v+off,y,z?v+off:c);if(z)o.rotation.z=Math.PI/2};
  s(am,0,h*2,z?.03:.02);s(yellow,0,.3,.05);if(h>10)for(const k of[-7,7])for(let p=-318;p<320;p+=12)s(white,k,.2,.05,5,p)};
 zs.forEach(v=>road('z',v));xs.forEach(v=>road('x',v));
 const walls=(rj?['#e8dcc4','#d99a7c','#f2f2ee','#9fc3c0']:['#7f8c99','#b8b4ab','#4a6478','#8d8078']).map(c=>{const m=M(0xffffff,{map:windows(c),emissive:0xffffff,emissiveMap:windows(c,1),emissiveIntensity:0,metalness:rj?0:.35,roughness:.4});night.push(m);return m});
 const leaf=M(0x2f7a35),trunk=M(0x6b4a2b);
 for(let i=0;i<8;i++)for(let j=0;j<zs.length-1;j++){const cx=xs[i]+40,cz=zs[j]+40;
  for(const dx of[-14,14])for(const dz of[-14,14]){const w=20+rnd()*5,d=20+rnd()*5,h=rj?14+rnd()*22:25+rnd()*65,x=cx+dx,z=cz+dz;box(walls[rnd()*4|0],w,h,d,x,h/2,z);data.boxes.push([x-w/2,z-d/2,x+w/2,z+d/2])}}
 const pole=M(0x333333,{metalness:.7}),bulb=M(0xffeebb,{emissive:0xffcc66,emissiveIntensity:0});night.push(bulb);
 const pg=new THREE.CylinderGeometry(.18,.22,7),bg=new THREE.SphereGeometry(.45,8,6),cg=new THREE.SphereGeometry(2,8,6),sig=[0xff2222,0x22ff55].map(c=>M(c,{emissive:c}));
 for(const z of zs)for(let x=-300;x<320;x+=40){if(xs.some(v=>Math.abs(v-x)<14))continue;const e=data.half('z',z)+2;
  for(const s of[-1,1]){add(pg,pole,x,3.5,z+s*e);add(bg,bulb,x,7,z+s*e);data.posts.push([x,z+s*e])}
  add(pg,trunk,x+20,2,z+e).scale.set(1.5,.6,1.5);add(cg,leaf,x+20,5,z+e);data.posts.push([x+20,z+e])}
 for(const x of xs)for(const z of zs){const px=x+10,pz=z+data.half('z',z)+2;add(pg,pole,px,3.5,pz);add(bg,sig[(x+z)/80&1],px,7,pz);data.posts.push([px,pz])}
 let sea;
 if(rj){
  const wave=tex(256,256,c=>{c.fillStyle='#eee';c.fillRect(0,0,256,256);c.strokeStyle='#222';c.lineWidth=28;for(let y=0;y<=256;y+=64){c.beginPath();for(let x=0;x<=256;x+=4)c.lineTo(x,y+24*Math.sin(x/256*Math.PI*4));c.stroke()}},41,1);
  flat(M(0xffffff,{map:wave}),660,16,0,.06,-22);flat(M(0xe8cf94),900,60,0,.01,-60);
  sea=new THREE.ShaderMaterial({uniforms:{t:{value:0},day:{value:1}},vertexShader:`uniform float t;varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);w.y+=sin(w.x*.08+t)*.5+sin(w.z*.13+t*1.4)*.4;p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`uniform float t,day;varying vec3 p;void main(){float s=pow(max(0.,sin(p.x*.35+t*2.+sin(p.z*.2))*sin(p.z*.5+t)),8.);float f=smoothstep(30.,500.,distance(cameraPosition,p));gl_FragColor=vec4((mix(vec3(0.,.25,.36),vec3(.3,.6,.7),f)+s*.5)*day,1.);}`});
  const o=add(new THREE.PlaneGeometry(1600,700,160,70),sea,0,-.2,-440);o.rotation.x=-Math.PI/2;
  for(let x=-310;x<330;x+=18){add(pg,trunk,x,3.5,-33);data.posts.push([x,-33]);for(let k=0;k<6;k++){const f=box(leaf,.7,.12,4,x+Math.sin(k)*1.6,7,-33+Math.cos(k)*1.6);f.rotation.set(.35,k,0,'YXZ')}}
  for(const[x,z,r,h]of[[-520,100,170,190],[500,-80,110,210],[200,520,220,150],[-250,540,200,120]]){const o=add(new THREE.SphereGeometry(1,24,16),M(0x2e5940),x,0,z);o.scale.set(r,h,r)}
 }else{box(M(0xc0261c),36,3,12,40,9,22);for(const x of[23,57])box(M(0xc0261c),2,9,12,x,4.5,22)}
 data.update=(t,dark)=>{night.forEach(m=>m.emissiveIntensity=dark*(m===bulb?3:1));if(sea){sea.uniforms.t.value=t;sea.uniforms.day.value=1-dark*.75}};
 data.group=g;return data
}
