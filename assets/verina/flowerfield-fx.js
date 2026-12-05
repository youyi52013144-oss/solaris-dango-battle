/* 维里奈 · 星星花田 | Canvas 2D | Presentation only.
 * Time in seconds, positions and distances in the host's arena units. No simulation.
 * draw(ctx, frame, layer), layer = ground | action | front. The caller owns the clock.
 */
(function(root){
'use strict';
const {cos,sin,PI,abs,sqrt,hypot,atan2,acos}=Math,T=PI*2;
const sat=x=>Math.min(1,Math.max(0,x)),ease=x=>1-(1-sat(x))**3,sm=x=>(x=sat(x),x*x*(3-2*x));
const rand=n=>{const a=sin(n*79.77+2.699)*9596.445;return a-Math.floor(a)};
const white='#fffff2',lime='#deff82',gold='#ffd766',pale='#fff5af',jade='#00cf85',mint='#91ffda',teal='#168158',dark='#113f36',deep='#062d2c';
function at(c,x,y,r=0,s=1,a=1){c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1)c.scale(s,s);c.globalAlpha*=sat(a)}
function path(c,pts){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])}
function ink(c,k){c.fillStyle=k;c.fill()}
function stroke(c,k,b){c.strokeStyle=k;c.lineWidth=b;c.stroke()}
function line(c,p,k,b=1,a=1){if(a<=0)return;const f=c.globalAlpha;c.globalAlpha*=sat(a);path(c,p);stroke(c,k,b);c.globalAlpha=f}
function poly(c,p,k){path(c,p);c.closePath();ink(c,k)}
function dot(c,x,y,r,k){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,T);ink(c,k)}
function arc(c,x,y,r,k,l=1,a=1,m=0,n=T,ry=r){
 if(r<=0||a<=0||ry<=0)return;const o=c.globalAlpha;c.globalAlpha*=sat(a);c.beginPath();c.ellipse(x,y,r,ry,0,m,n);stroke(c,k,l);c.globalAlpha=o
}
function ramp(c,x,y,u,v,cols){const g=c.createLinearGradient(x,y,u,v);cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
function glow(c,x,y,r,col,a=1,h=1){
 if(a<=0||r<.01)return;
 at(c,x,y,0,1,a);c.scale(1,h);
 const g=c.createRadialGradient(0,0,0,0,0,r);
 g.addColorStop(0,col+'fb');g.addColorStop(.22,col+'a0');g.addColorStop(.61,col+'34');g.addColorStop(1,col+'00');
 c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
function spark(c,x,y,r,col=white,a=1,rot=0,w=.74){
 if(r<.01||a<.005)return;at(c,x,y,rot,r,a);c.scale(w,1);
 c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(.092,-.103,1,0);c.quadraticCurveTo(.095,.08,0,1);c.quadraticCurveTo(-.086,.112,-1,0);c.quadraticCurveTo(-.097,-.08,0,-1);ink(c,col);c.restore()
}
function leaf(c,x,y,a,l,light=0,b=.3){
 if(l<=.01)return;at(c,x,y,a,l);
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-b*.92,-.21,-b*1.02,-.70,.11,-1);c.bezierCurveTo(.04,-.69,b*1.24,-.32,0,0);ink(c,light===1?'#6dcb52':light===2?'#20854f':'#21805b');
 c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.073,-.43,.11,-1);c.bezierCurveTo(.04,-.69,b*1.24,-.32,0,0);ink(c,light===1?'#dfff84':light===2?'#55da8e':'#89e7a0');
 if(l>8){c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.08,-.48,.086,-.887);stroke(c,'#ecffaba8',.031)}
 c.restore()
}
// A tapered, folded petal with a sunlit facet and a fine central vein.
function petal(c,R,b,light,shade,back,detail=true){
 c.beginPath();c.moveTo(0,0);
 c.bezierCurveTo(-b*1.15,-R*.33,-b*.69,-R*.74,-b*.24,-R*.83);
 c.quadraticCurveTo(-b*.08,-R*.92,0,-R);
 c.quadraticCurveTo(b*.12,-R*.88,b*.4,-R*.80);
 c.bezierCurveTo(b*.78,-R*.59,b*1.09,-R*.22,0,0);ink(c,back);
 c.beginPath();c.moveTo(0,-R*.10);c.quadraticCurveTo(-b*1.22,-R*.52,0,-R*.978);c.quadraticCurveTo(-b*.2,-R*.52,0,-R*.10);ink(c,light);
 c.beginPath();c.moveTo(0,-R*.09);c.quadraticCurveTo(b*.46,-R*.43,0,-R*.90);c.quadraticCurveTo(b*.99,-R*.50,0,-R*.09);ink(c,shade);
 if(detail){c.beginPath();c.moveTo(0,-R*.16);c.quadraticCurveTo(-b*.09,-R*.35,0,-R*.67);stroke(c,'#e5ab457c',R*.024)}
}
function blossom(c,x,y,r,an=0,kind=0){
 if(r<.05)return;at(c,x,y,an,r);
 for(let j=0;j<5;j++){
  c.rotate(T/5);
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.41,-.25,-.39,-.68,-.15,-.84);c.lineTo(0,-1);c.lineTo(.16,-.84);c.bezierCurveTo(.38,-.63,.36,-.27,0,0);ink(c,kind===1?'#ffe871':kind===2?'#91fce0':'#ffffed');
  poly(c,[0,0,.16,-.51,0,-.86,-.02,-.34],kind===1?'#ffb742':kind===2?'#52cc9a':'#d3f1bc')
 }
 dot(c,0,0,.264,'#c18229');dot(c,-.023,-.034,.223,'#ffe657');dot(c,-.067,-.089,.081,white);c.restore()
}
function starFlower(c,x,y,r,angle,open=1){
 if(r<.1)return;at(c,x,y,angle,r/20);
 for(let i=0;i<5;i++){c.rotate(T/5);poly(c,[0,2,-6,-6,0,-21,6,-6],'#123f32')}
 for(let i=0;i<5;i++){c.rotate(T/5);petal(c,19.9,8.75,'#fffffc','#fff5ba','#ffdf65')}
 for(let i=0;i<5;i++){c.rotate(T/5);poly(c,[0,1,-2.4,-5,0,-13.2,2.4,-5],'#ffbc32');poly(c,[0,0,0,-12.9,1.7,-6],'#ffffbc')}
 dot(c,0,0,5.66,'#bf7523');dot(c,0,0,4.6,'#ffdd59');
 for(let i=0;i<5;i++)dot(c,cos(T*i/5)*3.8,sin(T*i/5)*3.8,.8,white);
 spark(c,0,0,4.1,white,open);c.restore()
}
// Sweep the exposed arcs of every disk. Overlapping footprints get one outline.
function outline(cs,near){
 const out=[];
 for(let i=0;i<cs.length;i++){
  const a=cs[i];if(near&&!near(a))continue;const cuts=[];let all=false;
  for(let j=0;j<cs.length;j++){
   if(i===j)continue;const b=cs[j],dx=b.x-a.x,dy=b.y-a.y;
   const rr=a.r+b.r, dd=dx*dx+dy*dy;
   if(dd>=rr*rr)continue;
   const d=sqrt(dd);
   if(d<.0001&&abs(a.r-b.r)<.0001){if(j<i){all=true;break}continue}
   if(d+a.r<=b.r+.00001){all=true;break}
   if(d>=a.r+b.r-.00001||d+b.r<=a.r||d<.0001)continue;
   const th=(atan2(dy,dx)+T)%T,da=acos(Math.max(-1,Math.min(1,(d*d+a.r*a.r-b.r*b.r)/(2*d*a.r))));
   const lo=th-da,hi=th+da;
   if(lo<0)cuts.push([lo+T,T],[0,hi]);else if(hi>T)cuts.push([lo,T],[0,hi-T]);else cuts.push([lo,hi])
  }
  if(all)continue;
  cuts.sort((u,v)=>u[0]-v[0]);let m=0;
  for(const [lo,hi] of cuts){if(lo-m>.0001)out.push([a,m,lo]);m=Math.max(hi,m)}
  if(T-m>.0001)out.push([a,m,T])
 }
 return out
}
// 旧版「生命庭院」开场。沿用 game.js 的绘制路径与时间曲线，独立于战斗逻辑。
// 只在释放后 1.65 秒内绘制。坐标固定在开大位置，持续花路另行渲染。
function classicGarden(LOW_POWER_DEVICE){
    const ARENA_SIZE=720,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
    let ctx;
  function colorWithAlpha(hex, alpha) {
    const safeHex = String(hex).replace("#", "");
    if (safeHex.length !== 6) return `rgba(255,255,255,${alpha})`;
    const value = Number.parseInt(safeHex, 16);
    const r = (value >> 16) & 255;
    const g = (value >> 8) & 255;
    const b = value & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  }

    const pi = Math.PI, tau = 2*pi, sin = Math.sin, cos = Math.cos;
    const unit = u => clamp(u, 0, 1), out = u => 1 - (1 - unit(u)) ** 3;
    const green = "#39d59a", mint = "#91ffdb", pearl = "#f8ffec", lime = "#ddfa83";
    const gold = "#ffdc75", pink = "#ffbbd3", jade = "#168c68", deep = "#083c39";
    const tint = colorWithAlpha;
    function paint(c) { ctx.fillStyle = c; ctx.fill(); }
    function stroke(c, w) {
      ctx.lineWidth = w;
      ctx.strokeStyle = c;
      ctx.stroke();
    }
    function arc(x, y, rx, ry, angle = 0, a = 0, b = tau) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, a, b);
    }
    function start(x, y) { ctx.beginPath(); ctx.moveTo(x, y); }
    function ramp(x, y, u, v, ...colors) {
      const g = ctx.createLinearGradient(x,y,u,v);
      colors.forEach((c,i) => g.addColorStop(i/(colors.length-1), c));
      return g;
    }
    function glow(x, y, r, c, a) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, tint(c, a));
      g.addColorStop(0.38, tint(c, a*0.47));
      g.addColorStop(1, tint(c, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x-r, y-r, 2*r, 2*r);
    }
    const glint = new Path2D("M0 -1 Q.05 -.06 .79 0 Q.05 .06 0 1 Q-.05 .06 -.79 0 Q-.05 -.06 0 -1Z");
    const blade = new Path2D("M0 0 Q-4 -10 4 -19 Q3 -9 0 0Z");
    const leaflet = new Path2D("M0 0 C-2 -10 4 -16 16 -20 C15 -9 13 -1 0 0Z");
    const petal = new Path2D("M0 1 C-2.9 -.7 -4.5 -5.5 -2.6 -8.4 Q-.5 -10 0 -11 Q1.8 -9 3 -8.3 C4.5 -5.5 3 -.8 0 1Z");
    const floret = new Path2D();
    for (let i = 0; i < 5; i++) {
      const a = i * tau / 5;
      floret.addPath(petal, { a:cos(a), b:sin(a), c:-sin(a), d:cos(a), e:0, f:0 });
    }
    function mark(shape, x, y, a, w, h, c) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(w, h);
      ctx.fillStyle = c;
      ctx.fill(shape);
      ctx.restore();
    }
    function star(x, y, r, c = pearl, a = 0) {
      mark(glint, x, y, a, r, r, c);
    }
    function flower(x, y, r, a, c = pearl) {
      mark(floret, x, y, a, r/11, r/11, c);
      arc(x, y, r*0.25, r*0.25);
      paint(gold);
    }
    // 星星花：五束交叠的透光叶脉，尖端合为一枚亮叶。
    function starlily(x, y, size, angle, open, main) {
      if (open <= 0) return;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      ctx.scale(size, size);
      const length = 0.34 + 0.66*open;
      glow(0,0,86,main ? green : "#d6bf77",0.43);
      const silk = ramp(0,0,0,-64,"#ecffce", mint, pearl);
      for (let i = 0; i < 5; ++i) {
        ctx.save();
        ctx.scale(0.23+0.77*open,length);
        start(0,0);
        ctx.bezierCurveTo(-20,-18,-13,-41,0,-63);
        ctx.bezierCurveTo(13,-41,20,-18,0,0);
        paint(tint(main ? mint : lime,0.12));
        stroke(main ? silk : pearl,1.45);
        for (const s of [-1,1]) {
          start(s*10,4);
          ctx.bezierCurveTo(-s*18,-12,-s*2,-39,0,-56);
          stroke(tint(pearl,0.89),0.79);
          start(s*2,-2);
          ctx.quadraticCurveTo(s*19,-15,s*6,-47);
          stroke(tint(mint,0.66),0.94);
        }
        start(0,-38);
        ctx.quadraticCurveTo(-8,-49,0,-64);
        ctx.quadraticCurveTo(8,-49,0,-38);
        paint(main ? pearl : "#fff5c6");
        start(0,-42); ctx.lineTo(0,-59); stroke(main ? mint : gold,1);
        if (main) {
          star(0,-65,4.2,pearl);
          star(7,-32,2.7,pearl,0.63);
        }
        ctx.restore();
        ctx.rotate(tau/5);
      }
      ctx.globalCompositeOperation = "lighter";
      glow(0,0,25,mint,0.68);
      star(0,0,20,pearl,0.28);
      star(0,0,16,gold,-0.39);
      ctx.restore();
    }

    // A planted skirt of grasses at the cast position. Blossoms follow, then lift away.
    function meadow(p, radius) {
      const unfold = out(p*3.6), fade = unit((1-p)*3.2);
      const r = radius*(0.4 + 0.6*unfold);
      const n = LOW_POWER_DEVICE ? 38 : 72;
      ctx.save();
      ctx.globalAlpha *= fade*0.92;
      const g = ramp(-r,0,r,0,tint(mint,0.16),green,pearl,mint,tint(mint,0.12));
      arc(0, 13, r, r*0.39);
      paint(tint("#1b8566",0.19)); stroke(g,1.7);
      arc(0, 13, r*1.04,r*0.414,0,p*2.3,p*2.3+4.25);
      stroke(tint(pearl,0.74),1.25);
      for (let i = 0; i < n; ++i) {
        const a = i*2.4, v = 0.5+0.5*sin(3.72*i);
        const d = r*(0.69+0.31*v), x = cos(a)*d, y = 13+sin(a)*d*0.39;
        if (Math.abs(x) < 40 && y < 43) continue;
        const u = out((p-v*0.085)*4.8);
        const h = u*(0.39+1.65*(0.5+0.5*cos(4.3*i)));
        const turn = 0.39*cos(a)+0.12*sin(i+p*9);
        mark(blade,x,y,turn,1.03,h,i%4 ? "#39dc9f":mint);
        mark(blade,x-3,y,turn-0.56,0.63,h*0.76,i%3 ? "#8dfdcc":lime);
        if (i%2 === 0 || (LOW_POWER_DEVICE && i%3 === 0)) {
          const f = unit((p - 0.06 - v*0.08)*7);
          const cx = x+18*h*sin(turn+0.15), cy = y-17*h*cos(turn);
          flower(cx,cy, f*(3.4 + v*3.7),a + p, [pearl, gold, pink, pearl, lime][i%5]);
        }
      }
      ctx.restore();
    }
    function garden(e,p) {
      const turn = e.y < 170 ? 1 : -1;
      const reach = unit((p-0.026)*5.2), open = out((p-0.11)*3.9);
      const base = clamp(e.x,136,ARENA_SIZE-136)-e.x;
      const x = base * out(reach), y = turn*(20 + 93*out(reach) + 13*p);
      const fade = unit((1-p)*3.4), fan = out((p-0.175)*4);
      ctx.save();
      ctx.globalAlpha *= fade;
      glow(0,0,185+41*open,"#37eaa5",0.32);
      meadow(p,154);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const ray = ramp(0,0,x,y, tint(green,0.12), mint,pearl);
      start(0,0); ctx.quadraticCurveTo(0,y*0.7,x,y);
      stroke(tint(mint,0.13),11); stroke(tint(mint,0.34),4); stroke(ray,1.55);
      for (let i = 0; i < 4; i++) {
        const v = (p*2.6 + i*0.25)%1;
        star(x*v*v,y*(1.4*v-0.4*v*v),7*sin(pi*v),pearl,p);
      }
      if (reach > 0.1) {
        glow(x,y,45,mint,0.36);
        star(x,y,14 + 8*sin(pi*p),pearl);
      }
      ctx.restore();
      const w = 86*fan, h = -turn*32*fan;
      for (const s of [-1,1]) {
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(s,1);
        start(0,0); ctx.bezierCurveTo(41*fan,h*1.29,62*fan,h*0.32,w,h);
        stroke(tint(mint,0.69*fan),1.1);
        const dust = LOW_POWER_DEVICE ? 26 : 54;
        for (let i=0; i<dust; ++i) {
          const v = (p*0.87 + i*0.618)%1, d = 145*v*fan;
          const py = -turn*(35*v+sin(v*pi)*12)+sin(i*7.9+p*11)*(4+v*12);
          const m = sin(pi*v)*fan;
          arc(d,py,m*(i%3?0.74:1.21),m*(i%3?0.74:1.21));
          paint(i%2?pearl:gold);
        }
        ctx.restore();
        starlily(x+s*w,y+h,0.51*fan, pi + s*(0.51-0.18*p),fan,false);
      }
      starlily(x,y,0.83 + open*0.26,pi + 0.1*sin(p*6),open,true);
      for (let i=0; i<(LOW_POWER_DEVICE?10:19); ++i) {
        const v = unit((p-0.05-0.16*sin(i*8.41))*1.19), k = sin(pi*v);
        const dx = (63+83*cos(i*3.9))*(i%2?1:-1) + 24*sin(v*5+i);
        const dy = 31-(82+77*(1+sin(i*5.9)))*v;
        if (i%3) star(dx,dy,5.6*k,pearl,i+p);
        else flower(dx,dy,6.3*k,i+p*3,i%2?pink:gold);
      }
      ctx.restore();
    }
    function wake(e,p) {
      // Project light across the ground, without drawing a damage boundary.
      const r = 45+215*out(p), intensity = sin(pi*p);
      ctx.save();
      ctx.globalAlpha *= intensity;
      for (let i=0; i<(LOW_POWER_DEVICE ? 8 : 16); ++i) {
        ctx.save();
        ctx.rotate(i*2.4 + 0.09*p);
        const x = r*(0.5 + 0.45*sin(i*17.5));
        start(x,0); ctx.quadraticCurveTo(x*0.46,11,14,0);
        stroke(ramp(14,0,x,0,tint(green,0.06),tint(mint,0.56),tint(pearl,0.06)),1.16);
        star(x,0,3.7+2*sin(i*3.62),i%2?pearl:gold,0.45);
        ctx.restore();
      }
      ctx.restore();
    }
    function bloomLabel(e,p) {
      const a = unit((p-0.025)*11)*unit((0.93-p)*5);
      if (a <= 0) return;
      const y = e.y < 170 || e.y > ARENA_SIZE-101 ? Math.max(18-e.y, -75) : 94;
      const x = clamp(e.x,89,ARENA_SIZE-89)-e.x;
      ctx.save();
      ctx.globalAlpha *= a;
      ctx.translate(x,y-5*p);
      const fade = ramp(-89,0,89,0,tint(deep,0),tint("#082c2c",0.92),tint(deep,0));
      ctx.fillStyle = fade;
      ctx.fillRect(-90,-11,180,22);
      ctx.font = "700 12px 'Noto Sans CJK SC','Noto Sans CJK JP','Microsoft YaHei','PingFang SC',sans-serif";
      ctx.textBaseline = "middle"; ctx.textAlign = "center";
      ctx.lineJoin = "round"; ctx.lineWidth = 3;
      ctx.strokeStyle = "#162e32";
      const skill = "万物有灵";
      const duration = e.duration+" 秒";
      ctx.strokeText(skill,-36,0); ctx.strokeText(duration,30,0);
      ctx.fillStyle = pearl; ctx.fillText(skill,-36,0);
      star(0,0,5,gold);
      ctx.fillStyle = lime; ctx.fillText(duration,30,0);
      ctx.restore();
    }
    function mote(m) {
      const t = m.life / m.maxLife, n = Math.floor(m.size*10);
      const a = Math.atan2(m.vy,m.vx)+2*(1-t);
      if (n%5 === 1) flower(m.x,m.y,m.size*1.54,a,n%2?pink:pearl);
      else if (n%3 === 1) mark(leaflet,m.x,m.y,a,0.076*m.size,0.095*m.size,n%2?green:lime);
      else star(m.x,m.y,m.size*(0.97+1.2*t),n%2?gold:pearl,a);
    }

    // 固定视觉种子，暂停、逐帧、回放时保持同一组飞散轨迹。
    const particles=Array.from({length:54},(_,i)=>{
      const angle=tau*rand(871+4*i), speed=90+270*rand(872+4*i);
      return {vx:cos(angle)*speed,vy:sin(angle)*speed,life:.24+.48*rand(873+4*i),size:1.4+3*rand(874+4*i)}
    });
    return (c,point,age,duration,k,front,owner)=>{
      ctx=c;
      const e={x:point.x/k,y:point.y/k,duration},p=age/1.65;
      ctx.save();
      try{
        ctx.translate(point.x,point.y);ctx.scale(k,k);
        if(!front){
          garden(e,p);
          if(age<1.05)wake(e,age/1.05);
          return;
        }
        const flash=.8-5.5*age;
        if(flash>0){
          ctx.save();ctx.globalCompositeOperation="screen";
          arc((owner.x-point.x)/k,(owner.y-point.y)/k,owner.r/k,owner.r/k);
          paint(tint("#ffffff",flash*.33));ctx.restore();
        }
        if(age<.72){
          const drag=.08**age,travel=(1-drag)/(60*(1-.08**(1/60)));
          ctx.save();ctx.globalCompositeOperation='lighter';
          const alpha=ctx.globalAlpha;
          for(const m of particles){
            const life=m.life-age;
            if(life<=0)continue;
            ctx.globalAlpha=alpha*life/.72;
            mote({x:m.vx*travel,y:m.vy*travel,vx:m.vx*drag,vy:m.vy*drag,
                  life,maxLife:.72,size:m.size})
          }
          ctx.restore();
        }
        bloomLabel(e,p);
      }finally{ctx.restore();ctx=null}
    }
}
function create(config={}){
 const make=config.surface||((w,h)=>{if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);if(typeof document!=='undefined'){let a=document.createElement('canvas');a.width=w;a.height=h;return a}return null});
 const low=config.quality==='low',sprites=new Map();let last=null;
 function stamp(c,x,y,seed,r,angle){
  const id=Math.floor(rand(seed+559)*23);
  if(!sprites.has(id)){
   let b=make(88,88);
   if(b){const d=b.getContext('2d');d.scale(3.5,3.5);d.translate(12.5,12.5);
    for(let j=0;j<5;j++)leaf(d,0,0,rand(91*j+id)*T,4.2+rand(27*j+9*id)*6.1,(j+id)%3,.26);
    if(id<14){
     blossom(d,-1.8,-1.1,3.2+rand(11+id)*2,.5+id,id%4===0?1:0);
     if(id%2===0)blossom(d,3.7,1.5,2.9,-.4+id,1)
    }else if(id<18){dot(d,0,0,1.1,lime);dot(d,2.5,1.6,.86,white)}
   }sprites.set(id,b)
  }
  const b=sprites.get(id);
  if(b){at(c,x,y,angle,r);c.drawImage(b,-12.5,-12.5,25,25);c.restore()}
  else blossom(c,x,y,3*r,angle,id%3)
 }
 // Separate the stable terrain from its animated overlays. A changed footprint
 // invalidates only its old and new extent, independent of the battle clock.
 function newBed(B,k){
  const scale=low?1:Math.min(3,Math.max(1,config.groundScale||1));
  const w=Math.ceil(B.w*scale),h=Math.ceil(B.h*scale);
  const canvas=make(w,h);
  const bed={...B,k,scale,canvas,cs:[],lights:new Map(),alpha:1,lo:B.x+B.w,top:B.y+B.h,hi:B.x,bottom:B.y};
  if(canvas){
   const d=bed.d=canvas.getContext('2d');
   bed.texture=make(w,h);
   bed.drawn=new Set();
   bed.art=bed.texture.getContext('2d');
   bed.art.setTransform(scale,0,0,scale,-B.x*scale,-B.y*scale);
   d.setTransform(scale,0,0,scale,-B.x*scale,-B.y*scale);d.lineJoin=d.lineCap='round';
   bed.fill=ramp(d,B.x,B.y,B.x+B.w*.4,B.y+B.h,['#136850cb','#1b684bd9','#104c45dc','#134c3bd8']);
  }
  return bed
 }
 function repaint(c,bed,x0,y0,x1,y1){
  const {cs,k,scale}=bed,B=bed,margin=12*k,pitch=(low?25:17.6)*k;
  const l=B.x+Math.floor((Math.max(B.x,x0)-B.x)*scale)/scale;
  const t=B.y+Math.floor((Math.max(B.y,y0)-B.y)*scale)/scale;
  const r=B.x+Math.ceil((Math.min(B.x+B.w,x1)-B.x)*scale)/scale;
  const b=B.y+Math.ceil((Math.min(B.y+B.h,y1)-B.y)*scale)/scale;
  if(l>=r||t>=b)return;
  const near=o=>o.x+o.r>=l-margin&&o.x-o.r<=r+margin&&o.y+o.r>=t-margin&&o.y-o.r<=b+margin;
  const local=cs.filter(near);
  c.save();c.beginPath();c.rect(l,t,r-l,b-t);c.clip();
  if(bed.canvas)c.clearRect(l,t,r-l,b-t);
  // Omit covered circumferences and compute each exposed arc only once.
  const arcs=outline(cs,near);
  const path=new Path2D();
  for(const [o,a,z]of arcs){
   path.moveTo(o.x+o.r*cos(a),o.y+o.r*sin(a));path.arc(o.x,o.y,o.r,a,z);
  }
  function edge(w,col){if(arcs.length){c.lineWidth=w*k;c.strokeStyle=col;c.stroke(path)}}
  edge(9,'#3cf7971e');edge(4.6,'#3cec943a');
  c.save();c.beginPath();
  for(const o of local){c.moveTo(o.x+o.r,o.y);c.arc(o.x,o.y,o.r,0,T);c.closePath()}
  c.clip();
  c.fillStyle=bed.fill||ramp(c,B.x,B.y,B.x+B.w*.4,B.y+B.h,['#136850cb','#1b684bd9','#104c45dc','#134c3bd8']);
  c.fillRect(l,t,r-l,b-t);
  for(const o of cs)if(!o.trail&&o.x+o.r*1.3>=l&&o.x-o.r*1.3<=r&&o.y+o.r*1.3>=t&&o.y-o.r*1.3<=b)
   glow(c,o.x,o.y,o.r*1.3,'#8bcc36',.40);
  edge(17,'#83fd7645');edge(7,'#c9ff972f');
  c.globalAlpha*=bed.alpha;
  for(let i=0;i<8;i++){
   const x=B.x+rand(39+i)*B.w,y=B.y+rand(108+i)*B.h;
   if(x+92*k>=l&&x-92*k<=r&&y+68*k>=t&&y-68*k<=b)
    glow(c,x,y,92*k,i%2?'#75c742':'#178f73',.3,.71)
  }
  // Lazily stamp flowers into one texture. Moving borders reveal the same
  // artwork without re-rotating and re-sampling the whole field.
  const left=Math.floor((l-B.x)/pitch)-1,right=Math.ceil((r-B.x)/pitch)+1;
  const top=Math.floor((t-B.y)/pitch)-1,bottom=Math.ceil((b-B.y)/pitch)+1;
  const lights=bed.lights;
  for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
   const n=i+133*j+9931,highlight=(i+j*4)%5===0;
   const painted=bed.drawn&&bed.drawn.has(n);
   if(painted&&!highlight)continue;
   const rnd=rand(n),x=B.x+(i+.22+.57*rnd)*pitch,y=B.y+(j+.19+.65*rand(n+431))*pitch;
   const th=rnd*T+.13*sin(x*.088+y*.03);
   if(!painted){
    stamp(bed.art||c,x,y,n,k*(.54+.53*rand(n+275)),th);
    if(bed.drawn)bed.drawn.add(n);
   }
   const sx=x-3*k,sy=y-6*k;
   if(highlight&&sx>=l&&sx<r&&sy>=t&&sy<b){
    if(local.some(o=>(sx-o.x)**2+(sy-o.y)**2<o.r*o.r))
     lights.set(n,{x:sx,y:sy,th,phase:11*rnd});
    else lights.delete(n);
   }
  }
  if(bed.texture)c.drawImage(bed.texture,(l-B.x)*scale,(t-B.y)*scale,(r-l)*scale,(b-t)*scale,l,t,r-l,b-t);
  c.restore();
  edge(2.7,'#205f45');edge(1.54,'#a4ef71');edge(.52,'#f3ffbc');
  const rClip=r;
  for(const [o,lo,hi]of arcs){
   // Anchor each leaf to its disk, not to the length of a changing arc.
   const {x,y,r}=o,steps=Math.max(1,Math.round(T*r/(33*k))),step=T/steps;
   for(let n=Math.max(0,Math.ceil(lo/step-.42));n<steps;n++){
    const a=(n+.42)*step;if(a>=hi)break;
    const xx=x+r*cos(a),yy=y+r*sin(a);
    if(xx<l-margin||xx>rClip+margin||yy<t-margin||yy>b+margin)continue;
    at(c,xx,yy,a,k);
    if(!o.trail||rand(o.x*4)>.46){leaf(c,0,0,-.49,8.5,0);leaf(c,0,0,-2.18,7.6,1)}
    if(!o.trail&&n%3===1)blossom(c,0,0,4.1,-a);else dot(c,0,0,1.16,pale);
    c.restore()
   }
  }
  c.restore()
 }
 function field(c,f){
  const t=f.t,B=f.bounds,k=f.cell/31.5,fields=f.fields;
  if(!fields||!fields.length){last=null;return}
  if(!last||last.k!==k||last.x!==B.x||last.y!==B.y||last.w!==B.w||last.h!==B.h)
   last=newBed(B,k);
  const bed=last,cs=bed.cs;
  let l=Infinity,top=Infinity,r=-Infinity,b=-Infinity,big=0,count=0;
  function dirty(o){
   const pad=(o.trail?o.r:o.r*1.3)+14*k;
   l=Math.min(l,o.x-pad);top=Math.min(top,o.y-pad);r=Math.max(r,o.x+pad);b=Math.max(b,o.y+pad)
  }
  for(const src of fields){
   if(!(src.r>0&&src.age>=0))continue;
   // At normal spacing start the fresh disk tangent to the previous disk.
   const radius=src.r*(src.trail ? .20+.80*sm(src.age/.15) : .10+.90*ease(src.age/.43));
   const old=cs[count];
   if(!old||old.x!==src.x||old.y!==src.y||old.r!==radius||old.trail!==src.trail){
    if(old)dirty(old);
    const o=cs[count]={x:src.x,y:src.y,r:radius,trail:src.trail};
    dirty(o)
   }
   cs[count++].src=src;
   big=Math.max(big,radius)
  }
  for(let i=count;i<cs.length;i++)dirty(cs[i]);
  cs.length=count;
  if(!count){last=null;return}
  const alpha=1-.53*sm((big/k-105)/157);
  if(!bed.canvas||alpha!==bed.alpha){l=B.x;top=B.y;r=B.x+B.w;b=B.y+B.h;bed.alpha=alpha}
  if(l<r){
   // Blit just the occupied portion of the terrain into the arena.
   bed.lo=B.x+B.w;bed.top=B.y+B.h;bed.hi=B.x;bed.bottom=B.y;
   for(const o of cs){
    const m=o.r+13*k;
    bed.lo=Math.min(bed.lo,o.x-m);bed.top=Math.min(bed.top,o.y-m);
    bed.hi=Math.max(bed.hi,o.x+m);bed.bottom=Math.max(bed.bottom,o.y+m)
   }
   repaint(bed.d||c,bed,l,top,r,b);
  }
  if(bed.canvas){
   const sc=bed.scale,x=Math.max(0,Math.floor((bed.lo-B.x)*sc)),y=Math.max(0,Math.floor((bed.top-B.y)*sc));
   const w=Math.min(bed.canvas.width,Math.ceil((bed.hi-B.x)*sc))-x;
   const h=Math.min(bed.canvas.height,Math.ceil((bed.bottom-B.y)*sc))-y;
   if(w>0&&h>0)c.drawImage(bed.canvas,x,y,w,h,B.x+x/sc,B.y+y/sc,w/sc,h/sc)
  }
  // Only light and growth move each frame. No gameplay state is sampled by timeouts.
  const g=(t*.53+.28)%T;
  for(const [id,p] of bed.lights){
   if((id%7)>=(low?3:5))continue;
   spark(c,p.x,p.y,3.8*k,white,alpha*(.5+.5*sin(4*t+p.phase)),p.th+.13*sin(t*1.84+p.phase))
  }
  for(const o of cs){
   const s=o.src;
   if(!o.trail){
    const x=o.x+o.r*cos(g),y=o.y+o.r*sin(g);
    if(!cs.some(q=>q!==o&&(x-q.x)**2+(y-q.y)**2<q.r*q.r))spark(c,x,y,7*k,pale,.95,g)
   }
   const fresh=o.trail?s.age<.51:s.age<1.18;
   const growing=s.growthAge>=0&&s.growthAge<.94&&s.previousRadius!=null;
   if(!fresh&&!growing)continue;
   at(c,o.x,o.y,0,k);
   if(o.trail&&fresh){
    const u=sat(s.age/.51);
    glow(c,0,0,o.r/k*1.1,'#90ff62',.43*(1-sm(s.age/.45)));
    at(c,0,0,0,1,1-sm(u));
    leaf(c,2,-3*u,.9,11*ease(u*3),1);leaf(c,0,-3*u,-.8,12*ease(u*3),0);spark(c,0,-19*u,5,white);c.restore()
   }
   if(!o.trail&&fresh)grow(c,s.age,o.r/k);
   if(growing){
    const u=sat(s.growthAge/.94),a=1-sm(u),r=o.r/k;
    arc(c,0,0,s.previousRadius/k,pale,1.05,a*.7);
    arc(c,0,0,s.previousRadius/k+(r-s.previousRadius/k)*ease(u*1.35),lime,3.75,a*.7);
    for(let j=0;j<16;j++){
     const an=T*j/16+.02*t,x=(r-3)*cos(an),y=(r-3)*sin(an);
     leaf(c,x,y,an+1.88,12*sin(PI*u),1);spark(c,x,y,5.6*sin(PI*u),pale)
    }
   }
   c.restore()
  }
 }
 function grow(c,t,r){
  const u=sat(t/1.18),a=1-sm((u-.37)/.63);
  at(c,0,0,0,1,a);glow(c,0,0,r*1.64,'#80f253',.43);
  arc(c,0,0,r,white,1.9,.92);arc(c,0,0,r*(.64+.5*ease(u)),lime,1.24,.68);
  for(let i=0;i<10;i++){
   at(c,0,0,T*i/10+.25*ease(t/.86));
   const L=r*(i%2?.79:.99),b=12*sin(u*PI);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(b,-L*.64,-b*.7,-L*.79,0,-L);stroke(c,i%2?'#e1ff9eb8':'#b3ffca',1.46);
   leaf(c,1,-L*.52,1.2,21*sm(t/.29),1,.26);leaf(c,-2,-L*.74,-.98,13*sm(t/.33),0,.28);
   blossom(c,0,-L,(i%2?6:9)*ease(t/.37),t,i%2);spark(c,1,-L-4,10*abs(sin(PI*u)),white,.87);
   c.restore()
  }c.restore()
 }
 function bud(c,b,t,k){
  const a=b.age,d=a-b.delay;if(a<0||d>=.69)return;
  const phase=b.seed||0,u=ease(a/.31),unfold=sm((d+.105)/.187),fade=1-sm((d-.19)/.50),sway=sin(t*3.4+phase*3);
  const h=17*u+1.7*sway,dx=2.2*sway*u;
  at(c,b.x,b.y,0,k,fade);
  glow(c,0,1,16,'#072428',.85,.41);arc(c,0,1,11,mint,.88,.95,0,T,3.6);
  c.beginPath();c.moveTo(0,2);c.quadraticCurveTo(5,-h*.43,dx,-h);stroke(c,deep,4.5);stroke(c,'#c3fc6b',2.3);
  leaf(c,1,-3,1.1+u*.12,16*u,1);leaf(c,0,-5,-1.1,14*u,0);
  at(c,dx,-h,.13*sway,.1+.90*u);
  glow(c,0,-4,26+unfold*14,'#d2f952',.62);
  if(unfold<1){
   at(c,0,0,0,1,1-unfold);
   const v=sm(a/b.delay);
   for(let i=-1;i<=1;i++){
    at(c,0,1,i*(.43+.32*unfold));
    petal(c,18+6*v-abs(i)*4,9.3,'#fffce4',i?'#ffd85e':'#fff7a4','#ffa93c');c.restore()
   }
   for(let s of [-1,1]){
    at(c,0,1,s*(.31+unfold*.56));c.scale(s,1);
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-9,-1,-8,-15);c.quadraticCurveTo(-1,-9,1,-3);c.closePath();ink(c,'#449d4c');stroke(c,'#a6eb64',1.1);c.restore()
   }
   arc(c,0,-10,16.5,gold,.91,.92,-PI/2,-PI/2+T*v);
   spark(c,0,-23,3+v*4,white,1,0,.72);c.restore()
  }
  if(unfold>0){
   const r=unfold*(19.2+4.6*Math.exp(-((d-.09)**2)/.011))*(.68+.32*fade);
   starFlower(c,0,-9,r,.26*sway-.47*(1-unfold));
   if(d>=0){
    const q=sat(d/.51);
    arc(c,0,-9,17+19*ease(q),pale,1.65,1-sm(q));
    for(let j=0;j<10;j++){const v=j*T/10+.21*q,l=12+(24+rand(j+41)*15)*ease(q);
     spark(c,l*cos(v),l*sin(v)-9,(2+rand(j)*4)*(1-q),j%2?pale:white,1,v)}
   }
  }c.restore();c.restore()
 }
 function pollen(c,s,k){
  const pts=s.trail||[],last=pts.at(-1)||s;
  const angle=atan2(s.y-last.y,s.x-last.x);
  if(pts.length){
   const p=pts.concat(s);
   for(let i=1;i<p.length;i++){
    const q=i/(p.length-1),a=p[i-1],b=p[i],h=sin(i*1.34+(s.age||0)*11);
    const v=[a.x,a.y,b.x,b.y];line(c,v,'#ffd552',8.1*k*q,.21*q);
    line(c,v,'#ffde5b',4.3*k*q,.83*q);line(c,v,white,1.75*k*q,.99*q);
    if(i%2)dot(c,a.x+h*4*k,a.y+6*k*h,1.39*k*q,pale)
   }
  }
  at(c,s.x,s.y,angle,k);
  glow(c,0,0,21,'#ffcd30',.92);glow(c,0,0,15,'#fff5a8',.94,.51);
  leaf(c,-2,0,-1.05,13,1,.19);leaf(c,-2,0,-2.11,13,0,.21);
  dot(c,0,0,5.3,'#f9af24');dot(c,.7,-.4,3.9,pale);spark(c,1,-.45,8,white,.99,.1,1.18);c.restore()
 }
 function burst(c,p,k){
  const u=p.age/.42;if(u<0||u>=1)return;
  at(c,p.x,p.y,0,k,1-sm(u));const R=7+22*ease(u);
  glow(c,0,0,34,'#ffc944',.9);arc(c,0,0,R,pale,1.3);
  for(let j=0;j<9;j++){
   const b=T*j/9,l=R*(.76+.72*rand(43+j));
   at(c,cos(b)*l,sin(b)*l,b+1.58);petal(c,9*(1-u),3,white,gold,lime,false);c.restore()
  }spark(c,0,0,24*(1-u),white,1,.18,1.15);c.restore()
 }
 function healing(c,o,event,t,k){
  if(!event||event.since<0||event.since>.31)return;
  const a=1-sm(event.since/.31),r=o.r/k+3;
  at(c,o.x,o.y,0,k,a);
  glow(c,0,21,r+17,'#75ff96',.36,.33);
  for(let j=0;j<3;j++){
   let q=(t*1.54+j/3)%1,b=t*1.22+j*2.39;
   const x=cos(b)*(r+4),y=10-q*38;
   at(c,x,y,0,.88,sin(PI*q));glow(c,0,0,10,jade,.91);
   line(c,[-3.9,0,3.9,0],mint,2.35);line(c,[0,-3.9,0,3.9],white,2.35);c.restore()
  }
  for(let j=0;j<2;j++){
   const a=t*2.3+PI*j;
   arc(c,0,r*.65,r+4,lime,1.65,.93,a,a+2.3,r*.345);
   const x=cos(a)*(r+4),y=r*.65+sin(a)*r*.345;
   leaf(c,x,y,a-1.62,8,1);spark(c,x,y,5.4,white)
  }c.restore()
 }
 let oldOpening=null,origin=null;
 function opening(c,o,U,t,k,front){
  if(!U||U.age<0||U.age>=1.65){origin=null;return}
  const start=t-U.age;
  if(!origin||Math.abs(origin.start-start)>.001)
   origin={start,x:U.castX??o.x,y:U.castY??o.y};
  if(!oldOpening)oldOpening=classicGarden(low);
  oldOpening(c,origin,U.age,U.duration,k,front,o)
 }
 function liberation(c,o,U,t,k){
  opening(c,o,U,t,k,false);
  if(!U||U.age<0||U.age>U.duration+.43)return;
  const a=U.age,d=U.duration,fade=1-sm((a-d)/.43);
  at(c,o.x,o.y,0,k,fade);
  const crown=ease(a/.42);
  for(const side of [-1,1]){
   at(c,0,0,0,crown+.001);c.scale(side,1);
   const sway=2.9*sin(t*3);
   c.beginPath();c.moveTo(1,24);c.bezierCurveTo(40,33,52,-11,26+sway,-45);stroke(c,'#466832',3.55);stroke(c,pale,1.73);
   for(let j=0;j<6;j++){
    const b=j/5,x=16+22*sin(b*2.1),y=24-b*52;
    leaf(c,x,y,1.45-b*1.05+.06*sin(4*t+j),11+5*b,j%2,.23)
   }
   blossom(c,28+sway,-42,7.1,.31*sin(t*2),1);c.restore()
  }
  for(let j=0;j<7;j++){
   let b=(-.93+j*.31),s=sat(d-a-j);
   let x=sin(b)*43,y=-cos(b)*42;
   at(c,x,y,b,1,(.18+.82*s)*crown);
   glow(c,0,0,10,gold,.81);spark(c,0,0,5.7,pale,1,0,.68);c.restore()
  }
  const p=sat(a/d);arc(c,0,0,34,'#f9e480',1.32,.99,-PI/2,-PI/2+T*(1-p));
  c.restore()
 }
 function response(c,o,e,t,k){
  if(e.since<0||e.since>.29)return;
  const a=1-sm(e.since/.29),r=e.r/k+6,phase=t*1.46;
  at(c,e.x,e.y,0,k,a);
  glow(c,0,0,r*1.55,'#f3a224',.4);
  for(let j=0;j<5;j++){
   const b=T*j/5+phase*.32;
   at(c,0,0,b);
   c.beginPath();c.moveTo(-.58*r,-.85*r);c.bezierCurveTo(-.24*r,-.94*r,-.17*r,-1.23*r,0,-1.29*r);c.bezierCurveTo(.19*r,-1.11*r,.21*r,-r,.57*r,-.85*r);stroke(c,'#fff19a',1.66);
   spark(c,0,-r*1.28,4.8,gold);
   c.restore()
  }
  const u=(t*2.46)%1;
  arc(c,0,0,r*(1.09+.41*u),gold,1.8,1-sm(u));
  for(let j=0;j<7;j++){
   const b=T*j/7+.45*t,d=(t*2.15+rand(j+7))%1;
   const R=r*(.87+.77*(1-d));
   spark(c,cos(b)*R,sin(b)*R,6.4*sin(PI*d),pale,.97,b+PI/2,.43)
  }c.restore()
 }
 function draw(c,f,layer='all'){
  const k=(f.cell||31.5)/31.5,t=f.t,o=f.owner,B=f.bounds||{x:45,y:45,w:630,h:630};
  c.save();
  try{
   c.lineCap=c.lineJoin='round';c.beginPath();c.rect(B.x,B.y,B.w,B.h);c.clip();
   if(layer==='ground'||layer==='all')field(c,{...f,bounds:B,cell:31.5*k});
   if(layer==='action'||layer==='all'){
    if(o)liberation(c,o,f.ultimate,t,k);
    for(const b of f.buds||[])bud(c,b,t,k);
    for(const h of f.responses||[])response(c,o,h,t,k);
    for(const p of f.shots||[])pollen(c,p,k)
   }
   if(layer==='front'||layer==='all'){
    if(o){healing(c,o,f.heal,t,k);opening(c,o,f.ultimate,t,k,true)}
    for(const h of f.hits||[])burst(c,h,k)
   }
  }finally{c.restore()}
 }
 return {draw,reset(){last=null;origin=null;sprites.clear()}}
}
// 可选的旧版镜头震动偏移。由宿主在绘制战场前使用一次。
function castShake(U,cell=31.5){
 if(!U||U.age<0||U.age>=1.65)return {x:0,y:0};
 const n=Math.floor(U.age*60+.00001),k=8*cell/31.5*.035**U.age;
 return {x:(2*rand(311+n*2)-1)*k,y:(2*rand(312+n*2)-1)*k}
}
root.VerinaFX={create,castShake};
})(typeof window==='undefined'?globalThis:window);
