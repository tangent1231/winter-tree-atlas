// Five small constructions for the atelier. One model unit is one millimetre.
const atelierModels = (() => {
  const tau = Math.PI * 2;
  const gold = ['#9d6637','#dbad61','#f2d18b','#b48346','#d4a55b'];
  const walnut = ['#744433','#a36849','#875539','#bc865e'];
  const mix = (p,q,t) => p.map((x,i)=>x+(q[i]-x)*t);
  function local(a,r,y,w=0) {
    return [r*Math.cos(a)-w*Math.sin(a),y,r*Math.sin(a)+w*Math.cos(a)];
  }
  function kit() {
    const faces=[];
    function add(v,fill,stroke,width=0) {faces.push({v,fill,stroke:stroke||fill,width});}
    function shell(y1,r1,y2,r2,n,colors,phase=0) {
      for(let i=0;i<n;i++) {
        const a=phase+i*tau/n,b=a+tau/n;
        add([local(a,r1,y1),local(b,r1,y1),local(b,r2,y2),local(a,r2,y2)],colors[i%colors.length],null,.25);
      }
    }
    function bead(y,rx,ry,colors,n=8) {
      const profile=[[-1,.03],[-.58,.82],[0,1],[.58,.82],[1,.03]];
      profile.slice(1).forEach(([h,r],i)=>shell(y+profile[i][0]*ry,rx*profile[i][1],y+h*ry,rx*r,n,colors));
    }
    function strand(p,q,width,color) {
      const d=q.map((x,i)=>x-p[i]);
      const n=Math.hypot(d[0],d[2]);
      const v=n>0.01?[-d[2]/n,0,d[0]/n]:[1,0,0];
      const side=(a,s)=>a.map((x,i)=>x+s*v[i]*width*.5);
      add([side(p,1),side(q,1),side(q,-1),side(p,-1)],color,color,.3);
    }
    function pedestal(colors,wide=29) {
      shell(179,wide*.72,185,wide,10,colors);
      shell(185,wide,189,wide,10,colors);
      shell(149,wide*.86,179,wide*.67,10,colors);
      shell(146,wide*.94,149,wide*.9,10,gold);
    }
    return {faces,add,shell,bead,strand,pedestal};
  }

  function fan() {
    const k=kit();
    k.pedestal(walnut,30);
    k.shell(-152,1.8,148,6,9,walnut);
    const shades=['#8d213a','#b33446','#cb4651','#a92c42','#d55054','#b93846'];
    // Every paper sector has its own wooden pivot and a partially exposed rib.
    [[84,130,81,8],[40,107,76,7],[-7,86,66,7],[-49,66,58,6],[-89,45,51,5],[-125,23,41,4]].forEach(([cy,R,H,n],tier)=>{
      for(let j=0;j<n;j++) {
        const a=tau*j/n+tier*.52;
        const root=Math.max(3,R*.36), half=R*Math.sin(Math.PI/n)*1.13;
        const origin=local(a,root,cy+H*.73);
        const P=(i,t,bias=0)=>{
          const q=i/12*2-1, angle=q*1.16;
          return local(a,root+t*((R-root)*(.79+.21*Math.cos(angle))+(i%2?1:-1)*R*.027)+bias,
            origin[1]-t*H*(.48+.54*Math.cos(angle)), t*half*Math.sin(angle));
        };
        for(let i=0;i<12;i++) {
          const paper=shades[(i%2===0?1:0)+(j+tier)%3];
          k.add([P(i,.22),P(i+1,.22),P(i+1,1),P(i,1)],paper,null,.34);
          k.add([P(i,.91,.3),P(i+1,.91,.3),P(i+1,.928,.3),P(i,.928,.3)],'#f2ca82',null,.25);
          k.add([P(i,.988,.3),P(i+1,.988,.3),P(i+1,1,.3),P(i,1,.3)],'#dfaa62',null,.3);
          if(i%2===0) k.strand(origin,P(i,.78,.72),.9,'#d8a86a');
        }
        k.strand(origin,P(12,.81,.8),1.15,'#e7b775');
        k.strand(origin,local(a,root+1,origin[1]+7),1.15,'#deb76c');
      }
    });
    k.bead(-161,5,7,gold); k.bead(-171,7,8,['#ce4549','#a72a42','#dc6254']);k.shell(-197,.15,-177,3.5,7,gold);
    return k.faces;
  }

  function quill() {
    const k=kit();
    const jade=['#32675d','#548c75','#709b7e','#376d64'];
    k.pedestal(jade,25);k.shell(-169,1.4,147,4,8,gold);
    function feather(a,root,y,R,H,W,tint) {
      // The vane rolls away from its shaft, producing a shallow concave eye.
      const at=(t,w=0,lift=0)=>local(a,root+(R-root)*Math.pow(t,.91)-Math.abs(w)*.20+lift,y-H*t,w);
      const span=t=>W*Math.pow(Math.sin(Math.PI*Math.pow(t,1.39)),.79);
      const flank=['#176862','#247f78','#328f81','#237a70'];
      for(let i=0;i<8;i++) {
        const u=i/8,v=(i+1)/8;
        for(const side of [-1,1]) {
          const l=side*span(u),m=side*span(v);
          k.add([at(u),at(u,l),at(v,m),at(v)],side===1?flank[tint%4]:['#245750','#2e665a','#3d7662'][tint%3],null,.22);
          if(i>0 && i<7)k.strand(at(u,0,.8),at(Math.min(.99,v+.041),m,1),.73,side===1?'#a0b488':'#77a488');
        }
      }
      k.strand(at(.04,0,1),at(.97,0,2),.8,'#dcc387');
      function eye(t,dt,dw,depth,color) {
        const v=[];
        for(let j=0;j<16;j++) {
          const b=tau*j/16;
          v.push(at(t+dt*Math.sin(b),dw*Math.cos(b)*(1+.17*Math.sin(b)),depth));
        }
        k.add(v,color,color,.3);
      }
      eye(.713,.18,W*.67,3.4,'#bf9b53');eye(.727,.146,W*.55,4.4,'#56a99d');
      eye(.733,.098,W*.38,5.3,'#204577');eye(.749,.059,W*.23,6.2,'#172d52');
    }
    [[140,120,100,20,10],[91,99,92,18,9],[43,82,85,16,9],[-4,65,79,15,8],[-48,48,72,12,7],[-87,31,69,10,5]].forEach(([y,r,h,w,n],t)=>{
      for(let j=0;j<n;j++)feather(j*tau/n+t*.39,4+t*.25,y,r,h,w,(t+j)%4);
    });
    for(let j=0;j<3;j++)feather(j*tau/3+.31,1,-124,9,68,7,j);
    return k.faces;
  }

  function lantern() {
    const k=kit();
    const eave=['#2b5350','#3d6960','#416f66','#294d4a','#4b796c'];
    const silk=['#e48248','#ed9c54','#df7843','#f1b364','#cd633e','#e9904c'];
    const red=['#a83b36','#c74d3d','#d66248','#ac3939'];
    k.pedestal(red,25);k.shell(-168,2,149,5,8,gold);
    // Geared eaves carry individual hanging tassels at their tips.
    [[71,118,70,8],[8,95,66,8],[-47,69,58,8],[-95,47,49,8],[-131,28,39,8]].forEach(([y,R,H,n],tier)=>{
      const phase=.22+tier*.19;
      const roofTop=y-H*.34, rim=y-H*.11;
      for(let j=0;j<n;j++) {
        const a=phase+j*tau/n,b=a+tau/n,c=(a+b)/2;
        const crown=local(a,R*.31,roofTop-8);
        const e1=local(a,R,rim-8),e2=local(b,R,rim-8), mid=local(c,R*.83,rim+1);
        k.add([crown,local(b,R*.31,roofTop-8),mid],eave[(j+1)%5],null,.34);
        k.add([crown,e1,mid],eave[j%5],null,.34);
        k.add([local(b,R*.31,roofTop-8),mid,e2],eave[(j+2)%5],null,.34);
        k.strand(e1,mid,1.45,'#dbad67');k.strand(mid,e2,1.45,'#ecc586');
        const root=local(a,R*.98,rim-7);
        k.strand(root,local(a,R*.98,rim+6),.95,'#dda765');
        const T=(dy,w)=>local(a,R*.98,rim+dy,w);
        k.add([T(5,0),T(9,2),T(17,2.3),T(15,0),T(17,-2.3),T(9,-2)],'#c4483e','#c4483e',.4);
      }
      const profile=[[-.12,.55],[0,.76],[.22,.78],[.48,.68],[.63,.48]];
      for(let p=1;p<profile.length;p++){
        const [hy,rr]=profile[p-1],[hy2,rr2]=profile[p];
        k.shell(y+hy*H,R*rr,y+hy2*H,R*rr2,n,silk,phase);
        for(let j=0;j<n;j++) {
          const a=phase+j*tau/n;
          k.strand(local(a,R*rr+.8,y+hy*H),local(a,R*rr2+.8,y+hy2*H),1.7,'#945234');
        }
      }
      // Painted lozenges sit on the silk between each pair of structural ribs.
      for(let j=0;j<n;j++) {
        const a=phase+(j+.5)*tau/n, c=Math.cos(Math.PI/n);
        const ornament=(h,w,d)=>local(a,R*.77*c+d,y+h*H,w*R*.11);
        const corners=[ornament(.00,0,1.5),ornament(.19,1,2.7),ornament(.4,0,1.5),ornament(.19,-1,2.7)];
        for(let i=0;i<4;i++)k.strand(corners[i],corners[(i+1)%4],1.2,'#be683e');
        k.add([ornament(.11,0,3),ornament(.19,.41,3),ornament(.27,0,3),ornament(.19,-.41,3)],'#ffe2a0');
      }
      for(const [hy,rr] of [[-.10,.57],[.48,.685],[.62,.50]])k.shell(y+hy*H,R*rr,y+hy*H+2.5,R*rr,n,gold,phase);
      k.shell(y+.65*H,R*.47,y+.71*H,R*.32,n,red,phase);
    });
    k.bead(-159,8,10,gold);k.bead(-174,5.5,7,red);k.shell(-195,.2,-180,3,6,gold);
    return k.faces;
  }

  function lace() {
    const k=kit();
    const pearl=['#f0ead7','#dbdfd3','#fff6e1','#ced8d0'];
    k.pedestal(['#adbbc0','#e7e8de','#ced4c8'],24);
    k.shell(-175,1.3,149,3.6,8,pearl);
    // Branches are linked diamond and petal outlines cut from narrow paper strips.
    [[113,127,8],[76,108,8],[39,92,7],[3,76,7],[-32,64,6],[-64,52,6],[-93,39,6],[-119,27,6],[-142,16,5]].forEach(([y,R,n],tier)=>{
      const phase=.31+tier*.33;
      const at=(a,t,w=0)=>local(a,R*t,y-18+Math.sin(t*Math.PI*.85)*R*.21+t*R*.13,w);
      for(let j=0;j<n;j++) {
        const a=phase+j*tau/n, next=a+tau/n;
        const col=pearl[(tier+j)%4];
        k.strand(at(a,0),at(a,.5),2.2,col);k.strand(at(a,.5),at(a,1),1.65,col);
        for(const t of [.24,.49,.7]) {
          const w=R*(1-t)*.36;
          for (const sign of [-1,1]) {
            const p=at(a,t),q=at(a,t+.075,w*sign),s=at(a,t+.24,w*sign*.60),u=at(a,t+.12,w*sign*.30);
            k.strand(p,q,1.3,col);k.strand(q,s,1.25,col);
            k.strand(s,u,1.3,col);k.strand(u,p,1.3,col);
          }
        }
        const p=at(a,.76),q=at(next,.76),m=mix(p,q,.5);
        m[1]+=R*.125;
        k.strand(p,m,1.15,col);k.strand(m,q,1.15,col);
        // A pearl-like round picot on each tip.
        const v=at(a,1);const rad=R*.019+1.1;
        k.add(Array.from({length:8},(_,i)=>local(a,R,v[1]+rad*Math.sin(tau*i/8),rad*Math.cos(tau*i/8))),col);
      }
    });
    // Upright six-point snow crystal.
    for(let j=0;j<6;j++) {
      const a=tau*j/6+Math.PI*.5;
      const at=(r,w=0)=>[r*Math.cos(a)-w*Math.sin(a),-172+r*Math.sin(a)+w*Math.cos(a),w*.16];
      k.strand(at(0),at(22),1.6,'#f3ecdb');
      for(const t of [8,14])for(const s of [-1,1])k.strand(at(t),at(t+4.5,s*4),1.1,'#f3ecdb');
    }
    return k.faces;
  }

  function mosaic() {
    const k=kit();
    const cobalt=['#244469','#2c5775','#215071','#396885'];
    const tile=['#4b969e','#e1cf9c','#346481','#b26d42','#80aa9e','#3b8190','#d1a16a'];
    k.pedestal(cobalt,29);k.shell(-152,2.4,148,5.5,8,['#2b656c','#45828a','#346b72']);
    // Offset ranks of glazed tiles follow each twist in the ceramic boughs.
    [[103,128,8],[54,110,8],[7,89,7],[-37,68,7],[-78,50,6],[-113,33,5]].forEach(([y,R,n],tier)=>{
      for(let j=0;j<n;j++) {
        const a=tau*j/n+tier*.50;
        const at=(t,u,lift=0)=>{
          const angle=a+t*.45;
          const width=R*(.054+.23*Math.sin(Math.PI*t)**.7);
          return local(angle,R*(.055+.945*t),y-36+52*t+14*Math.sin(Math.PI*t)-4*(1-Math.abs(u))-lift,u*width);
        };
        for(let i=0;i<6;i++) {
          const s=i/6,t=(i+1)/6;
          k.add([at(s,-1),at(s,1),at(t,1),at(t,-1)],'#cfbf9e',null,.45);
          for(let lane=0;lane<3;lane++){
            const l=-1+lane*2/3+.035,r=l+2/3-.07;
            const v=[at(s+.008,l,.65),at(s+.008,r,.65),at(t-.008,r,.65),at(t-.008,l,.65)];
            const color=tile[(j*2+tier+lane+i*2)%tile.length];
            k.add(v,color,null,.16);
            if((i+lane+j)%4===0) {
              const m=(s+t)/2,c=(r+l)/2;
              k.add([at(m-.047,c,1.1),at(m,c+.20,1.1),at(m+.047,c,1.1),at(m,c-.20,1.1)],color==='#e1cf9c'?'#346481':'#f0d9aa');
            }
          }
        }
      }
    });
    // A faceted blue ceramic spire with a gilded point.
    k.shell(-153,5,-141,4,6,gold);k.bead(-163,10,13,cobalt,6);k.shell(-194,.3,-172,5,6,gold);
    return k.faces;
  }
  return {fan,quill,lantern,lace,mosaic};
})();
