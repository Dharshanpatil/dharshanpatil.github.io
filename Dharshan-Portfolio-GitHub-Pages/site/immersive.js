/* Cinematic infrastructure renderer, made for the existing static portfolio.
   Geometry is calculated in 3D and perspective-projected into Canvas 2D.
   No libraries, CDN, video files, API calls, telemetry, or credentials. */
(() => {
  "use strict";
  if (document.body.classList.contains("immersive-enabled")) return;
  const visual = document.querySelector(".hero-visual");
  const pipeline = visual?.querySelector(".infra-grid");
  const boot = document.querySelector("#bootScreen");
  if (!visual || !pipeline) return;

  const palette = {
    mint:[84,229,189],
    blue:[126,174,255],
    purple:[181,145,255],
    amber:[255,181,112]
  };
  const TAU = Math.PI * 2;
  const rgba=(color,a)=>"rgba("+color.join(",")+","+Math.max(0,Math.min(1,a))+")";
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const mq=matchMedia("(prefers-reduced-motion: reduce)");
  let paused = mq.matches;
  let mode = "3d";
  let last = 0;
  let elapsed = 0;
  let frame = 0;
  let sceneVisible = true;
  let dirty = true;
  let pointer={x:0,y:0};
  let current={x:0,y:0};
  const create=(tag,cls,txt)=>{
    const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;
  };
  const bar=create("div","immersive-viewbar");
  const buttons=create("div","immersive-views");
  buttons.setAttribute("role","group");buttons.setAttribute("aria-label","Infrastructure visualization");
  const btn3=create("button","","3D infrastructure");btn3.type="button";btn3.setAttribute("aria-pressed","true");
  const btnPipeline=create("button","","Pipeline diagram");btnPipeline.type="button";btnPipeline.setAttribute("aria-pressed","false");
  buttons.append(btn3,btnPipeline);
  const toggle=create("button","immersive-motion-toggle");toggle.type="button";
  bar.append(buttons,toggle);
  const stage=create("div","immersive-stage");
  stage.setAttribute("role","img");
  stage.setAttribute("aria-label","Illustrative three-dimensional infrastructure network: source, container, cluster and database nodes connected by animated data paths.");
  const canvas=create("canvas");canvas.setAttribute("aria-hidden","true");
  // If Canvas is not available, preserve the original pipeline and exit safely.
  const ctx=canvas.getContext("2d",{alpha:true});
  if(!ctx) return;
  const labels=create("div","immersive-stage-label");
  const heading=create("div");heading.append(create("b","","Infrastructure in motion"),create("small","","INTERACTIVE 3D NETWORK"));
  const badge=create("span","immersive-scene-badge","SIMULATION");
  labels.append(heading,badge);
  const legend=create("div","immersive-stage-legend");
  [["","Cluster"],["legend-blue","Image"],["legend-amber","Source"],["legend-purple","Database"]].forEach(([cls,txt])=>{
    const p=create("span");p.append(create("i",cls),document.createTextNode(txt));legend.append(p);
  });
  stage.append(canvas,labels,legend);
  pipeline.classList.add("immersive-original-pipeline");
  pipeline.before(bar,stage);
  pipeline.hidden=true;
  visual.setAttribute("aria-label","Illustration of a software delivery pipeline and infrastructure network.");
  const bootCanvas=create("canvas","immersive-boot-scene");
  bootCanvas.setAttribute("aria-hidden","true");
  const bootCtx=bootCanvas.getContext("2d",{alpha:true});
  if(boot && bootCtx)boot.prepend(bootCanvas);
  const scrollProgress=create("div","immersive-scroll-progress");
  scrollProgress.setAttribute("aria-hidden","true");const scrollFill=create("span");scrollProgress.append(scrollFill);document.body.append(scrollProgress);
  document.body.classList.add("immersive-enabled");

  function syncMotion(){
    toggle.textContent=paused?"Resume 3D motion":"Pause 3D motion";
    toggle.setAttribute("aria-pressed",String(paused));
    toggle.setAttribute("aria-label",paused?"Resume 3D scene animation":"Pause 3D scene animation");
    document.body.classList.toggle("immersive-paused",paused);
    if(paused){pointer={x:0,y:0};current={x:0,y:0};}
    dirty=true;
    schedule();
  }
  function setMode(next){
    mode=next;
    const show3D=mode==="3d";
    stage.hidden=!show3D;pipeline.hidden=show3D;
    btn3.setAttribute("aria-pressed",String(show3D));
    btnPipeline.setAttribute("aria-pressed",String(!show3D));
    dirty=true;schedule();
  }
  btn3.addEventListener("click",()=>setMode("3d"));
  btnPipeline.addEventListener("click",()=>setMode("pipeline"));
  toggle.addEventListener("click",()=>{paused=!paused;syncMotion()});
  const motionChange=e=>{paused=e.matches;syncMotion()};
  if(mq.addEventListener)mq.addEventListener("change",motionChange);else if(mq.addListener)mq.addListener(motionChange);
  stage.addEventListener("pointermove",e=>{
    if(paused||e.pointerType==="touch")return;
    const r=stage.getBoundingClientRect();
    pointer.x=clamp((e.clientX-r.left-r.width/2)/(r.width/2),-1,1);
    pointer.y=clamp((e.clientY-r.top-r.height/2)/(r.height/2),-1,1);
    dirty=true;schedule();
  },{passive:true});
  stage.addEventListener("pointerleave",()=>{pointer.x=0;pointer.y=0;dirty=true;schedule()});

  // 3D math, camera and perspective projection.
  function projector(w,h,time,opts={}){
    const yaw=opts.yaw??(0.48+time*0.20+current.x*.36);
    const pitch=opts.pitch??(.45-current.y*.14);
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const d=opts.distance??8.4;
    const f=Math.min(w,h)* (opts.focal??2.18);
    const ox=opts.ox??w*.5,oy=opts.oy??h*.51;
    return p=>{
      const x=p[0]*cy+p[2]*sy,z=-p[0]*sy+p[2]*cy;
      const y=p[1]*cp-z*sp,depth=p[1]*sp+z*cp;
      const scale=f/(d+depth);
      return {x:ox+x*scale,y:oy-y*scale,z:depth,s:scale};
    };
  }
  function line(c,points,color,alpha=.5,width=1,dash=[]){
    if(points.length<2)return;
    c.beginPath();c.setLineDash(dash);c.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);
    c.strokeStyle=rgba(color,alpha);c.lineWidth=width;c.stroke();c.setLineDash([]);
  }
  function point(c,x,y,r,color,alpha=.95,glow=0){
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=rgba(color,alpha);
    if(glow){c.shadowBlur=glow;c.shadowColor=rgba(color,.85);}
    c.fill();c.shadowBlur=0;
  }
  function polygon(c,p,color,alpha=.1,stroke=.45,width=1){
    if(!p.length)return;
    c.beginPath();c.moveTo(p[0].x,p[0].y);
    for(let i=1;i<p.length;i++)c.lineTo(p[i].x,p[i].y);
    c.closePath();c.fillStyle=rgba(color,alpha);c.fill();c.strokeStyle=rgba(color,stroke);c.lineWidth=width;c.stroke();
  }
  const faces=[
    {i:[0,1,2,3],shade:.13},{i:[4,7,6,5],shade:.095},
    {i:[0,4,5,1],shade:.09},{i:[3,2,6,7],shade:.23},
    {i:[0,3,7,4],shade:.14},{i:[1,5,6,2],shade:.11}
  ];
  function cubeFaces(project,center,size,color,opacity=1){
    const [x,y,z]=center,[a,b,d]=size.map(v=>v/2);
    const points=[
      [x-a,y-b,z-d],[x+a,y-b,z-d],[x+a,y+b,z-d],[x-a,y+b,z-d],
      [x-a,y-b,z+d],[x+a,y-b,z+d],[x+a,y+b,z+d],[x-a,y+b,z+d]
    ].map(project);
    return faces.map(face=>{
      const pts=face.i.map(i=>points[i]);
      return {pts,color,depth:pts.reduce((s,p)=>s+p.z,0)/4,alpha:face.shade*opacity,stroke:.52*opacity};
    });
  }
  function renderFaces(c,bodies){
    // Painter ordering: larger world-camera depth first, nearer surfaces last.
    bodies.sort((a,b)=>b.depth-a.depth);
    for(const b of bodies)polygon(c,b.pts,b.color,b.alpha,b.stroke,1.1);
  }
  function ring(c,p,r,y,color,alpha,t,dash=[]){
    const pts=[];
    for(let i=0;i<=80;i++){
      const a=TAU*i/80+t;
      pts.push(p([r*Math.cos(a),y,r*Math.sin(a)]));
    }
    line(c,pts,color,alpha,.9,dash);
  }
  function labelDots(c,p,center,color,t){
    const s=p([center[0],center[1]+.39,center[2]]);
    point(c,s.x,s.y,2.4,color,.95,9);
    point(c,s.x,s.y,5,color,.11);
  }
  function renderScene(c,w,h,t){
    c.clearRect(0,0,w,h);
    const p=projector(w,h,t,{focal:w<420?1.30:1.53,distance:9.4,oy:h*.49});
    const mint=palette.mint;
    // Perspective floor plane.
    for(let i=-4;i<=4;i++){
      const n=i*.81;
      line(c,[p([n,-1.38,-3.25]),p([n,-1.38,3.25])],mint,i===0?.24:.095,.8);
      line(c,[p([-3.25,-1.38,n]),p([3.25,-1.38,n])],mint,i===0?.24:.095,.8);
    }
    ring(c,p,2.9,-1.33,mint,.3,t*.2,[4,5]);
    ring(c,p,3.17,-1.33,palette.blue,.15,-t*.2);
    ring(c,p,1.2,.12,mint,.25,t*.3,[3,5]);
    const center=[0,.04,0];
    const nodes=[
      {pos:[-2.53,.17,.13],color:palette.amber,size:[.70,.70,.70]},
      {pos:[1.37,.36,-2.03],color:palette.blue,size:[.72,.72,.72]},
      {pos:[1.51,.04,1.94],color:palette.purple,size:[.77,.85,.77]}
    ];
    const bodies=[];
    const dots=[];
    // Data streams connect the central cluster to the outer nodes.
    nodes.forEach((node,i)=>{
      const n=node.pos;
      const bob=Math.sin(t*1.35+i*2)*.11;
      const np=[n[0],n[1]+bob,n[2]];
      const via=[np[0]*.57,.12+Math.sin(t+i)*.07,np[2]*.57];
      line(c,[p(center),p(via),p(np)],node.color,.43,1.5,[5,4]);
      const u=((t*.37+i*.36)%1+1)%1;
      const a=u<.5?center:via,b=u<.5?via:np,v=(u%0.5)*2;
      const s=p([lerp(a[0],b[0],v),lerp(a[1],b[1],v),lerp(a[2],b[2],v)]);
      dots.push({s,color:node.color});
      // Outline foundation beneath each connected module.
      const floor=np.map((v,j)=>j===1?-1.30:v);
      bodies.push(...cubeFaces(p,floor,[.97,.07,.97],node.color,.62));
      line(c,[p([np[0],-1.26,np[2]]),p([np[0],np[1]-.45,np[2]])],node.color,.23,1,[3,5]);
      bodies.push(...cubeFaces(p,np,node.size,node.color,1));
      // Inset upper face / micro-module, with face labels.
      bodies.push(...cubeFaces(p,[np[0],np[1]+.10,np[2]],[.42,.22,.42],node.color,.75));
      labelDots(c,p,np,node.color,t);
    });
    const float=Math.sin(t*1.5)*.07;
    // Layered "cluster" with three deployment tiers and bright cap.
    bodies.push(...cubeFaces(p,[0,-1.27,0],[2.12,.12,1.90],mint,.65));
    for(let i=0;i<4;i++){
      const y=-.73+i*.47+float;
      const sz=1.52+(i===0?.1:0);
      bodies.push(...cubeFaces(p,[0,y,0],[sz,.26,1.40],mint,.98));
      for(const z of [-.52,.52]){
        for(let k=0;k<3;k++){
          const s=p([-.48+k*.48,y+.035,z]);
          dots.push({s,color:mint,small:true});
        }
      }
    }
    const top=[0,1.30+float,0];
    line(c,[p([0,.88+float,0]),p(top)],mint,.75,1.2);
    bodies.push(...cubeFaces(p,top,[.38,.38,.38],mint,.98));
    renderFaces(c,bodies);
    dots.forEach(({s,color,small})=>point(c,s.x,s.y,small?1.35:2.6,color,small?.72:1,small?4:11));
    // Orbiting markers around cluster perimeter, visually communicating motion.
    for(let i=0;i<3;i++){
      const a=t*.45+i*TAU/3;
      const s=p([2.91*Math.cos(a),-1.32,2.91*Math.sin(a)]);
      point(c,s.x,s.y,2.5,mint,.9,12);
    }
    const cap=p(top);point(c,cap.x,cap.y,2.1,mint,1,14);
  }

  // A seeded star field in genuine depth; no randomness per frame or video.
  let seed=23423;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
  const starField=Array.from({length:100},()=>{
    const a=rand()*TAU,r=3+rand()*8,y=(rand()-.5)*8;
    return {pos:[Math.cos(a)*r,y,Math.sin(a)*r],radius:.6+rand()*1.5,a:.1+rand()*.55,hue:rand()>.79?palette.blue:palette.mint};
  });
  function renderBoot(c,w,h,t){
    c.clearRect(0,0,w,h);
    const p=projector(w,h,t,{yaw:.72+t*.065,pitch:.22,distance:16,focal:2.6,oy:h*.49});
    // Outer data rings flank the terminal rather than obscure it.
    for(let i=0;i<4;i++){
      ring(c,p,3.15+i*1.45,-.85+i*.42,i%2?palette.blue:palette.mint,.14-i*.018,t*.09,[3,7]);
    }
    for(const star of starField){
      const s=p(star.pos);
      if(s.x<-20||s.y<-20||s.x>w+20||s.y>h+20)continue;
      point(c,s.x,s.y,star.radius,star.hue,star.a*(.68+.32*Math.sin(t*.9+star.pos[0])) ,star.radius>1.9?5:0);
    }
    for(let i=0;i<6;i++){
      const a=i*TAU/6+t*.075;
      const v=[5.75*Math.cos(a),Math.sin(a*2)*1.3,5.75*Math.sin(a)];
      const c0=p(v),c1=p([6.8*Math.cos(a+.22),v[1]-.5,6.8*Math.sin(a+.22)]);
      line(c,[c0,c1],palette.mint,.23,1);
      point(c,c0.x,c0.y,2.8,palette.mint,.62,9);
    }
  }
  function canvasSize(cvs,c){
    const r=cvs.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);
    if(w<=0||h<=0)return null;
    const ratio=Math.min(window.devicePixelRatio||1,w>800?1.4:1.7);
    const pxW=Math.max(1,Math.round(w*ratio)),pxH=Math.max(1,Math.round(h*ratio));
    if(cvs.width!==pxW||cvs.height!==pxH){cvs.width=pxW;cvs.height=pxH;}
    c.setTransform(ratio,0,0,ratio,0,0);
    return {w,h};
  }
  function introOpen(){return Boolean(boot && bootCtx && document.documentElement.classList.contains("intro-active"));}
  function heroOpen(){return mode==="3d" && sceneVisible && !document.documentElement.classList.contains("intro-active");}
  function schedule(){if(!frame&&!document.hidden)frame=requestAnimationFrame(tick);}
  function tick(now){
    frame=0;
    if(document.hidden)return;
    const bootOn=introOpen(),heroOn=heroOpen();
    if(!bootOn&&!heroOn){last=0;return;}
    const delta=last?Math.min((now-last)/1000,.06):0;last=now;
    if(!paused)elapsed+=delta;
    // Avoid excess render work on phones; desktop ~50 FPS, smaller screens ~30 FPS.
    const desired=innerWidth<600?31:17;
    if(dirty||(!paused&&now-lastRender>=desired)){
      lastRender=now;dirty=false;
      current.x=lerp(current.x,pointer.x,.075);
      current.y=lerp(current.y,pointer.y,.075);
      if(bootOn){const b=canvasSize(bootCanvas,bootCtx);if(b)renderBoot(bootCtx,b.w,b.h,elapsed);}
      if(heroOn){const s=canvasSize(canvas,ctx);if(s)renderScene(ctx,s.w,s.h,elapsed);}
    }
    if(!paused&&(bootOn||heroOn))schedule();
  }
  let lastRender=0;
  function redraw(){dirty=true;last=0;schedule();}
  if("IntersectionObserver" in window){
    const io=new IntersectionObserver(entries=>{sceneVisible=entries[0].isIntersecting;redraw()},{rootMargin:"100px"});
    io.observe(visual);
  }
  if("ResizeObserver" in window){
    const ro=new ResizeObserver(redraw);ro.observe(stage);if(boot)ro.observe(boot);
  }
  window.addEventListener("resize",redraw,{passive:true});
  if("MutationObserver" in window){
    new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
  }
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
    else redraw();
  });
  function updateScroll(){
    const max=document.documentElement.scrollHeight-innerHeight;
    scrollFill.style.transform="scaleX("+clamp(max>0?scrollY/max:0,0,1)+")";
  }
  window.addEventListener("scroll",updateScroll,{passive:true});updateScroll();
  document.querySelectorAll(".project").forEach(card=>{
    card.addEventListener("pointermove",e=>{
      if(paused||e.pointerType==="touch")return;
      const r=card.getBoundingClientRect();
      if(!r.width||!r.height)return;
      const x=clamp((e.clientX-r.left)/r.width,0,1),y=clamp((e.clientY-r.top)/r.height,0,1);
      card.style.setProperty("--tilt-x",((.5-y)*9).toFixed(2)+"deg");
      card.style.setProperty("--tilt-y",((x-.5)*9).toFixed(2)+"deg");
      card.style.setProperty("--spot-x",Math.round(x*100)+"%");card.style.setProperty("--spot-y",Math.round(y*100)+"%");
    },{passive:true});
    card.addEventListener("pointerleave",()=>{
      card.style.setProperty("--tilt-x","0deg");card.style.setProperty("--tilt-y","0deg");
    });
  });
  syncMotion();
})();
