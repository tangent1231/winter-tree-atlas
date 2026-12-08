(() => {
  const canvas = document.querySelector('#craft');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const stage = canvas.closest('.stage');
  const builders = { paper: () => makePaperTree(), glass: () => makeGlassTree(), gingerbread: () => makeGingerbreadTree() };
  const group = [
    typeof atelierModels === 'undefined' ? null : atelierModels,
    typeof cosmosModels === 'undefined' ? null : cosmosModels,
    typeof pantryModels === 'undefined' ? null : pantryModels,
    typeof keepsakeModels === 'undefined' ? null : keepsakeModels,
    builders
  ].find(models => models && Object.hasOwn(models, canvas.dataset.model));
  const model = group[canvas.dataset.model]();
  let yaw = -.38, tilt = canvas.dataset.model === 'gingerbread' ? .30 : .17;
  let width, height, dpr, drag = null, lastX, lastY, frame = 0, lastTime = 0;

  function draw() {
    const scale = Math.min(width / 345, height / 445);
    ctx.setTransform(dpr*scale,0,0,dpr*scale,width*dpr/2,height*dpr/2);
    ctx.clearRect(-width/scale/2,-height/scale/2,width/scale,height/scale);
    const shadow = ctx.createRadialGradient(0,0,3,0,0,95);
    shadow.addColorStop(0,'rgba(36,20,17,.26)');shadow.addColorStop(1,'rgba(36,20,17,0)');
    ctx.save();ctx.translate(0,196);ctx.scale(1,.12);ctx.fillStyle=shadow;ctx.fillRect(-95,-95,190,190);ctx.restore();
    const cy=Math.cos(yaw), sy=Math.sin(yaw), ct=Math.cos(tilt), st=Math.sin(tilt);
    const faces=model.map(face=>{
      let depth=0;
      const path=face.v.map(([x,y,z])=>{
        const h=x*cy+z*sy, d=z*cy-x*sy, cameraZ=d*ct-y*st;
        depth+=cameraZ;
        const k=1750/(1750-cameraZ);
        return [h*k,(y*ct+d*st)*k];
      });
      return {face,path,depth:depth/path.length};
    });
    faces.sort((a,b)=>a.depth-b.depth);
    ctx.lineJoin='round';
    for(const {face,path} of faces){
      ctx.beginPath();ctx.moveTo(...path[0]);
      for(let i=1;i<path.length;i++)ctx.lineTo(...path[i]);
      ctx.closePath();
      ctx.fillStyle=face.fill;ctx.fill();
      ctx.strokeStyle=face.stroke || face.fill;
      const lineWidth=face.width ?? .4;
      if(lineWidth>0){ctx.lineWidth=lineWidth;ctx.stroke();}
    }
  }
  function resize(){
    const box=canvas.getBoundingClientRect();
    width=box.width;height=box.height;dpr=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    if(width && height)draw();
  }
  function tick(now){
    frame=0;
    if(document.hidden||stage.classList.contains('paused')){lastTime=0;return;}
    if(now-lastTime>=40){
      if(lastTime)yaw+=Math.min(80,now-lastTime)*.00013;
      lastTime=now;draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function restart(){if(!frame)frame=requestAnimationFrame(tick);}
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(restart).observe(stage,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',restart);
  canvas.addEventListener('pointerdown',e=>{
    if(drag!==null || e.button!==0)return;
    drag=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(drag);setPaused(true);
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag!==e.pointerId)return;
    yaw+=(e.clientX-lastX)*Math.PI*2/Math.max(width*.85,180);
    tilt=Math.max(-.25,Math.min(.64,tilt+(e.clientY-lastY)*.004));
    lastX=e.clientX;lastY=e.clientY;draw();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(drag===e.pointerId)drag=null;});
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();setPaused(true);yaw+=(e.key==='ArrowLeft'?-1:1)*.14;draw();
  });
  resize();restart();
})();
