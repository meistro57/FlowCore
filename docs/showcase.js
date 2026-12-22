(() => {
  'use strict';
  const toolbar = document.querySelector('.toolbar');
  const cards = [...document.querySelectorAll('.product')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const search = document.querySelector('#search');
  const results = document.querySelector('#results');
  const empty = document.querySelector('#empty');
  let category = 'all';
  function update() {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const match = (category === 'all' || card.dataset.category === category) &&
        card.textContent.toLowerCase().includes(query);
      card.hidden = !match;
      if (match) visible++;
    });
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    results.textContent = visible === cards.length ? `${visible} products` : `${visible} of ${cards.length} products`;
    empty.hidden = visible !== 0;
  }
  filters.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.filter;
    update();
  }));
  search.addEventListener('input', update);
  document.querySelector('#reset').addEventListener('click', () => {
    category = 'all';
    search.value = '';
    update();
    filters[0].focus();
  });
  toolbar.hidden = false;
  update();

  document.querySelectorAll('.screen-art img').forEach(img => {
    function fallback() { img.hidden = true; }
    img.addEventListener('error', fallback);
    if (img.complete && img.naturalWidth === 0) fallback();
  });

  // Original, lightweight engineering illustration. Model coordinates are illustrative,
  // not dimensioned design data. No third-party runtime or external model is required.
  const canvas = document.querySelector('#assembly');
  const toggle = document.querySelector('#motion');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motion.matches;
  let angle = 0;
  let scan = 0;
  let frame = 0;
  let visible = true;
  let last = 0;
  let width = 0, height = 0;
  const P = (x, y, z) => ({x,y,z});
  const mix = (a,b,t) => P(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);
  const members = [];
  for (const x of [-2.5, 0, 2.5]) {
    for (const z of [-1.65,1.65]) members.push({a:P(x,0,z),b:P(x,2.8,z),w:.22,color:'steel'});
    members.push({a:P(x,2.8,-1.65),b:P(x,2.8,1.65),w:.24,color:'steel'});
  }
  for (const z of [-1.65,1.65]) {
    members.push({a:P(-2.5,2.8,z),b:P(2.5,2.8,z),w:.26,color:'steel'});
    members.push({a:P(-2.5,1.45,z),b:P(2.5,1.45,z),w:.13,color:'steel'});
  }
  for(const x of [-1.25,1.25]) members.push({a:P(x,2.8,-1.65),b:P(x,2.8,1.65),w:.17,color:'steel'});
  // A diagonal brace and a stair-like highlight illustrate detail and fabrication.
  members.push({a:P(-2.5,.15,1.65),b:P(0,2.8,1.65),w:.12,color:'orange'});
  members.push({a:P(0,.15,1.65),b:P(2.5,2.8,1.65),w:.12,color:'orange'});
  for (let i=0;i<8;i++) {
    const x=-2.35+i*.28, y=.25+i*.33;
    members.push({a:P(x,y,-1.45),b:P(x,y,-.52),w:.11,color:'steel'});
  }
  function project(p) {
    const theta = .67 + Math.sin(angle)*.12;
    const cs = Math.cos(theta), sn = Math.sin(theta);
    const u = p.x*cs - p.z*sn, v = p.x*sn + p.z*cs;
    const scale = Math.min(width/8.8,height/5.9);
    return {x:width*.50+u*scale,y:height*.59+(v*.40-p.y)*scale,d:v+p.y*.12};
  }
  function line(a,b,color,thickness=1,dash=[]) {
    const pa=project(a), pb=project(b);
    ctx.beginPath(); ctx.setLineDash(dash); ctx.moveTo(pa.x,pa.y);ctx.lineTo(pb.x,pb.y);
    ctx.strokeStyle=color;ctx.lineWidth=thickness;ctx.stroke();ctx.setLineDash([]);
  }
  function poly(points, fill, stroke) {
    const p=points.map(project);
    ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);p.slice(1).forEach(q=>ctx.lineTo(q.x,q.y));ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill()} if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.75;ctx.stroke()}
  }
  function beam(m) {
    const a=project(m.a),b=project(m.b), dx=b.x-a.x,dy=b.y-a.y, len=Math.hypot(dx,dy)||1;
    const sc=Math.min(width/8.8,height/5.9), thick=Math.max(2,m.w*sc);
    const nx=-dy/len,ny=dx/len;
    const orange=m.color==='orange';
    ctx.lineCap='butt';
    const g=ctx.createLinearGradient(a.x+nx*thick,a.y+ny*thick,a.x-nx*thick,a.y-ny*thick);
    (orange ? ['#e36c2d','#ffb776','#bc5627'] : ['#647e91','#c6d6e2','#405565']).forEach((c,i)=>g.addColorStop(i*.5,c));
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
    ctx.strokeStyle='#081019';ctx.lineWidth=thick+2;ctx.stroke();
    ctx.strokeStyle=g;ctx.lineWidth=thick;ctx.stroke();
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(a.x+nx*thick*.42*side,a.y+ny*thick*.42*side);ctx.lineTo(b.x+nx*thick*.42*side,b.y+ny*thick*.42*side);
      ctx.strokeStyle=orange?'#ffcb99':'#c5d9e580';ctx.lineWidth=1;ctx.stroke();
    }
  }
  function render() {
    ctx.clearRect(0,0,width,height);
    poly([P(-3.3,0,-2.4),P(3.3,0,-2.4),P(3.3,0,2.4),P(-3.3,0,2.4)],'#162735bb','#4d65744d');
    for(let x=-3;x<=3;x+=.5)line(P(x,0,-2.4),P(x,0,2.4),'#6f9dbb22');
    for(let z=-2;z<=2;z+=.5)line(P(-3.3,0,z),P(3.3,0,z),'#6f9dbb22');
    for(const x of [-2.5,0,2.5])for(const z of [-1.65,1.65]){
      poly([P(x-.22,.03,z-.22),P(x+.22,.03,z-.22),P(x+.22,.03,z+.22),P(x-.22,.03,z+.22)],'#7893a5','#cfe0ec80');
    }
    members.slice().sort((a,b)=>project(mix(a.a,a.b,.5)).d-project(mix(b.a,b.b,.5)).d).forEach(beam);
    // Dotted point sampling across an orange scanning plane.
    const sx=-2.5+5*(.5-.5*Math.cos(scan));
    poly([P(sx,0,-1.7),P(sx,0,1.7),P(sx,3.05,1.7),P(sx,3.05,-1.7)],'#ff883913','#ff914d70');
    for(let y=0;y<=3.02;y+=.25)for(let z=-1.65;z<=1.66;z+=.27){
      const p=project(P(sx,y,z));ctx.fillStyle=y<.5?'#ff914d60':'#ffb176ad';
      ctx.beginPath();ctx.arc(p.x,p.y,1.15,0,Math.PI*2);ctx.fill();
    }
    line(P(-2.5,0,2.18),P(2.5,0,2.18),'#91b2c477',1,[3,3]);
    line(P(-2.5,0,1.75),P(-2.5,0,2.24),'#91b2c499');
    line(P(2.5,0,1.75),P(2.5,0,2.24),'#91b2c499');
    const label=project(P(sx,3.05,-1.7));
    ctx.font='10px ui-monospace, monospace';ctx.textAlign='left';ctx.fillStyle='#ffb176';
    const lx=Math.min(width-115,Math.max(12,label.x+8)),ly=Math.max(48,label.y-5);
    ctx.fillText('SCAN PLANE',lx,ly);
    // A small coordinate triad clarifies the orientation of the assembly.
    const ox=width*.08,oy=height*.84;
    for(const [x,y,c,t] of [[30,10,'#ff914d','X'],[-18,14,'#8eb5cf','Z'],[0,-28,'#d3e4ef','Y']]){
      ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(ox+x,oy+y);ctx.strokeStyle=c;ctx.lineWidth=1.4;ctx.stroke();
      ctx.fillStyle=c;ctx.fillText(t,ox+x+3,oy+y);
    }
  }
  function resize() {
    const r=canvas.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
    width=r.width;height=r.height;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    render();
  }
  function tick(now) {
    const dt=last?Math.min(50,now-last):0;last=now;
    angle+=dt*.00042;scan+=dt*.0011;render();
    frame=paused||!visible||document.hidden?0:requestAnimationFrame(tick);
  }
  function reconcile() {
    toggle.setAttribute('aria-pressed',String(paused));
    toggle.setAttribute('aria-label',(paused?'Play':'Pause')+' animation');
    toggle.textContent=paused?'Play ▷':'Pause Ⅱ';
    if(paused||!visible||document.hidden){cancelAnimationFrame(frame);frame=0;last=0}
    else if(!frame){last=0;frame=requestAnimationFrame(tick)}
  }
  toggle.hidden=false;
  toggle.addEventListener('click',()=>{paused=!paused;reconcile()});
  motion.addEventListener('change',e=>{paused=e.matches;reconcile()});
  document.addEventListener('visibilitychange',reconcile);
  if('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize',resize);
  if('IntersectionObserver' in window) new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;reconcile()}).observe(canvas);
  resize();reconcile();
})();
