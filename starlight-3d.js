// Python supplies the fixed 3D model. Only the camera angle changes on drag.
(() => {
  const canvas = document.querySelector('#pine');
  const ctx = canvas.getContext('2d', {alpha: true});
  if (!ctx) return;
  const stage = canvas.closest('.stage');
  const tau = 2*Math.PI;
  let yaw = -.35, tilt = .12, time = 0, previous = 0, pointer = null;
  let lastX, lastY, frame = 0, width, height, dpr;

  // Painted once, then shared by every grain on every frame.
  function sprite(kind, theme) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 48;
    const brush = tile.getContext('2d');
    const glow = brush.createRadialGradient(24, 24, 0, 24, 24, 24);
    const colors = [
      ['#ffdc83','#eba448','rgba(235,150,54,.12)'],
      ['#fff9d8','#ffd783','rgba(255,177,67,.23)'],
      ['#fffef1','#ffedaa','rgba(255,185,65,.30)'],
      ['#fffef2','#fff6cd','rgba(255,194,89,.3)']
    ][kind];
    const tint = theme === 'ice' ? ['#f0ffff','#a4eaff','rgba(95,163,255,.29)']
      : theme === 'bloom' ? ['#fff2ee',kind === 0 ? '#e994bc' : '#ffbdd3','rgba(255,129,180,.34)'] : colors;
    glow.addColorStop(0, tint[0]);
    glow.addColorStop(.16, tint[1]);
    glow.addColorStop(.38, tint[2]);
    glow.addColorStop(1,'transparent');
    brush.fillStyle = glow;
    brush.fillRect(0,0,48,48);
    if (theme === 'bloom' && kind === 2) {
      for (let petal=0; petal<5; petal++) {
        const angle=petal*tau/5;
        brush.fillStyle=['#ffc1da','#ec96bb','#ffdae4','#ffa9c6','#ffe7ed'][petal];
        brush.beginPath();
        brush.ellipse(24+8*Math.cos(angle),24+8*Math.sin(angle),9,5,angle,0,tau);
        brush.fill();
      }
      brush.fillStyle='#fff3bb'; brush.beginPath(); brush.arc(24,24,3,0,tau); brush.fill();
    }
    if (kind === 3) {
      brush.fillStyle = tint[0];
      brush.beginPath();
      for (let i=0; i<8; i++) {
        const a = i*Math.PI/4, r = i%2 ? 1.5 : 20;
        brush.lineTo(24+Math.cos(a)*r,24+Math.sin(a)*r);
      }
      brush.closePath(); brush.fill();
    }
    return tile;
  }
  const selected=canvas.dataset.tree;
  const model=selected==='gold' ? {points:starlightPoints,lines:[]} : pineVariants[selected];
  const sprites=[0,1,2,3].map(kind=>sprite(kind,selected));
  function draw() {
    const scale = Math.min(width/415,height/490);
    ctx.setTransform(dpr*scale,0,0,dpr*scale,width*dpr/2,height*dpr/2);
    ctx.clearRect(-width/scale/2,-height/scale/2,width/scale,height/scale);
    const cy=Math.cos(yaw), sy=Math.sin(yaw), cp=Math.cos(tilt), sp=Math.sin(tilt);
    function project(x,y,z) {
      const horizontal=x*cy+z*sy, depth=z*cy-x*sy;
      const h=y-242, distance=depth*cp-h*sp;
      const perspective=800/(800-distance);
      return [horizontal*perspective,(h*cp+depth*sp)*perspective,distance,perspective];
    }
    const {points,lines}=model;
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=.36;
    ctx.drawImage(sprites[1],-144,187,288,32);
    if(selected==='ice'){
      for(const [index,facet] of model.facets.entries()){
        const projected=facet.map(vertex=>project(...vertex));
        const z=projected.reduce((sum,point)=>sum+point[2],0)/3;
        ctx.globalAlpha=.028+.085*Math.max(0,(z+70)/220);
        ctx.fillStyle=index%3===0 ? '#a2dfff' : '#5386db';
        ctx.beginPath();for(const [x,y] of projected)ctx.lineTo(x,y);ctx.closePath();ctx.fill();
      }
    }
    ctx.strokeStyle=selected==='ice' ? '#9de1ff' : '#ffadbe';
    ctx.lineWidth=selected==='ice' ? .95 : .75;
    for(const [start,finish,alpha] of lines) {
      const a=project(...start), b=project(...finish);
      const depth=Math.max(.16,Math.min(.96,.53+(a[2]+b[2])/580));
      ctx.globalAlpha=depth*alpha;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
    }
    for (const [x,y,z,size,kind,phase] of points) {
      const [px,py,depth,zoom]=project(x,y,z);
      const near=Math.max(0,Math.min(1,(depth+145)/290));
      const pulse = kind>=2 ? .83+.17*Math.sin(time*1.7+phase) : 1;
      ctx.globalAlpha=(.30+.69*near)*pulse;
      if(selected==='bloom' && kind===2)ctx.globalCompositeOperation='source-over';
      const r=size*(kind===3 ? 7.8 : kind===2 ? 4.5 : 2.25)*zoom;
      ctx.drawImage(sprites[kind],px-r,py-r,2*r,2*r);
      if(selected==='bloom' && kind===2)ctx.globalCompositeOperation='lighter';
    }
    ctx.globalAlpha=1;
    if(selected!=='gold')return;
    // A faceted five-point star with two raised centres has a visible edge as it turns.
    const ring=Array.from({length:10},(_,i)=>{
      const a=i*tau/10-Math.PI/2, r=i%2 ? 8:18;
      return [Math.cos(a)*r,49+Math.sin(a)*r,0];
    });
    const vertices=ring.map(p=>project(...p));
    const faces=[];
    for (const face of [-1,1]) {
      const peak=project(0,49,face*7);
      for(let i=0;i<10;i++){
        const a=vertices[i], b=vertices[(i+1)%10];
        faces.push({points:[peak,a,b],depth:peak[2]+a[2]+b[2],color:['#fff4c0','#eab75b','#fffdf0','#d78a33'][(i+(face+1))%4]});
      }
    }
    const [sx,syTop]=project(0,49,0);
    ctx.globalAlpha=.86; ctx.drawImage(sprites[2],sx-32,syTop-32,64,64);
    ctx.globalCompositeOperation='source-over';
    ctx.globalAlpha=1;
    for(const face of faces.sort((a,b)=>a.depth-b.depth)){
      ctx.fillStyle=face.color; ctx.beginPath();
      for(const [x,y] of face.points)ctx.lineTo(x,y);
      ctx.closePath();ctx.fill();
    }
  }
  function tick(now) {
    frame=0;
    if (document.hidden || stage.classList.contains('paused')) {previous=0; return;}
    const dt=previous ? now-previous : 34;
    if (dt>=32) {
      const seconds=Math.min(dt,80)/1000;
      previous=now; time+=seconds;
      if(pointer===null)yaw+=seconds*.12;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function resume() { if(!frame)frame=requestAnimationFrame(tick); }
  function resize() {
    const box=canvas.getBoundingClientRect();
    width=box.width; height=box.height; dpr=Math.min(devicePixelRatio || 1,2);
    canvas.width=Math.round(width*dpr); canvas.height=Math.round(height*dpr);
    if(width && height)draw();
  }
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(resume).observe(stage,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',resume);
  canvas.addEventListener('pointerdown',e=>{
    if(pointer!==null || e.button!==0)return;
    pointer=e.pointerId;lastX=e.clientX;lastY=e.clientY;
    canvas.setPointerCapture(pointer);
    setPaused(true);
  });
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer)return;
    yaw+=(e.clientX-lastX)*tau/Math.max(width*.85,180);
    tilt=Math.max(-.34,Math.min(.44,tilt+(e.clientY-lastY)*.004));
    lastX=e.clientX;lastY=e.clientY;draw();
  });
  function end(e){if(pointer===e.pointerId)pointer=null;}
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,end);
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();setPaused(true);yaw+=(e.key==='ArrowLeft'?-1:1)*.14;draw();
  });
  // Keep the viewing angle when following a link between the three particle studies.
  try {
    const pose=JSON.parse(sessionStorage.getItem('atlas-particle-pose'));
    sessionStorage.removeItem('atlas-particle-pose');
    if(pose?.page===selected && Number.isFinite(pose.yaw) && Number.isFinite(pose.tilt)){
      yaw=pose.yaw;tilt=pose.tilt;setPaused(pose.paused);
    }
  } catch {}
  document.addEventListener('click',event=>{
    const link=event.target.closest('a[href]');
    if(!link || event.ctrlKey || event.metaKey || event.shiftKey)return;
    const page={ 'starlight.html':'gold','ice.html':'ice','bloom.html':'bloom' }[link.getAttribute('href')];
    if(page)try{sessionStorage.setItem('atlas-particle-pose',JSON.stringify({page,yaw,tilt,paused:stage.classList.contains('paused')}));}catch{}
  });
  resize();resume();
})();
