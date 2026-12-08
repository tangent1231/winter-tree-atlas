// A letterpress-style tree. Each equation sits on a branch tip in world space.
(() => {
  const svg = document.querySelector('#formula-model');
  const tau = Math.PI * 2;
  function node(tag, attributes, parent = svg) {
    const item = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) item.setAttribute(key, value);
    parent.append(item);
    return item;
  }
  const defs = node('defs', {});
  const metrics = {};
  for (const [id,[w,h,path]] of Object.entries(formulaInk)) {
    node('path',{id:'eq-'+id,d:path},defs);
    metrics[id]=[w,h];
  }
  function drawing(id,w,h) {
    metrics[id]=[w,h];
    return node('g',{id:'eq-'+id,fill:'none',stroke:'currentColor','stroke-width':1.75,'stroke-linecap':'round','stroke-linejoin':'round'},defs);
  }
  function line(group,d,extra={}){node('path',{d,...extra},group);}
  const prism=drawing('prism',32,27);
  line(prism,'M-15 8L-1 -14L15 7L-15 8L2 13L15 7M-1 -14L2 13');
  const cube=drawing('cube',31,32);
  line(cube,'M-14 -7L-2 -14L14 -9L2 -1ZM-14 -7V8L2 15L14 8V-9M2 -1V15');
  line(cube,'M-2 -14V1L-14 8M-2 1L14 8',{'stroke-dasharray':'2 3','stroke-width':.8});
  const triangle=drawing('triangle',40,31);
  line(triangle,'M-17 12L15 -14L15 12ZM9 12V6H15');
  const integral=drawing('graph',43,28);
  line(integral,'M-20 10H20M-16 14V-16M-13 8Q-7 -10 0 -5T14 -12');
  for(let i=0;i<6;i++)line(integral,'M'+(-11+i*4)+' 8v-'+[5,10,13,12,12,16][i],{'stroke-width':1});
  const bauble=drawing('bauble',20,24);
  line(bauble,'M-2 -9V-12H2V-9M1 -8C14 -9 13 10 2 11C-12 13 -13 -6 -2 -8Z');
  line(bauble,'M2 -4Q5 -4 6 -1',{'stroke-width':1.3});
  const snow=drawing('snow',22,24);
  for(let a=0;a<360;a+=60)line(snow,'M0 0V-11M0 -6L-3 -8M0 -6L3 -8',{transform:'rotate('+a+')'});
  const leaves=[],accents=[],ornaments=[];
  const ink=node('g',{},svg);
  const greens=['#115e46','#22643f','#126b4c','#245943'];
  const motifs=new Set(['prism','cube','triangle','graph','bauble','snow']);
  // One sequence per whorl. Relative widths preserve fractions, limits and radicals.
  const tiers=[
    [76,13,'prism angle prism angle',0],
    [101,31,'euler root imag',0],
    [128,48,'circle pi triangle cos',0],
    [159,66,'quad bauble circle cube log',-.15],
    [191,86,'exp triangle seq graph pi',.16],
    [223,102,'series cube pyth snow diff sqrt',-.19],
    [258,121,'ftc bauble sin triangle choose gamma',.12],
    [293,138,'sum graph gold seq root int imag',-.24],
    [330,157,'choose triangle pascal bauble deriv circle diff',.17],
    [367,176,'exp cube tan gamma snow seq fib sqrt',-.19],
    [405,197,'gauss bauble vol gamma graph beta lim pascal',.07]
  ];
  for(const [row,[y,r,names,offset]] of tiers.entries()){
    const ids=names.split(' ');
    const nominal=ids.map(id=>metrics[id][0]*(motifs.has(id)?.82:1));
    const spacing=row<3?7:13;
    const perimeter=nominal.reduce((a,b)=>a+b,0)+spacing*ids.length;
    const factor=tau*r/perimeter;
    let a=offset-(nominal[0]+spacing)*factor/(2*r);
    ids.forEach((id,i)=>{
      const span=(nominal[i]+spacing)*factor/r;
      const center=a+span/2;
      a+=span;
      const color=id==='bauble'?'#ab3042':id==='snow'?'#c19335':id==='cube'||(row+i)%7===2?'#24516b':greens[(row+i)%greens.length];
      const group=node('g',{fill:color,color},ink);
      node('use',{href:'#eq-'+id},group);
      // Scale against the chord of its branch, leaving a margin around each inscription.
      const natural=2*r*Math.sin(Math.min(span,Math.PI)*.49)/metrics[id][0];
      const scale=Math.min(natural*.90,(row<2?20:row<5?30:33)/metrics[id][1],.94);
      leaves.push({group,a:center,span,w:metrics[id][0],y:y+2*Math.sin(i*4+row),r,scale,slant:(i%2===0?-1:1)*(2+row%5)});
    });
    if(row>2)for(let j=0;j<5;j++){
      const a=tau*j/5+row*.81;
      const group=node('g',{fill:row%3===0?'#ac3743':'#b98a39'},ink);
      node('circle',{r:1.8},group);
      node('circle',{r:1,x:0,cx:3.4,cy:-2.1},group);
      accents.push({group,a,r:r*1.03,y:y+11});
    }
  }
  // Small red baubles and gilded stars punctuate the quieter spaces between rows.
  for(const [row,phase] of [[3,-1.16],[5,.91],[7,-.93],[9,.75]]){
    const [y,r]=tiers[row];
    for(let j=0;j<3;j++){
      const a=phase+j*tau/3, group=node('g',{},ink);
      if((row+j)%3===1){
        line(group,'M0 -7L1.8 -1.7L7 0L1.8 1.6L0 7L-1.6 1.6L-7 0L-1.6 -1.7Z',{fill:'#e3bb5e',stroke:'#ad832d','stroke-width':.55});
      }else{
        line(group,'M0 -11Q-1 -8 0 -5',{fill:'none',stroke:'#9d8050','stroke-width':.9});
        node('ellipse',{rx:5.7,ry:6,cy:1,fill:'#fff4dc',stroke:'#aa3844','stroke-width':1.6},group);
        line(group,'M1 -2Q3 -2 3.5 -.2',{fill:'none',stroke:'#c74f53','stroke-width':1.1});
      }
      ornaments.push({group,r:r*.97,y:y+15,a});
    }
  }
  const crown=node('g',{},svg);
  const starSides=[];
  for(const plane of [0,1])for(const side of [-1,1])for(let i=0;i<8;i++){
    function vertex(j){
      const a=j*tau/8,x=Math.cos(a)*(j%2?4.5:22),y=39+Math.sin(a)*(j%2?5:30);
      return plane?[0,y,x]:[x,y,0];
    }
    starSides.push({points:[vertex(i),vertex(i+1),plane?[side*4,39,0]:[0,39,side*4]],
      path:node('path',{fill:['#fff0ad','#e3b049','#fcdfa0','#f8cd6a'][(i+(side+1))%4],stroke:'#af7c22','stroke-width':.9},crown)});
  }
  const trunk=node('g',{fill:'#96364b','font-family':'Georgia,serif','font-size':14,'text-anchor':'middle'},svg);
  line(trunk,'M-41 -21Q-52 0 -41 22M41 -21Q52 0 41 22',{fill:'none',stroke:'#96364b','stroke-width':1.8});
  [['1','a','a²'],['1','b','b²'],['1','c','c²']].forEach((row,i)=>row.forEach((letter,j)=>node('text',{x:(j-1)*23,y:(i-1)*14+4},trunk).textContent=letter));

  let yaw=0,tilt=.025;
  function project([x,y,z]){
    const horizontal=x*Math.cos(yaw)+z*Math.sin(yaw),depth=z*Math.cos(yaw)-x*Math.sin(yaw);
    const h=y-236, d=depth*Math.cos(tilt)-h*Math.sin(tilt);
    const k=3500/(3500-d);
    return {x:250+horizontal*k,y:236+(h*Math.cos(tilt)+depth*Math.sin(tilt))*k,z:d,k};
  }
  function branchTip(item){
    return project([item.r*Math.sin(item.a),item.y,item.r*Math.cos(item.a)]);
  }
  function render(){
    for(const item of leaves){
      const p=branchTip(item), angle=item.a+yaw, facing=Math.cos(angle);
      // Wrapping the lettering around the volume lets it turn away gradually at the rim.
      const alpha=Math.max(0,Math.min(1,(facing+.07)/.38));
      item.group.setAttribute('opacity',alpha.toFixed(3));
      const left=branchTip({...item,a:item.a-item.span*.47});
      const right=branchTip({...item,a:item.a+item.span*.47});
      const x=(left.x+right.x)/2;
      const space=Math.abs(right.x-left.x);
      const sy=item.scale*p.k;
      const sx=Math.min(sy,space/item.w);
      const angleOnBranch=item.slant+7*Math.sin(angle);
      item.group.setAttribute('transform',`translate(${x} ${p.y}) rotate(${angleOnBranch}) scale(${sx} ${sy})`);
    }
    for(const item of ornaments){
      const p=branchTip(item),facing=Math.cos(item.a+yaw);
      item.group.setAttribute('transform',`translate(${p.x} ${p.y}) scale(${p.k})`);
      item.group.setAttribute('opacity',Math.max(0,Math.min(1,(facing+.02)*2.5)));
    }
    for(const item of accents){
      const p=branchTip(item);
      item.group.setAttribute('transform',`translate(${p.x} ${p.y}) scale(${p.k})`);
      item.group.setAttribute('opacity',Math.max(0,Math.cos(item.a+yaw))*.8);
    }
    const faces=starSides.map(face=>({face,points:face.points.map(project)}));
    const depth=f=>f.points.reduce((s,p)=>s+p.z,0);
    faces.sort((a,b)=>depth(a)-depth(b));
    for(const {face,points} of faces){
      face.path.setAttribute('d','M'+points.map(p=>p.x+' '+p.y).join('L')+'Z');
      crown.append(face.path);
    }
    const base=project([0,457,0]);trunk.setAttribute('transform',`translate(${base.x} ${base.y})`);
  }
  const stage=svg.closest('.stage');
  let drag=null,prevX=0,prevY=0,frame=0,last=0;
  function animate(now){
    frame=0;
    if(document.hidden || stage.classList.contains('paused')){last=0;return;}
    if(now-last>=40){
      yaw+=last ? Math.min(80,now-last)*.000075 : 0;
      render();last=now;
    }
    frame=requestAnimationFrame(animate);
  }
  function restart(){if(!frame)frame=requestAnimationFrame(animate);}
  new MutationObserver(restart).observe(stage,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',restart);
  svg.addEventListener('pointerdown',e=>{
    if(drag!==null || e.button!==0)return;
    drag=e.pointerId;prevX=e.clientX;prevY=e.clientY;svg.setPointerCapture(drag);setPaused(true);
  });
  svg.addEventListener('pointermove',e=>{
    if(drag!==e.pointerId)return;
    yaw+=(e.clientX-prevX)*tau/Math.max(200,svg.getBoundingClientRect().width*.84);
    tilt=Math.max(-.17,Math.min(.28,tilt+(e.clientY-prevY)*.0025));
    prevX=e.clientX;prevY=e.clientY;render();
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(event,e=>{if(e.pointerId===drag)drag=null;});
  svg.addEventListener('keydown',e=>{
    if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return;
    e.preventDefault();setPaused(true);yaw+=e.key==='ArrowLeft'?-.13:.13;render();
  });
  render();restart();
})();
