// All geometry lives in world space, including the crystal and blossom crowns.
const pineVariants = (() => {
  const tau = 2 * Math.PI;
  function seeded(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const polar = (radius, y, angle) => [radius * Math.cos(angle), y, radius * Math.sin(angle)];
  const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);

  function iceTree() {
    const random = seeded(198712);
    const points = [], lines = [], facets = [];
    function pin(p, size, kind) { points.push([...p, size, kind, random() * tau]); }
    function edge(a, b, alpha) {
      lines.push([a, b, alpha]);
      const count = Math.ceil(Math.hypot(...a.map((v,i) => v-b[i])) / 3.8);
      for (let j = 1; j < count; j++) {
        const p = mix(a,b,(j-.18+.36*random())/count);
        pin(p,.30+.62*random(), random() < .18 ? 1 : 0);
      }
    }
    // Offset the shoulder, girdle and tips of each cut to form slanting facets.
    for (let tier=0; tier<5; tier++) {
      const n = 6 + Math.floor(tier/2), base = 131 + 68*tier;
      const radius = 30 + 28*tier, height = 69 + tier*9;
      const phase = tier * .43;
      const shoulders=[], girdle=[], tips=[];
      for (let j=0; j<n; j++) {
        const a = phase + j*tau/n;
        shoulders.push(polar(radius*.23,base-height+4*Math.sin(a),a+.18));
        girdle.push(polar(radius*.67,base-height*.37+5*Math.cos(2*a),a+tau/(2*n)));
        tips.push(polar(radius*(.93+.07*Math.sin(3*a+.7)),base+7*Math.sin(2*a),a));
      }
      for(let j=0; j<n; j++){
        const k=(j+1)%n;
        facets.push([shoulders[j],shoulders[k],girdle[j]], [girdle[j],tips[j],tips[k]]);
        edge(shoulders[j],shoulders[k],.33);
        edge(shoulders[j],girdle[j],.74);
        edge(shoulders[k],girdle[j],.36);
        edge(girdle[j],tips[j],.82);
        edge(girdle[j],tips[k],.7);
        edge(tips[j],tips[k],.56);
        pin(girdle[j],1.3,2);
        pin(tips[j],j%3===0 ? 1.35 : 1.05,j%3===0 ? 3 : 2);
        // Loose ice dust drifts across the planes while edges stay sharply cut.
        for(let m=0;m<19;m++){
          const u=random(),v=random();
          pin(mix(mix(tips[j],tips[k],u),girdle[j],v*v),.35+random()*.7,0);
        }
      }
    }
    const apex=[0,28,0], foot=[0,69,0];
    const rim=Array.from({length:6},(_,i)=>polar(10,51,tau*i/6));
    rim.forEach((p,i)=>{
      edge(apex,p,.97);edge(p,foot,.82);edge(p,rim[(i+1)%6],.88);
      pin(p,1.15,2);
    });
    pin(apex,1.6,3);pin(foot,1.1,3);
    return {points,lines,facets};
  }

  function bloomTree(){
    const random=seeded(81588);
    const points=[],lines=[];
    function bead(p,size,kind){points.push([...p,size,kind,random()*tau]);}
    function spray(p,spread,flowerSize) {
      const twist=random()*tau;
      for(let m=0;m<5;m++){
        const a=twist+m*tau/5;
        const bud=[p[0]+spread*Math.cos(a),p[1]+spread*.53*Math.sin(a),p[2]+spread*Math.sin(a)];
        bead(bud,.58+random()*.66,1);
      }
      bead(p,flowerSize,2);
    }
    // An illuminated trunk joins the boughs, tapering towards the crown.
    for(let strand=0;strand<5;strand++){
      let old=[0,48,0];
      for(let step=1;step<52;step++){
        const t=step/51, a=strand*tau/5+2*t;
        const p=polar(3.4*t,48+364*t,a);
        lines.push([old,p,.63]);old=p;
      }
    }
    // Each branch bows down near the trunk, then lifts its flower-covered tip.
    for(let tier=0;tier<9;tier++){
      const base=78+tier*37.4, radius=12+tier*15.6;
      const n=5+Math.floor(tier*.75);
      for(let j=0;j<n;j++){
        const a=tier*2.39996+j*tau/n + (random()-.5)*.15;
        const length=radius*(.89+random()*.11), sway=(random()-.5)*.58;
        function branch(t){
          const ang=a+sway*t;
          return polar(length*t,base+(10+tier*2)*Math.sin(Math.PI*t*.86)-5*t,ang);
        }
        let old=branch(0);
        for(let s=1;s<=8;s++){
          const t=s/8,p=branch(t);
          lines.push([old,p,.20+.20*(1-t)]);old=p;
          if(s<3)continue;
          const side=s%2===0 ? 1 : -1;
          const offset=(2+tier*.65)*(1.55-t*.76);
          const tip=[p[0]+Math.cos(a+side*1.25)*offset,p[1]-4.5-random()*6,p[2]+Math.sin(a+side*1.25)*offset];
          lines.push([p,tip,.29]);
          for(let k=0;k<6;k++){
            const u=random()*tau,d=random()*(3+tier*.48);
            bead([tip[0]+Math.cos(u)*d,tip[1]+(random()-.5)*7,tip[2]+Math.sin(u)*d],.48+random()*.68,0);
          }
          if(s===8 || (s>3 && random()<.35))spray(tip,2.1+tier*.27,1.05+.65*random()+.035*tier);
          else bead(tip,.74+.30*random(),1);
        }
      }
    }
    // A breeze has loosened petals on one side of the canopy.
    for(let i=0;i<64;i++){
      const height=random(), reach=random(), direction=.36+(random()-.5)*1.16;
      const radius=19+119*height+(8+35*reach);
      const position=polar(radius,88+314*height+16*reach,direction);
      bead(position,.46+.56*random(),i%5===0 ? 2 : 1);
    }
    // Petals open around a rising stem, like the last blossom on a flowering bough.
    lines.push([[0,81,0],[0,46,0],.64]);
    for(let j=0;j<7;j++){
      const a=j*tau/7;
      const inner=polar(4,53,a), outer=polar(10.2,43+2*Math.cos(a),a);
      lines.push([inner,outer,.43]);
      spray(outer,2.5,2.05);
    }
    spray([0,44,0],4.5,2.6);
    bead([0,39,0],1.25,3);
    return {points,lines};
  }
  return {ice:iceTree(),bloom:bloomTree()};
})();
