/* ---------- Graphics: quality settings, PBR materials, lighting, bloom ---------- */
const SKEY='plot-twist-settings', SET={gfx:'',music:.7,sfx:1,amb:.8};
try{const j=JSON.parse(localStorage.getItem(SKEY));if(j&&typeof j==='object'){if(['low','medium','high'].includes(j.gfx))SET.gfx=j.gfx;for(const k of ['music','sfx','amb'])if(typeof j[k]==='number')SET[k]=Math.max(0,Math.min(1,j[k]));}}catch(e){}
const saveSet=()=>{try{localStorage.setItem(SKEY,JSON.stringify(SET));}catch(e){}};
const QN=['low','medium','high'], touchy=matchMedia('(pointer:coarse)').matches;
const GFX={q:QN.indexOf(SET.gfx||(touchy?'low':'medium')),power:1,out:false,ok:true,hdr:[],floors:[],frame:0};
const QSET=[{dpr:1,sh:0,msaa:0,parts:90},{dpr:1.25,sh:1024,msaa:2,parts:240,span:15,every:2},{dpr:1.75,sh:2048,msaa:4,parts:480,span:19,every:1}], Q=()=>QSET[GFX.q];
const FINE=GFX.q;   // mesh detail is fixed when the page loads; everything else can change live
const TH=THREE;
/* one tiling texture, four layers: grain, clouds, long streaks, scratches */
const noiseTex=(()=>{const N=256,d=new Uint8Array(N*N*4);let q=9;const rn=()=>(q=(q*16807)%2147483647)/2147483647;
  const val=(p,py=p)=>{const g=new Float32Array(p*py).map(rn),sm=t=>t*t*(3-2*t);return (x,y)=>{const u=x/N*p,v=y/N*py,i=Math.floor(u),j=Math.floor(v),a=sm(u-i),b=sm(v-j),G=(m,n)=>g[(n%py)*p+(m%p)];return (G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b;};};
  const a=val(128),b=val(64),c=val(8),e=val(16),f=val(32),s1=val(4,128),s2=val(8,64),s3=val(3,256),k=val(6,200);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4;d[o]=255*(a(x,y)*.6+b(x,y)*.4);d[o+1]=255*(c(x,y)*.5+e(x,y)*.3+f(x,y)*.2);d[o+2]=255*(s1(x,y)*.45+s2(x,y)*.3+s3(x,y)*.25);d[o+3]=255*Math.pow(k(x,y),4);}
  const t=new TH.DataTexture(d,N,N,TH.RGBAFormat);t.wrapS=t.wrapT=TH.RepeatWrapping;t.generateMipmaps=true;t.minFilter=TH.LinearMipmapLinearFilter;t.magFilter=TH.LinearFilter;t.anisotropy=4;t.needsUpdate=true;return t;})();
/* surface kinds: [roughness, metalness]. The kind also picks the detail drawn in the shader. */
const KIND={paint:0,metal:1,wood:2,plaster:3,card:4,stone:5,leaf:6,cloth:7,gloss:8,brick:9,skin:10,tile:11}, KRM=[[.5,0],[.3,.92],[.52,0],[.9,0],[.92,0],[.93,0],[.82,0],[.95,0],[.2,0],[.9,0],[.6,0],[.2,0]];
const COLK={};const kinds=(k,s)=>s.split(' ').forEach(c=>COLK['#'+c]=KIND[k]);
kinds('metal','e0b23c d4a72c 94a3b8 cbd5e1 64748b 39424f c3ccd9 39465e 9ca3af 374151 d1d5db 475569 5b6b85 43516a');kinds('wood','c89b6a 8a5f3c 7a5636 8a6a4a 6d5238 c9a272');kinds('card','c4955f b98a55 a37745 e8cfa0');
kinds('stone','525b69 5d6674 98a1af c3cad6 cbd2dc e2ddd0 4a3626 7d8794 e9f0f6 8b94a3');kinds('leaf','2f8f46 3ba356 46b263 7fae6e 1f7a3a 38a052');kinds('gloss','0b1f4d 0a0f1e 16306e 1f3a7a 1d4ed8 c81e3a 1f8a43 101623');kinds('plaster','dfe6f0 e9eef6 e8edf5 d3dae5 e6ebf2 f2f5fa dbe2ec c4cfdf');
const kindOf=(c,k)=>k>=0?k:COLK[c]??0;
const NOISE_HEAD=`uniform sampler2D uN;varying vec3 vMk;varying vec3 vOp;varying vec3 vOn;float dh=0.;`;
const DETAIL=`
  {vec3 an=abs(vOn);vec2 q=an.y>an.x&&an.y>an.z?vOp.xz:an.x>an.z?vOp.zy:vOp.xy;int k=int(vMk.z+.5);vec4 A=texture2D(uN,q*1.1),B=texture2D(uN,q*.17);float dc=1.;dr=vMk.x;float fw=max(fwidth(q.x),fwidth(q.y));
  if(k==0){dc=.97+B.g*.06;dr+=(A.r-.5)*.12;dh=A.r*.12;}
  else if(k==1){float s=texture2D(uN,q*vec2(.6,3.)).b;dc=.88+s*.24;dr+=(s-.5)*.3+B.a*.2;dh=s*.12;}
  else if(k==2){float s=texture2D(uN,q*vec2(.35,1.3)).b,t=texture2D(uN,q*vec2(1.1,4.)).b;dc=.66+s*.44+t*.22+(B.g-.5)*.16;dr+=(.5-s)*.3;dh=s*.4+t*.3;}
  else if(k==3){dc=.94+B.g*.1+(A.r-.5)*.04;dh=A.g*.5+A.r*.35;}
  else if(k==4){float s=texture2D(uN,q*vec2(.4,5.)).b;dc=.86+s*.14+A.r*.12;dh=s*.4;}
  else if(k==5){dc=.8+A.r*.24+B.g*.18-smoothstep(.72,.95,B.a)*.15;dh=A.r*.9+B.g*.4;}
  else if(k==6){vec4 C=texture2D(uN,q*2.6);dc=.56+C.g*.62+C.r*.3;dh=C.g*2.4+C.r;}
  else if(k==7){float w=sin(q.x*230.)*sin(q.y*230.)*smoothstep(.012,.002,fw);dc=.9+A.r*.12+w*.07+(B.g-.5)*.12;dh=w*.35+B.g*.5;}
  else if(k==8){dr+=(B.g-.5)*.08+B.a*.14;dc=.98+B.g*.04;}
  else if(k==9){vec2 u=vec2(q.x/.52,q.y/.17);float row=floor(u.y);u.x+=mod(row,2.)*.5;vec2 f=fract(u),e=fwidth(u)*.8+vec2(.03,.08);float m=smoothstep(0.,e.x,min(f.x,1.-f.x))*smoothstep(0.,e.y,min(f.y,1.-f.y));float id=fract(sin(dot(floor(u),vec2(12.99,78.23)))*43758.5);float far=smoothstep(.05,.25,fw);dc=mix(mix(1.12,.84+id*.24,m)*(.92+A.r*.16),.98,far);dh=m*(1.-far)*.9+A.r*.3;}
  else if(k==11){vec2 u=q/.75,f=fract(u),e=fwidth(u)*.8+vec2(.008);float m=smoothstep(0.,e.x,min(f.x,1.-f.x))*smoothstep(0.,e.y,min(f.y,1.-f.y)),id=fract(sin(dot(floor(u),vec2(12.99,78.23)))*43758.5);dc=mix(.72,.94+id*.07+(B.g-.5)*.1,m);dr=mix(.8,vMk.x+(A.r-.5)*.1+B.g*.08,m);dh=m*.5;}
  diffuseColor.rgb*=dc;dr=clamp(dr,.06,1.);}`;
const BUMP=`
  {vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(dh),hy=dFdy(dh);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);vec3 gd=sign(dt)*(hx*r1+hy*r2);float fade=.0045/(1.+length(vViewPosition)*.1);normal=normalize(abs(dt)*normal-gd*fade);}`;
const matLow=new TH.MeshLambertMaterial({vertexColors:true}), matPBR=new TH.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1});
matPBR.onBeforeCompile=s=>{s.uniforms.uN={value:noiseTex};s.vertexShader='attribute vec3 mk;varying vec3 vMk;varying vec3 vOp;varying vec3 vOn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMk=mk;vOp=position;vOn=normal;');
  s.fragmentShader=NOISE_HEAD+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat dr=vMk.x;'+DETAIL).replace('#include <roughnessmap_fragment>','float roughnessFactor=dr;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vMk.y;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>'+BUMP);};
let matV=GFX.q?matPBR:matLow;
/* glass: nearly clear face on, mirror-like at an angle */
const glassLow=new TH.MeshLambertMaterial({color:'#bfe3f2',transparent:true,opacity:.2,depthWrite:false,side:TH.DoubleSide}), glassPBR=new TH.MeshPhysicalMaterial({color:'#9fc4d4',roughness:.04,metalness:0,clearcoat:1,clearcoatRoughness:.03,transparent:true,depthWrite:false,side:TH.DoubleSide});
glassPBR.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float fr=pow(1.-saturate(abs(dot(normalize(vViewPosition),normal))),3.);diffuseColor.a=max(mix(.09,.62,fr),min(.75,dot(outgoingLight,vec3(.13))));\n#include <opaque_fragment>');};
let matGlass=GFX.q?glassPBR:glassLow;
const SHARED=new Set([matLow,matPBR,glassLow,glassPBR]);
/* shadows: ceilings must not block the light, so indoors anything above head height is left out */
const depthCut=new TH.MeshDepthMaterial({depthPacking:TH.RGBADepthPacking});
depthCut.onBeforeCompile=s=>{s.vertexShader='varying vec3 vWc;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWc=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='varying vec3 vWc;\n'+s.fragmentShader.replace('void main() {','void main() {\nif(vWc.x>-35.9&&vWc.y>2.75)discard;');};
const solidMesh=(geo,m=matV)=>{const o=new TH.Mesh(geo,m);if(m===matV){o.castShadow=o.receiveShadow=true;o.customDepthMaterial=depthCut;}return o;};
/* surroundings used for reflections and soft fill light */
const envs={};
function envScene(kind){const s=new TH.Scene(),box=(x,y,z,w,h,d,c,k=1)=>{const m=new TH.Mesh(new TH.BoxGeometry(w,h,d),new TH.MeshBasicMaterial({color:new TH.Color(c).multiplyScalar(k),side:TH.DoubleSide}));m.position.set(x,y,z);s.add(m);};
  if(kind==='in'){box(0,-1.2,0,40,.1,14,'#c9d2df',.8);box(0,6.4,0,40,.1,14,'#e9eef6',.75);box(0,6.2,0,40,.1,4.5,'#bfe0f5',1.7);for(const z of [-7,7]){box(0,1,z,40,4.4,.1,'#d5deea',.62);box(0,4.8,z,40,3.2,.1,'#0b1f4d',1);for(let x=-15;x<=15;x+=6){box(x,4.8,z*.97,3.3,1.6,.1,'#dff0ff',1.5);box(x+3,1.2,z*.97,2.4,2.4,.1,'#fff3dc',1.6);}}for(let x=-18;x<=18;x+=4)for(const z of [-4.9,4.9])box(x,6.1,z,1.9,.1,.7,'#ffffff',9);for(const x of [-20,20])box(x,3,0,.1,9,14,'#b8c6da',.7);}
  else{const g=new TH.SphereGeometry(30,32,20),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const y=p.getY(i)/30,a=y>0?[.34+(1-y)*.62,.6+(1-y)*.42,1.05]:[.42,.44,.47];c.push(...a);}g.setAttribute('color',new TH.Float32BufferAttribute(c,3));s.add(new TH.Mesh(g,new TH.MeshBasicMaterial({vertexColors:true,side:TH.BackSide})));const sun=new TH.Mesh(new TH.SphereGeometry(2.4,12,10),new TH.MeshBasicMaterial({color:new TH.Color(34,30,24)}));sun.position.set(13,20,16);s.add(sun);}
  return s;}
function setPower(on){GFX.power=on?1:.22;applyLight();}
let sunLight=null,hemi=null;
function applyLight(){if(!hemi)return;const p=GFX.power,hq=GFX.q>0,ev=GFX.day??1;hemi.intensity=hq?(GFX.out?.22*ev:.22*p):(GFX.out?2.1:2.1*Math.max(p,.27));sunLight.intensity=hq?(GFX.out?2.5*ev:1.75*p):1.3*(GFX.out?1:Math.max(p,.16));const k=GFX.out?.5*(.35+.65*ev):.56*p;for(const m of [matPBR,glassPBR,bodyHi,armHi,...GFX.floors.map(f=>f.pbr)])m.envMapIntensity=m===glassPBR?k*1.25:k;
  matGlow.color.setScalar(hq?1.75*(p<1?.12:1):p<1?.35:1);matTown.color.setScalar(hq?.95+(1-ev)*1.1:1);GFX.hdr.forEach(m=>m.color.setScalar((hq?1.45:1)*(p<1&&!m.userData.outside?.3:1)));}
/* soft glow around bright things: render in HDR, blur what is brighter than white, add it back */
const post={};
function buildPost(r){post.r=r;const has=r.extensions.has('EXT_color_buffer_float')||r.extensions.has('EXT_color_buffer_half_float');GFX.ok=!!r.capabilities.isWebGL2&&has;if(!GFX.ok)return;
  post.cam=new TH.OrthographicCamera(-1,1,1,-1,0,1);const g=new TH.BufferGeometry();g.setAttribute('position',new TH.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));g.setAttribute('uv',new TH.Float32BufferAttribute([0,0,2,0,0,2],2));post.quad=new TH.Mesh(g);post.quad.frustumCulled=false;post.sc=new TH.Scene();post.sc.add(post.quad);
  const mk=(u,f)=>new TH.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;'+f});
  post.bright=mk({t:{value:null},p:{value:new TH.Vector2()}},'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);c+=min(texture2D(t,v+o*p).rgb,vec3(6.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.02,1.7,l),1.);}');
  post.blur=mk({t:{value:null},d:{value:new TH.Vector2()}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
  post.comp=mk({t:{value:null},a:{value:null},b:{value:null},s:{value:.5},n:{value:0},w:{value:0}},`uniform sampler2D t,a,b;uniform float s,n,w;
    vec3 sh(vec3 x){vec3 y=max(x-.72,0.);return min(x,vec3(.72))+.28*(1.-exp(-y/.42));}
    void main(){vec3 c=texture2D(t,v).rgb+(texture2D(a,v).rgb*.55+texture2D(b,v).rgb*.75)*s;vec2 q=v-.5;c*=1.-dot(q,q)*.34;c.r+=w*dot(q,q)*.6;c=sh(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.07);c=mix(c*12.92,1.055*pow(max(c,0.),vec3(.41666))-.055,step(.0031308,c));c+=(fract(sin(dot(v+n,vec2(12.9898,78.233)))*43758.5)-.5)/255.;gl_FragColor=vec4(c,1.);}`);}
function sizePost(){if(!GFX.ok||!GFX.q)return;const v=post.r.getDrawingBufferSize(new TH.Vector2()),w=v.x,h=v.y;if(post.w===w&&post.h===h&&post.ms===Q().msaa)return;post.w=w;post.h=h;post.ms=Q().msaa;for(const k of ['rt','a1','a2','b1','b2'])post[k]&&post[k].dispose();const o={type:TH.HalfFloatType,depthBuffer:false};post.rt=new TH.WebGLRenderTarget(w,h,{type:TH.HalfFloatType,samples:Q().msaa});const s=(d)=>new TH.WebGLRenderTarget(Math.max(1,w/d|0),Math.max(1,h/d|0),o);post.a1=s(4);post.a2=s(4);post.b1=s(12);post.b2=s(12);}
function pass(m,to){post.quad.material=m;post.r.setRenderTarget(to);post.r.render(post.sc,post.cam);}
function drawFrame(sc,cam){const r=post.r;GFX.frame++;if(!GFX.q||!GFX.ok){r.setRenderTarget(null);r.render(sc,cam);return;}
  r.shadowMap.needsUpdate=GFX.frame%Q().every===0;r.setRenderTarget(post.rt);r.render(sc,cam);const B=post.blur,u=B.uniforms;
  post.bright.uniforms.t.value=post.rt.texture;post.bright.uniforms.p.value.set(1/post.w,1/post.h);pass(post.bright,post.a1);
  const bl=(x,y)=>{u.t.value=x.texture;u.d.value.set(1/x.width,0);pass(B,y);u.t.value=y.texture;u.d.value.set(0,1/x.height);pass(B,x);};bl(post.a1,post.a2);if(GFX.q>1)bl(post.a1,post.a2);u.t.value=post.a1.texture;u.d.value.set(1/post.b1.width,0);pass(B,post.b2);u.t.value=post.b2.texture;u.d.value.set(0,1/post.b1.height);pass(B,post.b1);bl(post.b1,post.b2);
  const c=post.comp.uniforms;c.t.value=post.rt.texture;c.a.value=post.a1.texture;c.b.value=post.b1.texture;c.n.value=GFX.frame%61/61;c.w.value=GFX.alarm||0;pass(post.comp,null);}
function followLight(px,pz){ // keep the shadow area around the player, snapped so it does not shimmer
  if(!sunLight||!GFX.q)return;const s=Q().span,t=s*2/Q().sh*4;const x=Math.round(px/t)*t,z=Math.round(pz/t)*t;sunLight.target.position.set(x,0,z);const o=GFX.out;sunLight.position.set(x+(o?16:10),o?26:23,z+(o?20:7.5));sunLight.target.updateMatrixWorld();}
const outNow=x=>x<-36.4;
function placeLight(px){const o=outNow(px);if(o!==GFX.out||!GFX.lit){GFX.out=o;GFX.lit=1;scene.environment=GFX.q?(o?envs.out:envs.in):null;applyLight();}}
function setQuality(q,first){GFX.q=q;const r=renderer,s=Q();const V=matV,G=matGlass;matV=q?matPBR:matLow;matGlass=q?glassPBR:glassLow;
  if(q&&!envs.in){const p=new TH.PMREMGenerator(r);envs.in=p.fromScene(envScene('in'),.02).texture;envs.out=p.fromScene(envScene('out'),.01).texture;p.dispose();}
  scene.traverse(o=>{if(o.material===V)o.material=matV;else if(o.material===G)o.material=matGlass;else if(o.userData.arm)o.material=GFX.q?armHi:armLo;});
  r.shadowMap.enabled=!!s.sh;r.shadowMap.type=TH.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;if(sunLight){sunLight.castShadow=!!s.sh;if(s.sh){const c=sunLight.shadow;if(c.map){c.map.dispose();c.map=null;}c.mapSize.set(s.sh,s.sh);const k=s.span;Object.assign(c.camera,{left:-k,right:k,top:k,bottom:-k,near:1,far:75});c.camera.updateProjectionMatrix();c.bias=-.0006;c.normalBias=.035;}}
  for(const f of GFX.floors)f.mesh.material=q?f.pbr:f.low;if(GFX.skyPlane)GFX.skyPlane.visible=!q;plotV.forEach(v=>{if(v.gm){v.gm.material.dispose();v.gm.material=paintMat(v.gt);}});if(sunLight&&!q){sunLight.position.set(.45,1,.6);sunLight.target.position.set(0,0,0);sunLight.target.updateMatrixWorld();}shadowMat.opacity=q?.5:1;if(GFX.sky)GFX.sky.visible=!!q;if(GFX.shafts)GFX.shafts.visible=q>1;
  for(const m of [matPBR,glassPBR,matLow,...GFX.floors.flatMap(f=>[f.pbr,f.low])])m.needsUpdate=true;GFX.lit=0;if(!first){plotV.forEach(v=>v.key='');dirty=true;}if(typeof size==='function')size();}
/* sky with drifting clouds, coloured by the time of day */
function buildSky(){const m=new TH.ShaderMaterial({side:TH.BackSide,depthWrite:false,fog:false,uniforms:{c:{value:skyMat.color},uN:{value:noiseTex},t:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:'uniform vec3 c;uniform sampler2D uN;uniform float t;varying vec3 d;void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 k=mix(c*1.06,c*vec3(.62,.76,.98),smoothstep(0.,.75,y));vec2 q=n.xz/(n.y+.18);float f=texture2D(uN,q*.045+t*.0006).g*.6+texture2D(uN,q*.13-t*.0009).g*.3+texture2D(uN,q*.4).r*.1,m=smoothstep(.5,.72,f)*smoothstep(.02,.22,n.y);float s=texture2D(uN,q*.045+vec2(.02)+t*.0006).g;k=mix(k,c*mix(.86,1.25,smoothstep(.35,.65,f-s+.5)),m*.85);float g=pow(max(dot(n,normalize(vec3(.42,.6,.5))),0.),420.);gl_FragColor=vec4(k+vec3(1.,.9,.7)*g*5.,1.);}'});
  GFX.sky=new TH.Mesh(new TH.SphereGeometry(1,24,16),m);GFX.sky.scale.setScalar(200);GFX.sky.frustumCulled=false;GFX.sky.renderOrder=-10;scene.add(GFX.sky);}
/* spray mist: soft particles that fly to the wall, bounce and drift */
const spray={n:480,i:0,acc:0,live:0};
function buildSpray(){const n=spray.n,g=new TH.BufferGeometry(),A=(k,s)=>{const a=new TH.BufferAttribute(new Float32Array(n*s),s);a.setUsage(TH.DynamicDrawUsage);g.setAttribute(k,a);return a.array;};spray.p=A('position',3);spray.c=A('col',3);spray.d=A('dat',2);spray.v=new Float32Array(n*3);spray.l=new Float32Array(n);
  spray.m=new TH.Points(g,new TH.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:700}},vertexShader:'attribute vec3 col;attribute vec2 dat;varying vec3 c;varying float a;uniform float h;void main(){c=col;a=dat.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=a<=0.?0.:clamp(dat.x*h/max(.2,-p.z),1.,150.);}',fragmentShader:'varying vec3 c;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,.1,r);if(k*a<.004)discard;gl_FragColor=vec4(c,k*a);\n#include <colorspace_fragment>\n}'}));spray.m.frustumCulled=false;spray.m.renderOrder=5;scene.add(spray.m);}
const _sc=new TH.Color();
function emitSpray(o,e,col,hit,dt){_sc.set(col);const N=Math.min(spray.n,Q().parts);spray.acc+=dt*N*1.9;const dx=e.x-o.x,dy=e.y-o.y,dz=e.z-o.z,L=Math.hypot(dx,dy,dz)||1;while(spray.acc>=1){spray.acc--;const i=spray.i=(spray.i+1)%N,j=i*3,fine=Math.random()<.72,s=fine?7+Math.random()*5:3+Math.random()*3,w=fine?.075:.17,u=Math.random()*.25;
    spray.p[j]=o.x+dx*u*.4;spray.p[j+1]=o.y+dy*u*.4;spray.p[j+2]=o.z+dz*u*.4;for(let k=0;k<3;k++)spray.v[j+k]=([dx,dy,dz][k]/L+(Math.random()-.5)*2*w)*s;spray.c[j]=_sc.r;spray.c[j+1]=_sc.g;spray.c[j+2]=_sc.b;spray.l[i]=.45+Math.random()*.55;spray.d[i*2]=fine?.02:.07;spray.d[i*2+1]=fine?.5:.16;}
  spray.wall=hit?e.z:null;spray.side=Math.sign(dz)||1;spray.live=1.3;}
function stepSpray(dt){if(spray.live<=0)return;spray.live-=dt;const dr=Math.exp(-dt*3.4);for(let i=0;i<spray.n;i++){if(spray.l[i]<=0){spray.d[i*2+1]=0;continue;}const j=i*3;spray.l[i]-=dt;for(let k=0;k<3;k++){spray.v[j+k]*=dr;spray.p[j+k]+=spray.v[j+k]*dt;}spray.v[j+1]-=dt*.55;if(spray.wall!=null&&(spray.p[j+2]-spray.wall)*spray.side>-.02){spray.p[j+2]=spray.wall-.03*spray.side;spray.v[j+2]*=-.12;spray.v[j]+=(Math.random()-.5)*.9;spray.v[j+1]+=(Math.random()-.4)*.7;}
    spray.d[i*2]+=dt*.16;spray.d[i*2+1]=Math.max(0,spray.d[i*2+1]-dt*(spray.d[i*2]>.1?.22:.55));if(spray.l[i]<=0)spray.d[i*2+1]=0;}
  const a=spray.m.geometry.attributes;a.position.needsUpdate=a.col.needsUpdate=a.dat.needsUpdate=true;}
function stepGfx(dt,now){stepRigs(dt);const x=cam.position.x;placeLight(x);followLight(x,cam.position.z);stepSpray(dt);if(spray.m)spray.m.material.uniforms.h.value=innerHeight*renderer.getPixelRatio()*.9;if(GFX.sky)GFX.sky.material.uniforms.t.value=now/1000;if(GFX.sky)GFX.sky.position.copy(cam.position);const ev=S.min<600?.55+(S.min-540)/60*.45:S.min>1080?Math.max(.12,1-(S.min-1080)/170):1;if(Math.abs((GFX.day??1)-ev)>.01){GFX.day=ev;applyLight();}const al=typeof wanted!=='undefined'&&wanted?.35+.25*Math.sin(now/180):0;GFX.alarm=(GFX.alarm||0)+(al-(GFX.alarm||0))*Math.min(1,dt*4);}
