// Coordinates use a vertical y-axis pointing down. Every face carries its own pigment.
const cosmosModels = (() => {
  const tau = 2*Math.PI;
  const sin=Math.sin, cos=Math.cos;
  const polar=(r,y,a)=>[r*cos(a),y,r*sin(a)];
  const add=(a,b)=>a.map((v,i)=>v+b[i]);
  const sub=(a,b)=>a.map((v,i)=>v-b[i]);
  const scale=(p,s)=>p.map(v=>v*s);
  const mix=(a,b,t)=>add(a,scale(sub(b,a),t));
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=p=>scale(p,1/(Math.hypot(...p)||1));
  function seeded(s){return ()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);}
  function studio(){
    const f=[];
    function face(v,fill,stroke=fill,width=.35){f.push({v,fill,stroke,width});}
    // A tapered hexagonal branch, spindle or post in any orientation.
    function rod(a,b,r,s,palette,n=5){
      const axis=norm(sub(b,a)),u=norm(cross(axis,Math.abs(axis[1])>.85?[1,0,0]:[0,1,0])),v=cross(axis,u);
      const offset=i=>add(scale(u,cos(tau*i/n)),scale(v,sin(tau*i/n)));
      for(let i=0;i<n;i++){
        const p=offset(i),q=offset(i+1);
        face([add(a,scale(p,r)),add(a,scale(q,r)),add(b,scale(q,s)),add(b,scale(p,s))],palette[i%palette.length]);
      }
    }
    function jewel(c,rx,ry,rz,palette,n=7){
      const rim=Array.from({length:n},(_,i)=>add(c,[rx*cos(tau*i/n),0,rz*sin(tau*i/n)]));
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        face([add(c,[0,-ry,0]),rim[i],rim[j]],palette[i%palette.length]);
        face([rim[i],add(c,[0,ry,0]),rim[j]],palette[(i+2)%palette.length]);
      }
    }
    return {f,face,rod,jewel};
  }
  const bronze=['#956735','#e0b56b','#fce0a0','#ac7948','#79523b','#c79e60'];
  const moon=['#e9d6bd','#fff1d6','#cbb897','#a79584'];
  function orbit(){
    const {f,face,rod,jewel}=studio();
    rod([0,186,0],[0,182,0],39,40,bronze,16);
    rod([0,182,0],[0,171,0],40,21,bronze,16);
    rod([0,171,0],[0,158,0],21,10,bronze,12);
    rod([0,158,0],[0,-176,0],6,2.1,bronze,8);
    const planets=[['#cd6f43','#f08b54','#f6b278','#ba563c'],['#42899a','#85c4bd','#c4e7db','#366674'],['#99648d','#d792ac','#e6b8bd','#825779']];
    for(let k=0;k<8;k++){
      const r=18+15.3*k,h=-154+41*k,a=k*2.12;
      function track(t,w=0){
        const rad=r+w;
        return [rad*cos(t),h+rad*(.16+.13*(k%2))*sin(t-a),rad*sin(t)];
      }
      // Gilded orbital bands with a narrow illuminated bevel on top.
      for(let j=0;j<40;j++){
        const t=tau*j/40,n=tau*(j+1)/40;
        const c=bronze[Math.floor((1+sin(t+.6))*2.4)];
        face([track(t,-1.85),track(t,1.25),track(n,1.25),track(n,-1.85)],'#efcb89');
        face([track(t,1),add(track(t,1),[0,2,0]),add(track(n,1),[0,2,0]),track(n,1)],c);
      }
      for(let j=0;j<2;j++)rod([0,h,0],track(a+Math.PI*j),1.1,.8,bronze,4);
      // A raised planetary axis, equator and polar caps give each globe a real surface.
      const at=track(a+.8),pr=6.5+k*.69,pal=planets[k%3],rings=[];
      for(let j=0;j<=6;j++){
        const lat=-Math.PI/2+j*Math.PI/6;
        rings.push(Array.from({length:12},(_,i)=>add(at,polar(pr*cos(lat),pr*sin(lat),tau*i/12))));
      }
      for(let j=0;j<6;j++)for(let i=0;i<12;i++){
        const n=(i+1)%12;
        const light=Math.max(0,Math.min(3,Math.round(1.2+sin(i*tau/12)*.9+(j===2?.9:0))));
        face([rings[j][i],rings[j][n],rings[j+1][n],rings[j+1][i]],pal[light]);
      }
      jewel(track(a+3.58),3.1,3.1,3.1,moon);
    }
    jewel([0,-181,0],11,15,11,bronze,9);
    return f;
  }
  function aurora(){
    const {f,face,jewel}=studio(),rand=seeded(617);
    const cols=['#256d7b','#277e83','#35a190','#5dc6a2','#8ae0b1','#b4f0c5','#7dcaaf','#569f9f','#487686','#626d98','#9b87b3'];
    // Each closed curtain has an undulating lower fringe and pleated, uneven hem.
    for(let k=0;k<6;k++){
      const r=21+19.1*k,b=-127+k*53.6;
      const phase=k*1.07,n=54;
      function curtain(i,v){
        const a=tau*i/n;
        const wave=sin(5*a+phase)+.34*sin(9*a-phase);
        const radius=r*(.43+.57*v)*(1+.11*wave)+2.8*sin(3*a+2*v+phase);
        return polar(radius,b-54+64*v + (5+k*.8)*sin(3*a+phase+1.7*v)+v*9*sin(5*a+phase),a+.34*(1-v));
      }
      for(let i=0;i<n;i++){
        const a=tau*(i+.5)/n;
        for(let j=0;j<4;j++){
          const color=Math.round(4+.3*j+3.7*sin(5*a+phase)+1.7*cos(2*a-phase));
          face([curtain(i,j/4),curtain(i+1,j/4),curtain(i+1,(j+1)/4),curtain(i,(j+1)/4)],cols[Math.max(0,Math.min(10,color))]);
        }
        if(i%3!==0)face([curtain(i,.982),curtain(i+1,.982),curtain(i+1,1),curtain(i,1)],i%4===0?'#d5f8d9':'#a2eac9');
      }
    }
    jewel([0,-189,0],4.5,10,4.5,['#e9fbd5','#bceada','#97bdcf']);
    for(let i=0;i<24;i++){
      const v=rand(),a=rand()*tau,p=polar(14+v*117+5*rand(),-161+v*321,a);
      jewel(p,.65+rand()*.8,1.9,1,['#d3f4ce','#96c9c4','#a6a4cc'],4);
    }
    return f;
  }
  function ocean(){
    const {f,rod,jewel}=studio(),rand=seeded(1818);
    const red=['#dc6454','#f68e77','#ffb497','#cd5f56','#ab535b'];
    const pink=['#ed9782','#ffc6ad','#ffdbc2','#e89083'];
    const shell=['#f9e9d1','#ffe1c9','#e0aaa2','#d29aa1'];
    function bough(p,heading,reach,lift,r,depth){
      const bend=(rand()-.5)*.6;
      const elbow=add(p,polar(reach*.55,-lift*.29,heading));
      const end=add(elbow,polar(reach*.47,-lift*.71,heading+bend));
      rod(p,elbow,r,r*.78,red,4);
      rod(elbow,end,r*.78,Math.max(.9,r*.48),depth?red:pink,4);
      if(depth){
        bough(elbow,heading-.65-rand()*.35,reach*.52,lift*.81,r*.62,depth-1);
        bough(end,heading+.44+rand()*.53,reach*.37,lift*.70,r*.50,depth-1);
      }else jewel(end,1.8,2.8,1.8,shell,3);
    }
    const root=[0,177,0];
    jewel([0,181,0],34,7,28,['#908581','#b9a59b','#c3b7ac','#877a7b'],9);
    for(let j=0;j<7;j++){
      const a=tau*j/7;
      rod(polar(24,180,a),root,3,9,red);
    }
    let last=root;
    for(let k=0;k<11;k++){
      const y=147-30.3*k,c=[5*sin(k*.65),y,3*cos(k*.71)];
      rod(last,c,9.2-k*.71,8.6-k*.71,red,6);
      for(let j=0;j<3;j++){
        const a=k*2.41+j*tau/3;
        bough(c,a,(75-k*6.5)*(.90+.12*rand()),(40-k*2.3)*(.9+.15*rand()),5.4-k*.33,k<4?2:1);
      }
      last=c;
    }
    const tip=[-2,-190,0];
    rod(last,tip,2.2,.8,pink);
    jewel(tip,3,4,3,shell,6);
    return f;
  }
  function comet(){
    const {f,face,rod,jewel}=studio(),rand=seeded(1065);
    const silver=['#687f98','#96acc1','#d2e2e9','#f3f9f7','#a4bacb'];
    rod([0,180,0],[0,-174,0],3.8,.9,silver,5);
    // A bundle of pointed, bevelled blades streams back from each bright comet head.
    for(let k=0;k<9;k++){
      const n=6+Math.floor(k*.48),r=13+14.5*k,h=-163+k*39;
      for(let j=0;j<n;j++){
        const a=k*1.67+j*tau/n+(rand()-.5)*.12, sway=.45+.28*rand();
        function wind(t,w=0){
          const ang=a+sway*t*t;
          return add(polar(r*(.12+.88*t),h+34*t-22*t*t+7*sin(Math.PI*t),ang),[-sin(ang)*w,0,cos(ang)*w]);
        }
        const p=wind(0),m=wind(.52,0),b=wind(.80,0),q=wind(1);
        const w=4.8+k*.61,l=add(wind(.52,-w),[0,w*.68,0]),u=add(wind(.52,w),[0,-w*.5,0]);
        const ridge=add(m,[0,-5.4,0]);
        face([p,l,ridge],silver[0]);face([p,ridge,u],silver[2]);
        face([ridge,l,b],silver[1]);face([ridge,b,u],silver[3]);
        face([l,q,b],silver[2]);face([u,b,q],silver[1]);
        for(let t=0;t<2;t++){
          const s=t===0 ? 1:-1, start=wind(.28,s*1.2),mid=wind(.72,s*(w+1.1)),end=add(q,[s*.5,s*1.2,s*1.1]);
          face([start,add(mid,[0,-1.2,0]),end,mid],silver[t===0?2:0]);
        }
        jewel(q,1.2+rand()*1.1,2+rand()*2,1.6,silver,4);
      }
    }
    for(let i=0;i<100;i++){
      const t=rand(),p=polar((12+116*t)*(.74+.32*rand()),-155+326*t,rand()*tau);
      const r=.48+rand()*.8;jewel(p,r,r*1.7,r,silver,3);
    }
    jewel([0,-179,0],8,17,8,silver,6);
    return f;
  }
  function quartz(){
    const {f,face,jewel}=studio(),rand=seeded(364);
    const palettes=[
      ['#754d97','#9a6bb7','#bb8cd0','#d7ace7','#976ab3','#5d407f'],
      ['#615a9a','#8074b7','#ac9cda','#ccc3ef','#8e83bd','#5b5082'],
      ['#8a5088','#a969a3','#c992c0','#edd1dc','#a575ad','#694779']
    ];
    // Natural oblique terminations create uneven edges along the prism caps.
    function spire(start,lean,length,r,pal){
      const sides=6,angle=rand()*tau,nose=add(start,[lean[0],-length,lean[1]]);
      const lower=[],girdle=[];
      for(let j=0;j<sides;j++){
        const a=angle+j*tau/sides;
        lower.push(add(start,polar(r*.72,0,a)));
        girdle.push(add(mix(start,nose,.78),polar(r*(.91+.10*rand()),r*.57*sin(a-angle),a)));
      }
      for(let j=0;j<sides;j++){
        const k=(j+1)%sides;
        face([lower[j],lower[k],girdle[k],girdle[j]],pal[j]);
        face([girdle[j],girdle[k],nose],pal[(j+2)%6]);
        if(j===2 || j===3){
          const lo=mix(lower[j],girdle[j],.18),hi=mix(lower[j],girdle[j],.89);
          face([lo,hi,mix(hi,mix(lower[k],girdle[k],.89),.075)],'#e9d8f4');
        }
      }
    }
    jewel([0,176,0],78,11,66,['#434255','#5c5068','#70637f','#4c425d','#74687a'],12);
    for(let k=0;k<7;k++){
      const r=112-k*15.2,y=157-k*46.5,n=13-k;
      for(let j=0;j<n;j++){
        const a=j*tau/n+k*.78;
        const p=polar(r*(.68+.26*rand()),y+rand()*10,a);
        const leaning=(13+rand()*12)*(1-k*.09),len=48+rand()*24-k*.9;
        spire(p,[cos(a)*leaning,sin(a)*leaning],len,11.2+rand()*7.6-k*.7,palettes[(j+2*k)%3]);
      }
    }
    spire([0,-122,0],[1,-1],74,13,palettes[0]);
    return f;
  }
  return {orbit,aurora,ocean,comet,quartz};
})();
