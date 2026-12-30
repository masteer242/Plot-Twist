/* ---------- The town: roads, buildings, traffic ---------- */
// roads: main street runs from the car park gate; three cross streets and two outer roads make a grid
const ROADS=[[-143,-5.5,182,8],[-170,-65.5,128,8],[-170,54.5,128,8],[-110,-5.5,8,128],[-170,-5.5,8,128],[-230,-5.5,8,128]]; // cx,cz,w,d
const BLOCKS=[[-106,-56,-61.5,-9.5],[-106,-56,-1.5,50.5],[-166,-114,-61.5,-9.5],[-166,-114,-1.5,50.5],[-226,-174,-61.5,-9.5],[-226,-174,-1.5,50.5]];
const POI={drop:{n:'The Drop',x:-140,z:-11,c:'#0a0a0a'},guard:{n:'Safe & Sound',x:-122.5,z:-11,c:'#1d4ed8'},police:{n:'Police station',x:-157.5,z:-11,c:'#0b1f4d'},wheels:{n:'Wheels',x:-81,z:-11,c:'#15803d'},park:{n:'Mall Park',x:-81,z:8},race:{n:'Time trial',x:-62,z:-5.5}};
const ADDR=[['12 Mall Road',-65,-10.8],['The flower stall',-115.4,22],['40 Church Lane',-104.7,-38],['7 Fountain Place',-200,-.2],['The Old Bakery',-200,-10.8],['18 North Road',-140,-60.2],['Flat 2, Harbour House',-175.3,-36],['91 South Road',-200,49.2],['Mill Cottage',-224.7,20],['5 Orchard Way',-175.3,25]];
const HIDE=[[-116,42],[-212,-2.8],[-172,-58],[-224,48],[-140,46],[-90,-12],[-116,-55]];
const signOf=(txt,w,h,bg,fg='#fff',font='400 92px "Bowlby One",sans-serif')=>{const W=1024,H=Math.round(1024*h/w),dr=(c)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillText(txt,W/2,H/2+4,W-60);},t=canvasTex(W,H,dr);t.redraw=()=>{dr(t.x);t.needsUpdate=true;};signTex.push(t);const m=planeOf(w,h,t,{transparent:false});m.material.userData.outside=1;GFX.hdr.push(m.material);return m;};
const lamp={};
function building(g,l,x0,x1,z0,z1,h,c,q){const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;g.k=q%2?KIND.brick:KIND.plaster;g.box(x,0,z,w,h,d,c);g.k=-1;g.box(x,h,z,w+.3,.35,d+.3,shade(c,.8));g.box(x,0,z,w+.1,.5,d+.1,'#3a4558');
  for(let y=4.2;y<h-1.6;y+=2.9)l.box(x,y,z,w+.08,1.35,d+.08,q%3?'#a9cbe6':'#cfe3f2');for(let y=4.2;y<h-1.6;y+=2.9){const n=Math.max(2,Math.round(w/2.2)),m=Math.max(2,Math.round(d/2.2));for(let i=1;i<n;i++)g.box(x0+i*w/n,y-.02,z,.5,1.4,d+.16,c);for(let i=1;i<m;i++)g.box(x,y-.02,z0+i*d/m,w+.16,1.4,.5,c);for(const a of [x0+.3,x1-.3])for(const b of [z0+.3,z1-.3])g.box(a,y-.02,b,.8,1.4,.8,c);}
  g.box(x,3.05,z,w+.5,.22,d+.5,['#1d4ed8','#15803d','#0b1f4d','#b4532a','#64748b'][q%5]);l.box(x,.55,z,w+.06,2.2,d+.06,'#8fb4cf');for(let i=1;i<3;i++){g.box(x0+i*w/3,.5,z,.7,2.6,d+.14,shade(c,.92));g.box(x,.5,z0+i*d/3,w+.14,2.6,.7,shade(c,.92));}for(const a of [x0+.4,x1-.4])for(const b of [z0+.4,z1-.4])g.box(a,.5,b,1,2.6,1,shade(c,.92));
  OB.fixed.push({x0,x1,z0,z1,o:0});}
function buildTown(){{const q=new Geo();q.k=XMAS?KIND.stone:KIND.leaf;q.box(-201.3,-.13,0,330,.1,330,XMAS?'#e6eef5':'#86a879');scene.add(q.mesh());}
  const rg=new Geo();ROADS.forEach(([x,z,w,d])=>rg.box(x,-.03,z,w,.04+(w>d?.002:0),d,'#525b69'));
  const dash=(x,z,h)=>rg.box(x,.012,z,h?2.2:.16,.006,h?.16:2.2,'#f1f5f9');for(let x=-56;x>-232;x-=5)if(![-110,-170,-230].some(c=>Math.abs(x-c)<5))dash(x,-5.5,1);for(const z of [-65.5,54.5])for(let x=-116;x>-226;x-=5)if(Math.abs(x+170)>5)dash(x,z,1);for(const x of [-110,-170,-230])for(let z=-59;z<50;z+=5)if(Math.abs(z+5.5)>5)dash(x,z,0);
  rg.box(-54,-.02,-5.5,4.2,.032,8,'#525b69');for(const z of [18,-16])rg.box(-54,-.02,z,4,.03,z>0?37:12,'#c3cad6');scene.add(rg.mesh());
  const col=['#d9c7ae','#c78f73','#e4e8ee','#a8b4c6','#b97b5d','#dcdccf','#8fa1ba'];let q=11;const rn=()=>(q=(q*16807)%2147483647)/2147483647;
  BLOCKS.forEach(([x0,x1,z0,z1],b)=>{const g=new Geo(),l=new Geo();g.box((x0+x1)/2,-.02,(z0+z1)/2,x1-x0,.06,z1-z0,'#cbd2dc');
    if(b===3){ // town square
      g.box(-140,.03,24.5,40,.03,40,'#e2ddd0');for(let k=-2;k<=2;k++){g.box(-140+k*8,.05,24.5,.12,.01,40,'#c2b89f');g.box(-140,.05,24.5+k*8,40,.01,.12,'#c2b89f');}
      g.cyl(-140,0,24.5,4,.6,'#dfe6f0',1,28);g.cyl(-140,.6,24.5,1.3,1,'#c3ccd9',.8);g.cyl(-140,1.6,24.5,.7,6,'#e8edf5',.7);g.sph(-140,8,24.5,.9,'#e0b23c');g.cyl(-140,.55,24.5,3.6,.1,'#4aa8e0',1,28);OB.fixed.push(solid(-140,24.5,7.6,7.6));
      for(const [a,c] of [[-157,8],[-123,8],[-157,41],[-123,41],[-140,42],[-157,24],[-123,24]]){g.cyl(a,0,c,.2,2.8,'#7a5636',.7,8);g.sph(a,4,c,1.7,LEAF,1.1);g.sph(a+.8,3.3,c+.6,1,'#3ba356');g.cyl(a,0,c,1,.35,NAVY);OB.fixed.push(solid(a,c,1.4,1.4));}
      for(let k=0;k<4;k++){const a=-152+k*8,t=['#1d4ed8','#15803d','#c81e3a','#f2b01e'][k];g.box(a,.9,10,3.4,.12,1.6,'#c89b6a');for(const u of [-1.6,1.6])for(const v of [-.8,.8])g.box(a+u,0,10+v,.08,2.6,.08,INK);for(let j=0;j<6;j++)g.box(a-1.5+j*.6,2.6,10,.6,.1,2.2,j%2?WHITE:t);for(let j=0;j<6;j++)g.sph(a-1.3+j*.5,1.1,10,.16,['#f97316','#22c55e','#ef4444'][j%3]);OB.fixed.push(solid(a,10,3.5,1.8));}
    }else if(b===1)buildPark(g,l);else{const P=3,D2=14,seg=(a0,a1,f)=>{let a=a0;while(a<a1-.1){let w=8+rn()*6;if(a1-a-w<7)w=a1-a;f(a,a+w,7+Math.floor(rn()*4)*2.9+1.5,col[rn()*col.length|0],rn()*99|0);a+=w;}};
      const X0_=x0+P,X1_=x1-P,Z0_=z0+P,Z1_=z1-P;seg(X0_,X1_,(a,c,h,k,n)=>building(g,l,a,c,Z0_,Z0_+D2,h,k,n));
      if(b===2){building(g,l,-163,-149,Z1_-D2,Z1_,9,'#a8b4c6',2);building(g,l,-149,-131,Z1_-D2,Z1_,7,'#26282c',1);building(g,l,-131,-117,Z1_-D2,Z1_,8,'#e4e8ee',0);}
      else if(b===0){building(g,l,-103,-90,Z1_-D2,Z1_,12,'#c78f73',3);building(g,l,-90,-72,Z1_-D2,Z1_,6.5,'#e4e8ee',1);building(g,l,-72,-59,Z1_-D2,Z1_,10,'#d9c7ae',2);}
      else seg(X0_,X1_,(a,c,h,k,n)=>building(g,l,a,c,Z1_-D2,Z1_,h,k,n));
      seg(Z0_+D2+3,Z1_-D2-3,(a,c,h,k,n)=>building(g,l,X0_,X0_+D2,a,c,h,k,n));seg(Z0_+D2+3,Z1_-D2-3,(a,c,h,k,n)=>building(g,l,X1_-D2,X1_,a,c,h,k,n));g.box((x0+x1)/2,.03,(z0+z1)/2,16,.02,20,'#7fae6e');for(let k=0;k<3;k++){g.cyl((x0+x1)/2-5+k*5,0,(z0+z1)/2,.18,2.6,'#7a5636',.7,7);g.sph((x0+x1)/2-5+k*5,3.7,(z0+z1)/2,1.6,LEAF);}}
    for(let x=x0+6;x<x1;x+=14)for(const z of [z0+.6,z1-.6]){g.cyl(x,0,z,.07,5,'#39465e',.6,7);g.box(x,4.95,z,.2,.12,1,'#39465e');l.sph(x,4.85,z+(z===z0+.6?-.4:.4),.16,'#fffbe6');}
    scene.add(g.mesh());scene.add(l.mesh(matTown));});
  // edge of town
  const e=new Geo();for(let z=-86;z<80;z+=12){e.box(-248,0,z,12,9+rn()*12,11.6,col[rn()*7|0]);}for(let x=-240;x<-100;x+=12){e.box(x,0,-84,11.6,8+rn()*12,12,col[rn()*7|0]);e.box(x,0,74,11.6,8+rn()*12,12,col[rn()*7|0]);}
  for(let k=0;k<46;k++){const x=-60-rn()*34,s=k%2?1:-1,z=s*(64+rn()*22);e.cyl(x,0,z,.25,2.6,'#7a5636',.7,7);e.sph(x,4,z,1.8+rn(),k%3?LEAF:'#3ba356',1.2);}scene.add(e.mesh());
  const put=(m,x,y,z)=>{m.position.set(x,y,z);scene.add(m);};put(signOf('THE DROP',11,1.7,'#0a0a0a','#5fdc86'),-140,4.4,-12.15);put(signOf('SAFE & SOUND',10,1.5,'#1d4ed8'),-124,4.3,-12.15);put(signOf('POLICE',9,1.5,'#0b1f4d'),-156,4.3,-12.15);put(signOf('WHEELS',11,1.7,'#15803d'),-81,4.4,-12.15);
  const h=new Geo();for(const [a,b] of [[-51.7,-16.5],[-51.7,11]]){const d=b<0?13.5:24.5;h.box(a,0,b,.9,1.1,d,'#2f8f46');h.box(a,1.05,b,1,.15,d,'#3ba356');}h.box(-51.7,0,-9.6,.5,1.8,.5,WHITE);h.box(-51.7,0,-1.3,.5,1.8,.5,WHITE);scene.add(h.mesh());
  matGlow.fog=true;buildFun();scene.fog=new T.Fog('#bfe0f5',95,215);cam.far=230;}
// every car model faces -z
const CARS={hatch:{n:'Hatchback',cost:2500,boot:4,max:17,acc:8,d:'Small, cheap and yours. Carries 4 crates.'},van:{n:'Delivery van',cost:9000,boot:10,max:15,acc:6.5,d:'Slow, but carries 10 crates.'},sport:{n:'Sports car',cost:26000,boot:4,max:29,acc:15,d:'Very fast. Carries 4 crates. The van will be jealous.'}}, CK=Object.keys(CARS);
function carMesh(k,c){const g=new Geo(),l=new Geo();g.dk=KIND.gloss;const v=k==='van',s=k==='sport',L=v?4.9:s?4.3:4,H=v?1:s?.55:.7,w=1.8;
  g.box(0,.3,0,w,.25,L,shade(c,.75));g.box(0,.5,-L/2+.65,w,H-.12,1.3,c);for(const a of [-1,1])g.box(a*(w/2-.05),.5,.2,.1,H,L-1.4,c);if(v){g.box(0,.5,.95,w,1.75,2.9,c);}else{g.box(0,.5,L/2-.35,w,H+.05,.7,c);}
  const top=v?2.4:s?1.5:1.74,b=.5+H;for(const a of [-1,1]){g.box(a*(w/2-.08),b,-.62,.07,top-b,.09,c);g.box(a*(w/2-.08),b,v?-.45:.95,.07,top-b,.12,c);}g.box(0,top,v?.4:.25,w-.08,.07,v?2.2:1.75,c);g.box(0,.5,-.72,w-.2,b-.56,.28,INK);g.box(0,.35,.4,w-.3,.35,.6,'#26282c');
  for(const a of [-1,1])for(const z of [-L/2+.75,L/2-.8]){g.rod(a*(w/2-.08),.33,z,.33,.24,INK,0,1.57);g.rod(a*(w/2+.03),.33,z,.17,.04,'#cbd5e1',0,1.57);}
  for(const a of [-.62,.62]){l.box(a,.68,-L/2-.01,.36,.16,.04,'#fffbe6');l.box(a,v?.8:.72,L/2+.01,.3,.14,.04,'#ff4d6a');}if(s)g.box(0,1.15,L/2-.25,w,.06,.3,INK);
  const G_=new T.Group();G_.add(g.mesh());G_.add(l.mesh(matGlow));G_.add(blob(w*1.5,L*1.25,.03));const wh=new T.Mesh(new T.TorusGeometry(.17,.022,6,18),new T.MeshLambertMaterial({color:'#111'}));wh.position.set(.38,b-.02,-.42);wh.rotation.x=-.45;G_.add(wh);G_.wheel=wh;return G_;}
