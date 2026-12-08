// Small wooden and brass objects share a local coordinate system at each bough.
const keepsakeModels = (() => {
  const tau=2*Math.PI;
  const polar=(r,y,a)=>[r*Math.cos(a),y,r*Math.sin(a)];
  function paint(hex,light) {
    const rgb=[1,3,5].map(i=>Math.min(255,Math.round(parseInt(hex.slice(i,i+2),16)*light)));
    return '#'+rgb.map(n=>n.toString(16).padStart(2,'0')).join('');
  }
  function studio(){
    const faces=[];
    function face(v,fill){faces.push({v,fill});}
    function turn(vertices,origin,angle=0){
      const c=Math.cos(angle),s=Math.sin(angle);
      return vertices.map(([x,y,z])=>[origin[0]+x*c-z*s,origin[1]+y,origin[2]+z*c+x*s]);
    }
    function box(origin,w,h,d,color,angle=0){
      const v=turn([[-w,-h,-d],[w,-h,-d],[w,-h,d],[-w,-h,d],[-w,h,-d],[w,h,-d],[w,h,d],[-w,h,d]].map(p=>p.map(k=>k/2)),origin,angle);
      [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].forEach((indices,i)=>face(indices.map(j=>v[j]),paint(color,[1.13,.66,.76,.9,1,.82][i])));
    }
    function lathe(origin,profile,n,color){
      for(let j=1;j<profile.length;j++)for(let k=0;k<n;k++){
        const a=tau*k/n,b=tau*(k+1)/n;
        const [r,y]=profile[j-1],[r2,y2]=profile[j];
        const v=[polar(r,y,a),polar(r,y,b),polar(r2,y2,b),polar(r2,y2,a)];
        face(turn(v,origin),paint(color,.85+.18*Math.cos(a-.7)+.045*Math.cos(a*3)));
      }
    }
    function star(y,r,color){
      const rim=Array.from({length:10},(_,i)=>[Math.sin(i*tau/10)*r*(i%2?.42:1),y-Math.cos(i*tau/10)*r*(i%2?.42:1),0]);
      for(const z of [-.3*r,.3*r])for(let i=0;i<10;i++)face([rim[i],rim[(i+1)%10],[0,y,z]],paint(color,i%2===0?1.13:.84));
    }
    function stand(){lathe([0,0,0],[[0,186],[42,186],[46,181],[42,174],[28,170],[23,156],[0,156]],20,'#ac8252');}
    return {faces,face,box,lathe,star,stand};
  }

  function library(){
    const {faces,box,star}=studio(), bindings=['#385953','#a74843','#c29855','#465771','#67414c','#4c735f'];
    // Each horizontal book has separate end boards, page block, and gilt spine bands.
    const levels=20;
    for(let j=0;j<levels;j++){
      const y=178-j*17.4,w=206-j*8.6,d=w*.65,h=15.4,angle=j*.73+.1;
      const off=(x,dy,z)=>[x*Math.cos(angle)-z*Math.sin(angle),y+dy,x*Math.sin(angle)+z*Math.cos(angle)];
      const color=bindings[j%bindings.length];
      box(off(0,0,0),w-3,h-3,d-3,'#e7d5aa',angle);
      for(const side of [-1,1])box(off(0,side*h/2,0),w+2,2.1,d+2,color,angle);
      box(off(0,0,d/2),w,h+1,3,color,angle);
      for(const side of [-1,1])box(off(side*w*.39,0,d/2+1.7),2,h-.5,1,'#e5c179',angle);
      box(off(0,0,d/2+1.7),w*.23,h*.31,1,'#d4b774',angle);
    }
    star(-180,15,'#ddad58');return faces;
  }
  function bells(){
    const {faces,lathe,star,stand}=studio();stand();
    lathe([0,0,0],[[5,165],[2,-163]],10,'#906431');
    for(let j=0;j<6;j++){
      const n=4+j,r=11+j*16.1,y=-142+j*54;
      for(let i=0;i<n;i++){
        const a=i*tau/n+j*.59,pos=polar(r,y,a),size=13+j*2.2;
        const profile=[[0,-1.15],[.23,-1.14],[.5,-.91],[.57,-.28],[.71,.10],[.89,.43],[1.02,.52],[1,.65],[.85,.60]].map(([w,h])=>[w*size,h*size]);
        lathe(pos,profile,14,j%2?'#c49a50':'#d7ad64');
        lathe(pos,[[size*.68,size*.09],[size*.73,size*.17]],14,'#86562e');
        lathe(pos,[[0,size*.44],[size*.13,size*.46],[size*.19,size*.72],[size*.13,size*.90],[0,size*.93]],8,'#92582b');
        lathe(pos,[[1,-size*1.16],[1,-size*1.40]],6,'#ccae71');
      }
    }
    star(-185,15,'#fff0ae');return faces;
  }
  function clockwork(){
    const {faces,face,lathe,star,stand}=studio();stand();
    lathe([0,0,0],[[7,174],[4,-171]],12,'#bd9858');
    for(let j=0;j<9;j++){
      const y=142-j*37.4,r=129-j*13,teeth=19-j,step=tau/(4*teeth),a0=j*.36;
      const metal=j%3===0?'#9f6548':j%3===1?'#bc9353':'#89978b';
      for(let i=0;i<4*teeth;i++){
        const at=k=>a0+k*step;
        const rad=k=>r*([.90,1,1,.90][k%4]);
        const a=at(i),b=at(i+1),u=rad(i),v=rad(i+1);
        const rim=[polar(u,y-3,a),polar(v,y-3,b),polar(r*.68,y-3,b),polar(r*.68,y-3,a)];
        face(rim,paint(metal,1.08+.11*Math.cos(a)));face([rim[0],rim[1],polar(v,y+4,b),polar(u,y+4,a)],paint(metal,.71+.17*Math.cos(a)));
      }
      for(let i=0;i<6;i++){
        const a=a0+tau*i/6;
        face([polar(r*.12,y-2,a-.4),polar(r*.73,y-2,a-.075),polar(r*.73,y-2,a+.075),polar(r*.12,y-2,a+.4)],metal);
      }
      lathe([0,y,0],[[r*.2,5],[r*.21,-3],[r*.14,-7],[0,-7]],15,metal);
    }
    star(-183,14,'#dfb465');return faces;
  }
  function village(){
    const {faces,box,face,lathe,star}=studio();
    for(let j=0;j<4;j++){
      const y=150-j*82,r=113-j*25,n=8-j*2,scale=1-j*.105;
      lathe([0,y+8,0],[[0,16],[r+11,13],[r+17,2],[r+14,-3],[0,-3]],26,'#dae8e2');
      for(let i=0;i<n;i++){
        const a=i*tau/n+j*.51,center=polar(r*.77,y,a),w=38*scale,h=34*scale,d=28*scale;
        const rot=a-Math.PI/2;
        const pt=(x,dy,z)=>[center[0]+x*Math.cos(rot)-z*Math.sin(rot),y+dy,center[2]+x*Math.sin(rot)+z*Math.cos(rot)];
        const wall=['#ae4c42','#56817b','#b78e5b','#687697'][(j+i)%4];
        box(pt(0,-h/2,0),w,h,d,wall,rot);
        for(const end of [-1,1])face([pt(-w/2,-h,end*d/2),pt(w/2,-h,end*d/2),pt(0,-h-17*scale,end*d/2)],wall);
        for(const side of [-1,1])face([pt(0,-h-18*scale,-d*.61),pt(0,-h-18*scale,d*.61),pt(side*w*.58,-h+1,d*.61),pt(side*w*.58,-h+1,-d*.61)],side>0?'#f9f5dc':'#aebfba');
        for(const side of [-1,1])box(pt(side*w*.28,-h*.56,d*.505),6*scale,8*scale,1,'#f9cf75',rot);
        box(pt(0,-h*.24,d*.51),6*scale,h*.47,1,'#61463b',rot);
        box(pt(w*.22,-h-10*scale,-d*.19),5*scale,14*scale,5*scale,'#975a48',rot);
      }
    }
    lathe([0,0,0],[[14,-97],[10,-151],[0,-170]],8,'#4e827c');
    star(-181,15,'#edc071');return faces;
  }
  function carousel(){
    const {faces,box,face,lathe,star,stand}=studio();stand();
    lathe([0,0,0],[[7,172],[5,-160]],16,'#cbaa62');
    for(let j=0;j<3;j++){
      const r=118-j*30,y=143-j*101,n=16;
      lathe([0,y,0],[[0,7],[r,7],[r+2,0],[r,-5],[0,-5]],24,'#b78749');
      for(let i=0;i<n;i++){
        const a=tau*i/n,b=tau*(i+1)/n;
        face([polar(r+5,y-72,a),polar(r+5,y-72,b),[0,y-114,0]],i%2?'#edca8c':'#ac4b51');
        face([polar(r+5,y-72,a),polar(r+5,y-72,b),polar(r+5,y-63,(a+b)/2)],i%2?'#dab47e':'#9d4949');
      }
      for(let i=0;i<6;i++){
        const a=tau*i/6+j*.4,rad=r*.75,pos=polar(rad,y,a),s=1-j*.15;
        lathe(pos,[[1.5,-3],[1.5,-74]],6,'#d5b26c');
        const pt=(d,h)=>[pos[0]-d*Math.sin(a),y+h,pos[2]+d*Math.cos(a)];
        const color=i%2?'#f6dfb0':'#70a5a3';
        box(pt(0,-33),22*s,10*s,8*s,color,a+Math.PI/2);
        box(pt(10*s,-39),6*s,14*s,6*s,color,a+Math.PI/2);
        box(pt(13*s,-44),12*s,6*s,6*s,color,a+Math.PI/2);
        for(const side of [-1,1])box(pt(side*7*s,-25),4*s,13*s,5*s,color,a+Math.PI/2);
        box(pt(0,-38),9*s,3*s,9*s,'#a34b43',a+Math.PI/2);
      }
    }
    star(-185,14,'#e8bf66');return faces;
  }
  return {library,bells,clockwork,village,carousel};
})();
