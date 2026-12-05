/* 索拉里斯团子大对局 | 漂泊者·导电 | Canvas 2D, visual effects only */
(function(root){
'use strict';
// Shield, arrows, grappling claw and magazine discharge. Visual input is read-only.
// Positions and radii are arena units; phase ages are seconds. No local game clock.
function drawArms(c,f,layer,low){
 const {PI,sin,cos,hypot,atan2}=Math,T=2*PI,k=(f.cell||31.5)/31.5,t=f.t||0;
 const ink='#1b1035',violet='#9047ff',lilac='#d4a5ff',ice='#97deff',gold='#ffcf71',ivory='#fff3c2',white='#fffaff';
 const unit=x=>Math.min(1,Math.max(0,x)),out=x=>1-(1-unit(x))**3;
 const wave=i=>sin(i*17.37+sin(i*11.71)*3.15);
 function stroke(s,w){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
 function fill(s){c.fillStyle=s;c.fill()}
 function path(p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
 function ln(p,s,w){path(p);stroke(s,w)}
 function poly(p,s){path(p);c.closePath();fill(s)}
 function arc(r,a,b,s,w){if(r<=0||b<=a)return;c.beginPath();c.arc(0,0,r,a,b);stroke(s,w)}
 function glow(x,y,r,s,a){
  if(r<.1||a<.01)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,s);g.addColorStop(.31,s+'84');g.addColorStop(1,s+'00');
  const prev=c.globalAlpha;c.globalAlpha*=unit(a);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=prev
 }
 function taper(x,y,a,L,w,s){
  const u=cos(a),v=sin(a);
  poly([x-L*u,y-L*v,x+w*v,y-w*u,x+L*u,y+L*v,x-w*v,y+w*u],s)
 }
 function flare(x,y,a,r,s=white){
  if(r<.05)return;
  taper(x,y,a,r,.093*r,s);taper(x,y,a+PI/2,.72*r,.073*r,ivory);
  if(r>12)taper(x,y,a+.68,.39*r,.04*r,ice)
 }
 // Anchors stay fixed while spikes move continuously along the current.
 function wire(x,y,u,v,amp,w,seed,color=violet){
  const dx=u-x,dy=v-y,d=hypot(dx,dy);if(d<.1)return;
  const n=Math.min(low?18:40,Math.max(4,Math.ceil(d/(low?14:9)))),sx=-dy/d,sy=dx/d;
  c.beginPath();c.moveTo(x,y);
  for(let i=1;i<n;i++){
   const q=(i+.23*wave(i+seed))/n,phase=i*13.57+seed;
   const off=amp*(sin(t*13+phase)*.54+sin(t*25-phase*3.9)*.46)*(.5+.5*sin(q*PI));
   const xx=x+dx*q+sx*off,yy=y+dy*q+sy*off;
   c.lineTo(xx,yy);
   if(!low&&i%7===4&&n>7){
    c.lineTo(xx+dx/n-sx*off*.73,yy+dy/n-sy*off*.73);
    c.lineTo(xx+dx/n*1.68+sx*off*2.1,yy+dy/n*1.68+sy*off*2.1);
    c.moveTo(xx,yy)
   }
  }
  c.lineTo(u,v);
  if(!low)stroke(color+'44',w*5.1);
  stroke(color,w*2.55);stroke(white,w)
 }
 function burst(p,R,n,seed,span=T){
  for(let i=0;i<n;i++){
   const a=span*((i+.45)/n-.5)+(span===T?seed:0)+.10*wave(i+seed);
   const d=R*(.17+.22*wave(i+seed*.29)+.73*out(p*1.42));
   const L=(1-p)*R*(.037+.077*(i%4)/3);
   taper(cos(a)*d,sin(a)*d,a,L,.55+L*.092,i%3?lilac:gold)
  }
 }
 function shield(e,p){
  const R=(e.r||f.cell*2.5)/k, r=R*(.37+.63*out(p*2.7)),q=1-out((p-.32)/.68);
  const sweep=e.halfAngle||1.15,half=sweep*(.78+.22*out(p*3));
  c.globalAlpha*=1-unit((p-.45)/.55)**2;
  const g=c.createRadialGradient(0,0,0,0,0,r);
  g.addColorStop(0,'#6824db00');g.addColorStop(.55,'#8149ff46');g.addColorStop(.91,'#ac7effa3');g.addColorStop(1,'#dcfaffad');
  c.beginPath();c.moveTo(0,0);c.arc(0,0,r,-half,half);c.closePath();fill(g);
  glow(r*.67,0,r*.72,'#9e5cff',.44);
  arc(r,-half,half,'#753bf560',10);arc(r,-half,half,ink,4.6);
  arc(r,-half,half,lilac,3.4);arc(r,-half+.018,half-.018,white,1.45);
  const pr=half/4;
  for(let i=-4;i<4;i++){
   const a=i*pr;
   arc(r*.89,a+.02,a+pr-.022,ink,4.1);
   arc(r*.89,a+.02,a+pr-.022,(i+4)%3?gold:ice,2.1);
   arc(r*.84,a+.03,a+pr*.59,white,.75)
  }
  for(const s of [-1,1]){
   const a=s*half,x=r*cos(a),y=r*sin(a);
   taper(x*.63,y*.63,a,.4*r,1.1,ivory);
   wire(x,y,r*.94,0,6,.87,s+14);
   flare(x,y,a,10*(1-p));
   taper(r*.87,r*.39*s,s*.12,r*(.08+.28*q),1.55,white)
  }
  for(let i=-1;i<=1;i++){
   const l=r*(.63+.17*q),z=i*r*.24;
   ln([l-14,z-6,l-6,z,l-14,z+6],ivory,1.8)
  }
  flare(r,0,0,26*(1-p));burst(p,R,low?8:15,0,half*2)
 }
 function arrow(e){
  const strong=e.enhanced,len=Math.min(strong?86:63,Math.max(10,e.age*18*31.5)),a=strong?1.15:1;
  const g=c.createLinearGradient(-len,0,4,0);
  g.addColorStop(0,'#7326fa00');g.addColorStop(.55,'#7544ebc2');g.addColorStop(.9,strong?ice:lilac);g.addColorStop(1,white);
  poly([-len,0,-11,-5*a,3,0,-11,5*a],g);
  taper(-len*.41,0,0,len*.54,1.23*a,white);
  if(strong){
   if(!low)wire(-len,0,-3,0,4.5,.75,4.51+(e.angle||0)*13);
   taper(-len*.43,-4,-.06,len*.25,.74,ice);taper(-len*.39,4,.11,len*.21,.8,gold)
  }
  glow(0,0,strong?20:14,strong?'#63baff':'#be7bff',.87);
  c.scale(a,a);
  poly([11,0,-8,-6.3,-4,0,-8,6.3],ink);
  poly([10,0,-6,-4.7,-1,0,-6,4.7],strong?ice:gold);
  poly([9,0,-4,-2.4,-1,0,-4,2.4],white);
  for(const s of [-1,1])taper(-9,s*3,-s*.59,5,.95,strong?white:ivory);
  if(strong)flare(1,0,.06,9)
 }
 function muzzle(p,strong){
  const r=strong?43:23,spread=strong?.98:.62;
  c.globalAlpha*=1-p*p;
  const d=r*(.27+.73*out(p*1.6));
  arc(d,-spread,spread,'#ab62ff73',5.1);arc(d,-spread,spread,ice,1.4);
  glow(0,0,r*.82,'#c57bff',.92*(1-p));flare(0,0,.15,(1-p)*r);
  const n=strong?10:5;
  for(let i=0;i<n;i++){
   const a=strong?(i-4)*PI/18:(i-2)*.135;
   taper(cos(a)*d,sin(a)*d,a,r*(1-p)*.37,.85,i%3?white:gold)
  }
 }
 function hook(e,p){
  const dx=e.tx-e.x,dy=e.ty-e.y,d=hypot(dx,dy)/k;
  const pull=e.phase==='pull',flight=e.phase==='flight',strength=pull?1.33:1;
  c.rotate(atan2(dy,dx));
  if(d>3){
   path([0,0,d,0]);stroke(ink,5.4*strength);stroke(violet,3.1*strength);stroke(white,.92*strength);
   const pitch=low?26:19;
   for(let x=d-13;x>20;x-=pitch){
    taper(x,0,0,7,3,ink);taper(x,0,0,5.7,1.96,pull?ice:gold);taper(x,0,0,3.5,.95,ink)
   }
   if(!flight)wire(0,0,d,0,pull?7:3.6,pull?1:.7,11);
   if(!flight||d>38){
    const v=(e.age*(pull?2.8:1.7))%1,x=d*v;
    glow(x,0,13,lilac,.72);flare(x,0,0,pull?17:10)
   }
   if(pull){
    for(const s of [-1,1]){
     taper(d*.5,s*7,-s*.037,d*.41,.65,ice);
     if(!low)wire(0,0,d*.6,s*5,3,.5,s*11,ice)
    }
   }
  }
  c.translate(d,0);
  const open=flight?.19:.23+.77*out(e.age/.11+(pull?1:0));
  // The claw splays backwards on contact, so a wall cannot hide its silhouette.
  glow(-5,0,24,'#a65cff',.87);
  for(const s of [-1,1]){
   c.save();c.scale(1,s);
   const h=5+open*8;
   const a=[1,0,-5,4,-9,h,-18,h+2,-14,h-2,-14,h-5,-8,1];
   path(a);c.closePath();stroke(ink,2.95);fill(gold);
   poly([0,0,-5,4,-9,h,-16,h+1,-11,h-2,-8,4],ivory);
   taper(-9,h-2,-.72,3.25,1.1,violet);c.restore()
  }
  taper(-6,0,0,11,4.1,ink);taper(-4,0,0,9,2.7,ice);taper(-4,0,0,7,1.25,white);
  if(!flight){
   const r=17+2*sin(t*9);
   // The charging arc is centered slightly inside the wall.
   c.translate(-12,0);c.rotate(-atan2(dy,dx));
   for(let j=0;j<4;j++){
    const a=j*T/4+.13+t*.8;
    arc(r,a,a+1.03,violet,3.8);arc(r,a,a+1.03,white,1.1)
   }
   if(!pull)arc(r+4,-PI/2,-PI/2+T*(1-p),gold,2.15);
   if(!pull&&p<.66)burst(p/.66,35,9,33);
   flare(0,0,t*.7,6+5*sin(PI*p))
  }
 }
 function charged(p){
  const r=32+23*(1-out(p*1.1));
  c.globalAlpha*=1-unit((p-.59)/.41);
  for(let j=0;j<6;j++){
   const a=T*j/6+.5*p;
   arc(r,a,a+.8,'#7c34ff8e',6);arc(r,a,a+.8,ice,1.55);
   taper(r*cos(a),r*sin(a),a,5,1.8,gold);
   if(j%2===0)flare(r*cos(a),r*sin(a),a,13*sin(p*PI))
  }
  arc(32+28*out(p),0,T,'#e8d2ff97',1.16)
 }
 function blast(e,p,dense){
  const phase=(e.seed||0)*2.399,R=(e.r||94.5*k)/k,r=R*(.13+.87*out(p*2.3));
  const n=low?5:dense?7:10,fade=1-unit((p-.22)/.78);
  c.globalAlpha*=fade*(dense?.76:1);
  const color=dense?'#7540ef':violet;
  const g=c.createRadialGradient(0,0,r*.18,0,0,r);
  g.addColorStop(0,'#c0acff13');g.addColorStop(.69,'#583edf21');g.addColorStop(.96,'#996fff59');g.addColorStop(1,'#cfefff1a');
  c.beginPath();c.arc(0,0,r,0,T);fill(g);
  arc(R,0,T,'#ceb4ff8d',.95);arc(r,0,T,'#773cff64',5.6);arc(r,0,T,ice,1.2);
  for(let i=0;i<n;i++){
   const a=i*T/n+phase+.13*p,u=cos(a),v=sin(a);
   const q=r*(.54+.13*wave(i+phase));
   taper(q*u,q*v,a,r*(.11+.05*wave(i)),R*.038*fade,ink);
   taper(q*u,q*v,a,r*.16,1.1*fade,i%2?lilac:ice);
   if(i%3===0)wire(12*u,12*v,u*r,v*r,7,1.05,i*2+phase,color);
   arc(r,a+.03,a+T/n*.63,i%3?white:ivory,1.82*fade+.13)
  }
  glow(0,0,r*.57,'#b479ff',.9*fade);flare(0,0,-.08,r*.62*fade);
  if(!dense||!low)burst(p,r,low?6:11,phase)
 }
 function status(e,p,lock){
  const r=(e.targetRadius||26*k)/k+4;
  c.globalAlpha*=1-unit((p-.76)/.24);
  if(lock){
   for(let i=0;i<4;i++){
    const a=T*i/4+.38+.11*sin(t*8);
    arc(r+1,a,a+.77,ink,4.6);arc(r+1,a,a+.77,ice,2.2);arc(r+1,a,a+.35,white,.8);
    const b=a+.77,z=a+T/4;
    wire(cos(b)*r,sin(b)*r,cos(z)*r,sin(z)*r,4,.87,15*i);
   }
   c.translate(0,-r-6);
   const bolt=[3,-9,-7,1,-2,1,-4,8,7,-2,1,-2,3,-9];
   path(bolt);stroke(ink,3.2);fill(ivory);
  }else{
   c.translate(0,-r-5);c.save();c.scale(1,.28);
   arc(17,0,T,gold,3.2);c.restore();
   for(let i=0;i<3;i++){
    const a=2*i*PI/3+t*7.5,x=17*cos(a),y=5*sin(a);
    glow(x,y,10,gold,.8);flare(x,y,a*.23,7.1,ivory)
   }
  }
 }
 const events=f.events||[],front=layer==='front';
 let clusters=0;
 for(const e of events)if(e.type==='blast')clusters++;
 for(const e of events){
  const type=e.type;
  if(front?!(type==='paralyze'||type==='stun'||type==='hit'||type==='charged'):
    !(type==='shield'||type==='hook'||type==='shot'||type==='volley'||type==='arrow'||type==='blast'))continue;
  if(!(e.age>=0)||e.age>e.duration)continue;
  const p=unit(e.age/(e.duration||1));
  c.save();c.translate(e.x,e.y);c.scale(k,k);
  if(type!=='hook'&&e.angle)c.rotate(e.angle);
  switch(type){
   case 'shield':shield(e,p);break;
   case 'arrow':arrow(e);break;
   case 'hit':c.globalAlpha*=1-p;glow(0,0,27,'#b36bff',.91);flare(0,0,-.18,23*(1-p));burst(p,30,low?7:12,2);break;
   case 'shot':case 'volley':muzzle(p,type==='volley');break;
   case 'hook':hook(e,p);break;
   case 'charged':charged(p);break;
   case 'paralyze':case 'stun':status(e,p,type==='paralyze');break;
   case 'blast':blast(e,p,clusters>2);break;
  }
  c.restore()
 }
}

// 限定技 · 只读战场坐标与动画时钟。没有目标选择、碰撞或战斗结算。
function drawUltimate(c,f,layer,low){
  const {sin,cos,PI,abs,max,min,hypot}=Math,T=PI*2;
  const clamp=v=>min(1,max(0,v)),smooth=v=>(v=clamp(v),v*v*(3-2*v)),out=v=>1-(1-clamp(v))**3;
  const k=(f.cell||31.5)/31.5,front=layer==='front';
  const white='#fffaff',purple='#9047ff',pink='#d4a5ff',blue='#97deff',ivory='#fff3c2',gold='#ffcf71',ink='#1b1035';
  const hash=j=>{let z=sin(37.149*j+14.4)*15725.378;return z-Math.floor(z)};
  function opacity(a){c.save();c.globalAlpha*=clamp(a)}
  function stroke(col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function fill(col){c.fillStyle=col;c.fill()}
  function arc(r,a,b,col,w,flat=1){
    if(r<.05||b<=a)return;
    c.beginPath();c.ellipse(0,0,r,r*flat,0,a,b);stroke(col,w);
  }
  function glow(x,y,r,col,strength){
    if(r<.1||strength<=.001)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(.36,col+'88');g.addColorStop(1,col+'00');
    opacity(strength);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function facet(x,y,a,L,w,col){
    if(L<.05||w<.01)return;
    const dx=cos(a),dy=sin(a);
    c.beginPath();c.moveTo(x-L*dx,y-L*dy);c.lineTo(x-w*dy,y+w*dx);
    c.lineTo(x+L*dx,y+L*dy);c.lineTo(x+w*dy,y-w*dx);c.closePath();fill(col);
  }
  function glint(x,y,r,a,col=white){
    facet(x,y,a,r,r*.058,col);facet(x,y,a+PI/2,r*.58,r*.053,ivory);
  }
  function at(x,y,a=0){c.save();c.translate(x,y);if(a)c.rotate(a)}
  // Fixed endpoints and smoothly varying kinks keep arcs legible when slowed down.
  function bolt(x,y,tx,ty,amp,w,phase,col=purple){
    const dx=tx-x,dy=ty-y,d=hypot(dx,dy);
    if(d<1||w<.08)return;
    const n=min(low?14:26,max(4,Math.ceil(d/(low?19:12)))),nx=-dy/d,ny=dx/d;
    c.beginPath();c.moveTo(x,y);
    for(let i=1;i<n;i++){
      const u=(i+.25*sin(i*71.94+phase*.27))/n;
      const h=amp*(.68*sin(i*47.99+phase)+.42*sin(i*16.1-phase*.69))*(.36+.64*sin(PI*u));
      const px=x+dx*u+nx*h,py=y+dy*u+ny*h;c.lineTo(px,py);
      if(!low&&n>8&&i%8===3){
        c.lineTo(px+dx/n+nx*h*1.1,py+dy/n+ny*h*1.1);
        c.lineTo(px+dx*2.2/n+nx*h*.53,py+dy*2.2/n+ny*h*.53);c.moveTo(px,py);
      }
    }
    c.lineTo(tx,ty);stroke(col+'4b',w*5.2);stroke(col,w*2.5);stroke(white,w);
  }
  function rim(r,n,turn,span,w,col){
    for(let j=0;j<n;j++){
      const a=turn+T*j/n,b=a+T*span/n;
      arc(r,a,b,col,w);
      facet(r*cos(a),r*sin(a),a,w*2.45,w*1.16,j%2?ivory:gold);
    }
  }
  function veil(r,pow,edge,body){
    if(r<1)return;
    const g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,body+'2a');g.addColorStop(.65,body+'47');g.addColorStop(.91,edge+'2a');
    g.addColorStop(1,edge+'7e');opacity(pow);c.beginPath();c.arc(0,0,r,0,T);fill(g);c.restore();
  }
  function nock(p,age){
    const q=smooth(p),h=out(p*4),x=52+7*q,phase=age*29;
    if(!front){
      opacity(h);glow(3,0,104+28*q,'#6527e7',.62);glow(x,0,46+q*34,'#af7bff',.77);
      const r=64-18*q;
      arc(r,0,T,ink+'ba',3);arc(r,-PI/2,-PI/2+p*T,gold,2.35);
      rim(r+5,6,.18+q*2.3,.59,1.16,pink);
      for(let side of [-1,1]){
        c.beginPath();c.moveTo(-92-19*q,side*59);c.quadraticCurveTo(-30,side*(47+20*q),x,0);
        c.quadraticCurveTo(-8,side*45,-92-19*q,side*59);fill('#b790ff60');
        bolt(-48,side*32,x,0,4+5*q,.8+q*.5,phase+side*3,side>0?purple:'#6785ff');
      }
      for(let i=0;i<(low?10:21);i++){
        const u=(age*(.6+q*.85)+hash(i+12))%1,a=i*2.4+.6*u;
        const rad=(117+45*hash(i+37))*(1-u);
        const X=x+rad*cos(a),Y=.77*rad*sin(a);
        facet(X,Y,a,1.6+8*sin(PI*u),.45+u*.72,i%4?pink:gold);
      }
      c.restore();return;
    }
    opacity(h);
    at(x,0);
    const gate=41-19*q;
    c.scale(.49,1);rim(gate,4,-age*1.88,.76,1.66,ivory);
    arc(gate+4,.14,.14+T*p,blue,1.2);c.restore();
    for(const s of [-1,1]){
      bolt(35,29*s,x,0,2.51+q*2.8,.58+.51*q,phase+7*s,s>0?purple:'#699cff');
      facet(x+7,s*5.2,0,20+q*31,.68,s>0?gold:blue);
    }
    glow(x,0,18+18*q,'#f2c0ff',.92);glint(x,0,13+24*q,.05);
    if(p>.78){
      const v=smooth((p-.78)/.22);opacity(v);
      facet(x,0,0,92*v,1.28,white);glint(x,0,16+21*v,.73,gold);c.restore();
    }
    c.restore();
  }
  function rail(e,p,age){
    const d=hypot(e.x-(e.ox??e.x),e.y-(e.oy??e.y))/k,L=max(53,d+10);
    if(!front){
      let g=c.createLinearGradient(-L,0,0,0);
      g.addColorStop(0,'#512bde00');g.addColorStop(.35,'#803eff75');g.addColorStop(.83,'#aa65ffea');g.addColorStop(1,'#fff8de');
      facet(-L*.49,0,0,L*.53,22,g);facet(-L*.46,0,0,L*.49,4.1,'#d6dbff');
      for(let i=0;i<2;i++){
        const a=1-i*2;
        bolt(-L*.95,a*7,-3,0,8.8,1.36,age*37+a*4,i?'#6590ff':purple);
        facet(-L*.54,a*13,-a*.032,L*.42,.91,i?blue:ivory);
      }
      for(let j=0;j<(low?2:4);j++){
        const u=(j+.22)/4;if(d<62*u)continue;
        at(-d*u,0);c.scale(.32,1);
        arc(15+27*u,-1.35,1.35,'#bc90ffb4',3.2);arc(14+27*u,1.84,4.46,'#d7fbffbf',1.28);c.restore();
      }
      return;
    }
    const tail=min(L,160);
    glow(-13,0,52,'#8d43ff',.78);
    facet(-tail*.43,0,0,tail*.56,7.2,ivory);facet(-tail*.46,0,0,tail*.58,3.56,white);
    for(const s of [-1,1]){
      c.beginPath();c.moveTo(9,0);c.lineTo(-34,s*16);c.lineTo(-24,s*6);c.lineTo(-54,s*4);
      c.lineTo(-20,s*.7);c.closePath();fill(s===1?'#b894ff':'#94e5ff');stroke(white,1.26);
      facet(-38,s*13,-s*.21,19,1.12,gold);
    }
    glint(2,0,25,.08);glint(-25,0,8,.62,blue);
  }
  function well(r,p,age){
    const h=out(p*5.3),pressure=smooth(p),a0=-age*2.35;
    if(front){
      const d=22+20*(1-pressure);glow(0,0,d*1.8,'#7335e7',.58);
      rim(d,3,p*4.9,.61,1.54,ivory);
      glint(0,0,19+23*pressure,.08,white);glint(0,0,11+11*pressure,.8,blue);
      return;
    }
    opacity(.68+.32*h);glow(0,0,r*1.12,'#190e52',.84);
    veil(r,.91,'#a676ff','#4f22d0');
    arc(r,0,T,'#1e1146',4.1);arc(r,0,T,'#d6b4ff',1.5);rim(r-4,12,a0*.24,.57,1.5,blue);
    for(let i=0;i<8;i++){
      const a=a0*.24+T*(i+.67)/8;
      at(0,0,a);
      c.beginPath();c.moveTo(r-7,-6);c.lineTo(r-17,0);c.lineTo(r-7,6);stroke(gold,1.63);
      c.restore();
    }
    // Inward-moving wavefronts and curved, tapered streams show direction.
    for(let j=0;j<3;j++){
      const u=(p*1.16+j/3)%1;
      opacity(sin(PI*u)*.86);arc((1-u*u)*r,0,T,j===1?blue:pink,1.2+u*1.3);c.restore();
    }
    for(let i=0;i<(low?6:10);i++){
      const a=i*T/(low?6:10)+a0*.66;
      at(0,0,a);
      const L=r*(.83+.13*sin(i*2.13+age*3));
      const g=c.createLinearGradient(0,0,L,0);
      g.addColorStop(0,'#f5ebffb9');g.addColorStop(.5,i%2?'#9983ff8a':'#5fcbff6e');g.addColorStop(1,'#633fff00');
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.12*L,-.42*L,.75*L,-.36*L,L,0);
      c.bezierCurveTo(.65*L,-.29*L,.27*L,-.33*L,0,0);fill(g);
      const v=1-(p*1.31+hash(i*2))%1;
      const z=L*v;glint(z,-.82*L*v*(1-v),4+5*sin(PI*v),Math.atan(.82*(2*v-1)),i%2?white:gold);
      if(i%2===0)bolt(L*.82,-.13*L,0,0,10,.64,age*24+i,purple);
      c.restore();
    }
    glow(0,0,86,'#5525ce',.97);glow(0,0,33+30*p,'#b180ff',.93);
    arc(18+(1-p)*42,0,T,blue,1.7);c.restore();
  }
  function storm(r,p,age,top){
    const h=out(p*2.65),fall=1-smooth((p-.14)/.86),ring=r*(.1+.9*h);
    if(front){
      const q=1-smooth(p/.53);
      if(q>.001){
        opacity(q);
        // Vertical return stroke and branch. End the loudest flash before the new form settles.
        bolt(-18,-top,0,-17,14,2.3+2.9*q,age*28,'#9e57ff');
        bolt(13,-top*.83,0,-20,16,1.45,age*28+14,'#6dbaff');
        facet(0,-top*.45,PI/2,top*.44,3.7*q,white);
        glint(0,-3,102*q,-.04,ivory);glint(0,-4,51*q,.65,pink);c.restore();
      }
      return;
    }
    opacity(fall);
    const glowR=max(12,ring);
    glow(0,0,r*1.08,'#381488',.77);glow(0,0,glowR,'#8149ff',.78);
    veil(ring,.58,'#b3a5ff','#7846ff');
    arc(r,0,T,'#c69aff99',1.15);
    arc(ring,0,T,'#7436f47a',12);arc(ring,0,T,'#eddcff',2.3);
    rim(ring*.97,8,-.23+p*.25,.67,1.64,blue);
    for(let i=0;i<(low?6:10);i++){
      const a=T*i/(low?6:10)+.11*sin(i*31.7)+.1,reach=ring*(.78+.21*hash(i+9));
      at(0,0,a);
      const w=1.5+6.2*(1-p)*hash(i+1);
      facet(reach*.5,0,0,reach*.5,w,i%2?'#a576ffa4':'#87d0ff8b');
      if(p<.86)bolt(7,0,reach,0,7+6*hash(i+27),(.49+1.04*(1-p)),age*26+i,i%3?purple:'#6a9eff');
      glint(reach,0,5+6*hash(i+6),.11,i%3?ivory:blue);c.restore();
    }
    for(let i=0;i<(low?18:46);i++){
      const a=i*2.4+.073*p,d=ring*(.27+.78*hash(i+33));
      facet(d*cos(a),d*sin(a),a,1+(1-p)*hash(i+1)*18,.58+hash(i+2)*1.3,[gold,pink,white,blue][i%4]);
    }
    glow(0,0,145*(1-p),'#fbf5ff',.92);c.restore();
  }
  function jump(e,p,age){
    const dx=(e.tx-e.x)/k,dy=(e.ty-e.y)/k,d=hypot(dx,dy),angle=Math.atan2(dy,dx),z=1-smooth(p);
    if(!front){
      opacity(z);
      at(0,0,angle);
      facet(d*.5,0,0,d*.5,4.5*(1-p),'#bc84ffbe');
      bolt(0,0,d,0,8,.84,age*27,'#8361ff');
      for(let i=0;i<8;i++){
        const v=(p*1.31+hash(i))%1;
        facet(v*d,18*sin(i*11.31)*sin(v*PI),0,11*(1-v)+1.4,.82,i%2?blue:white);
      }
      c.restore();c.restore();
    }
    for(let i=0;i<2;i++){
      const a=i?out(p*2.4):1-smooth(p*1.5),r=21+a*21;
      at(i?dx:0,i?dy:0);
      opacity(z);
      if(front){
        for(let j=0;j<3;j++)glint((j-1)*28,13*sin(j*3.9)-p*26,12*z,PI/2,i?ivory:blue);
      }else{
        glow(0,0,72,blue,.52);rim(r,4,p*(i?1:-1),.72,1.63,i?gold:pink);
        for(let j=0;j<6;j++)facet(12*(j-2.5),0,PI/2,(20+42*hash(j+5))*z,1.21,j%2?pink:blue);
      }
      c.restore();c.restore();
    }
  }
  for(const e of f.events||[]){
    if(e.age<0||e.age>=e.duration)continue;
    const type=e.type;
    if(type!=='load'&&type!=='rail'&&type!=='gravity'&&type!=='detonate'&&type!=='blink')continue;
    const p=clamp(e.age/e.duration);
    at(e.x,e.y,type==='load'||type==='rail'?e.angle||0:0);c.scale(k,k);
    try{
      if(type==='load')nock(p,e.age);
      else if(type==='rail')rail(e,p,e.age);
      else if(type==='gravity')well((e.r||8*f.cell)/k,p,e.age);
      else if(type==='detonate')storm((e.r||8*f.cell)/k,p,e.age,max(44,(e.y-45)/k));
      else jump(e,p,e.age);
    }finally{c.restore()}
  }
}

// 千声翻涌 · 只读渲染。开场、计时与伤害均由上层提供。
function drawSurge(c, f, layer, low) {
    const ctx=c, visualTime=f.t, LOW_POWER_DEVICE=!!low, front=layer==="front";
    const events=f.events||[], owner=f.owner, S=f.surge, cell=f.cell||31.5;
    const clamp=(x,a,b)=>Math.max(a, Math.min(b,x));
    const {sin, cos, hypot, atan2}=Math;
    function colorWithAlpha(hex,a) {
      const n=parseInt(hex.slice(1),16);
      return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')';
    }
    const pi = Math.PI, tau = pi * 2;
    const ink = "#1b1035", violet = "#9047ff", lilac = "#d4a5ff";
    const gold = "#ffcf71", ivory = "#fff3c2", white = "#fffaff";
    const jade="#49f5bd", frost="#dbfff5", teal="#109984", plum="#5c1b96", amethyst="#c488ff";
    const unit = v => clamp(v, 0, 1);
    const ease = v => 1 - (1 - unit(v)) ** 3;
    const count = (normal, low) => LOW_POWER_DEVICE ? low : normal;
    const phase = () => visualTime * 2.6;
    const pulse = n => Math.sin(n * 17.37 + Math.sin(n * 11.71) * 3.15);

    function glow(x, y, r, color, strength) {
      if (r < 0.1 || strength <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, colorWithAlpha(color, unit(strength)));
      g.addColorStop(1, colorWithAlpha(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }

    function stroke(color, w) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.stroke();
    }

    function arc(r, start, span, color, w) {
      ctx.beginPath();
      ctx.arc(0, 0, r, start, start + span);
      stroke(color, w);
    }

    function shard(x, y, a, length, w, color) {
      const dx = Math.cos(a), dy = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(x - dx * length, y - dy * length);
      ctx.lineTo(x - dy * w, y + dx * w);
      ctx.lineTo(x + dx * length, y + dy * length);
      ctx.lineTo(x + dy * w, y - dx * w);
      ctx.fillStyle = color;
      ctx.fill();
    }

    function star(x, y, a, r, hue, tint=white) {
      glow(x, y, r * 0.82, hue, 0.82);
      shard(x, y, a, r, r * 0.063, white);
      shard(x, y, a + pi / 2, r * 0.62, r * 0.055, tint);
    }

    // The endpoints never jitter. Only the intervening electrical branches flicker.
    function wire(x, y, tx, ty, amplitude, width, seed, color = violet) {
      const dx = tx - x, dy = ty - y, len = Math.hypot(dx, dy);
      if (len < 1) return;
      const n = Math.min(count(52, 26), Math.max(5, Math.ceil(len / 11)));
      const nx = -dy / len, ny = dx / len;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let i = 1; i < n; i++) {
        const q = (i + 0.23 * sin(i*1.63 + seed*4.8)) / n;
        const off = sin(i * 5.01 + seed * 4.6 + 2.21 * sin(i * 1.6 - seed*1.2)) * amplitude * (0.55 + 0.45 * Math.sin(pi * q));
        const px = x + dx * q + nx * off, py = y + dy * q + ny * off;
        ctx.lineTo(px, py);
        if (n > 8 && i % 6 === 3 && !LOW_POWER_DEVICE) {
          ctx.lineTo(px + dx / n - nx * off * 0.6, py + dy / n - ny * off * 0.6);
          ctx.lineTo(px + dx * 1.43 / n + nx * off * 1.46, py + dy * 1.43 / n + ny * off * 1.46);
          ctx.moveTo(px, py);
        }
      }
      ctx.lineTo(tx, ty);
      ctx.lineJoin = "bevel";
      stroke(colorWithAlpha(color, 0.32), width * 5);
      stroke(color, width * 2.4);
      stroke(white, width);
    }

    // Repeated brass segments take their shape from the original round shield.
    function dial(r, a, parts, color, w) {
      const step = tau / parts;
      for (let i = 0; i < parts; i++) {
        const start = a + i * step;
        arc(r, start + 0.13 * step, step * 0.74, "#59341c", w + 1.7);
        arc(r, start + 0.13 * step, step * 0.74, color, w);
        arc(r - w, start + 0.18 * step, step * 0.36, ivory, Math.max(0.65, w * 0.39));
        shard(r * Math.cos(start), r * Math.sin(start), start, w * 1.93, w * 0.83, gold);
      }
    }

    function sparks(r, p, n, seed) {
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + seed + 0.16 * p;
        const d = r * (0.35 + 0.34 * pulse(i * 1.2 + seed) + 0.57 * ease(p * 1.63));
        const size = (0.05 + 0.093 * (i % 4)) * r * (1 - p) * 0.57;
        shard(d * Math.cos(a), d * Math.sin(a), a, size, i % 4 ? 0.96 : 2, i % 3 === 0 ? jade : frost);
      }
    }

    function wing(r, k) {
      ctx.save();
      ctx.scale(r / 100, r / 100);
      ctx.rotate(0.23 * (1 - k) - 0.14);
      const g = ctx.createLinearGradient(0, 0, 100, -12);
      g.addColorStop(0, "#f1fffc");
      g.addColorStop(0.21, "#80ffe1");
      g.addColorStop(0.53, "#18cdac");
      g.addColorStop(0.81, "#056661");
      g.addColorStop(1, "#4dfbc2");
      for (let i = 0; i < 4; i++) {
        const x = 102 - i * 8, y = -62 + i * (14 + 14 * k), h = -16 + 8 * i;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(32, h - 9, x * 0.76, y * 0.27, x, y);
        ctx.quadraticCurveTo(x - 7, y + 15 - i * 4, x * 0.7, y * 0.59 + 7);
        ctx.lineTo(x * 0.78, y * 0.69 + 4);
        ctx.quadraticCurveTo(49, h + 16, 0, 4);
        ctx.fillStyle = g;
        ctx.fill();
        stroke(frost, 0.75);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(23, h, x * 0.79, y * 0.39, x, y);
        ctx.bezierCurveTo(x * 0.8, y * 0.42 + 6, 28, h + 7, 0, 0);
        ctx.fillStyle = i % 2 ? "#43ebba" : "#bcfff1";
        ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(0, 1);
      ctx.bezierCurveTo(16, -17, 58, -17, 73, -50);
      ctx.quadraticCurveTo(71, -31, 47, -11);
      ctx.quadraticCurveTo(31, -4, 0, 1);
      ctx.fillStyle = g;
      ctx.fill();
      stroke("#d9fff8", 0.99);
      ctx.restore();
    }

    function mantle(o, state) {
      const t=visualTime, r=o.r||27;
      const charge=unit(1-state.age/state.duration),spin=t*1.94;
      ctx.save();
      ctx.translate(o.x,o.y);
      ctx.globalAlpha*=unit(charge*95);
      glow(0,0,r*2.46,"#6a28fe",.66);
      arc(r+7,-pi/2,tau*charge,ink,4.1);
      arc(r+7,-pi/2,tau*charge,ivory,1.45);
      for(let i=0;i<3;i++){
        const a=spin+tau*i/3,d=r+12+2*sin(t*5.3);
        arc(d,a,1.03,violet,2.4);
        arc(d,a,.58,lilac,1.1);
        shard(d*cos(a),d*sin(a),a+pi*.44,8.4,3.3,lilac);
        if(i!==2||!low)wire(d*cos(a),d*sin(a),(d-3)*cos(a-.89),(d-3)*sin(a-.89),4,.85,i+phase());
      }
      ctx.restore();
    }

    function ghost(x,y,r,alpha,tone) {
      if(alpha<.01)return;
      ctx.save();ctx.translate(x,y);ctx.globalAlpha*=alpha;
      ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.fillStyle=tone;ctx.fill();
      const img=f.portrait;
      if(img && (img.naturalWidth||img.width)){
        ctx.save();ctx.clip();ctx.globalAlpha*=.67;
        const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,d=Math.min(w,h);
        ctx.drawImage(img,(w-d)/2,(h-d)/2,d,d,-r,-r,2*r,2*r);ctx.restore();
      }
      arc(r,0,tau,white,1.2);
      ctx.restore();
    }
    function localLine(e){
      const dx=e.tx-e.x,dy=e.ty-e.y;
      ctx.translate(e.x,e.y);ctx.rotate(atan2(dy,dx));return hypot(dx,dy);
    }
    function rush(e,p,chase){
      const r=owner?.r||27,k=ease(p),fade=unit((1-p)*(chase?2.6:1.6));
      const q=chase?unit(e.age/.48):unit(e.age/(5/55));
      ctx.globalAlpha*=fade;
      if(!chase){
        for(let j=1;j<=count(4,2);j++){
          const u=q-j*.19*(1-.37*p);if(u<0)continue;
          ghost(e.x+(e.tx-e.x)*u,e.y+(e.ty-e.y)*u,r*(.98-.034*j),(.45-.083*j)*(1-p),jade)
        }
      }
      const d=localLine(e),l=d*q;
      if(chase){
        // 沿来向铺开折射面，锁定圈只落在当次目标，不推算追踪或命中。
        ctx.save();ctx.translate(d,0);ctx.rotate(.52*(1-k));
        const z=r+10+16*(1-k);
        for(let j=0;j<4;j++){
          ctx.rotate(pi/2);arc(z,-.36,.72,"#2d123f",3.8);
          arc(z,-.36,.72,plum,3.0);arc(z,-.36,.72,amethyst,1.32);shard(z+2,0,0,5,2,lilac);
        }
        ctx.restore();
        for(let j=-2;j<=2;j++)shard(2,j*15,j*.10,14+7*cos(j),1.1,j%2?amethyst:"#8933db");
        ctx.save();ctx.setLineDash([7,8]);ctx.lineDashOffset=-47*k;
        ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(Math.max(6,d-z),0);stroke("#bb79ffde",1.3);ctx.restore();
        for(let j=0;j<3;j++){
          const xx=(p*1.3-j*.12)*d;if(xx<0||xx>d-z)continue;
          for(const side of [-1,1])shard(xx,side*6,-side*.72,10,2.2,j===0?amethyst:"#9032db")
        }
      } else {
        const haze=ctx.createLinearGradient(0,-20,0,20);
        haze.addColorStop(0,"#00d89e00");haze.addColorStop(.5,"#0adeb09f");haze.addColorStop(1,"#4bffe100");
        ctx.fillStyle=haze;ctx.fillRect(-4,-20,l+4,40);
        for(const side of [-1,1]){
          shard(l*.51,side*10,-side*.05,l*.53,2.5,jade);
          shard(l*.6,side*16,-side*.071,l*.44,1.1,white);
          ctx.beginPath();ctx.moveTo(0,side*4);
          ctx.bezierCurveTo(l*.32,side*(9+6*k),l*.71,side*13,l,side*2);
          stroke(jade,1.6);
          for(let j=0;j<count(4,2);j++){
            let v=(j*.27+.8*p)%1;
            shard(v*l,side*(13+9*sin(j*3+v*2)),side*.12,7+3*cos(j*2),1.32,j%2?jade:frost)
          }
        }
      }
      ctx.save();ctx.scale(.36,1);
      for(let j=0;j<2;j++){
        arc(r*(1.12+.28*k),j*pi+p,2.68,chase?plum:teal,5);
        arc(r*(1.12+.28*k),j*pi+p,2.68,chase?amethyst:frost,1.2);
      }ctx.restore();
      star(0,0,0,chase?30:43,chase?plum:jade,chase?amethyst:frost);
    }

    function counter(e,p){
      const r=owner?.r||27,q=ease(p);
      const fade=unit((1-p)*2);
      ctx.globalAlpha*=fade;
      ghost(e.x,e.y,r,.64*(1-p),gold);
      ctx.save();const d=localLine(e);
      if(d>2){
        wire(0,0,d,0,6,.84,phase(),gold);
        for(let j=0;j<3;j++){
          const x=d*(q*1.18-j*.13);if(x<0||x>d)continue;
          for(const s of [-1,1]){
            shard(x-5,s*5,-s*.72,9,2.25,j===0?white:gold);
            shard(x*.5,s*11,0,x*.5,.78,ivory);
          }
        }
      }
      ctx.restore();
      ctx.save();ctx.translate(e.x,e.y);
      dial(r*(1+.93*q),-q*1.7,4,ivory,1.38);ctx.restore();
      ctx.translate(e.tx,e.ty);
      dial(r*(2.36-1.11*q),-2.3*q,6,gold,1.82);
      for(let i=0;i<12;i++){
        const a=i*tau/12-1.72*q,dist=r*(2.7-1.37*q);
        shard(cos(a)*dist,sin(a)*dist,a,i%3?3:6,1.28,i%3?ivory:gold)
      }
      const y=-r-14-20*q;
      shard(0,y,0,7,1.9,"#ffcd60");shard(0,y,pi/2,7,1.9,"#fff8ce");
    }
    function clockstop(e,p){
      const r=owner?.r||27,fade=unit((1-p)*6),q=ease(p*2.6);
      ctx.globalAlpha*=fade;
      const B=f.bounds||{x:45,y:45,w:630,h:630};
      ctx.fillStyle="#301d0e70";ctx.fillRect(B.x,B.y,B.w,B.h);
      ctx.save();ctx.translate(B.x+B.w/2,B.y+B.h/2);
      const radius=Math.min(B.w,B.h)*.475-9*(1-q);
      const halo=ctx.createRadialGradient(0,0,radius*.51,0,0,radius*1.1);
      halo.addColorStop(0,"#ffab1500");halo.addColorStop(.81,"#ffac1734");halo.addColorStop(.92,"#ffa70746");halo.addColorStop(1,"#ffd57300");
      ctx.fillStyle=halo;ctx.fillRect(-radius*1.1,-radius*1.1,2.2*radius,2.2*radius);
      arc(radius+4,0,tau,"#ffbd4788",1.26);
      arc(radius-4,0,tau,"#fcecae55",.97);
      arc(radius,-pi/2,(1-p)*tau,gold,2.1);
      const marks=count(60,24);
      for(let i=0;i<marks;i++){
        const main=i%(marks/12)===0,a=tau*i/marks,d=radius-(main?15:9);
        shard(d*cos(a),d*sin(a),a,main?10:3,main?2.3:.96,main?ivory:gold);
        if(main)shard((d-16)*cos(a),(d-16)*sin(a),a,4.1,1.32,ivory)
      }
      for(const side of [-1,1]){
        arc(radius-48,side*pi/2-.27,.54,"#ecbe69a4",.97);
        const a=side*pi/2;
        for(let i=-2;i<=2;i++){
          const h=i===0?16:8-1.77*Math.abs(i);
          shard(6*i,side*(radius-48),a,h,1.35,i?gold:white);
        }
        shard(0,side*(radius-48),0,32,.8,gold)
      }
      ctx.save();ctx.globalAlpha*=.64;
      for(const a of [-pi/2,-pi/2+tau*p]){
        const d=a===-pi/2?164:263;
        shard(.49*d*cos(a),.49*d*sin(a),a,d*.56,1.8,ivory);
      }ctx.restore();star(0,0,0,24,gold,ivory);ctx.restore();
      ghost(e.x,e.y,r,.76*(1-p),gold);
      ctx.save();ctx.translate(e.x,e.y);
      const bloom=25+ease(p*1.83)*169;
      ctx.globalAlpha*=1-unit(p*1.42);
      glow(0,0,bloom,"#ffad24",.31);
      for(let i=0;i<count(8,4);i++){
        ctx.rotate(2.4);
        shard(bloom*.66,0,0,bloom*.27,1.36,i%2?ivory:gold);
        arc(bloom,.08,.44,gold,1.36);
      }ctx.restore();
      ctx.save();ctx.translate(e.tx,e.ty);
      dial(r*(2.68-1.03*q),-q,6,gold,1.57);
      for(let i=0;i<6;i++){
        const a=i*tau/6-p*.38,d=r+23;
        star(d*cos(a),d*sin(a),a,5+1.5*sin(i+p*5),gold,ivory);
      }ctx.restore();
      for(const enemy of f.enemies||[]){
        if(enemy.hp<=0)continue;
        ctx.save();ctx.translate(enemy.x,enemy.y);
        const R=(enemy.r||27)+9;
        for(let j=0;j<4;j++){
          ctx.rotate(pi/2);arc(R,-.47,.94,gold,1.92);
          shard(R+1,0,0,5,2,ivory);
        }
        ctx.fillStyle=gold;ctx.fillRect(-4,-R-11,3,10);ctx.fillRect(1,-R-11,3,10);
        ctx.restore()
      }
    }
    // One discrete visual per confirmed bonus hit. No targeting and no damage callback.
    function bonusStrike(e) {
      const u=unit(e.age/.36);
      if(u>=1)return;
      const fade=1-ease(Math.max(0,(u-.41)/.59)),seed=(e.seed??(e.x*.31+e.y*.73));
      const sign=sin(seed)>.0?1:-1;
      const H=cell*(4.9+.26*cos(seed)), fizzle=sin(48*e.age+seed);
      const frontPower=(.78+.22*cos(u*11.7))*(1-u*u),power=1-ease(u);
      ctx.save();ctx.translate(e.x,e.y);
      ctx.globalAlpha*=fade;
      // Screen-space flash at the contact, then a small expanding corona.
      ctx.save();ctx.translate(0,9);ctx.scale(1,.39);
      glow(0,0,cell*1.64,'#8651ff',.57*frontPower);
      const R=cell*(.28+.97*ease(u));
      for(let i=0;i<3;i++){
        const b=i*tau/3+.6*u;
        arc(R,b,1.8,'#8354ff',3.1-1.7*u);
        arc(R,b+.05,1.48,'#d1c8ff',1.23-.65*u)
      }
      ctx.restore();
      ctx.save();ctx.globalAlpha*=frontPower;
      const points=[[.49,1],[.22,.81],[.34,.77],[-.12,.58],[.11,.59],[-.31,.36],[-.06,.405],[-.15,.23],[.016,.26],[0,0]];
      const nodes=points.map(([x,y],i)=>[sign*x*cell*1.76+(i>0&&i<9?2.8*sin(seed+i*9+fizzle*1.2):0),-H*y]);
      const line=(arr,width,opacity)=>{
        ctx.save();ctx.globalAlpha*=opacity;ctx.lineJoin='miter';ctx.miterLimit=3.8;
        ctx.beginPath();ctx.moveTo(...arr[0]);
        for(let k=1;k<arr.length;k++)ctx.lineTo(...arr[k]);
        for(const [w,rgb,a] of [[6.6,'105,42,255',.23],[3.1,'165,91,255',.85],[1.62,'177,203,255',1],[.88,'255,255,255',1]]){
          const g=ctx.createLinearGradient(0,-H,0,0);
          g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(.24,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+','+a+')');
          stroke(g,width*w)
        }ctx.restore()
      };
      if(!low){
        for(const [i,d] of [[3,-sign],[5,sign]]){
          const [x,y]=nodes[i],w=d*cell;
          line([[x,y],[x+w*.75,y+13],[x+w*.53,y+14],[x+w*.99,y+25+fizzle*3],[x+w*1.14,y+38]],.88*(1-.46*u),.72)
        }
      }
      line(nodes,2.13*(1-.63*u),1);
      ctx.restore();
      const strength=.14+.86*power;
      glow(0,0,cell*1.31,'#9847ff',.68*strength);
      shard(0,0,-.06,cell*(.38+.98*strength),2.42*strength,'#ebe3ff');
      shard(0,0,pi/2-.06,cell*strength,1.89*strength,white);
      const n=count(10,5);
      for(let i=0;i<n;i++){
        const a=tau*i/n+.16*sin(i+seed),d=cell*(.33+(.72+.45*cos(i*2.22))*ease(u));
        shard(d*cos(a),.72*d*sin(a),a,cell*(.10+.19*power),.98*(1-u),i%3?'#d5c2ff':'#9caeff');
      }
      ctx.restore()
    }
    function finish(e,p){
      const second=!!e.index;
      const d=cell*1.05,dx=e.tx-e.x,dy=e.ty-e.y,angle=atan2(dy,dx),len=hypot(dx,dy)/2+5;
      const k=ease(p*2.68),swell=sin(pi*ease(p)),fade=unit((1-p)*1.63);
      ctx.globalAlpha*=fade;
      ctx.translate((e.x+e.tx)/2,(e.y+e.ty)/2);
      if(second){
        const size=d*(2.2+3.23*k);
        glow(0,0,size*1.28,"#13bb9e",.72);
        for(const side of [-1,1]){
          ctx.save();ctx.scale(side,1);wing(size,k);ctx.restore();
        }
        shard(0,0,pi/2,size*.83,d*.32,jade);
        shard(0,0,pi/2,size,d*.12,white);
        sparks(size,p,count(22,12),1.18);
      }
      ctx.rotate(angle);
      const g=ctx.createLinearGradient(0,-d*2.2,0,d*2.2);
      g.addColorStop(0,"#29dfcb00");g.addColorStop(.5,second?"#13e5accb":"#19d4c3c1");g.addColorStop(1,"#0d967c00");
      ctx.fillStyle=g;ctx.fillRect(-len,-2.2*d,2*len,4.4*d);
      const w=d*(.23+.44*swell),rim=second?"#4dffc8":"#1deec6";
      for(const side of [-1,1]){
        ctx.save();ctx.scale(side,side);
        const b=.5+.46*p;
        ctx.beginPath();ctx.moveTo(-len*b,0);
        ctx.bezierCurveTo(-.19*len,2.6*w,.57*len,2.15*w,len,-1.4*w);
        ctx.bezierCurveTo(.68*len,1.51*w,-.22*len,1.21*w,-len*b,0);
        ctx.fillStyle=second?"#60ffd5ce":"#36eed3ca";ctx.fill();
        stroke("#cbffef",1.14);
        ctx.beginPath();ctx.moveTo(-len*.74,1.07*w);
        ctx.bezierCurveTo(-.24*len,-1.54*w,.19*len,-3.9*w,.68*len,.91*w);
        stroke(second?frost:"#b6fff9",1.46);
        ctx.restore();
      }
      shard(0,0,0,len,w*1.34,rim);
      shard(0,0,0,len,w*1.01,white);
      shard(0,0,0,len,w*.63,second?"#05534d":"#064c46");
      shard(0,0,0,len,w*.24,white);
      for(const side of [-1,1]){
        ctx.beginPath();ctx.moveTo(-len*.96,side*w);
        ctx.bezierCurveTo(-len*.46,side*(w*2.2+d*.46*k),len*.43,-side*w*.7,len*.98,side*w*.63);
        stroke(jade,1.8);
        shard(0,0,side*.058*(1-p),len*.95,1.43,side>0?jade:frost);
      }
      for(let i=0;i<count(26,13);i++){
        const x=((i*.618+p*.16)%1-.5)*len*1.82;
        const y=(i%2?1:-1)*(.44+(i%5)*.24+p)*d;
        shard(x,y,.14*pulse(i),6+i%5*6,.74+i%3*.46,i%3?frost:jade);
      }
      star(len*(2*ease(p*1.31)-1),0,0,d*1.91,jade,frost);
    }
    function drawEvent(e) {
      if(!(e.age>=0 && e.duration>0 && e.age<e.duration))return;
      const p=e.age/e.duration;
      ctx.save();
      try{
        switch(e.type){
          case "chase":rush(e,p,true);break;
          case "dash":rush(e,p,false);break;
          case "rewind":counter(e,p);break;
          case "freeze":clockstop(e,p);break;
          case "bonus":bonusStrike(e);break;
          case "finish":finish(e,p);break;
        }
      }finally{ctx.restore()}
    }
    if(!front){
      for(const e of events)if(e.type==="freeze")drawEvent(e);
      for(const e of events)if(e.type==="dash"||e.type==="chase"||e.type==="rewind")drawEvent(e);
      if(S&&owner&&S.age>=0&&S.age<S.duration)mantle(owner,S);
    }else{
      for(const e of events)if(e.type==="finish"||e.type==="bonus")drawEvent(e);
    }
}

// Reuse the actual Havoc Rover visuals from game.js (d9a78ae).
// No target selection, combat timers, damage or energy handling is included.
function drawHavoc(ctx, frame, layer, low) {
  const LOW_POWER_DEVICE=low,clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const owner=frame.owner, t=frame.t, events=frame.events||[];
  const swing=events.find(e=>e.type==='scythe' && e.age>=0 && e.age<.38);
  if(!frame.surge && !swing && !events.some(e=>e.type==='bonus'))return;
  const f={x:owner.x,y:owner.y,r:owner.r||27,tilt:owner.tilt||0,
    abyssScytheSwing:swing?Math.max(0,.34-swing.age):0};
  function colorWithAlpha(hex, alpha) {
    const safeHex = String(hex).replace("#", "");
    if (safeHex.length !== 6) return `rgba(255,255,255,${alpha})`;
    const value = Number.parseInt(safeHex, 16);
    const r = (value >> 16) & 255;
    const g = (value >> 8) & 255;
    const b = value & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  }

    const unit = x => clamp(x, 0, 1);
    const out = x => 1 - Math.pow(1 - unit(x), 3);
    const ink = "#0f081e", rose = "#ff67de", lilac = "#b58aff", ice = "#fff4ff";

    function glow(x, y, r, color, power) {
      if (r < 0.1 || power <= 0) return;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, colorWithAlpha(color, unit(power)));
      g.addColorStop(1, colorWithAlpha(color, 0));
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
    }

    function kite(x, y, angle, len, w, color) {
      const dx = Math.cos(angle), dy = Math.sin(angle);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - dx * len, y - dy * len);
      ctx.lineTo(x - dy * w, y + dx * w);
      ctx.lineTo(x + dx * len, y + dy * len);
      ctx.lineTo(x + dy * w, y - dx * w);
      ctx.fill();
    }

    function glint(x, y, a, size) {
      glow(x, y, size * 0.66, "#df51ff", 0.8);
      kite(x, y, a, size, size * 0.056, ice);
      kite(x, y, a + Math.PI / 2, size * 0.54, size * 0.046, "#ffbdfb");
    }

    // One tapered, open crescent. Its bright edge follows the same curve as the dark body.
    function moon(r, angle, span, width, color, edge) {
      ctx.save();
      ctx.rotate(angle);
      const steps = LOW_POWER_DEVICE ? 14 : 25;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, span);
      for (let i = steps - 1; i >= 0; i--) {
        const p = i / steps, a = span * p;
        const d = r - width * Math.sin(Math.PI * p) * (1.22 - p * 0.56);
        ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
      }
      ctx.fillStyle = color;
      ctx.fill();
      if (edge) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0.03 * span, span * 0.95);
        ctx.lineWidth = Math.min(1.4, r / 35);
        ctx.strokeStyle = edge;
        ctx.stroke();
      }
      ctx.restore();
    }

    // A curved shaft, separated barbs and a pale leading edge. The root is at (0, 0).
    function feather(x, y, a, len, width, bright) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.scale(len, width);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(0.24, -0.97, 0.67, -0.2, 1, -1.22);
      ctx.quadraticCurveTo(0.87, -0.37, 0.65, 0.03);
      ctx.lineTo(0.73, -0.04);
      ctx.quadraticCurveTo(0.55, 0.43, 0.32, 0.47);
      ctx.lineTo(0.43, 0.26);
      ctx.quadraticCurveTo(0.17, 0.7, 0, 0);
      ctx.fillStyle = bright ? "#371262" : ink;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0.05, 0);
      ctx.quadraticCurveTo(0.52, -0.14, 1, -1.22);
      ctx.quadraticCurveTo(0.78, -0.35, 0.48, -0.04);
      ctx.fillStyle = bright ? "#ed90ff" : "#8952de";
      ctx.fill();
      ctx.restore();
    }

    function sweep(e, p) {
      const f = e.fighter, r = e.radius;
      const progress = unit(p * e.maxLife / 0.34);
      const a = -0.45 * Math.PI + progress * 1.9 * Math.PI;
      const span = 1.08 + out(progress * 2.4) * 2.9;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(clamp(f.tilt, -0.13, 0.13));
      ctx.translate(f.r * 0.45, 0);
      const g = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r);
      g.addColorStop(0, "#4f1889");
      g.addColorStop(0.6, ink);
      g.addColorStop(0.85, "#35115d");
      g.addColorStop(1, "#a13aff");
      moon(r, a - span, span, r * 0.31, g, "#eec2ff");
      moon(r * 0.98, a - span * 0.91, span * 0.9, r * 0.044, ice);
      moon(r * 0.92, a - span * 1.1, span * 0.95, r * 0.035, rose);
      moon(r * 0.73, a - span * 0.81, span * 0.72, r * 0.033, lilac);
      moon(r * 1.045, a - span * 0.87, span * 0.67, 1.3, lilac);
      glint(Math.cos(a - 0.32) * r, Math.sin(a - 0.32) * r, a + 1.14, r * 0.26);
      ctx.restore();
    }

    function mote(b) {
      const a = Math.atan2(b.vy, b.vx);
      ctx.save();
      if (b.size > 3.54) {
        ctx.globalCompositeOperation = "source-over";
        feather(b.x, b.y, a + 1.7 * (1 - b.life / b.maxLife), b.size * 3.1, b.size * 0.93, false);
      } else {
        kite(b.x, b.y, a, b.size * 2.4, b.size * 0.5, b.size > 2.6 ? "#ff91f7" : lilac);
      }
      ctx.restore();
    }

  function drawAbyssScythe(fighter, radius, t) {
    const progress = fighter.abyssScytheSwing > 0
      ? 1 - fighter.abyssScytheSwing / 0.34
      : null;
    const angle = progress === null
      ? -0.7 + Math.sin(t * 2) * 0.035
      : -Math.PI * 0.95 + progress * Math.PI * 1.9;
    ctx.save();
    ctx.translate(radius * 0.45, 0);
    ctx.rotate(angle);
    ctx.strokeStyle = "#4b345b";
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, radius * 3.15);
    ctx.stroke();
    ctx.fillStyle = "#c06cff";
    ctx.shadowColor = "#b04dff";
    ctx.shadowBlur = fighter.abyssScytheSwing > 0 ? 28 : 14;
    ctx.beginPath();
    ctx.moveTo(-1, radius * 2.58);
    ctx.bezierCurveTo(radius * 0.72, radius * 2.36, radius * 1.7, radius * 2.08, radius * 2.08, radius * 1.24);
    ctx.bezierCurveTo(radius * 1.46, radius * 2.08, radius * 0.72, radius * 2.74, radius * 0.08, radius * 2.98);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(244, 211, 255, 0.88)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.strokeStyle = "rgba(93, 35, 127, 0.9)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(radius * 0.2, radius * 2.64);
    ctx.bezierCurveTo(radius * 0.85, radius * 2.44, radius * 1.5, radius * 2.12, radius * 1.82, radius * 1.56);
    ctx.stroke();
    ctx.restore();
  }

  // Keep the original silhouette and five crescents underneath a fine current.
  function filament(path,opacity) {
    ctx.save();ctx.globalAlpha*=opacity;ctx.lineCap='round';ctx.lineJoin='bevel';
    ctx.beginPath();path();
    ctx.lineWidth=1.6;ctx.strokeStyle='rgba(134,153,255,.52)';ctx.stroke();
    ctx.lineWidth=.62;ctx.strokeStyle='#d9f9ff';ctx.stroke();
    ctx.restore();
  }
  function chargedEdge(r,elapsed) {
    const swingPhase=elapsed===null?null:elapsed/.34;
    const angle=swingPhase===null?-.7+Math.sin(t*2)*.035:-Math.PI*.95+swingPhase*Math.PI*1.9;
    ctx.save();ctx.translate(r*.45,0);ctx.rotate(angle);
    const n=low?10:17;
    // Track the same cubic as the blade, with tiny offsets at the interior knots.
    filament(()=>{
      for(let i=0;i<=n;i++){
        const q=i/n,s=1-q;
        const x=-s*s*s+r*(3*s*s*q*.72+3*s*q*q*1.7+q*q*q*2.08);
        const y=r*(s*s*s*2.58+3*s*s*q*2.36+3*s*q*q*2.08+q*q*q*1.24);
        const d=Math.sin(Math.PI*q)*Math.sin(i*4.722+t*27);
        if(i===0)ctx.moveTo(x,y);
        else ctx.lineTo(x-.65*d,y-1.2+2.17*d);
      }
    },elapsed===null?.60+.16*Math.sin(t*8):.89);
    ctx.restore()
  }
  function sweepCurrent(e,p) {
    const k=unit(p*.38/.34),a=-.45*Math.PI+k*1.9*Math.PI,span=1.08+out(k*2.4)*2.9;
    ctx.save();ctx.translate(f.x,f.y);ctx.rotate(clamp(f.tilt,-.13,.13));ctx.translate(f.r*.45,0);
    for(let j=0;j<(low?1:2);j++){
      const offset=j?.60:.13, count=low?11:17;
      filament(()=>{
        for(let i=0;i<=count;i++){
          const v=i/count,b=a-span*(offset+v*(j?.16:.24));
          const r=e.radius+1.15+Math.sin(Math.PI*v)*2.1*Math.sin(i*4.97+j*3+e.age*37);
          if(i===0)ctx.moveTo(r*Math.cos(b),r*Math.sin(b));
          else ctx.lineTo(r*Math.cos(b),r*Math.sin(b));
        }
      },j?.58:.78);
    }
    ctx.restore()
  }
  if(layer==='ground' && swing) {
    const e={fighter:f,radius:swing.r||3*frame.cell,maxLife:.38,age:swing.age};
    const p=unit(swing.age/.38);
    ctx.save();ctx.globalAlpha*=1-p*p;
    sweep(e,p);
    sweepCurrent(e,p);
    ctx.restore();
  }
  if(layer!=='front')return;
  if(frame.surge && frame.surge.age>=0 && frame.surge.age<frame.surge.duration){
    ctx.save();ctx.translate(f.x,f.y);ctx.rotate(clamp(f.tilt,-.13,.13));
    drawAbyssScythe(f,f.r,t);
    chargedEdge(f.r,f.abyssScytheSwing>0?swing.age:null);
    ctx.restore();
  }
  // Match the game's Havoc hit motes with repeatable spacing on replay.
  const hash=i=>{const u=Math.sin(i*73.09+7.1)*34561.3;return u-Math.floor(u)};
  for(const e of events){
    if(e.type!=='bonus'||e.age<0||e.age>=.72)continue;
    ctx.save();ctx.globalCompositeOperation='lighter';
    const alpha=ctx.globalAlpha, travel=(1-.08**e.age)/(60*(1-.08**(1/60)));
    for(let j=0;j<(low?10:20);j++){
      const i=j*4, life=.24+.48*hash(i+2)-e.age;
      if(life<=0)continue;
      const a=hash(i)*Math.PI*2,v=55+165*hash(i+1),vx=Math.cos(a)*v,vy=Math.sin(a)*v;
      ctx.globalAlpha=alpha*life/.72;
      mote({x:e.x+vx*travel,y:e.y+vy*travel,vx,vy,size:1.4+hash(i+3)*3,life,maxLife:.72});
    }
    ctx.restore()
  }
}

// VoltRoverFX · battle adapter. Ages and all entity data come from the host.
function create(options={}){
 const low=options.quality==='low';
 function draw(c,f,layer){
  if(!f||!f.owner)return;
  const B=f.bounds||{x:45,y:45,w:630,h:630};
  c.save();
  try{
   c.lineCap=c.lineJoin='round';
   c.beginPath();c.rect(B.x,B.y,B.w,B.h);c.clip();
   if(layer==='ground'){
    for(const e of f.events||[])if(e.type==='tell'&&e.age>=0&&e.age<e.duration){
     const u=e.age/e.duration,angle=Math.atan2(e.ty-e.y,e.tx-e.x);
     c.save();c.translate(e.x,e.y);c.rotate(angle);
     const w=Math.hypot(e.tx-e.x,e.ty-e.y);
     c.globalAlpha*=.22+.68*u;
     for(const q of [-1,1]){
      const d=q*(13*(1-u)+.5);c.beginPath();c.moveTo(0,d);c.lineTo(w,d);
      c.strokeStyle=e.index?'#72ffd5':'#64f6dc';c.lineWidth=.8+u;c.stroke()
     }
     c.restore();
    }
   }
   for(const part of [drawArms,drawUltimate,drawSurge,drawHavoc]){
    c.save();try{part(c,f,layer,low)}finally{c.restore()}
   }
  }finally{c.restore()}
 }
 // The host can keep its existing weapon sprites and skip this optional call.
 function weapon(c,f,images){
  const o=f.owner,s=f.weapon==='shield',img=s?images.shield:images.bow;
  if(!img||f.surge||(!s&&f.weapon!=='bow'))return;
  const hit=(f.events||[]).find(e=>e.type==='shield'||e.type==='shot'||e.type==='volley');
  const u=hit?Math.sin(Math.PI*Math.min(1,hit.age/hit.duration)):0;
  const d=o.r*(s?1.12:1.45)+(s?9:-6)*u;
  const h=o.r*(s?1.9:2.4)*(1+.08*u),w=h*(img.naturalWidth||img.width)/(img.naturalHeight||img.height);
  c.save();c.translate(o.x,o.y);c.rotate(f.aim||0);c.translate(d,0);
  if(!low){c.shadowColor=f.mag?.charged?'#85eaff':'#ae6cff';c.shadowBlur=f.mag?.charged?12:5}
  // Mirror the bow in its own local coordinates, irrespective of world-space aim.
  if(!s)c.scale(-1,1);
  c.drawImage(img,-w/2,-h/2,w,h);c.restore()
 }
 // Local ten-cell indicator. Empty slots light in sequence only while reloading.
 function magazine(c,f){
  if(!f.mag||f.surge)return;
  const o=f.owner,a=f.mag,k=o.r/27,hot=!!a.charged,loading=a.reload!=null;
  const u=loading?Math.min(1,Math.max(0,a.reload))*10:a.count;
  c.save();c.translate(o.x,o.y+(o.y>618?-1:1)*(o.r+11*k));c.scale(k,k);
  c.fillStyle='#0c1025df';c.fillRect(-26,-3,52,6);
  for(let i=0;i<10;i++){
   c.fillStyle='#5d587d';c.fillRect(i*5-24.5,-1.65,3.8,3.3);
   const q=Math.min(1,Math.max(0,u-i));if(q===0)continue;
   c.fillStyle=hot?'#ffe98b':loading?'#8af4ff':'#d8adff';c.fillRect(i*5-24.5,-1.65,3.8*q,3.3)
  }
  c.restore()
 }
 return {draw,weapon,magazine}
}
root.VoltRoverFX={create};

})(typeof window==='undefined'?globalThis:window);
