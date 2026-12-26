/* ---------- Multiplayer ----------
   Every player publishes one small state object; everyone draws everyone's.
   Inside Claude it travels over the page's live room. On an ordinary website
   (GitHub Pages, Cloudflare...) it uses PeerJS: one friend hosts, others join with a code. */
const inClaude = !!(window.claude && window.claude.use);
const Net = {on:false, me:'me', code:'', host:false, st:{}, raw:new Map(), P:new Map(), status:'', cb:{}, peer:null, conns:new Map(), room:null, off:[]};
const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d, str=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').slice(0,n):'', arr=(v,n)=>Array.isArray(v)?v.slice(0,n):[], hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d;
const okPlot=v=>Number.isInteger(v)&&v>=0&&v<PLOTS.length;
function cleanState(id,s){ // everything from other players is untrusted: rebuild it field by field
  s=s&&typeof s==='object'?s:{};const m=arr(s.m,5);
  return {id,n:str(s.n,16)||'Someone',c:hex(s.c,'#2f6fed'),m:[num(m[0],-262,46),num(m[1],-90,90),num(m[2],-100,100),num(m[3],0,3)|0,num(m[4],0,5)|0],w:num(s.w,0,1e9),r:num(s.r,0,5),a:num(s.a,0,9999)|0,l:num(s.l,1,MAXMALL,1)|0,g:num(s.g,0,99999)|0,j:s.j?1:0,
    sh:arr(s.sh,SLOTS).filter(v=>v&&okPlot(v.plot)&&TYPES[v.type]).map(v=>({plot:v.plot,t:num(v.t,0,1e14,1e14),name:str(v.name,20)||'Shop',type:v.type,sign:hex(v.sign,'#0b1f4d'),font:num(v.font,0,4)|0,wall:hex(v.wall,'#ffffff'),floor:hex(v.floor,'#c9a272'),open:v.open?1:0,lv:num(v.lv,1,MAXLV,1)|0,
      fx:arr(v.fx,MAXFIX).filter(Array.isArray).map(f=>[num(f[0],0,2)|0,num(f[1],-28,28)|0,num(f[2],-48,0)|0,num(f[3],0,3)|0,num(f[4],-1,NP-1,-1)|0,num(f[5],0,16)|0]),pr:TYPES[v.type].p.map((p,i)=>num(arr(v.pr,NP)[i],.1,5000,p[2]))})),
    gf:arr(s.gf,24).filter(t=>Array.isArray(t)&&okPlot(t[1])).map(t=>[str(t[0],10),t[1],hex(t[2],'#ff2e63'),str(t[3],90)]),
    cl:arr(s.cl,40).map(v=>str(v,10)),
    lt:arr(s.lt,16).filter(Array.isArray).map(t=>[str(t[0],10),num(t[1],-52,36),num(t[2],-23,23),num(t[3],0,3)|0]),
    cu:arr(s.cu,18).filter(Array.isArray).map(t=>[num(t[0],-520,380)/10,num(t[1],-240,240)/10,num(t[2],0,1e5)|0,hex(t[3],''),num(t[4],0,3)|0]),
    cp:Array.isArray(s.cp)?[num(s.cp[0],0,1)|0,num(s.cp[1],-52,36),num(s.cp[2],-23,23)]:null,
    by:arr(s.by,6).filter(Array.isArray).map(t=>[str(t[0],10),str(t[1],80),num(t[2],0,11)|0,num(t[3],0,MAXFIX-1)|0,num(t[4],0,5000)]),
    hs:[0,1,2].map(i=>num(arr(s.hs,3)[i],0,1e6)),ht:num(s.ht,0,5)|0,pd:s.pd?1:0,dn:s.dn?1:0,
    pk:arr(s.pk,3).filter(Array.isArray).map(t=>[str(t[0],10),num(t[1],0,2)|0,num(t[2],-240,40),num(t[3],-80,80)]),hi:arr(s.hi,4).filter(Array.isArray).map(t=>[str(t[0],10),str(t[1],80),num(t[2],0,1e5)|0,num(t[3],0,999)]),
    ms:Array.isArray(s.ms)?[num(s.ms[0],0,1e14),str(s.ms[1],80)]:null};}
function netUpdate(id,patch){const r={...(Net.raw.get(id)||{})};for(const k in patch){if(!/^[a-z]{1,2}$/.test(k))continue;if(patch[k]===null)delete r[k];else r[k]=patch[k];}
  Net.raw.set(id,r);const old=Net.P.get(id),n=cleanState(id,r);Net.P.set(id,n);Net.cb.change&&Net.cb.change(n,old,Object.keys(patch));}
function netDrop(id){const p=Net.P.get(id);Net.raw.delete(id);Net.P.delete(id);p&&Net.cb.left&&Net.cb.left(p);}
function netSet(patch){Object.assign(Net.st,patch);if(!Net.on)return;
  if(Net.room){Net.room.presence(patch).catch(e=>{if(e&&e.code==='invalid_argument'&&Net.room&&Net.st.gf&&Net.st.gf.length){Net.st.gf=Net.st.gf.slice(3);Net.room.presence({...Net.st,on:1}).catch(()=>{});}});}
  else if(Net.host)cast({i:Net.me,p:patch});else for(const c of Net.conns.values())c.open&&c.send({p:patch});}
const cast=(msg,skip)=>{for(const [id,c] of Net.conns)if(id!==skip&&c.open)c.send(msg);};
function netStop(){if(!Net.on&&!Net.peer)return;Net.on=false;Net.off.forEach(f=>f());Net.off=[];if(Net.room){const n={};for(const k in Net.st)n[k]=null;n.on=null;Net.room.presence(n).catch(()=>{});Net.room=null;}
  if(Net.peer){const p=Net.peer;Net.peer=null;try{p.destroy();}catch(e){}}Net.conns.clear();for(const id of [...Net.P.keys()])netDrop(id);Net.code='';Net.host=false;Net.me='me';}
async function netClaude(){ // everyone with this page open and who chose to play online shares one mall
  const room=await window.claude.use('room');if(!room)throw Error('Online play needs you to be signed in to Claude, on a page shared with you.');
  const known=new Map();let dead=false;
  const sync=ch=>{const live=new Set();for(const p of ch.peers){if(p.sameTab){Net.me=p.peer;continue;}if(!p.presence||!p.presence.on)continue;live.add(p.peer);
      if(known.get(p.peer)!==p.presence){const o=known.get(p.peer)||{},d={};for(const k in p.presence)if(o[k]!==p.presence[k]&&JSON.stringify(o[k])!==JSON.stringify(p.presence[k]))d[k]=p.presence[k];for(const k in o)if(!(k in p.presence))d[k]=null;known.set(p.peer,p.presence);delete d.on;netUpdate(p.peer,d);}}
    for(const id of [...known.keys()])if(!live.has(id)){known.delete(id);netDrop(id);}};
  Net.room=room;Net.on=true;Net.off.push(room.onPeers(sync,e=>{if(dead)return;dead=true;netStop();Net.cb.lost&&Net.cb.lost('The online connection closed. You can keep playing solo.');}));
  await room.presence({...Net.st,on:1});}
const loadScript=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(Error('Could not load the multiplayer library. Check your connection.'));document.head.append(s);});
const PRE='plottwist-mall-';
async function netPeer(code){ // code: join that mall; none: host a new one
  if(!window.Peer)await loadScript('https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js');
  const host=!code;code=(code||Array.from({length:5},()=>pick([...'ABCDEFGHJKMNPQRSTUVWXYZ23456789'])).join('')).toUpperCase();
  const opts=window.PEER_OPTS||{};
  await new Promise((ok,no)=>{const pr=host?new Peer(PRE+code,opts):new Peer(opts);Net.peer=pr;let done=false;const fail=m=>{if(done)return;done=true;clearTimeout(tm);Net.peer=null;try{pr.destroy();}catch(e){}no(Error(m));},tm=setTimeout(()=>fail('No answer. Check the code, or try another network: some school Wi-Fi blocks this.'),15000);
    const win=()=>{done=true;clearTimeout(tm);Net.code=code;Net.host=host;Net.on=true;ok();};
    pr.on('error',e=>{if(!done)fail(e.type==='peer-unavailable'?`No mall found with the code ${code}.`:e.type==='unavailable-id'?'That code is in use. Try again.':'Could not connect. Try again in a moment.');});
    pr.on('disconnected',()=>{if(Net.peer===pr)try{pr.reconnect();}catch(e){}});
    pr.on('open',id=>{Net.me=id;if(host){win();return;}
      const c=pr.connect(PRE+code,{reliable:true});c.on('open',()=>{Net.conns.set(c.peer,c);win();c.send({p:Net.st});});
      c.on('data',d=>{if(!d||typeof d!=='object')return;if(d.full){fail('That mall is full (8 players).');return;}if(typeof d.x==='string')netDrop(d.x);else if(typeof d.i==='string'&&d.i!==Net.me&&d.p&&typeof d.p==='object'&&(Net.P.has(d.i)||Net.P.size<8))netUpdate(d.i,d.p);});
      c.on('close',()=>{if(Net.peer===pr){netStop();Net.cb.lost&&Net.cb.lost('The host closed the mall. You can keep playing solo.');}});});
    if(host)pr.on('connection',c=>{c.on('open',()=>{if(Net.conns.size>=7){c.send({full:1});setTimeout(()=>c.close(),500);return;}
        c.send({i:Net.me,p:Net.st});for(const [id,r] of Net.raw)c.send({i:id,p:r});Net.conns.set(c.peer,c);});
      c.on('data',d=>{if(!Net.conns.has(c.peer)||!d||typeof d.p!=='object'||!d.p)return;let size=0;try{size=JSON.stringify(d.p).length;}catch(e){return;}if(size>9000)return;netUpdate(c.peer,d.p);cast({i:c.peer,p:d.p},c.peer);});
      const bye=()=>{if(Net.conns.delete(c.peer)){netDrop(c.peer);cast({x:c.peer});}};c.on('close',bye);c.on('error',bye);c.on('iceStateChanged',s=>{if(s==='failed'||s==='closed')bye();});});});}
