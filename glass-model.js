// An Art Nouveau leaded-glass pine. Individual pieces share their edges,
// so the leaf motifs are part of the shade itself at every viewing angle.
function makeGlassTree() {
  const faces = [];
  const tau = 2 * Math.PI;
  const lead = '#433934';
  const brass = '#725035';
  const polar = (r, y, a) => [r*Math.cos(a), y, r*Math.sin(a)];
  const interpolate = (a, b, t) => a.map((x, i) => x + (b[i]-x)*t);
  function pane(v, fill, stroke=lead, width=.85) { faces.push({v,fill,stroke,width}); }

  // Brass surfaces reflect a broad highlight and a narrower glint.
  const metal = ['#755339','#846040','#9c7247','#c1965c','#f1cf8e','#c39660','#9b714b','#805939',
                 '#71503c','#79563a','#977047','#c9a16a','#a98455','#85603e','#765838','#715139'];
  function turned(profile, sides=16) {
    for(let i=0;i<sides;i++) {
      const a=tau*i/sides, b=tau*(i+1)/sides;
      for(let j=1;j<profile.length;j++){
        const [r0,y0] = profile[j-1], [r1,y1] = profile[j];
        const color=metal[(Math.floor(i*16/sides)+(j%4===0 ? 2 : 0))%metal.length];
        pane([polar(r0,y0,a),polar(r0,y0,b),polar(r1,y1,b),polar(r1,y1,a)],color,brass,.38);
      }
    }
  }
  // An octagonal stepped lamp foot and slim fluted socket.
  turned([[1,187],[37,187],[42,183],[42,180],[36,178],[34,174],[26,172],
          [25,168],[16,164],[12,156],[9,153],[9,132],[13,131]],16);
  const leafColors=[
    ['#4ac58c','#278864','#93dc98','#48af78'],
    ['#4fbdae','#267f81','#91dfbc','#4aa6a2'],
    ['#7bcc99','#398c6a','#bde2a5','#62ad7e'],
    ['#f2bc68','#c48542','#ffe29a','#e2a757'],
    ['#64c5aa','#338e94','#a6dec8','#50a6a4'],
    ['#d496af','#995e88','#ecc1b7','#b780a2']
  ];
  const field = [
    ['#24645e','#307568','#285c56'], ['#255763','#387582','#254f5f'],
    ['#4b536b','#62627a','#45475d'], ['#354f5c','#416775','#234b52']
  ];

  // Stacked shades overlap at the socket like tiers of evergreen boughs.
  const tiers=[
    {top:-159,base:-86,r0:8,r1:42,n:10},
    {top:-110,base:-34,r0:19,r1:65,n:12},
    {top:-63,base:22,r0:31,r1:87,n:12},
    {top:-8,base:80,r0:39,r1:110,n:14},
    {top:49,base:141,r0:52,r1:135,n:16}
  ];
  for(const [k,tier] of tiers.entries()){
    const {top,base,r0,r1,n}=tier;
    const phase = k*.25;
    turned([[r0-2,top-3],[r0+2,top-1],[r0+3,top+2]], n);
    for(let i=0;i<n;i++){
      const a=phase+tau*i/n,b=phase+tau*(i+1)/n;
      // The lower rim dips to a point beneath each painted leaf.
      function surface(u,v){
        const r=r0+(r1-r0)*v;
        const p=interpolate(polar(r,top+(base-top)*v,a),polar(r,top+(base-top)*v,b),u);
        p[1]+=(1-Math.abs(2*u-1))*v*(3+k*.7);
        return p;
      }
      const color=leafColors[(i*2+k+(i%3===0 ? 1:0))%leafColors.length];
      const glass=field[(i+k)%field.length];
      // A wide ogee leaf, split down its central vein.
      const tl=surface(0,0),tr=surface(1,0),tip=surface(.50,.07);
      const ml=surface(0,.47),mr=surface(1,.47);
      const ll=surface(.20,.40),lr=surface(.80,.40);
      const bellyL=surface(.105,.64),bellyR=surface(.895,.64);
      const stem=surface(.50,.91),mid=surface(.50,.59);
      const bl=surface(0,.94),br=surface(1,.94),bottom=surface(.50,.97);
      pane([tl,tr,tip],glass[2]);
      pane([tl,tip,ll,ml],glass[0]); pane([tip,tr,mr,lr],glass[1]);
      pane([tip,ll,bellyL,mid],color[0]);
      pane([tip,mid,bellyR,lr],color[2]);
      pane([mid,bellyL,stem],color[1]); pane([mid,stem,bellyR],color[3]);
      // A little split opal is soldered into each vertical seam.
      const opal=['#f4cf7a','#fce3a0','#e4c991'];
      const opalL=surface(0,.58),opalR=surface(1,.58);
      const dropL=surface(0,.77),dropR=surface(1,.77);
      const rimL=surface(.065,.67),rimR=surface(.935,.67);
      pane([ml,ll,bellyL,rimL,opalL],glass[1]);
      pane([lr,mr,opalR,rimR,bellyR],glass[0]);
      pane([rimL,bellyL,bl,dropL],glass[0]);
      pane([bellyR,rimR,dropR,br],glass[1]);
      pane([opalL,rimL,dropL],opal[i%3],brass,.48);
      pane([opalR,dropR,rimR],opal[(i+1)%3],brass,.48);
      pane([bellyL,stem,bottom,bl],glass[2]);pane([stem,bellyR,br,bottom],glass[1]);
      const e0=surface(0,1),em=surface(.5,1),e1=surface(1,1);
      pane([bl,bottom,em,e0],metal[(i+3)%16],brass,.55);
      pane([bottom,br,e1,em],metal[(i+5)%16],brass,.55);
      // The dark amber underside peeks through between adjacent tiers.
      const inner0=polar(r1*.68,base-3,a),inner1=polar(r1*.68,base-3,b);
      pane([e0,em,e1,inner1,inner0],i%3===0?'#745738':'#614837',brass,.55);
    }
  }

  // Cut golden jewel held in a brass crown, narrowing to a finial.
  turned([[8,-156],[10,-161],[10,-164],[5,-166],[5,-171]],10);
  const garnet=['#e7ad61','#f9d388','#d39b50','#ffdca1','#e8b661','#ba814c','#eac079','#ffc977'];
  const top=[0,-198,0],bottom=[0,-164,0];
  for(let i=0;i<8;i++){
    const a=tau*i/8,b=tau*(i+1)/8;
    const p=polar(10,-178,a),q=polar(10,-178,b);
    pane([top,p,q],garnet[i],brass,.55);
    pane([p,bottom,q],garnet[(i+3)%8],brass,.55);
  }
  return faces;
}
