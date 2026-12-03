/* Pastel 3D birthday cake — three.js r128 + RoomEnvironment. One WebGL canvas that can move between containers. */
function buildPastelCake(opts){
  opts = opts || {};
  const T = THREE, reduce = !!opts.reduce;
  const r = new T.WebGLRenderer({antialias:true, alpha:true, powerPreference:"high-performance"});
  r.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
  r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = .82;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const canvas = r.domElement; canvas.style.touchAction = "none";
  const sc = new T.Scene();
  const pm = new T.PMREMGenerator(r); sc.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
  const cam = new T.PerspectiveCamera(30, 1, .1, 100);
  const target = new T.Vector3(0, 2.85, 0);
  const V2 = (x,y)=>new T.Vector2(x,y);
  const P = o=>new T.MeshPhysicalMaterial(o);
  const tex = (w,h,draw,rep)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; draw(c.getContext("2d"),w,h); const t=new T.CanvasTexture(c); t.wrapS=t.wrapT=T.RepeatWrapping; if(rep) t.repeat.set(rep[0],rep[1]); return t; };
  const bump = tex(512,256,(g,w,h)=>{ g.fillStyle="#808080"; g.fillRect(0,0,w,h); for(let i=0;i<220;i++){ const y=Math.random()*h,x=Math.random()*w,l=80+Math.random()*240,a=.03+Math.random()*.07; g.strokeStyle=Math.random()<.5?`rgba(255,255,255,${a})`:`rgba(0,0,0,${a})`; g.lineWidth=1+Math.random()*5; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+l/2,y+(Math.random()-.5)*6,x+l,y+(Math.random()-.5)*4); g.stroke(); } const id=g.getImageData(0,0,w,h); for(let i=0;i<id.data.length;i+=4){ const n=(Math.random()-.5)*14; id.data[i]+=n; id.data[i+1]+=n; id.data[i+2]+=n; } g.putImageData(id,0,0); },[3,1]);
  const glow = (a,b)=>{ const c=document.createElement("canvas"); c.width=c.height=128; const g=c.getContext("2d"); const gr=g.createRadialGradient(64,64,0,64,64,64); gr.addColorStop(0,a); gr.addColorStop(.35,b); gr.addColorStop(1,"rgba(0,0,0,0)"); g.fillStyle=gr; g.fillRect(0,0,128,128); return new T.CanvasTexture(c); };
  const texCore = glow("rgba(255,255,235,1)","rgba(255,205,110,.9)"), texHalo = glow("rgba(255,190,100,.5)","rgba(255,150,60,.15)");

  const lav = P({color:0xa786d8, roughness:.62, bumpMap:bump, bumpScale:.012, sheen:new T.Color(0x3a2a4a), envMapIntensity:.3});
  const pink = P({color:0xf090aa, roughness:.6, bumpMap:bump, bumpScale:.012, sheen:new T.Color(0x4a2a30), envMapIntensity:.3});
  const drip = P({color:0xfcdce5, roughness:.25, clearcoat:1, clearcoatRoughness:.12, envMapIntensity:.4});
  const ceramic = P({color:0xf2ece6, roughness:.2, clearcoat:1, clearcoatRoughness:.08, envMapIntensity:.45});
  const pearlLav = P({color:0x9a77d1, roughness:.35, clearcoat:.5, envMapIntensity:.3});
  const pearlPink = P({color:0xe98aa3, roughness:.35, clearcoat:.5, envMapIntensity:.3});
  const meringue = P({color:0xfff7f4, roughness:.7, sheen:new T.Color(0x2a2220), envMapIntensity:.5});
  const meringuePink = P({color:0xf2a0b6, roughness:.7, envMapIntensity:.3});
  const heartMat = P({color:0xc8102e, roughness:.25, clearcoat:1, clearcoatRoughness:.1, envMapIntensity:.4});
  const macCols = [0xf08fa8,0x86d1a8,0xb092e0,0xf5cd6a,0x8fc0ea,0xf2a983];
  const sprCols = [0xee5f8f,0x4fbf8a,0xffc23d,0x4f9ee6,0x9b6ee0,0xffffff];
  const cake = new T.Group(); sc.add(cake);
  const add=(geo,mat,pos,sh=true)=>{ const m=new T.Mesh(geo,mat); if(pos) m.position.set(pos[0],pos[1],pos[2]); m.castShadow=sh; m.receiveShadow=true; cake.add(m); return m; };

  /* white ceramic stand */
  add(new T.LatheGeometry([V2(0,0),V2(1.2,0),V2(1.25,.06),V2(1.1,.14),V2(.45,.32),V2(.3,.5),V2(.28,1.0),V2(.4,1.12),V2(3.0,1.2),V2(3.1,1.26),V2(3.06,1.33),V2(0,1.33)],96), ceramic);
  const base=1.33;
  function tierGeo(R,H,f){ const p=[V2(0,0),V2(R,0),V2(R+.01,H*.5),V2(R,H-f)]; for(let i=1;i<=8;i++){ const a=i/8*Math.PI/2; p.push(V2(R-f+Math.cos(a)*f,H-f+Math.sin(a)*f)); } p.push(V2(0,H)); return new T.LatheGeometry(p,128); }
  const R1=2.2,H1=1.65,R2=1.55,H2=1.5;
  add(tierGeo(R1,H1,.12), lav, [0,base,0]); const top1=base+H1;
  add(tierGeo(R2,H2,.1), pink, [0,top1,0]); const top2=top1+H2;

  /* pearl borders */
  const pg=new T.SphereGeometry(.09,14,10);
  for(let i=0;i<62;i++){ const a=i/62*Math.PI*2; add(pg, pearlLav, [Math.cos(a)*(R1+.03), base+.08, Math.sin(a)*(R1+.03)]); }
  for(let i=0;i<46;i++){ const a=i/46*Math.PI*2; add(pg, pearlPink, [Math.cos(a)*(R2+.03), top1+.08, Math.sin(a)*(R2+.03)]); }

  /* rainbow sprinkles on the lavender sides */
  const sg=new T.CylinderGeometry(.024,.024,.14,6); const sm=sprCols.map(c=>P({color:c,roughness:.35,clearcoat:.6,envMapIntensity:.5}));
  for(let i=0;i<200;i++){ let a=Math.random()*Math.PI*2; const y=base+.22+Math.random()*(H1-.35); const fr=Math.atan2(Math.sin(a-Math.PI/2),Math.cos(a-Math.PI/2)); if(Math.abs(fr)<1.15) a+=Math.PI; const m=add(sg, sm[i%sm.length], [Math.cos(a)*(R1+.012), y, Math.sin(a)*(R1+.012)], false); m.rotation.set(Math.random()*3, a, Math.random()*3); }
  for(let i=0;i<70;i++){ const a=Math.random()*Math.PI*2, rr=R2+.12+Math.random()*(R1-R2-.25); const m=add(sg, sm[i%sm.length], [Math.cos(a)*rr, top1+.02, Math.sin(a)*rr], false); m.rotation.set(Math.PI/2, 0, Math.random()*3); }

  /* piped lettering around the front of the lavender tier */
  function lettering(lines){
    const c=document.createElement("canvas"); c.width=4096; c.height=512; const g=c.getContext("2d");
    g.textAlign="center"; g.textBaseline="middle"; g.lineJoin="round";
    const cx=c.width*.25; // u=.25 is the front (+z) of the cylinder
    lines.forEach((ln,i)=>{ g.font=`${ln.size}px "${ln.font}", cursive`; const y=ln.y;
      g.shadowColor="rgba(90,40,90,.45)"; g.shadowBlur=10; g.shadowOffsetY=6;
      g.strokeStyle=ln.edge; g.lineWidth=ln.size*.12; g.strokeText(ln.text,cx,y);
      g.shadowColor="transparent"; g.fillStyle=ln.color; g.fillText(ln.text,cx,y);
      g.globalAlpha=.55; g.fillStyle="#ffffff"; g.fillText(ln.text,cx-2,y-4); g.globalAlpha=1; });
    const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=8;
    const m=new T.Mesh(new T.CylinderGeometry(R1+.03,R1+.03,H1*.78,160,1,true), new T.MeshStandardMaterial({map:t,transparent:true,roughness:.45,envMapIntensity:.4,depthWrite:false}));
    m.position.y=base+H1*.47; m.rotation.y=-Math.PI/2; cake.add(m); }
  const drawLetters=()=>lettering([
    {text:opts.line1||"Happy Birthday", font:opts.font||"Dancing Script", size:150, y:185, color:"#ffffff", edge:"#f7d9e4"},
    {text:opts.line2||"", font:opts.font||"Dancing Script", size:118, y:360, color:"#c8163c", edge:"#ffe3ea"}]);
  if(document.fonts&&document.fonts.load){ Promise.all([document.fonts.load(`190px "${opts.font||"Dancing Script"}"`)]).then(drawLetters,drawLetters); } else drawLetters();

  /* white-chocolate drip on the pink tier */
  add(new T.CylinderGeometry(R2+.025,R2+.025,.06,128), drip, [0,top2+.005,0]);
  { const drips=[],N=22; for(let i=0;i<N;i++) drips.push({a:i/N*Math.PI*2+(Math.random()-.5)*.1,len:.12+Math.pow(Math.random(),1.4)*.75,w:.08+Math.random()*.045});
    const L=th=>{ let v=.12; for(const d of drips){ const da=Math.atan2(Math.sin(th-d.a),Math.cos(th-d.a)),u=Math.abs(da)/d.w; if(u<1) v=Math.max(v,.12+d.len*Math.pow(Math.sqrt(1-u*u),.55)); } return v; };
    const SEG=240,ROW=10,pos=[],idx=[],rr=R2+.022;
    for(let j=0;j<=ROW;j++){ const v=j/ROW; for(let i=0;i<=SEG;i++){ const th=i/SEG*Math.PI*2,y=top2+.03-v*L(th),b=rr+.014*Math.sin(v*Math.PI); pos.push(Math.cos(th)*b,y,Math.sin(th)*b); } }
    for(let j=0;j<ROW;j++) for(let i=0;i<SEG;i++){ const a=j*(SEG+1)+i,b=a+SEG+1; idx.push(a,b,a+1,b,b+1,a+1); }
    const g=new T.BufferGeometry(); g.setAttribute("position",new T.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); const m=add(g,drip); m.material.side=T.DoubleSide; }

  /* macarons + meringue kisses */
  const shellGeo=new T.SphereGeometry(.2,24,14); const fillGeo=new T.CylinderGeometry(.17,.17,.07,24);
  function macaron(x,y,z,col,rotY,standing){ const g=new T.Group(); const sh=P({color:col,roughness:.55,sheen:new T.Color(0x333333),envMapIntensity:.3});
    const a=new T.Mesh(shellGeo,sh); a.scale.set(1,.42,1); a.position.y=.075; const b=a.clone(); b.position.y=-.075; const f=new T.Mesh(fillGeo,P({color:0xfff5ec,roughness:.7}));
    [a,b,f].forEach(m=>{m.castShadow=true;g.add(m)}); g.position.set(x,y,z); g.rotation.y=rotY; if(standing) g.rotation.x=Math.PI/2*.85; cake.add(g); }
  const kissPts=[V2(0,0),V2(.15,0),V2(.17,.04),V2(.14,.1),V2(.1,.17),V2(.05,.24),V2(.015,.3),V2(0,.32)];
  const kissGeo=new T.LatheGeometry(kissPts,10); { const p=kissGeo.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i),y=p.getY(i),z=p.getZ(i),tw=y*6,c=Math.cos(tw),s=Math.sin(tw),rg=1+.12*Math.sin(Math.atan2(z,x)*5); p.setXYZ(i,(x*c-z*s)*rg,y,(x*s+z*c)*rg);} kissGeo.computeVertexNormals(); }
  for(let i=0;i<16;i++){ const a=i/16*Math.PI*2, rr=(R1+R2)/2+.05; const x=Math.cos(a)*rr, z=Math.sin(a)*rr;
    if(i%2===0) macaron(x, top1+.2, z, macCols[(i/2)%macCols.length], -a+Math.PI/2, true);
    else { const k=add(kissGeo, i%4===1?meringue:meringuePink, [x, top1, z]); k.rotation.y=Math.random()*3; } }
  for(let i=0;i<10;i++){ const a=i/10*Math.PI*2+.3, rr=R2-.28; const x=Math.cos(a)*rr, z=Math.sin(a)*rr;
    if(i%2===0) macaron(x, top2+.22, z, macCols[(i/2+2)%macCols.length], -a+Math.PI/2, true);
    else { const k=add(kissGeo, i%4===1?meringuePink:meringue, [x, top2+.04, z]); k.scale.setScalar(.9); } }
  for(let i=0;i<40;i++){ const a=Math.random()*Math.PI*2, rr=Math.random()*(R2-.5); const m=add(sg, sm[i%sm.length], [Math.cos(a)*rr, top2+.065, Math.sin(a)*rr], false); m.rotation.set(Math.PI/2,0,Math.random()*3); }

  /* glossy red heart topper */
  { const s=new T.Shape(); s.moveTo(0,-.5); s.bezierCurveTo(-.1,-.38,-.55,-.15,-.55,.15); s.bezierCurveTo(-.55,.42,-.25,.55,0,.32); s.bezierCurveTo(.25,.55,.55,.42,.55,.15); s.bezierCurveTo(.55,-.15,.1,-.38,0,-.5);
    const g=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelThickness:.08,bevelSize:.07,bevelSegments:6,curveSegments:24}); g.center();
    const h=add(g, heartMat, [0, top2+.62, 0]); h.scale.setScalar(.85); }

  /* pastel candles */
  const flames=[]; const candleCols=[0xf07fa0,0x6fcca0,0xa98ae6,0xffcf4f,0x7fb8ee,0xf07fa0];
  const cg=new T.CylinderGeometry(.055,.06,1.0,18), wg=new T.CylinderGeometry(.008,.008,.08,6), wm=new T.MeshStandardMaterial({color:0x221a14});
  const coreMat=new T.SpriteMaterial({map:texCore,blending:T.AdditiveBlending,depthWrite:false,transparent:true});
  const haloMat=new T.SpriteMaterial({map:texHalo,blending:T.AdditiveBlending,depthWrite:false,transparent:true});
  const NC=6;
  for(let i=0;i<NC;i++){ const a=i/NC*Math.PI*2+.25, x=Math.cos(a)*.95, z=Math.sin(a)*.95;
    const stripe=tex(64,128,(g,w,h)=>{ g.fillStyle="#"+candleCols[i].toString(16).padStart(6,"0"); g.fillRect(0,0,w,h); g.fillStyle="rgba(255,255,255,.75)"; for(let k=-4;k<8;k++){ g.beginPath(); g.moveTo(0,k*24); g.lineTo(w,k*24+40); g.lineTo(w,k*24+48); g.lineTo(0,k*24+8); g.fill(); } }); stripe.encoding=T.sRGBEncoding;
    add(cg, new T.MeshStandardMaterial({map:stripe,roughness:.4,envMapIntensity:.4}), [x, top2+.53, z]); add(wg, wm, [x, top2+1.07, z], false);
    const core=new T.Sprite(coreMat.clone()), halo=new T.Sprite(haloMat.clone()); core.position.set(x,top2+1.21,z); halo.position.copy(core.position); halo.scale.set(.95,1.15,1); cake.add(core,halo); flames.push({core,halo,ph:Math.random()*10,lit:true}); }
  const fl=new T.PointLight(0xffb060,1.0,7,2); fl.position.set(0,top2+1.4,0); cake.add(fl);

  /* lights + soft floor shadow */
  sc.add(new T.HemisphereLight(0xfff4ee,0xe8d3d8,.3));
  const key=new T.SpotLight(0xfff2e8,1.5,30,.5,.7,1.2); key.position.set(3.5,11,6); key.target.position.set(0,2,0); key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.radius=8; key.shadow.bias=-.0006; sc.add(key,key.target);
  const rim=new T.DirectionalLight(0xffe3ef,.6); rim.position.set(-6,4,-6); sc.add(rim);
  { const c=document.createElement("canvas"); c.width=c.height=256; const g=c.getContext("2d"); const gr=g.createRadialGradient(128,128,10,128,128,128); gr.addColorStop(0,"rgba(80,40,60,.32)"); gr.addColorStop(.55,"rgba(80,40,60,.14)"); gr.addColorStop(1,"rgba(80,40,60,0)"); g.fillStyle=gr; g.fillRect(0,0,256,256);
    const blob=new T.Mesh(new T.PlaneGeometry(8,8),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})); blob.rotation.x=-Math.PI/2; blob.position.y=.01; sc.add(blob); }

  /* mount / fit / drag / loop */
  let box=null, ro=null, dist=13, active=true;
  function fit(){ if(!box) return; const w=box.clientWidth||300,h=box.clientHeight||300; r.setSize(w,h,false); cam.aspect=w/h; const asp=w/h; dist=Math.max(15.2, 15.6/asp); cam.updateProjectionMatrix(); }
  function mount(el){ box=el; el.appendChild(canvas); if(ro) ro.disconnect(); ro=new ResizeObserver(fit); ro.observe(el); fit(); }
  let drag=false,px=0,vel=0,rotY=0;
  canvas.addEventListener("pointerdown",e=>{drag=true;px=e.clientX;try{canvas.setPointerCapture(e.pointerId)}catch(_){} e.stopPropagation();});
  canvas.addEventListener("pointermove",e=>{ if(!drag) return; const d=e.clientX-px; px=e.clientX; rotY+=d*.01; vel=d*.01; });
  const up=()=>{drag=false}; canvas.addEventListener("pointerup",up); canvas.addEventListener("pointercancel",up);
  let t=0;
  (function loop(){ t+=.016; if(!drag){ vel*=.94; rotY+=(reduce?0:.004)+vel; } cake.rotation.y=rotY;
    cam.position.set(0,6.3,dist); cam.lookAt(target);
    let n=0; for(const f of flames){ const s=1+Math.sin(t*13+f.ph)*.07+Math.sin(t*29+f.ph*2)*.05; f.core.visible=f.halo.visible=f.lit; if(f.lit) n++; f.core.scale.set(.13/s,.34*s,1); f.halo.material.opacity=.8+Math.sin(t*9+f.ph)*.12; }
    fl.intensity=n/NC*(1+Math.sin(t*11)*.1);
    if(active && box && !document.hidden) r.render(sc,cam);
    requestAnimationFrame(loop); })();
  return {
    mount, spin(d){ vel+=d; }, pause(v){ active=!v; },
    blowOne(){ const f=flames.find(f=>f.lit); if(f) f.lit=false; return flames.filter(f=>f.lit).length; },
    relight(){ flames.forEach(f=>f.lit=true); }, litCount(){ return flames.filter(f=>f.lit).length; }, total:NC
  };
}
