export function speedo(c,s){const g=c.getContext('2d'),a=v=>Math.PI*.75+v/8000*Math.PI*1.5;
 g.clearRect(0,0,440,440);const circ=(r,f)=>{g.fillStyle=f;g.beginPath();g.arc(220,220,r,0,7);g.fill()};circ(212,'#08130fdd');
 g.lineWidth=14;for(const[x,y,col]of[[0,6500,'#eee'],[6500,8000,'#e32']]){g.strokeStyle=col;g.beginPath();g.arc(220,220,196,a(x),a(y));g.stroke()}
 g.textAlign='center';g.fillStyle='#fff';g.font='bold 22px system-ui';for(let i=0;i<=8;i++)g.fillText(i,220+164*Math.cos(a(i*1000)),228+164*Math.sin(a(i*1000)));
 g.strokeStyle='#ffd21f';g.lineWidth=7;g.beginPath();g.moveTo(220+95*Math.cos(a(s.rpm)),220+95*Math.sin(a(s.rpm)));g.lineTo(220+185*Math.cos(a(s.rpm)),220+185*Math.sin(a(s.rpm)));g.stroke();
 g.font='900 80px system-ui';g.fillText(s.kmh,220,235);g.font='bold 22px system-ui';g.fillText('km/h',220,265);g.fillText(s.name,220,400);g.fillStyle='#ffd21f';g.font='900 40px system-ui';g.fillText(s.gear,220,335);
 g.fillStyle='#3f6';if(s.l)g.fillText('◀',145,160);if(s.r)g.fillText('▶',295,160)}
export function drawMap(c,d,v,car,dest,route){const g=c.getContext('2d'),W=c.width,H=c.height,X=x=>W/2-(x-v.x)*v.s,Y=z=>H/2-(z-v.z)*v.s;
 g.fillStyle='#d9d6cc';g.fillRect(0,0,W,H);
 if(d.id==='rj'){g.fillStyle='#ecd9a0';g.fillRect(0,Y(-30),W,60*v.s);g.fillStyle='#4a9fd0';g.fillRect(0,Y(-90),W,H*4)}
 const line=(p,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.lineJoin='round';g.beginPath();p.forEach(([x,z])=>g.lineTo(X(x),Y(z)));g.stroke()};
 d.zs.forEach(z=>line([[-330,z],[330,z]],z?'#fff':'#f7c948',d.half('z',z)*2*v.s));d.xs.forEach(x=>line([[x,d.id==='rj'?-8:-330],[x,330]],'#fff',16*v.s));
 if(route)line(route,'#1a73e8',5);
 g.textAlign='center';g.font='bold 13px system-ui';if(W>400)for(const[n,x,z]of d.pois){g.fillStyle='#0a7a45';g.beginPath();g.arc(X(x),Y(z),6,0,7);g.fill();g.fillStyle='#123';g.fillText(n,X(x),Y(z)-10)}
 if(dest){g.fillStyle='#d62b1f';g.beginPath();g.arc(X(dest[0]),Y(dest[1]),8,0,7);g.fill()}
 g.save();g.translate(X(car.x),Y(car.z));g.rotate(-car.h);g.fillStyle='#10251c';g.beginPath();g.moveTo(0,-13);g.lineTo(9,10);g.lineTo(0,5);g.lineTo(-9,10);g.fill();g.restore()}
