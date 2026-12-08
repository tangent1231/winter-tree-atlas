// Model space is shared by the gallery camera. Each recipe builds its own mesh.
const pantryModels = (() => {
  const tau = Math.PI * 2;
  const polar = (r, y, a) => [r * Math.cos(a), y, r * Math.sin(a)];
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const add = (out, v, fill) => out.push({v, fill});
  function shade(color, f) {
    return '#' + [1,3,5].map(i => Math.min(255, Math.round(parseInt(color.slice(i,i+2),16)*f)).toString(16).padStart(2,'0')).join('');
  }
  function basis(center, angle, inclination) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const u = Math.cos(inclination), v = Math.sin(inclination);
    return (x,h,z) => [
      center[0] - s*x + c*(v*h + u*z),
      center[1] - u*h + v*z,
      center[2] + c*x + s*(v*h + u*z)
    ];
  }
  // A revolved profile uses the component's own local axis.
  function lathe(out, place, profile, n) {
    const ring = ([r,h,,wobble = 0]) => Array.from({length:n}, (_,i) => {
      const a = tau*i/n, variance = (i%2 ? -1 : 1)*wobble;
      return place((r+variance)*Math.cos(a), h, (r+variance)*Math.sin(a));
    });
    let lower = ring(profile[0]);
    for (const row of profile.slice(1)) {
      const upper = ring(row);
      lower.forEach((p,i) => {
        const j = (i+1)%n;
        add(out,[p,lower[j],upper[j],upper[i]],shade(row[2],.95+.055*Math.cos(tau*i/n+.6)));
      });
      lower = upper;
    }
    add(out,lower,profile.at(-1)[2]);
  }
  function goldStar(out, y, r) {
    const points = Array.from({length:10},(_,i) => {
      const a = tau*i/10-Math.PI/2;
      return [(i%2?.45:1)*r*Math.cos(a),y+(i%2?.45:1)*r*Math.sin(a),0];
    });
    points.forEach((p,i) => {
      for (const side of [-1,1]) add(out,[p,points[(i+1)%10],[0,y,side*r*.31]],i%2?'#b88342':'#fbd68a');
    });
  }
  function macaron() {
    const out = [], pastels = ['#c4d6a1','#ffa7ab','#f1c482','#d3a9ce','#a3d3d0'];
    const counts = [8,7,6,5,4,3,1];
    counts.forEach((count,k) => {
      const rr = 35-1.65*k;
      for(let j=0;j<count;j++) {
        const a=tau*j/count+k*.49, color=pastels[(j+2*k)%pastels.length];
        const center=polar(count===1?0:101-k*15.3,150-k*49,a);
        const disk=basis(center,a,count===1?.25:.84+.12*Math.sin(a));
        const shell = [
          [.65,-.51],[.89,-.43],[1,-.24],[.97,-.12],[.85,-.105],
          [.89,.12],[.98,.14],[1,.26],[.90,.43],[.66,.52]
        ];
        const materials=[color,color,color,shade(color,.87),shade(color,.80),'#fff1d9',shade(color,.86),color,color,shade(color,1.06)];
        lathe(out,disk,shell.map(([r,h],i)=>[r*rr,h*rr,materials[i],i===3||i===6?rr*.035:0]),8);
      }
    });
    lathe(out,basis([0,-166,0],0,0),[[2.2,-14,'#d6a458'],[2.2,14,'#d6a458']],6);
    goldStar(out,-185,15);
    return out;
  }
  function citrus() {
    const out=[];
    const flesh=['#ef9239','#ffa54a','#e27a29','#f3a449','#e78b32'];
    function slice(center, a, r, k) {
      const pose=basis(center,a,1.12+.18*Math.sin(a+k));
      const at=(radius,theta,h)=>pose(radius*Math.cos(theta),h,radius*Math.sin(theta));
      const n=14;
      for(let i=0;i<n;i++) {
        const t=tau*i/n, u=tau*(i+1)/n, m=(t+u)/2, inset=.014;
        add(out,[at(r,t,-2.5),at(r,u,-2.5),at(r,u,2.5),at(r,t,2.5)],shade('#b66123',.91+.09*Math.cos(t)));
        for (const side of [-1,1]) {
          const h=2.55*side;
          add(out,[at(r,t,h),at(r,u,h),at(r*.855,u,h),at(r*.855,t,h)],i%2?'#ffcd75':'#f9bd66');
          add(out,[at(r*.855,t,h),at(r*.855,u,h),at(r*.12,m,h)],'#ffe1a1');
          add(out,[at(r*.82,t+inset,h*1.04),at(r*.83,u-inset,h*1.04),at(r*.13,m,h*1.04)],flesh[(i+k)%5]);
        }
      }
      const inner=Array.from({length:8},(_,i)=>at(r*.16,tau*i/8,2.9));
      add(out,inner,'#ffdf9c');
    }
    [6,5,5,4,3,1].forEach((n,k)=>{
      for(let j=0;j<n;j++) {
        const a=tau*j/n + k*.43;
        slice(polar(n===1?0:91-k*16,147-60*k,a),a,45-k*2.4,k+j);
      }
    });
    // A star anise pod in profile, with split woody follicles and glinting seeds.
    for(let i=0;i<8;i++) {
      const a=tau*i/8, pt=(r,d,z)=>[r*Math.cos(a)-d*Math.sin(a),-178+r*Math.sin(a)+d*Math.cos(a),z];
      const tip=pt(22,0,1), base=pt(2,0,0), left=pt(12,5,0), right=pt(12,-5,0);
      for(const dir of [-1,1]) {
        const seam=pt(12,0,5*dir);
        add(out,[base,left,tip,seam],'#8f5126'); add(out,[base,right,tip,seam],'#61351c');
        add(out,[pt(7,0,4*dir),pt(12,1.7,5.6*dir),pt(16,0,4*dir),pt(12,-1.7,5.6*dir)],'#c58944');
      }
    }
    return out;
  }
  function strawberry() {
    const out=[];
    [7,6,5,4,3,2,1].forEach((n,k)=>{
      const r=36-k*1.4;
      for(let j=0;j<n;j++) {
        const a=tau*j/n + k*.49, p=polar(n===1?0:97-15.2*k,143-48*k,a);
        const berry=basis(p,a,.31+.17*Math.sin(a));
        const skin=['#d93c45','#bb2838','#d6313a'][(j+k)%3];
        lathe(out,berry,[[0,-1.22*r,skin],[r*.52,-.74*r,skin],[r*.88,-.24*r,skin],[r,.22*r,skin],[r*.88,.58*r,shade(skin,1.05)],[r*.43,.69*r,skin]],9);
        // Ochre achene marks and the upper shoulder are on the same curved surface.
        for(const [row,[height,rad]] of [[-.50,.70],[-.04,.94],[.37,.957]].entries()) {
          for(let s=0;s<8;s++) {
            const t=tau*(s+row*.5)/8, spread=.038;
            const at=(ang,h,radius)=>berry(radius*r*Math.cos(ang),h*r,radius*r*Math.sin(ang));
            add(out,[at(t,height-.085,rad+.015),at(t+spread,height+.026,rad+.035),at(t,height+.074,rad+.036),at(t-spread,height+.026,rad+.035)],'#ffda8e');
          }
        }
        for(let s=0;s<6;s++) {
          const t=tau*s/6+.3, leaf=(rad,ang,h)=>berry(rad*r*Math.cos(ang),h*r,rad*r*Math.sin(ang));
          add(out,[leaf(0,t,.73),leaf(.42,t-.35,.72),leaf(.85,t,.60),leaf(.45,t+.3,.70)],s%2?'#527548':'#3e6743');
        }
      }
    });
    // Twisted chantilly rosette on top.
    const pose=basis([0,-177,0],0,0);
    lathe(out,pose,[[15,-8,'#f3d8bd'],[16,0,'#fff5df',2.8],[10,8,'#ffe9ce',2.1],[3,16,'#fff7e5',.8],[.2,20,'#fff9e8']],12);
    return out;
  }
  function peppermint() {
    const out=[];
    const counts=[9,8,7,6,5,4];
    counts.forEach((n,k)=>{
      const h=145-55*k, reach=126-14.6*k, red=k%3===1?'#b62f42':'#d03543';
      for(let j=0;j<n;j++) {
        const a=tau*j/n+.46*k, radius=6.5-.25*k;
        // The stem rises diagonally then curls outward and down like a crook.
        const path=[[.07,39],[.19,23],[.36,-2],[.53,-24],[.68,-41],[.80,-46],[.91,-43],[.99,-33],[1,-21],[.95,-12],[.86,-11]];
        let prev;
        path.forEach(([r,dy],i)=>{
          const before=path[Math.max(0,i-1)], after=path[Math.min(path.length-1,i+1)];
          const dx=(after[0]-before[0])*reach, y=after[1]-before[1], length=Math.hypot(dx,y);
          const ring=Array.from({length:6},(_,q)=>{
            const t=tau*(q+i*.26)/6, offset=radius*Math.cos(t), side=radius*Math.sin(t);
            return [Math.cos(a)*(r*reach-offset*y/length)-Math.sin(a)*side,h+dy+offset*dx/length,Math.sin(a)*(r*reach-offset*y/length)+Math.cos(a)*side];
          });
          if(prev)for(let q=0;q<6;q++){
            const n=(q+1)%6, c=(q+Math.floor(i/2))%6<2?red:'#fff0db';
            add(out,[prev[q],prev[n],ring[n],ring[q]],shade(c,.94+.06*Math.cos(tau*q/6)));
          }
          if(i===0||i===path.length-1) add(out,ring,'#f7d9ca');
          prev=ring;
        });
      }
    });
    lathe(out,basis([0,-140,0],0,0),[[4,-49,'#cb4550'],[4,-23,'#fff1df'],[4,-7,'#cd4252'],[4,11,'#fff1df'],[4,30,'#cd4252'],[4,44,'#fff1df']],8);
    goldStar(out,-185,15);
    return out;
  }
  function bonbon() {
    const out=[];
    // Shells cup upward; a central ridge divides the two tempered chocolate planes.
    [8,10,10,9,8,7,6,4,3].forEach((n,k)=>{
      const y=162-k*37, r=[67,111,125,120,108,93,76,55,35][k];
      const cocoa=['#713c2a','#884e35','#77432c','#915539'];
      for(let j=0;j<n;j++){
        const a=tau*j/n+k*.37, s=k>6?.82:1;
        const pt=(rad,offset,h)=>[rad*Math.cos(a)-offset*Math.sin(a),y+h,rad*Math.sin(a)+offset*Math.cos(a)];
        const root=pt(r*.52,0,22*s), shoulder=pt(r*.99,0,-15*s), tip=pt(r*.93,0,-45*s);
        const left=pt(r*.84,-r*Math.sin(Math.PI/n)*1.06,-21*s), right=pt(r*.84,r*Math.sin(Math.PI/n)*1.06,-21*s);
        const c=cocoa[(j+2*k)%4];
        add(out,[root,left,shoulder],shade(c,1.13)); add(out,[root,shoulder,right],shade(c,.90));
        add(out,[left,tip,shoulder],shade(c,1.21)); add(out,[shoulder,tip,right],shade(c,.97));
        const under=pt(r*.64,0,-16*s);
        add(out,[tip,left,under],shade(c,.72)); add(out,[tip,under,right],shade(c,.65));
        // Occasional irregular gold-leaf flecks catch the light along the ridge.
        if((j+k)%3===0){
          const low=mix(root,shoulder,.67),top=mix(shoulder,tip,.38);
          const fleck=[low, mix(low,left,.08),top,mix(top,shoulder,.2)];
          add(out,fleck.map(([x,h,z])=>[x*1.013,h-.5,z*1.013]),'#d8ab62');
        }
      }
    });
    const top=basis([0,-171,0],0,0);
    lathe(out,top,[[8,-13,'#956733'],[15,-4,'#c08a43',2],[11,7,'#e0b261',1],[5,11,'#b88040'],[9,18,'#e8c076',2],[7,22,'#e1b069',1]],9);
    return out;
  }
  return {macaron, citrus, strawberry, peppermint, bonbon};
})();
