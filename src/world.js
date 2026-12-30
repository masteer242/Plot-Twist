/* ---------- World: geometry, mall, shops, people, navigation ---------- */
const T = THREE;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(74,1,.05,110);
let renderer;
scene.background = new T.Color('#bfe0f5');
const matGlow = new T.MeshBasicMaterial({vertexColors:true}), matTown = new T.MeshBasicMaterial({vertexColors:true}); SHARED.add(matGlow).add(matTown);
const BASE = {box:new T.BoxGeometry(1,1,1), sph:FINE>1?new T.SphereGeometry(1,18,13):new T.SphereGeometry(1,12,9)};
const cylBase = n => BASE['c'+n] || (BASE['c'+n]=new T.CylinderGeometry(1,1,1,n));
const _m=new T.Matrix4(), _q=new T.Quaternion(), _e=new T.Euler(), _p=new T.Vector3(), _s=new T.Vector3(), _c=new T.Color(), _n=new T.Matrix3(), _v=new T.Vector3();
// boxes get a small rounded edge that catches the light: each face is inset and the gaps are filled with smoothly shaded strips
const BEV=(()=>{const I=[],id=(c,a)=>c*3+a,pt=(c,a)=>[0,1,2].map(i=>(c>>i&1?1:-1)*(i===a?1:.8)),tri=(x,y,z)=>{const [A,B,C]=[x,y,z].map(v=>pt(v[0],v[1])),u=B.map((q,i)=>q-A[i]),v=C.map((q,i)=>q-A[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],o=n[0]*(A[0]+B[0]+C[0])+n[1]*(A[1]+B[1]+C[1])+n[2]*(A[2]+B[2]+C[2]);I.push(...(o>0?[x,y,z]:[x,z,y]).map(v=>id(...v)));};
  for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3;for(const s of [0,1]){const q=(i,j)=>[(s<<a)|(i<<b)|(j<<c),a];tri(q(0,0),q(1,0),q(1,1));tri(q(0,0),q(1,1),q(0,1));}
    for(const i of [0,1])for(const j of [0,1]){const lo=(i<<b)|(j<<c),hi=lo|(1<<a);tri([lo,b],[hi,b],[hi,c]);tri([lo,b],[hi,c],[lo,c]);}}
  for(let c=0;c<8;c++)tri([c,0],[c,1],[c,2]);return I;})();
const SKINK=new Set();
class Geo{ // collects coloured primitives into one mesh; every point also carries its surface kind
  constructor(){this.p=[];this.n=[];this.c=[];this.i=[];this.m=[];this.k=-1;this.dk=Geo.dk;this.cl=Geo.cl;}
  kind(col){const c=String(col).toLowerCase(),k=this.cl?(SKINK.has(c)?KIND.skin:KIND.cloth):this.k>=0?this.k:COLK[c]??this.dk;return k;}
  add(b,x,y,z,sx,sy,sz,col,rx=0,ry=0,rz=0,taper=1){
    _m.compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz)); _n.getNormalMatrix(_m); _c.set(col);const kd=this.kind(col),rm=KRM[kd];
    const o=this.p.length/3,P=b.attributes.position,N=b.attributes.normal,I=b.index.array;
    for(let k=0;k<P.count;k++){_v.fromBufferAttribute(P,k); if(taper!==1&&_v.y>0){_v.x*=taper;_v.z*=taper;} _v.applyMatrix4(_m); this.p.push(_v.x,_v.y,_v.z);
      _v.fromBufferAttribute(N,k).applyMatrix3(_n).normalize(); this.n.push(_v.x,_v.y,_v.z); this.c.push(_c.r,_c.g,_c.b);this.m.push(rm[0],rm[1],kd);}
    for(const k of I)this.i.push(o+k); return this;}
  box(x,y,z,w,h,d,c,ry=0){const lo=Math.min(w,h,d);if(!FINE||lo<.03||Math.max(w,h,d)>7.5)return this.add(BASE.box,x,y+h/2,z,w,h,d,c,0,ry,0);      // y = bottom
    const b=Math.min(FINE>1?.02:.016,lo*.22),H=[w/2,h/2,d/2],o=this.p.length/3,cs=Math.cos(ry),sn=Math.sin(ry),kd=this.kind(c),rm=KRM[kd];_c.set(c);
    for(let q=0;q<8;q++)for(let a=0;a<3;a++){const s=i=>q>>i&1?1:-1,v=i=>s(i)*(H[i]-(i===a?0:b)),X=v(0),Z=v(2),nx=a===0?s(0):0,nz=a===2?s(2):0;this.p.push(x+X*cs+Z*sn,y+h/2+v(1),z-X*sn+Z*cs);this.n.push(nx*cs+nz*sn,a===1?s(1):0,-nx*sn+nz*cs);this.c.push(_c.r,_c.g,_c.b);this.m.push(rm[0],rm[1],kd);}
    for(const k of BEV)this.i.push(o+k);return this;}
  cyl(x,y,z,r,h,c,t=1,n=FINE>1?20:FINE?16:12){return this.add(cylBase(n),x,y+h/2,z,r,h,r,c,0,0,0,t);}
  rod(x,y,z,r,h,c,rx,rz,ry=0){return this.add(cylBase(FINE?12:8),x,y,z,r,h,r,c,rx,ry,rz);}   // y = centre
  sph(x,y,z,r,c,sy=1,sx=1,sz=1){return this.add(BASE.sph,x,y,z,r*sx,r*sy,r*sz,c);}
  geo(){const g=new T.BufferGeometry(),f=(a,n)=>new T.Float32BufferAttribute(a,n);
    g.setAttribute('position',f(this.p,3));g.setAttribute('normal',f(this.n,3));g.setAttribute('color',f(this.c,3));g.setAttribute('mk',f(this.m,3));g.setIndex(this.i);return g;}
  mesh(m=matV){return solidMesh(this.geo(),m);}
}
Geo.dk=0;Geo.cl=false;kinds('plaster','ffffff 1c2f5c 26282c dcebdc f6dfe4 f5e8cf c9dbe0');
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw&&draw(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.cv=c;t.x=x;return t;};
const planeOf=(w,h,tex,o={})=>new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,...o}));
const shadowTex=canvasTex(64,64,(x)=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(8,16,40,.5)');g.addColorStop(1,'rgba(8,16,40,0)');x.fillStyle=g;x.fillRect(0,0,64,64);});
const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}), shadowGeo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
const blob=(w,d,y=.015)=>{const m=new T.Mesh(shadowGeo,shadowMat);m.scale.set(w,1,d);m.position.y=y;m.renderOrder=1;return m;};
function label(text,{bg='#0b1f4d',fg='#fff',h=.24}={}){
  const c=document.createElement('canvas'),x=c.getContext('2d'),f='600 34px Outfit, sans-serif';x.font=f;c.width=Math.ceil(x.measureText(text).width)+36;c.height=56;
  x.font=f;x.fillStyle=bg;x.beginPath();x.roundRect(0,0,c.width,56,18);x.fill();x.fillStyle=fg;x.textBaseline='middle';x.fillText(text,18,30);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,depthWrite:false}));s.scale.set(h*c.width/56,h,1);s.userData.own=1;return s;}
function kill(o){if(!o)return;o.parent&&o.parent.remove(o);o.traverse(m=>{if(m.geometry&&m.geometry!==shadowGeo&&!m.isSprite)m.geometry.dispose();const t=m.material;if(t&&!SHARED.has(t)&&t!==shadowMat){t.map&&t.map.dispose();t.emissiveMap&&t.emissiveMap.dispose();t.dispose();}});}

/* ---------- Obstacles and navigation ---------- */
const OB={fixed:[],plot:PLOTS.map(()=>[])};              // {x0,x1,z0,z1,o:opaque}
const NX=197,NZ=96,X0=-52,Z0=-24, CELL=.5; const nav=new Uint8Array(NX*NZ), opaque=new Uint8Array(NX*NZ);
const solid=(cx,cz,w,d,o)=>({x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,o:o?1:0});
const eachOb=f=>{OB.fixed.forEach(f);OB.plot.forEach(a=>a.forEach(f));};
function rebuildNav(){nav.fill(0);opaque.fill(0);
  const mark=(arr,b,pad)=>{for(let i=Math.max(0,Math.ceil((b.x0-pad-X0)/CELL-.5));i<=Math.min(NX-1,Math.floor((b.x1+pad-X0)/CELL-.5));i++)for(let j=Math.max(0,Math.ceil((b.z0-pad-Z0)/CELL-.5));j<=Math.min(NZ-1,Math.floor((b.z1+pad-Z0)/CELL-.5));j++)arr[j*NX+i]=1;};
  eachOb(b=>{mark(nav,b,.27);if(b.o)mark(opaque,b,.12);});}
const cellOf=(x,z)=>[clamp((x-X0)/CELL|0,0,NX-1),clamp((z-Z0)/CELL|0,0,NZ-1)], cx=i=>X0+(i+.5)*CELL, cz=j=>Z0+(j+.5)*CELL;
function freeCell(x,z){const [a,b]=cellOf(x,z);if(!nav[b*NX+a])return [a,b];
  for(let r=1;r<7;r++){let best=null,bd=1e9;for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){if(Math.max(Math.abs(i),Math.abs(j))!==r)continue;const u=a+i,v=b+j;if(u<0||v<0||u>=NX||v>=NZ||nav[v*NX+u])continue;const d=(cx(u)-x)**2+(cz(v)-z)**2;if(d<bd){bd=d;best=[u,v];}}if(best)return best;}return null;}
function lineFree(arr,x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.ceil(d/.2)||1;for(let k=0;k<=n;k++){const [i,j]=cellOf(x0+(x1-x0)*k/n,z0+(z1-z0)*k/n);if(arr[j*NX+i])return false;}return true;}
const gS=new Float32Array(NX*NZ),from=new Int32Array(NX*NZ),stamp=new Int32Array(NX*NZ),shut=new Int32Array(NX*NZ);let run=0;
function findPath(x0,z0,x1,z1){ // A* then smoothing; null if unreachable
  const s=freeCell(x0,z0),e=freeCell(x1,z1);if(!s||!e)return null;run++;const S0=s[1]*NX+s[0],E=e[1]*NX+e[0];
  const heap=[],hf=[];const push=(n,f)=>{let i=heap.length;heap.push(n);hf.push(f);while(i){const p=(i-1)>>1;if(hf[p]<=f)break;heap[i]=heap[p];hf[i]=hf[p];i=p;}heap[i]=n;hf[i]=f;};
  const pop=()=>{const r=heap[0],n=heap.pop(),f=hf.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(c+1<heap.length&&hf[c+1]<hf[c])c++;if(hf[c]>=f)break;heap[i]=heap[c];hf[i]=hf[c];i=c;}heap[i]=n;hf[i]=f;}return r;};
  const H=n=>{const a=Math.abs(n%NX-e[0]),b=Math.abs((n/NX|0)-e[1]);return Math.max(a,b)+.41*Math.min(a,b);};
  gS[S0]=0;stamp[S0]=run;from[S0]=-1;push(S0,H(S0));let ok=false;
  while(heap.length){const n=pop();if(shut[n]===run)continue;shut[n]=run;if(n===E){ok=true;break;}const a=n%NX,b=n/NX|0;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){if(!i&&!j)continue;const u=a+i,v=b+j;if(u<0||v<0||u>=NX||v>=NZ)continue;const m=v*NX+u;if(nav[m]||shut[m]===run)continue;if(i&&j&&(nav[b*NX+u]||nav[v*NX+a]))continue;
      const g=gS[n]+(i&&j?1.41:1);if(stamp[m]!==run||g<gS[m]){stamp[m]=run;gS[m]=g;from[m]=n;push(m,g+H(m));}}}
  if(!ok)return null;const pts=[];for(let n=E;n!==-1;n=from[n])pts.push([cx(n%NX),cz(n/NX|0)]);pts.reverse();
  const out=[];let i=0;while(i<pts.length-1){let j=Math.min(pts.length-1,i+24);while(j>i+1&&!lineFree(nav,...pts[i],...pts[j]))j--;out.push(pts[j]);i=j;}
  if(!out.length)out.push(pts[0]);return out;}
function collide(p,r){ // push a circle out of every solid
  for(let k=0;k<2;k++)eachOb(b=>{if(p.x<b.x0-r||p.x>b.x1+r||p.z<b.z0-r||p.z>b.z1+r)return;const qx=clamp(p.x,b.x0,b.x1),qz=clamp(p.z,b.z0,b.z1);let dx=p.x-qx,dz=p.z-qz,d=Math.hypot(dx,dz);
    if(d>=r)return;if(d>1e-5){p.x=qx+dx/d*r;p.z=qz+dz/d*r;}else{const m=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z],i=m.indexOf(Math.min(...m));if(i===0)p.x=b.x0-r;else if(i===1)p.x=b.x1+r;else if(i===2)p.z=b.z0-r;else p.z=b.z1+r;}});}
const toWorld=(pl,lx,lz)=>pl.s<0?[pl.cx+lx,-FRONT+lz]:[pl.cx-lx,FRONT-lz];     // local z runs from 0 at the front to -D at the back
const toLocal=(pl,x,z)=>pl.s<0?[x-pl.cx,z+FRONT]:[pl.cx-x,FRONT-z];
const plotAt=(x,z)=>Math.abs(z)<=FRONT||Math.abs(z)>FRONT+DB?-1:PLOTS.findIndex(p=>p.s===Math.sign(z)&&Math.abs(x-p.cx)<=p.w/2);

/* ---------- The mall ---------- */
const NAVY='#0b1f4d',INK='#0a0f1e',WHITE='#f7f9fc',LEAF='#2f8f46';
const BINS=[[-31,-3],[-22.5,3],[-13.5,-3],[-4.8,3],[4.8,-3],[13.5,3],[22.5,-3],[31,3]], DUMP=[[-41,-10.6],[-44.4,-10.6]], VEND=[[-34.9,-4.6],[-34.9,4.6],[34.9,-4.6]];
const KIOSK={art:[-18,0],clean:[18,0]}, JAIL={x:41,z:0};
let water,skyMat;
function buildMall(){
  const g=new Geo(),l=new Geo(),L=72;
  // upper walls, bulkhead and ceiling
  for(const s of [-1,1]){
    g.box(0,4.25,s*7.25,L,3.6,.5,NAVY);g.box(0,4.25,s*6.95,L,.22,.12,WHITE);g.box(0,7.3,s*6.95,L,.25,.12,WHITE);
    for(let x=-33;x<=33;x+=6){g.box(x,4.9,s*6.98,3.6,1.9,.06,'#16306e');l.box(x,5.05,s*6.94,3.3,1.6,.04,'#dff0ff');for(let k=-1;k<=1;k++)g.box(x+k*1.1,5.05,s*6.9,.07,1.6,.05,NAVY);g.box(x,4.82,s*6.86,3.7,.12,.2,WHITE);}
    g.box(0,7.8,s*5,L,.2,4.2,'#e9eef6');for(let x=-34;x<=34;x+=4)l.box(x,7.74,s*4.9,1.8,.07,.6,'#ffffff');
    g.box(0,7.55,s*2.85,L,.45,.25,NAVY);
  }
  for(let x=-36;x<=36;x+=4){g.box(x,7.7,0,.18,.3,5.6,WHITE);}
  g.box(0,7.75,0,L,.14,.14,WHITE);
  skyMat=new T.MeshBasicMaterial({color:'#9fd0f2'});const sky=GFX.skyPlane=new T.Mesh(new T.PlaneGeometry(L,6),skyMat);sky.rotation.x=Math.PI/2;sky.position.y=8.1;scene.add(sky);
  // columns between plots
  const xs=[-36];let x=-36;[10,12,14,14,12,10].forEach(w=>xs.push(x+=w));
  for(const s of [-1,1])for(const c of xs){g.box(c,0,s*7.02,.5,4.3,.34,WHITE);g.box(c,0,s*6.98,.6,.35,.4,NAVY);OB.fixed.push(solid(c,s*7.05,.5,.34,0));OB.fixed.push(solid(c,s*15,.2,16.2,1));}
  OB.fixed.push(solid(0,-23.2,73,.4,1),solid(0,23.2,73,.4,1));
  // entrance (west)
  g.box(-36.2,4,0,.4,4,14.6,NAVY);for(const s of [-1,1]){g.box(-36.2,0,s*5.4,.4,4,3.7,WHITE);OB.fixed.push(solid(-36.2,s*5.4,.4,3.7,1));}
  for(const z of [-3.55,3.55])g.box(-36.2,0,z,.3,4,.16,INK);g.box(-36.2,3.2,0,.1,.1,7,INK);
  // outside: car park, front of the mall and the dumpsters
  g.box(-44,-.03,0,15.6,.035,47,'#5d6674');
  g.box(-38.8,0,0,4.9,.012,47,'#c3cad6');for(let z=-22;z<=22;z+=2)g.box(-38.8,.012,z,4.9,.004,.04,'#9aa5b8');g.box(-41.3,0,0,.14,.03,47,'#eef2f7');
  for(const s of [-1,1]){g.box(-36.35,0,s*15.2,.3,8.6,16,'#dfe6f0');g.box(-36.55,0,s*15.2,.15,1,16,NAVY);for(let k=0;k<3;k++){g.box(-36.55,2.2,s*(10+k*4.6),.1,3.6,3,NAVY);l.box(-36.62,2.35,s*(10+k*4.6),.04,3.3,2.7,'#cfe8f8');}OB.fixed.push(solid(-36.35,s*15.2,.4,16,1));}
  g.box(-36.4,4,0,.3,4.6,15,NAVY);g.box(-37.8,3.9,0,3,.18,9,WHITE);for(const s of [-1,1]){g.cyl(-39,0,s*4.2,.09,3.9,WHITE);OB.fixed.push(solid(-39,s*4.2,.25,.25));}
  const ms=planeOf(11,1.7,canvasTex(1024,158,(c,w,h)=>{c.fillStyle='#fff';c.font='400 118px "Bowlby One",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('PLOT TWIST MALL',w/2,h/2+4,w-20);}));ms.material.map.redraw=function(){this.x.clearRect(0,0,1024,158);this.x.fillText('PLOT TWIST MALL',512,83,1004);this.needsUpdate=true;};signTex.push(ms.material.map);ms.material.userData.outside=1;GFX.hdr.push(ms.material);ms.position.set(-36.6,6.4,0);ms.rotation.y=-Math.PI/2;scene.add(ms);
  for(const [a,b] of DUMP){g.box(a,.15,b,2.4,1.15,1.35,'#1f6b3a');g.box(a,1.3,b-.12,2.5,.09,1.1,INK);g.box(a,.55,b+.69,2.1,.09,.04,'#175330');g.box(a,.9,b+.69,2.1,.09,.04,'#175330');for(const s of [-1,1]){g.box(a+s*1.26,.95,b,.12,.1,.5,INK);g.rod(a+s*.9,.09,b+.45,.09,.1,INK,0,1.57);}l.box(a-.5,.68,b+.7,.7,.2,.02,'#ffffff');OB.fixed.push(solid(a,b,2.5,1.4,1));}
  g.box(-42.4,0,-12.1,8,2.2,.12,'#8a6a4a');for(let k=0;k<13;k++)g.box(-46.2+k*.62,0,-12,.05,2.25,.08,'#6d5238');
  for(let z=-3;z<=15;z+=3)g.box(-48.2,.006,z+3,4.6,.006,.1,'#eef2f7');
  [[-48.2,4.5,'#f8fafc'],[-48.2,10.5,'#1d4ed8'],[-48.2,16.5,'#15803d'],[-48.2,7.5,'#c81e3a']].forEach(([a,b,c])=>{g.box(a,.32,b,4,.6,1.75,c);g.box(a+.1,.92,b,2.2,.55,1.55,'#1e293b');g.box(a+.1,1.45,b,2,.06,1.5,c);for(const s of [-1.25,1.25])for(const t of [-.8,.8])g.rod(a+s,.33,b+t,.33,.22,INK,1.57,0);for(const t of [-.6,.6])l.box(a+2.01,.62,b+t,.02,.14,.3,'#fffbe6');OB.fixed.push(solid(a,b,4.1,1.8));});
  for(const z of [-20,-16,9.5,17,21]){g.cyl(-39.9,0,z,.11,2.4,'#7a5636',.7,7);g.sph(-39.9,3.3,z,1.15,LEAF,1.15);g.sph(-39.5,2.8,z+.4,.7,'#3ba356');OB.fixed.push(solid(-39.9,z,.4,.4));}
  OB.fixed.push(solid(-51.7,-16.5,.9,13.5),solid(-51.7,11,.9,24.5),solid(-44,-23.4,16,.4),solid(-44,23.4,16,.4),solid(-42.4,-12.1,8,.3,1));
  // security office (east)
  g.box(36.2,0,0,.4,8,14.6,NAVY);OB.fixed.push(solid(36.2,0,.4,14.6,1));
  g.box(35.95,0,0,.12,3,2,'#d5dce8');g.box(35.9,1.1,.7,.1,.12,.12,INK);
  // the cell
  g.box(41,-.1,0,8,.1,7,'#8b94a3');g.box(41,3.2,0,8,.1,7,'#dbe2ec');g.box(45,0,0,.2,3.3,7,'#c3ccd9');g.box(37,0,0,.2,3.3,7,'#c3ccd9');g.box(41,0,-3.5,8,3.3,.2,'#c3ccd9');g.box(41,0,3.5,8,3.3,.2,'#7f8aa0');
  for(let k=-3.6;k<=3.7;k+=.3)g.cyl(41+k,0,1.6,.03,3.2,'#39424f',1,6);g.box(41,1.4,1.6,7.4,.08,.08,'#39424f');
  g.box(41,.4,-2.9,3,.12,.8,NAVY);g.box(39.8,0,-2.9,.1,.4,.7,INK);g.box(42.2,0,-2.9,.1,.4,.7,INK);l.box(41,3.12,-.5,2,.06,.5,'#fff');
  // fountain
  g.cyl(0,0,0,2.5,.5,WHITE,1,24);g.cyl(0,.5,0,2.6,.1,NAVY,1,24);g.cyl(0,.4,0,.35,1.3,WHITE,.6);g.cyl(0,1.6,0,.9,.16,WHITE,1.35,20);g.cyl(0,1.7,0,.16,.7,NAVY,.6);g.sph(0,2.5,0,.2,'#8fd0f5');
  OB.fixed.push(solid(0,0,4.7,3.4),solid(0,0,3.4,4.7));
  water=new T.Mesh(new T.CircleGeometry(2.3,28).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:'#4aa8e0',transparent:true,opacity:.85}));water.position.y=.56;scene.add(water);
  // planters with trees and benches
  for(const c of [-27,-9,9,27]){g.box(c,0,0,3,.6,1.5,NAVY);g.box(c,.55,0,3.1,.1,1.6,WHITE);g.box(c,.6,0,2.8,.06,1.3,'#4a3626');
    for(const k of [-.85,.85]){g.cyl(c+k,.6,0,.07,2,'#7a5636',.7,7);g.sph(c+k,2.9,0,.75,LEAF,1.1);g.sph(c+k+.35,2.5,.3,.45,'#3ba356');g.sph(c+k-.3,3.3,-.2,.45,'#46b263');}
    for(let k=0;k<7;k++)g.sph(c-1.2+k*.4,.75,(k%2-.5)*.7,.18,k%3?'#3ba356':'#e8f3ea');
    OB.fixed.push(solid(c,0,3.1,1.6,1));
    for(const s of [-1,1]){g.box(c,.42,s*1.6,2.4,.07,.5,'#c89b6a');for(const k of [-1,1])g.box(c+k,0,s*1.6,.08,.42,.42,INK);OB.fixed.push(solid(c,s*1.6,2.4,.5));}}
  // kiosks
  const kiosk=(kx,c1,name,seed)=>{g.box(kx,0,0,4,1,2.4,c1);g.box(kx,1,0,4.2,.08,2.6,WHITE);for(const a of [-1.9,1.9])for(const b of [-1.1,1.1])g.box(kx+a,1,b,.1,1.7,.1,INK);g.box(kx,2.7,0,4.4,.7,2.8,c1);g.box(kx,3.4,0,4.5,.08,2.9,WHITE);
    const t=canvasTex(1024,150,(c,w,h)=>{c.fillStyle='#fff';c.font='400 86px "Bowlby One",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(name,w/2,h/2+4,w-40);});GFX.kt=t;t.redraw=()=>{t.x.clearRect(0,0,1024,150);t.x.fillText(name,512,79,980);t.needsUpdate=true;};signTex.push(t);
    for(const s of [-1,1]){const m=planeOf(4.2,.62,t);GFX.hdr.push(m.material);m.position.set(kx,3.05,s*1.42);if(s<0)m.rotation.y=Math.PI;scene.add(m);}
    if(seed)SPRAYC.forEach(([c],i)=>{for(const s of [-1,1]){g.cyl(kx-1.5+i*.6,1.08,s*.8,.09,.3,c);g.cyl(kx-1.5+i*.6,1.38,s*.8,.05,.08,WHITE);}});
    else for(let i=0;i<6;i++)for(const s of [-1,1]){i%2?g.box(kx-1.5+i*.6,1.08,s*.8,.3,.12,.2,'#ffe14d'):(g.cyl(kx-1.5+i*.6,1.08,s*.8,.09,.26,'#7dd3fc'),g.box(kx-1.5+i*.6,1.34,s*.8,.12,.07,.05,NAVY));}
    OB.fixed.push(solid(kx,0,4.2,2.6,1));};
  kiosk(-18,'#101623',"DODGY DAVE'S SPRAYS",1);kiosk(18,'#1f8a43','SPOTLESS SUPPLIES',0);
  for(const [a,b] of BINS){g.cyl(a,0,b,.27,.85,'#1f3a7a',1.1);g.cyl(a,.85,b,.31,.08,INK);g.box(a,.3,b+(b>0?.28:-.28),.2,.2,.02,WHITE);OB.fixed.push(solid(a,b,.5,.5));}
  VEND.forEach(([a,b],i)=>{const f=a<0?1:-1;g.box(a,0,b,.9,2,1.1,i%2?'#c81e3a':'#1d4ed8');l.box(a+f*.46,.55,b-.12,.02,1.3,.7,'#eaf6ff');for(let r=0;r<4;r++)for(let k=0;k<3;k++)l.box(a+f*.48,.62+r*.31,b-.34+k*.22,.03,.2,.13,['#e11d48','#16a34a','#f59e0b','#2563eb'][(r+k)%4]);OB.fixed.push(solid(a,b,.9,1.1));});
  // banners
  for(const c of [-31,-22,-4.5,4.5,22,31])for(const s of [-1,1]){g.box(c,5.4,s*3.4,.9,2,.03,s*c>0?LEAF:NAVY);g.box(c,5.55,s*3.4,.9,.2,.05,WHITE);g.box(c,7.35,s*3.4,1,.06,.06,WHITE);}
  const geo=g.geo();scene.add(solidMesh(geo));const mir=new T.Mesh(geo,matV);mir.scale.y=-1;scene.add(mir);
  const lg=l.geo();scene.add(new T.Mesh(lg,matGlow));const lm=new T.Mesh(lg,matGlow);lm.scale.y=-1;scene.add(lm);
  // polished floor over the mirrored mall
  const ft=canvasTex(512,512,(c,w)=>{c.fillStyle='#eef2f7';c.fillRect(0,0,w,w);let q=5;const r=()=>(q=(q*16807)%2147483647)/2147483647;for(let i=0;i<1500;i++){c.fillStyle=['#b9c7da','#d5dde8','#8fa3c0','#ffffff','#a9c9b2'][r()*5|0];c.save();c.translate(r()*w,r()*w);c.rotate(r()*6);c.fillRect(0,0,2+r()*6,2+r()*4);c.restore();}c.strokeStyle='#9fb0c8';c.lineWidth=3;c.strokeRect(0,0,w,w);});
  ft.wrapS=ft.wrapT=T.RepeatWrapping;ft.repeat.set(36,7);
  const fl=new T.Mesh(new T.PlaneGeometry(L,14.1).rotateX(-Math.PI/2),new T.MeshLambertMaterial({map:ft,transparent:true,opacity:.8}));fl.renderOrder=0;fl.receiveShadow=true;scene.add(fl);GFX.floors.push({mesh:fl,low:fl.material,pbr:terrazzo()});
  for(const s of [-1,1]){const b=new T.Mesh(new T.PlaneGeometry(L,.5).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:NAVY,transparent:true,opacity:.86}));b.position.set(0,.004,s*6.3);b.receiveShadow=true;scene.add(b);GFX.floors.push({mesh:b,low:b.material,pbr:new T.MeshStandardMaterial({color:NAVY,roughness:.16,transparent:true,opacity:.88})});}
  const sec=planeOf(3.4,.7,canvasTex(512,106,(c,w,h)=>{c.fillStyle='#fff';c.font='700 74px Outfit,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('SECURITY',w/2,h/2);}));GFX.hdr.push(sec.material);sec.position.set(35.98,3.6,0);sec.rotation.y=-Math.PI/2;scene.add(sec);
  lights.h=new T.HemisphereLight('#ffffff','#b9c3d6',2.1);scene.add(lights.h);hemi=lights.h;const d=lights.d=sunLight=new T.DirectionalLight('#fff6e6',1.3);scene.add(d.target);buildShafts();
  g2fuse();d.position.set(.45,1,.6);scene.add(d);
  rebuildNav();
}
const lights={};let fuseLamp;function g2fuse(){const g=new Geo();g.box(35.88,1.05,4.6,.16,.9,.7,'#94a3b8');g.box(35.78,1.15,4.6,.04,.7,.5,'#64748b');scene.add(g.mesh());fuseLamp=new T.Mesh(new T.SphereGeometry(.07,8,6),new T.MeshBasicMaterial({color:'#22c55e'}));fuseLamp.position.set(35.74,1.75,4.6);scene.add(fuseLamp);}
const signTex=[], shade=(c,k)=>'#'+new T.Color(c).multiplyScalar(k*k).getHexString();

/* ---------- Products drawn on shelves ---------- */
const ITEMK={tee:7,hat:7,bag:7,roll:7,tent:7,pan:1,dumb:1,can:1,watch:1,mixer:8,console:8,specs:8,jar:8,bottle:8,baguette:10,loaf:10,bun:10,cake:10,goal:1};
function item(g,sh,x,y,z,c,k=0){g.k=ITEMK[sh]??-1;item0(g,sh,x,y,z,c,k);g.k=-1;}
function item0(g,sh,x,y,z,c,k=0){const W='#f8fafc',K='#1f2937';switch(sh){
  case'tee':g.box(x,y,z,.3,.07,.26,c);g.box(x,y+.07,z,.29,.05,.25,c);g.box(x,y+.12,z+.05,.1,.012,.1,dark(c)?W:K);break;
  case'shoe':for(const s of [-.07,.07]){g.box(x+s,y,z,.1,.04,.28,W);g.box(x+s,y+.04,z,.09,.06,.26,c);g.box(x+s,y+.1,z-.07,.08,.06,.11,c);}break;
  case'hat':g.sph(x,y+.04,z,.13,c,.9);g.cyl(x,y,z,.16,.04,c);break;
  case'bag':g.box(x,y,z,.26,.22,.13,c);g.rod(x-.07,y+.27,z,.012,.12,K,0,0);g.rod(x+.07,y+.27,z,.012,.12,K,0,0);g.box(x,y+.32,z,.16,.02,.02,K);break;
  case'coil':g.cyl(x,y,z,.12,.05,c);g.box(x+.1,y,z,.06,.06,.03,'#d4a72c');break;
  case'specs':g.box(x-.07,y+.05,z,.11,.07,.02,c);g.box(x+.07,y+.05,z,.11,.07,.02,c);g.box(x,y,z,.1,.05,.1,W);break;
  case'watch':g.cyl(x,y,z,.07,.12,W);g.cyl(x,y+.12,z,.06,.03,c);g.cyl(x,y+.15,z,.045,.005,W);break;
  case'spoon':for(const s of [-.06,0,.06]){g.rod(x+s,y+.14,z,.012,.28,c,0,s);g.sph(x+s*1.8,y+.3,z,.035,c);}g.cyl(x,y,z,.07,.14,W);break;
  case'bowl':g.cyl(x,y,z,.09,.11,c,1.6);g.cyl(x,y+.1,z,.13,.015,c==='#4d9a3a'?'#86c96e':W);break;
  case'pan':g.cyl(x,y,z,.13,.07,c);g.cyl(x,y+.07,z,.115,.005,'#525252');g.box(x,y+.04,z+.2,.03,.02,.18,K);break;
  case'mixer':g.box(x,y,z,.18,.05,.26,c);g.box(x,y+.05,z-.08,.1,.2,.09,c);g.box(x,y+.24,z,.12,.09,.26,c);g.cyl(x,y+.05,z+.06,.07,.1,'#d1d5db',1.2);break;
  case'ball':g.sph(x,y+.12,z,.12,c);for(let i=0;i<5;i++)g.sph(x+Math.cos(i*1.26)*.1,y+.15,z+Math.sin(i*1.26)*.1,.032,K);g.sph(x,y+.225,z,.032,K);break;
  case'racket':g.add(cylBase(12),x,y+.25,z,.1,.015,.13,c,1.57);g.add(cylBase(12),x,y+.25,z,.085,.02,.115,W,1.57);g.box(x,y,z,.025,.14,.02,K);break;
  case'dumb':g.rod(x,y+.07,z,.02,.26,'#9ca3af',0,1.57);for(const s of [-.1,.1])g.rod(x+s,y+.07,z,.07,.06,c,0,1.57);break;
  case'bat':g.box(x,y,z,.09,.26,.04,c);g.box(x,y+.26,z,.03,.14,.03,'#1d4ed8');break;
  case'goal':g.box(x-.14,y,z,.02,.22,.02,c);g.box(x+.14,y,z,.02,.22,.02,c);g.box(x,y+.21,z,.3,.02,.02,c);g.box(x,y,z-.08,.28,.2,.01,'#94a3b8');break;
  case'bottle':g.cyl(x,y,z,.055,.2,c);g.cyl(x,y+.2,z,.035,.06,W);break;
  case'can':g.cyl(x,y,z,.05,.17,c);g.cyl(x,y+.17,z,.045,.01,'#d1d5db');break;
  case'jar':g.cyl(x,y,z,.085,.2,c);g.cyl(x,y+.2,z,.09,.04,K);break;
  case'roll':g.rod(x,y+.08,z,.08,.26,c,0,1.57);g.rod(x,y+.08,z,.083,.04,W,0,1.57);break;
  case'tent':g.add(cylBase(4),x,y+.12,z,.18,.24,.18,c,0,.785,0,.05);g.box(x,y,z+.1,.07,.12,.05,'#dcfce7');break;
  case'pad':g.box(x,y+.03,z,.18,.05,.1,c);g.sph(x-.08,y+.04,z+.04,.05,c);g.sph(x+.08,y+.04,z+.04,.05,c);g.sph(x+.05,y+.085,z-.01,.015,'#22c55e');g.sph(x-.05,y+.085,z-.01,.015,'#3b82f6');break;
  case'cans':g.rod(x-.09,y+.1,z,.06,.05,c,0,1.57);g.rod(x+.09,y+.1,z,.06,.05,c,0,1.57);g.box(x,y+.2,z,.2,.03,.04,K);g.box(x-.1,y+.1,z,.02,.11,.03,K);g.box(x+.1,y+.1,z,.02,.11,.03,K);break;
  case'keys':g.box(x,y,z,.32,.03,.13,c);for(let i=0;i<4;i++)g.box(x-.11+i*.075,y+.03,z,.055,.015,.1,i%2?'#60a5fa':W);break;
  case'console':g.box(x,y,z,.12,.27,.2,c);g.box(x+.062,y+.02,z,.01,.23,.18,'#0f172a');break;
  case'pouch':g.box(x,y,z,.17,.22,.07,c);g.box(x,y+.07,z+.036,.12,.08,.005,'#fde68a');break;
  case'cup':g.cyl(x,y,z,.05,.17,c,1.35);g.cyl(x,y+.17,z,.075,.02,W);g.rod(x+.02,y+.24,z,.008,.14,'#111827',0,-.2);break;
  case'lolly':g.rod(x,y+.1,z,.008,.2,W,0,0);g.sph(x,y+.23,z,.055,['#e11d48','#22c55e','#3b82f6','#f59e0b'][k%4]);break;
  case'baguette':g.add(BASE.sph,x,y+.05,z,.055,.05,.19,c);for(const s of [-.08,0,.08])g.box(x,y+.095,z+s,.05,.01,.015,'#f5dcae');break;
  case'loaf':g.sph(x,y+.06,z,.13,c,.7);g.box(x,y+.14,z,.12,.012,.015,'#f0d4a4');g.box(x,y+.14,z,.015,.012,.12,'#f0d4a4');break;
  case'bun':g.sph(x,y+.05,z,.1,c,.6);g.sph(x-.06,y+.05,z,.06,c,.7);g.sph(x+.06,y+.05,z,.06,c,.7);break;
  case'cake':g.cyl(x,y,z,.09,.1,'#b7793f',1.15);g.cyl(x,y+.1,z,.11,.06,c,.75);g.sph(x,y+.18,z,.025,'#dc2626');break;
  default:g.box(x,y,z,.2,.22,.09,c);g.box(x,y+.06,z+.046,.13,.09,.004,dark(c)?W:NAVY);}}
function fixtureGeo(k,type,p,n){const g=new Geo(),F=FIX[k],pr=p>=0&&TYPES[type].p[p];if(GFX.q&&pr){const tag=(x,y,z)=>{g.box(x,y,z,.16,.075,.012,'#f7f9fc');g.box(x,y+.012,z+.007,.1,.022,.004,'#c81e3a');};if(k==='shelf')for(let r=0;r<4;r++)for(const x of [-.48,.48])tag(x,.235+r*.45,F.d/2-.02);if(k==='table')for(const x of [-.4,.4])tag(x,.765,F.d/2+.01);if(k==='lux')tag(0,.3,F.d/2+.01);}const put=(x,y,z,i)=>pr&&i<n&&item(g,pr[3],x,y,z,pr[4],i),food=TYPES[type].food;
  if(k==='table'){const t=food?'#c89b6a':'#f4f6fa';g.box(0,.75,0,F.w,.1,F.d,t);g.box(0,.12,0,F.w-.3,.04,F.d-.2,t);for(const a of [-1,1])for(const b of [-1,1])g.box(a*(F.w/2-.08),0,b*(F.d/2-.08),.08,.75,.08,NAVY);
    for(let i=0;i<8;i++)put(-.6+(i%4)*.4,.85,(i<4?.2:-.2),i);}
  if(k==='shelf'){g.box(0,0,-F.d/2+.03,F.w,2.05,.06,food?'#8a5f3c':'#dfe6f0');for(const s of [-1,1])g.box(s*(F.w/2-.03),0,0,.06,2.05,F.d,NAVY);for(let r=0;r<4;r++){g.box(0,.24+r*.45,0,F.w-.1,.05,F.d-.06,'#f4f6fa');g.box(0,.24+r*.45,F.d/2-.04,F.w-.1,.07,.02,NAVY);for(let i=0;i<4;i++)put(-.72+i*.48,.29+r*.45,.03,(3-r)*4+i);}}
  if(k==='lux'){g.box(0,0,0,F.w,.45,F.d,INK);g.box(0,.45,0,F.w-.1,.04,F.d-.1,'#d4a72c');g.box(0,.49,0,1,.35,1,'#f7f9fc');g.box(0,.84,0,.6,.35,.6,'#e6ecf5');
    for(let i=0;i<4;i++){const a=i*1.5708+.785;put(Math.cos(a)*.78*.7,.49+.0,Math.sin(a)*.78*.7+(0),i+8);put(Math.cos(a)*.4,.84,Math.sin(a)*.4,i+4);put(Math.cos(a)*.18,1.19,Math.sin(a)*.18,i);}}
  return g.geo();}

/* ---------- Plots: vacant hoardings, shops, graffiti ---------- */
const GPX=FINE?88:64, GH=4.2;
const plotV=PLOTS.map(pl=>{const g=new T.Group();g.position.set(pl.cx,0,pl.s*FRONT);if(pl.s>0)g.rotation.y=Math.PI;scene.add(g);return {pl,g,key:'',fx:[],tags:'',shell:null,view:null};});
function drawSign(x,w,h,v){const ink=dark(v.sign)?'#ffffff':'#0b1022';x.fillStyle=v.sign;x.fillRect(0,0,w,h);const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.16)');gr.addColorStop(1,'rgba(0,0,0,.14)');x.fillStyle=gr;x.fillRect(0,0,w,h);
  x.fillStyle=ink;x.textAlign='center';x.textBaseline='middle';const f=FONTS[v.font]||FONTS[0];x.font=`${f[0]==='Playfair Display'?800:400} ${h*(f[0]==='Bebas Neue'?.86:.62)}px "${f[0]}",sans-serif`;x.fillText(v.name,w/2,h*.54,w*.9);}
function buildPlot(i,v){const V=plotV[i],pl=V.pl,w=pl.w;kill(V.shell);V.shell=new T.Group();V.g.add(V.shell);const g=new Geo(),S=V.shell;
  if(!v){ // hoarding
    g.box(0,0,-.1,w-.4,4.25,.16,'#e8edf5');for(let x=-w/2+1;x<w/2;x+=1.2)g.box(x,0,-.01,.03,4.2,.02,'#c4cfdf');g.box(0,0,0,w-.4,.3,.04,NAVY);
    const t=canvasTex(1024,384,(c,W,H)=>{c.fillStyle=NAVY;c.beginPath();c.roundRect(0,0,W,H,26);c.fill();c.fillStyle='#fff';c.textAlign='center';c.font='400 170px "Bowlby One",sans-serif';c.fillText('TO LET',W/2,190);c.font='600 60px Outfit,sans-serif';c.fillText(`Plot ${i+1}  ·  ${w} m wide  ·  £${pl.rent} a day`,W/2,275);c.fillStyle='#8ee6a6';c.font='600 48px Outfit,sans-serif';c.fillText(pl.foot>=1.2?'Prime spot, busiest footfall':pl.foot>=1.05?'Good footfall by the entrance':'Quiet corner, cheap rent',W/2,342);});
    const m=planeOf(4.8,1.8,t);m.position.set(0,1.9,.02);S.add(m);
  }else{
    const W2=w/2;const wood=COLK[v.floor]===KIND.wood;g.k=wood?KIND.wood:KIND.tile;g.box(0,-.05,-D/2,w,.06,D,v.floor);g.k=-1;if(wood||!GFX.q)for(let x=-W2+(wood&&GFX.q?.4:1);x<W2;x+=wood&&GFX.q?.4:1)g.box(x,.009,-D/2,.016,.005,D,shade(v.floor,.8));
    const bx=backDoor(pl),L0=bx-.7+W2,R0=W2-bx-.7;g.box(-W2+L0/2,0,-D+.1,L0,4.1,.2,v.wall);g.box(W2-R0/2,0,-D+.1,R0,4.1,.2,v.wall);g.box(bx,2.4,-D+.1,1.4,1.7,.2,v.wall);for(const s of [-.72,.72])g.box(bx+s,0,-D+.12,.08,2.45,.26,INK);
    // storeroom
    const dz=-(D+DB)/2,dd=DB-D;g.box(0,-.05,dz,w,.06,dd,'#98a1af');g.box(0,3.3,dz,w,.1,dd,'#e6ebf2');g.box(0,0,-DB+.05,w,3.4,.1,'#d3dae5');for(const s of [-1,1])g.box(s*(W2-.06),0,dz,.12,3.4,dd,'#d3dae5');g.box(-W2+1.4,0,-DB+.13,1.6,2.5,.05,'#5b6b85');for(let k=0;k<6;k++)g.box(-W2+1.4,.2+k*.4,-DB+.17,1.5,.03,.03,'#43516a');
    {const c=rackCols(v.lv),rw=c*.65+.1;for(let k=0;k<3;k++)g.box(rackX(pl,v.lv),.16+k*.75,-DB+.55,rw,.05,.6,'#1d4ed8');for(const s of [-1,0,1])for(const t of [-.28,.28])g.box(rackX(pl,v.lv)+s*(rw/2),0,-DB+.55+t,.06,2.4,.06,NAVY);}
    // bin by the door
    g.cyl(BINAT[0],0,BINAT[1],.23,.7,'#39465e',1.12);g.cyl(BINAT[0],.7,BINAT[1],.27,.05,INK);
    if(v.lv>=3){g.box(0,3.14,.05,w-.3,.06,.1,'#e0b23c');g.box(0,4.2,.05,w-.3,.06,.1,'#e0b23c');}
    if(v.lv>=5)for(let k=0,m=Math.floor((w-.4)/.5);k<m;k++)g.add(BASE.box,-W2+.45+k*.5,3.02,.42,.5,.03,.85,k%2?WHITE:v.sign,.32,0,0);
    if(v.lv>=7){for(const x of [-2,0,2])for(const z of [-5,-9]){g.rod(x,3.6,z,.015,.9,INK,0,0);g.cyl(x,3,z,.2,.2,'#e0b23c',.4);}g.box(0,.012,-2.2,2.4,.008,3.2,v.sign);}
    if(v.lv>=9)for(const s of [-1,1]){g.cyl(s*1.95,0,.3,.2,.45,NAVY,1.2);g.sph(s*1.95,.85,.3,.36,LEAF,1.3);}
    for(const s of [-1,1]){g.box(s*(W2-.08),0,-D/2,.16,4.1,D,v.wall);g.box(s*(W2-.18),0,-D/2,.05,.18,D,WHITE);}g.box(-.9,1.6,-D+.22,w-4.4,1.5,.04,v.sign);g.box(0,4.05,-D/2,w,.1,D,'#f2f5fa');
    for(const s of [-1,1]){const pw=W2-1.5-.2,px=s*(1.5+pw/2);g.box(px,0,0,pw,.35,.14,v.sign);g.box(px,3.15,0,pw,.1,.12,INK);g.box(s*1.55,0,0,.12,3.25,.16,INK);g.box(px,.35,0,.06,2.8,.06,INK);
      const gl=new T.Mesh(new T.BoxGeometry(pw,2.8,.03),matGlass);gl.position.set(px,1.75,0);S.add(gl);}
    g.box(0,3.2,-.04,w-.3,1.05,.12,v.sign);
    // till
    const tx=W2-2.4;g.box(tx,0,-3,1.9,.95,.75,v.sign);g.box(tx,.95,-3,2,.06,.85,WHITE);g.box(tx+.45,1.01,-3.05,.36,.06,.3,INK);g.box(tx+.45,1.07,-3.12,.38,.28,.04,INK);g.box(tx-.4,1.01,-2.95,.5,.03,.3,'#374151');
    const l=new Geo();for(const x of [-W2/2,W2/2])for(const z of [-3,-6,-9])l.box(x,4,z,1.5,.05,.35,'#fff');l.box(0,3.27,-14,1.8,.04,.3,'#fff');if(GFX.q)dressShop(g,l,S,v,pl,tx);S.add(l.mesh(matGlow));
    const sg=signPlane(w-.4,.95,v);sg.position.set(0,3.72,.035);S.add(sg);if(GFX.q){const s2=new T.Mesh(sg.geometry,sg.material);s2.scale.y=-1;s2.position.set(0,-3.72,.035);S.add(s2);}
    if(!v.open){const c=planeOf(1.1,.45,canvasTex(256,104,(c,a,b)=>{c.fillStyle='#c81e3a';c.beginPath();c.roundRect(0,0,a,b,14);c.fill();c.fillStyle='#fff';c.font='700 60px Outfit,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('CLOSED',a/2,b/2+3);}));c.position.set(-2.6,1.7,.06);S.add(c);}
    if(v.bot){const p=person({top:v.sign,skin:'#d9a27a',hair:'#3b2a20',seed:i});p.g.position.set(tx,0,-3.9);S.add(p.g);}
  }
  const geo=g.geo();S.add(solidMesh(geo));const m=new T.Mesh(geo,matV);m.scale.y=-1;m.position.y=-.08;S.add(m);
  if(!V.gm){V.gt=canvasTex(w*GPX,Math.round(GH*GPX));V.gm=new T.Mesh(new T.PlaneGeometry(w,GH),paintMat(V.gt));V.gm.receiveShadow=true;V.gm.position.set(0,GH/2,.12);V.gm.renderOrder=3;V.g.add(V.gm);V.gm.visible=false;}
  V.tags='';V.drawn=null;
}
const tillAt=pl=>[pl.w/2-2.4,-3], backDoor=pl=>pl.w/2-2, BINAT=[-2.15,-.75], rackCols=lv=>storeAt(lv)/3, rackX=(pl,lv)=>Math.max(-pl.w/2+.5+rackCols(lv)*.325,Math.min(0,-pl.w/2+2.5+rackCols(lv)*.325));
const boxPos=(pl,lv,i)=>{const c=rackCols(lv);return [rackX(pl,lv)+(i%c-(c-1)/2)*.65,.22+(Math.floor(i/c)%3)*.75+(i>=c*3?.38:0),-DB+.55];};
const fxDims=(k,r)=>r&1?[FIX[k].d,FIX[k].w]:[FIX[k].w,FIX[k].d];
function plotObstacles(i,v){const pl=PLOTS[i],a=[],add=(lx,lz,w,d,o)=>{const [x,z]=toWorld(pl,lx,lz);a.push(solid(x,z,w,d,o));};
  if(!v)add(0,-.1,pl.w,.3,1);else{const pw=pl.w/2-1.5;for(const s of [-1,1])add(s*(1.5+pw/2),0,pw,.2,0);const [tx,tz]=tillAt(pl);add(tx,tz,2,.8,0);const bx=backDoor(pl),W2=pl.w/2,a0=bx-.7+W2,b0=W2-bx-.7;add(-W2+a0/2,-D+.1,a0,.2,1);add(W2-b0/2,-D+.1,b0,.2,1);add(rackX(pl,v.lv),-DB+.5,rackCols(v.lv)*.65+.1,.8,0);add(BINAT[0],BINAT[1],.5,.5,0);v.fx.forEach(f=>{const [w,d]=fxDims(FK[f[0]],f[3]);add(f[1]/4,f[2]/4,w,d,0);});}
  OB.plot[i]=a;}
function showPlot(i,v){ // v = view (or null); only rebuilds what changed
  const V=plotV[i],key=v?[v.name,v.type,v.sign,v.font,v.wall,v.floor,v.open,v.lv,v.bot?1:0].join('|'):'none';let ob=false;
  if(key!==V.key){V.key=key;buildPlot(i,v);ob=true;}
  const fx=v?v.fx:[];while(V.fx.length>fx.length){const o=V.fx.pop();kill(o.g);ob=true;}
  fx.forEach((f,j)=>{const k=f.join()+(v.type);let o=V.fx[j];if(o&&o.k===k)return;const ps=f.slice(0,4).join();if(!o||o.ps!==ps)ob=true;if(o)kill(o.g);const F=FK[f[0]],g=new T.Group(),m=solidMesh(fixtureGeo(F,v.type,f[4],f[5]));g.add(m);g.add(blob(FIX[F].w*1.35,FIX[F].d*1.6,.02));g.position.set(f[1]/4,0,f[2]/4);g.rotation.y=f[3]*Math.PI/2;V.g.add(g);V.fx[j]={k,ps,g};});
  V.view=v;if(ob)plotObstacles(i,v);return ob;}
const A64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const encPt=(u,v)=>{const n=(clamp(u*511|0,0,511)<<9)|clamp(v*511|0,0,511);return A64[n>>12]+A64[n>>6&63]+A64[n&63];};
const decPts=s=>{const o=[];for(let i=0;i+2<s.length;i+=3){const n=(A64.indexOf(s[i])<<12)|(A64.indexOf(s[i+1])<<6)|A64.indexOf(s[i+2]);o.push([(n>>9&511)/511,(n&511)/511]);}return o;};
// graffiti is built up in layers: a wide speckled overspray, the coat of paint, a lighter core and drips
const brushes={};function brushOf(col,kind){const k=col+kind;if(brushes[k])return brushes[k];const n=kind?72:40,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n),m=parseInt(col.slice(1),16),R=[m>>16,m>>8&255,m&255];let q=kind?77:33;const rn=()=>(q=(q*16807)%2147483647)/2147483647;
  for(let i=0;i<n*n;i++){const u=(i%n+.5)/n*2-1,v=((i/n|0)+.5)/n*2-1,l=Math.hypot(u,v);let a=kind===1?(rn()<Math.pow(Math.max(0,1-l),1.5)*.34?.35+rn()*.6:0)+Math.max(0,1-l)*.045:l<.55?.62:Math.max(0,1-(l-.55)/.45)*.62*(rn()<.25?.35:1);if(kind===2)a=Math.max(0,1-l*1.6)*.3;const t=kind===2?.5:0;for(let k=0;k<3;k++)d.data[i*4+k]=R[k]+(255-R[k])*t;d.data[i*4+3]=Math.min(255,a*255);}
  x.putImageData(d,0,0);return brushes[k]=c;}
function paintStroke(c,W,H,t,from){const [id,,col,s]=t,P=decPts(s).map(([u,v])=>[u*W,(1-v)*H]);if(!P.length)return 0;const z=GPX/64,b0=brushOf(col,0),b1=brushOf(col,1),b2=brushOf(col,2),h=hash(id);let q=h%2147483646+1;for(let i=0;i<from*3;i++)q=(q*16807)%2147483647;const rn=()=>(q=(q*16807)%2147483647)/2147483647,st=(b,x,y,r,a)=>{c.globalAlpha=a;c.drawImage(b,x-r,y-r,r*2,r*2);},mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const seg=(A,B,C)=>{const L=Math.hypot(C[0]-A[0],C[1]-A[1]),n=Math.max(1,Math.ceil(L/(3.2*z))),pt=k=>{const u=k/n,v=1-u;return [v*v*A[0]+2*u*v*B[0]+u*u*C[0],v*v*A[1]+2*u*v*B[1]+u*u*C[1]];};for(let k=0;k<=n;k+=3){const p=pt(k);st(b1,p[0]+(rn()-.5)*7*z,p[1]+(rn()-.5)*7*z,(17+rn()*9)*z,.8);}for(let k=0;k<=n;k++){const p=pt(k);st(b0,p[0],p[1],(6.6+rn()*1.6)*z,.95);}for(let k=0;k<=n;k+=2){const p=pt(k);st(b2,p[0]-1.6*z,p[1]-1.8*z,5.5*z,.75);}};
  for(let j=from;j<P.length;j++){const p=P[j];if(!j)seg(p,p,p);else{const a=P[j-1],o=j>1?mid(P[j-2],a):a;seg(o,a,mid(a,p));}
    if((h>>(j%24))%5===0){const len=(9+(h>>j%16)%26)*z,x0=p[0]+(rn()-.5)*4*z,n=Math.ceil(len/(1.6*z));for(let k=0;k<n;k++){const u=k/n;st(b0,x0+Math.sin(u*4+j)*.6*z,p[1]+u*len,(2.5-u*1.1)*z,.9);}st(b0,x0,p[1]+len,2.5*z,1);}}
  if(P.length>1){const a=P[P.length-2],p=P[P.length-1];seg(mid(a,p),p,p);}c.globalAlpha=1;return P.length;}
const paintMat=tex=>GFX.q?new T.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:.38,metalness:.05,envMapIntensity:.8,alphaTest:.004}):new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
function drawTags(i,tags){const V=plotV[i],k=tags.map(t=>t[0]+t[3].length).join();if(k===V.tags)return;V.tags=k;V.gm.visible=tags.length>0;const c=V.gt.x,W=V.gt.cv.width,H=V.gt.cv.height,ids=new Set(tags.map(t=>t[0]));
  if(!V.drawn||[...V.drawn.keys()].some(id=>!ids.has(id))){c.clearRect(0,0,W,H);V.drawn=new Map();}
  for(const t of tags){const from=V.drawn.get(t[0])||0;if(t[3].length/3>from)V.drawn.set(t[0],paintStroke(c,W,H,t,from));}
  const v=V.view;if(v)c.clearRect(W/2-1.5*GPX,H-3.15*GPX,3*GPX,3.15*GPX);V.gt.needsUpdate=true;}

/* ---------- People ---------- */
const SKIN=['#f2c9a5','#d9a27a','#a86f47','#7a4a2c','#573320'],HAIR=['#1b1410','#3b2a20','#7a4a22','#c79a4b','#8c8f96'],TOPS=['#2f6fed','#16a34a','#c81e3a','#f2b01e','#f8fafc','#111827','#0f9b8e','#ec6fa0','#64748b','#d97706'],LEGS=['#1e293b','#33548f','#3f3f46','#8a7a63','#0b1f4d'];
[...SKIN,...HAIR,'#111',INK].forEach(c=>SKINK.add(c.toLowerCase()));
function person(o={}){Geo.cl=true;try{return person0(o);}finally{Geo.cl=false;}}
function person0(o={}){const s=o.seed??(Math.random()*1e5|0),f=(a,k)=>a[(s*k>>1)%a.length],skin=o.skin||f(SKIN,7),hair=o.hair||f(HAIR,11),top=o.top||f(TOPS,13),leg=o.legs||f(LEGS,17);const g=new T.Group(),b=new Geo();
  b.cyl(0,.78,0,.19,.58,top,1.12,10);b.cyl(0,.72,0,.18,.12,leg,1.05,10);b.cyl(0,1.34,0,.06,.1,skin);b.sph(0,1.53,0,.145,skin,1.12);
  if(o.cop){b.box(0,.98,0,.44,.16,.4,'#d6f23a');b.box(0,1.03,0,.45,.04,.41,'#f8fafc');b.cyl(0,1.6,0,.165,.1,'#0b1f4d',1.15);b.box(0,1.6,.16,.22,.02,.14,INK);b.sph(0,1.65,.17,.025,'#d4a72c');}
  else{b.sph(0,1.58,-.03,.155,hair,1);if(s%3===0)b.sph(0,1.45,-.1,.13,hair,1.4);if(XMAS&&s%3===1&&!o.top){b.cyl(0,1.6,-.01,.175,.07,WHITE);b.cyl(0,1.66,-.01,.16,.28,'#c81e3a',.2);b.sph(0,1.96,-.01,.05,WHITE);}}
  for(const e of [-.05,.05])b.sph(e,1.54,.135,.018,'#111');
  g.add(b.mesh());const limb=(x,y,r,h,c,c2)=>{const k=new Geo();k.cyl(0,-h,0,r*.8,h,c,1.25,8);c2==='shoe'?k.box(0,-h-.02,.05,.11,.09,.24,'#1f2937'):k.sph(0,-h,0,.055,skin);const m=k.mesh();m.position.set(x,y,0);g.add(m);return m;};
  const L=[limb(-.09,.76,.075,.7,leg,'shoe'),limb(.09,.76,.075,.7,leg,'shoe')],A=[limb(-.25,1.32,.055,.52,top),limb(.25,1.32,.055,.52,top)];A[0].rotation.z=-.1;A[1].rotation.z=.1;g.add(blob(.8,.8,.018));
  return {g,L,A,ph:Math.random()*6};}
function walkAnim(p,sp,dt){p.ph+=dt*(2+sp*3.1);const a=Math.min(.75,sp*.24)*Math.sin(p.ph);p.L[0].rotation.x=a;p.L[1].rotation.x=-a;p.A[0].rotation.x=-a*.8;p.A[1].rotation.x=a*.8;}
const turn=(a,b,t)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+d*t;};

/* ---------- Mall upgrades: each level adds decoration ---------- */
const decor={};
function buildDecor(){for(const k of [2,3,4]){const G=new T.Group(),g=new Geo(),l=new Geo();
  if(k===2){for(const x of [-26,-14,0,14,26])for(const s of [-1,1]){g.cyl(x+(x?0:3.4),0,s*6.45,.3,.55,NAVY,1.2);g.sph(x+(x?0:3.4),.95,s*6.45,.42,LEAF,1.2);for(let i=0;i<5;i++)g.sph(x+(x?0:3.4)+Math.cos(i*1.26)*.3,1.15+(i%2)*.15,s*6.45+Math.sin(i*1.26)*.3,.08,'#fff');}
    for(let x=-33;x<=33;x+=6){g.rod(x,7,0,.015,1.4,INK,0,0);l.sph(x,6.2,0,.24,'#fff6d8');}}
  if(k===3){for(const s of [-1,1]){g.box(0,4.5,s*6.9,72,.14,.1,'#e0b23c');g.box(0,7.1,s*6.9,72,.12,.1,'#e0b23c');}g.cyl(0,2.55,0,.3,.12,'#e0b23c');g.cyl(0,2.67,0,.08,.4,'#e0b23c');g.cyl(0,3.05,0,.22,.6,'#e0b23c',1.8,16);for(const s of [-1,1])g.box(s*.45,3.2,0,.07,.4,.07,'#e0b23c');
    for(const x of [-27,-9,9,27])for(let i=0;i<8;i++)l.sph(x-1.2+i*.34,2.5+((i*5)%4)*.35,((i%2)-.5)*1.3,.06,'#fff3c4');}
  if(k===4){g.box(35.9,4.6,0,.16,2.9,7.2,INK);for(let i=0;i<6;i++)l.box(35.8,4.85+(i%3)*.85,-2.7+i*1.08,.03,.7,.95,['#1d4ed8','#22c55e','#ffffff','#38bdf8','#16a34a','#dbeafe'][i]);
    for(let x=-30;x<=30;x+=12)for(let i=0;i<9;i++){g.box(x+3,6.9-Math.sin(i/8*Math.PI)*.8,-3+i*.75,.03,.34,.36,i%2?WHITE:'#1d4ed8');}
    for(const x of [-22,22]){g.cyl(x,0,0,.55,.5,WHITE);g.cyl(x,.5,0,.4,1.6,'#e0b23c',.15);g.sph(x,2.3,0,.3,'#e0b23c');OB.fixed.push();}}
  G.add(g.mesh());G.add(l.mesh(matGlow));G.visible=false;scene.add(G);decor[k]=G;}}
const showDecor=lv=>{for(const k in decor)decor[k].visible=lv>=k;};
function carryMesh(kind,p){const g=new Geo();if(kind===1)boxAt(g,0,0,0,p||['','','','','#1d4ed8']);else if(kind===2)g.sph(0,.05,0,.27,'#111827',1.15);else g.box(0,.1,0,.2,.12,.14,'#e11d48',.4);const m=g.mesh();m.position.set(0,.88,.36);return m;}
function boxAt(g,x,y,z,p){g.box(x,y,z,.5,.38,.42,'#c4955f');g.box(x,y+.375,z,.09,.012,.43,'#e8cfa0');g.box(x,y+.1,z+.212,.2,.16,.01,p[4]);g.box(x,y+.1,z-.212,.2,.16,.01,p[4]);}

/* ---------- Finer shop detail and signs (Medium and High graphics) ---------- */
const neonOf=c=>{const k=new T.Color(c),q={};k.getHSL(q);return q.s<.12?'#eaf2ff':'#'+k.setHSL(q.h,Math.min(1,q.s*1.1),Math.max(.62,q.l)).getHexString();};
function signPlane(w,h,v){const W=1024,H=Math.round(1024*h/w),base=canvasTex(W,H,(c,a,b)=>drawSign(c,a,b,v));if(!GFX.q)return planeOf(w,h,base,{transparent:false});
  const lit=dark(v.sign),em=canvasTex(W,H,(c,a,b)=>{drawSign(c,a,b,{...v,sign:lit?'#000000':v.sign});if(lit){const f=c.font,n=neonOf(v.sign);c.fillStyle='#000';c.fillRect(0,0,a,b);c.font=f;c.shadowColor=n;c.shadowBlur=b*.24;c.fillStyle=n;c.fillText(v.name,a/2,b*.54,a*.9);c.shadowBlur=b*.07;c.fillStyle='#ffffff';c.fillText(v.name,a/2,b*.54,a*.9);c.shadowBlur=0;}});
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:base,emissive:'#ffffff',emissiveMap:em,emissiveIntensity:lit?1.9:.7,roughness:.28,metalness:.1}));return m;}
function posterTex(p,ac){return canvasTex(256,340,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,p[4]);g.addColorStop(1,shade(p[4],.72));c.fillStyle=g;c.fillRect(0,0,w,h);const k=dark(p[4])?'#ffffff':'#0b1022';c.globalAlpha=.16;c.fillStyle=k;c.beginPath();c.arc(w*.72,h*.36,92,0,7);c.fill();c.globalAlpha=1;c.fillStyle=k;c.font='400 40px "Bowlby One",sans-serif';c.textBaseline='top';const o=[];for(const q of p[0].split(' ')){if(o.length&&(o[o.length-1]+q).length<9)o[o.length-1]+=' '+q;else o.push(q);}o.forEach((q,i)=>c.fillText(q,20,24+i*46,w-36));c.font='700 24px Outfit,sans-serif';c.fillText('In store now',20,h-46);c.fillRect(20,h-60,70,4);});}
function dressShop(g,l,S,v,pl,tx){const w=pl.w,W2=w/2,n=neonOf(v.sign),P=TYPES[v.type].p,warm='#fff0d2';
  l.box(0,3.165,.1,w-.7,.03,.025,n);for(const s of [-1,1])l.box(s*1.46,.08,.09,.022,3.05,.022,n);
  const px=-.9,pw=w-4.4;l.box(px,1.56,-D+.23,pw+.08,.03,.03,n);l.box(px,3.11,-D+.23,pw+.08,.03,.03,n);for(const s of [-1,1])l.box(px+s*(pw/2+.03),1.56,-D+.23,.03,1.58,.03,n);
  for(const s of [-1,1]){const x=s*(W2-.18);l.box(s*(W2-.2),3.78,-D/2,.05,.035,D-.8,warm);g.box(s*(W2-.22),3.7,-D/2,.12,.06,D-.6,'#f2f5fa');g.box(x,2.16,-D/2,.035,.05,D-.5,'#39424f');for(let z=-1.1;z>-D+.5;z-=.28)g.box(x,2.24,z,.03,1.4,.1,shade(v.wall,dark(v.wall)?1.18:.9));
    [[0,-4],[1,-8.4]].forEach(([k,z])=>{const p=P[(k*2+(s>0?1:0))%P.length],m=new T.Mesh(new T.PlaneGeometry(.92,1.22),new T.MeshStandardMaterial({map:posterTex(p),roughness:.35}));m.position.set(s*(W2-.225),2.94,z);m.rotation.y=-s*Math.PI/2;S.add(m);g.box(s*(W2-.2),2.29,z,.04,1.3,1,'#39424f');l.box(s*(W2-.3),3.6,z,.05,.03,.7,warm);});
    // things hanging in the window, out of the way of displays
    const gw=W2-1.7,cx=s*(1.5+gw/2),hw=Math.min(3.4,gw*.72);g.box(cx,2.02,-.42,hw,.035,.34,'#8a5f3c');for(const q of [-1,1])for(const z of [-.3,-.54])g.box(cx+q*(hw/2-.06),2.05,z,.012,1.98,.012,'#39424f');for(let i=0,m=Math.floor(hw/.5);i<m;i++){const p=P[(i+(s>0?2:0))%Math.min(6,P.length)];item(g,p[3],cx-hw/2+.28+i*.5,2.055,-.42,p[4],i);}l.box(cx,3.02,-.3,hw,.03,.06,warm);}
  for(const x of [-W2/2+.9,W2/2-.9]){g.box(x,3.88,-6.2,.05,.05,9.4,'#39424f');for(let z=-2.2;z>-10.6;z-=1.7){g.rod(x,3.76,z,.055,.2,'#26282c',.35,0);l.add(cylBase(10),x,3.665,z+.034,.043,.012,.043,warm,.35);}}
  g.k=KIND.cloth;g.box(0,.012,-.75,2.3,.014,1.05,'#2a3242');g.k=-1;for(let k=-4;k<=4;k++)g.box(k*.25,.026,-.75,.02,.004,1,'#1f2636');
  for(const z of [-4.6,-8.8]){g.box(0,4,z,1.1,.05,.5,'#cbd5e1');for(let k=0;k<5;k++)g.box(0,3.985,z-.18+k*.09,1,.012,.02,'#39424f');}
  l.box(tx+.45,1.12,-3.147,.3,.18,.008,'#8fe3ff');g.box(tx-.1,1.01,-2.72,.11,.06,.17,'#1f2937');l.box(tx-.1,1.072,-2.75,.07,.004,.05,'#7af0a8');g.box(tx+.45,.15,-2.61,.9,.6,.02,shade(v.sign,dark(v.sign)?1.3:.85));l.box(tx,.08,-2.6,1.8,.025,.02,n);g.box(tx-.75,1.01,-3.05,.24,.3,.16,'#c4955f');g.box(tx-.75,1.31,-3.05,.2,.02,.12,'#e8cfa0');}
function terrazzo(){const N=1024,mk=()=>{const c=document.createElement('canvas');c.width=c.height=N;return c;},A=mk(),B=mk(),R=mk(),a=A.getContext('2d'),b=B.getContext('2d'),q_=R.getContext('2d');let s=17;const rn=()=>(s=(s*16807)%2147483647)/2147483647;a.fillStyle='#e9eef5';a.fillRect(0,0,N,N);b.fillStyle='#808080';b.fillRect(0,0,N,N);q_.fillStyle='rgb(0,74,0)';q_.fillRect(0,0,N,N);
  for(let i=0;i<60;i++){const g=a.createRadialGradient(0,0,0,0,0,1);a.save();a.translate(rn()*N,rn()*N);a.scale(90+rn()*150,90+rn()*150);g.addColorStop(0,rn()<.5?'rgba(255,255,255,.3)':'rgba(150,170,200,.16)');g.addColorStop(1,'rgba(255,255,255,0)');a.fillStyle=g;a.fillRect(-1,-1,2,2);a.restore();}
  for(let i=0;i<5200;i++){const x=rn()*N,y=rn()*N,z=2+Math.pow(rn(),3)*15,k=rn()*6.3,n=4+(rn()*3|0),pts=Array.from({length:n},(_,j)=>{const t=j/n*6.283,l=z*(.55+rn()*.6);return [Math.cos(t+k)*l,Math.sin(t+k)*l];}),col=['#aebdd3','#cdd7e4','#7f95b8','#ffffff','#9fc3ab','#5d74a0','#d8dee8'][rn()*7|0],sh=(c,f)=>{c.fillStyle=f;for(const ox of [0,x<20?N:x>N-20?-N:0])for(const oy of [0,y<20?N:y>N-20?-N:0]){c.beginPath();pts.forEach(([u,v],j)=>c[j?'lineTo':'moveTo'](x+u+ox,y+v+oy));c.fill();if(!ox&&!oy&&!(x<20||x>N-20||y<20||y>N-20))return;}};sh(a,col);sh(q_,`rgb(0,${40+rn()*70|0},0)`);}
  for(const c of [a,b,q_]){c.lineWidth=5;c.strokeStyle=c===a?'#8b9db8':c===b?'#303030':'rgb(0,205,0)';c.strokeRect(0,0,N,N);c.beginPath();c.moveTo(N/2,0);c.lineTo(N/2,N);c.moveTo(0,N/2);c.lineTo(N,N/2);c.lineWidth=3;c.stroke();}
  const hd=b.getImageData(0,0,N,N).data,nm=b.createImageData(N,N),H=(x,y)=>hd[(((y+N)%N)*N+(x+N)%N)*4]/255;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(H(x-1,y)-H(x+1,y))*2.2,dy=(H(x,y-1)-H(x,y+1))*2.2,l=Math.hypot(dx,dy,1),o=(y*N+x)*4;nm.data[o]=(dx/l*.5+.5)*255;nm.data[o+1]=(-dy/l*.5+.5)*255;nm.data[o+2]=(1/l*.5+.5)*255;nm.data[o+3]=255;}b.putImageData(nm,0,0);
  const tx=(c,srgb)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(36,7);t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t;};
  const m=new T.MeshPhysicalMaterial({map:tx(A,1),normalMap:tx(B),normalScale:new T.Vector2(.7,.7),roughnessMap:tx(R),roughness:1,metalness:0,clearcoat:.55,clearcoatRoughness:.08,transparent:true});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a=mix(.93,.52,pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.2));\n#include <opaque_fragment>');};return m;}
function buildShafts(){const G=new T.Group(),t=canvasTex(64,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,250,235,.9)');g.addColorStop(1,'rgba(255,250,235,0)');c.fillStyle=g;c.fillRect(0,0,w,h);const k=c.createLinearGradient(0,0,w,0);k.addColorStop(0,'rgba(0,0,0,1)');k.addColorStop(.5,'rgba(0,0,0,0)');k.addColorStop(1,'rgba(0,0,0,1)');c.globalCompositeOperation='destination-out';c.fillStyle=k;c.fillRect(0,0,w,h);}),m=new T.MeshBasicMaterial({map:t,transparent:true,opacity:.075,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false});
  for(let x=-30;x<=30;x+=8)for(const a of [0,1.05,-1.05]){const p=new T.Mesh(new T.PlaneGeometry(3.6,8.4),m);p.position.set(x-1.2,3.8,-.6);p.rotation.set(0,a,.24);G.add(p);}GFX.shafts=G;G.renderOrder=6;scene.add(G);}
