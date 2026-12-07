/* 索拉里斯团子大对局 | 西格莉卡 · 日灵与七谜 | Canvas 2D, visual effects only */
(function(root){
'use strict';
// Sigrika's spirit. All positions in battlefield units. This layer owns no combat clocks.
function spiritPose(f) {
  const o=f.owner, a=f.assist;
  if(!a || f.kick || a.age<0)return {x:o.x,y:o.y,angle:0,scale:1};
  const age=a.age, enter=1-Math.pow(Math.max(0,1-age/.31),3);
  const swing=Math.sin(age*4.1+.38), dir=Math.max(-1,Math.min(1,a.dir??1)), r=o.r||27;
  return {
    x:o.x+r*enter*(.31*swing-.13*dir),
    y:o.y-r*enter*(.76+.088*Math.sin(age*5.6)+.11*swing*swing),
    angle:enter*(.125*swing-.048*dir),scale:1+.035*enter
  };
}
function solisSpark(c,x,y,r,color,angle=0) {
  c.save();c.translate(x,y);c.rotate(angle);
  c.beginPath();c.moveTo(0,-r);
  c.quadraticCurveTo(.08*r,-.1*r,.67*r,0);c.quadraticCurveTo(.08*r,.1*r,0,r);
  c.quadraticCurveTo(-.08*r,.1*r,-.67*r,0);c.quadraticCurveTo(-.08*r,-.1*r,0,-r);
  c.fillStyle=color;c.fill();c.restore();
}
function solisHaze(c,x,y,r,first,last){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,first);g.addColorStop(1,last);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function solisLeaf(c,x,y,r,angle,light){
  c.save();c.translate(x,y);c.rotate(angle);c.beginPath();c.moveTo(-r,0);
  c.quadraticCurveTo(.3*r,-.93*r,r,-.13*r);c.quadraticCurveTo(.32*r,.63*r,-r,0);
  c.fillStyle=light?'#f9d470':'#68e981';c.fill();
  c.beginPath();c.moveTo(-r,0);c.lineTo(r*.57,-r*.12);c.strokeStyle=light?'#fff8cc':'#dcffad';c.lineWidth=.62;c.stroke();c.restore();
}
// Small sun spirit. The field animation and the two light-band anchors share this pose.
function paintSpirit(c,art,x,y,width,angle,t,low,opt={}) {
  if(!(width>.05))return;
  const {PI:pi,sin,cos}=Math,tau=2*pi;
  const arms=opt.arms??(.28+.22*sin(t*8));
  const rim='#845125',shine='#fff4c1',wh='#fffce9',mint='#baffdf';
  const line=(h,w)=>{c.lineWidth=w;c.strokeStyle=h;c.stroke()};
  const fill=(h,b,w=1.6)=>{c.fillStyle=h;c.fill();if(b)line(b,w)};
  const circle=(x,y,r,s,col,b,w)=>{c.beginPath();c.ellipse(x,y,r,s,0,0,tau);if(col)fill(col);if(b)line(b,w)};
  function grad(y,Y,...pal){const g=c.createLinearGradient(0,y,0,Y);pal.forEach((co,i)=>g.addColorStop(i/(pal.length-1),co));return g}
  function path(a){
    c.beginPath();c.moveTo(...a[0]);
    for(let i=1;i<a.length;i++){const p=a[i];if(p.length===2)c.lineTo(...p);else if(p.length===4)c.quadraticCurveTo(...p);else c.bezierCurveTo(...p)}
  }
  function edge(h,b=shine){c.closePath();fill(h);line(rim,3.35);line(b,1.99)}
  const mirror=fn=>{for(const d of [-1,1]){c.save();c.scale(d,1);fn(d);c.restore()}};
  c.save();c.translate(x,y);c.scale(width/160,width/160);c.rotate(angle||0);
  c.lineJoin=c.lineCap='round';
  solisHaze(c,0,-4,95,'#ffc9497e','#e9b94200');
  {
    // Orthographic pitch about the horizontal wing axis. X is constant through
    // the entire flip; a surface point (y,z) appears at y*cos(pitch)+z*sin(pitch).
    const pitch=opt.pitch||0,C=cos(pitch),S=sin(pitch);
    const radiusY=Math.hypot(34*C,29*S);
    function fin(d){
      c.save();c.scale(d,1);
      // The fins keep their span. The thin edge and the wide face trade places.
      const sweep=.49-.98*arms;
      const sy=Math.hypot(C,.48*S);
      c.translate(21,-3*C+1.6*S);
      c.rotate(Math.atan2(sin(sweep)*C,cos(sweep)));
      c.scale(Math.hypot(cos(sweep),sin(sweep)*C),sy);
      if(C<0)c.scale(1,-1);
      path([[-6,-10],[8,-19,23,-15,37,-11],[53,-8,56,-6,60,0],[52,-1,49,2,45,7],[27,13,12,13,-4,9]]);
      edge(grad(-14,13,'#fffac2','#ffd678','#e3974e','#b9542d'));
      path([[32,-11],[28,-5,29,3,34,10]]);line('#fff9d9',2.7);
      path([[39,-10],[35,-4,36,3,40,8]]);line('#ffeab5',1.9);
      path([[6,-11],[31,-11,50,-5,56,0]]);line('#fffacf',1.7);
      c.restore()
    }
    // The two crests curve forward over the crown. They pass in front of the
    // forehead on the first quarter-turn, and behind the body on the last.
    function crest(d){
      c.save();c.scale(d,1);c.translate(12,-25*C+2*S);
      const bend=-.1+(pitch?.076:.12)*sin(t*7+d);
      c.transform(cos(bend),C*sin(bend)+.34*S,-sin(bend),C*cos(bend)-.14*S,0,0);
      path([[-3,6],[0,-13,7,-20,27,-21],[19,-17,16,-16,16,-10],[17,-5,11,4,5,7]]);
      edge(grad(-21,5,'#fff6c9','#ffc858','#e68024'));
      path([[5,-3],[9,-15,14,-16]]);line(wh,2.4);c.restore()
    }
    function pads(){
      for(const d of [-1,1]){
        c.save();c.translate(d*12,30*C-1.7*S);
        circle(0,0,7.6,7.1+1.3*Math.abs(S),'#cf6a27','#fff1b0',1.68);
        if(S<-.1)circle(0,1.5*C,4.9,4.7*Math.abs(S),'#ffe497','#fff9ce',1.26);
        c.restore()
      }
    }
    if(!pitch){
      for(const d of [-1,1]){crest(d);fin(d)}
      path([[0,-34],[22,-34,32,-19,32,-1],[32,12,24,21,20,25],[19,30,20,36,15,37],[8,39,5,36,4,32],[-4,32],[-5,36,-8,39,-15,37],[-20,36,-19,30,-20,25],[-24,21,-32,12,-32,-1],[-32,-19,-22,-34,0,-34]]);
      edge(grad(-34,37,'#fffbba','#ffd568','#ffa435','#cc5e27','#ffbf64'));
      circle(-12,-19,7,5,'#fff3b2aa');
      circle(0,-13,17.2,17.2,'#f7ac39','#ffeed1',2.38);
      circle(0,-13,13,13,'#e88231','#fff1bd',1.8);
      circle(0,-13,8,8,'#ffde72','#fffdb5',2.2);
      circle(0,-13,5.5,5.5,'#fff7ca');solisSpark(c,0,-13,5,'#fff',t*.7);
      circle(0,14,10,10,'#a95227','#fff6ae',2.46);
      circle(0,14,6.1,6.1,'#ffdf80',wh,1.5);
      circle(0,14,3.5,3.5,wh);
      mirror(()=>{path([[2,1],[12,3,16,13,14,20]]);line('#fff7cd',1.82);circle(14,20,2,2,mint)});
    }else{
      fin(-1);fin(1);
      if(S<.24){crest(-1);crest(1)}
      if(S>-.24)pads();
      c.beginPath();c.ellipse(0,0,32,radiusY,0,0,tau);
      edge(grad(-radiusY,radiusY,'#fffbba','#ffd568','#ffa435','#cc5e27','#ffbf64'));
      c.save();c.clip();
      const r=c.createLinearGradient(-32,0,32,0);
      r.addColorStop(0,'#8343174d');r.addColorStop(.43,'#ffe98800');r.addColorStop(1,'#75260144');
      c.fillStyle=r;c.fillRect(-34,-35,68,70);
      circle(-14,-radiusY*.61,7,4.1,'#fffbd588');
      // A seal on the surface travels vertically over the silhouette. Near
      // the horizon the ring is foreshortened, then disappears behind it.
      const tilt=Math.atan2(29*S,34*C);
      function seal(latitude,r,back,draw){
        const angle=latitude+(back?pi:0)+tilt,depth=cos(angle);
        if(depth<-.06)return;
        const y=radiusY*sin(angle)*Math.sqrt(1-(r/33)**2*.73);
        c.save();c.globalAlpha*=Math.min(1,Math.max(0,(depth+.06)*3.2));
        c.translate(0,y);
        c.scale(1,Math.max(.065,Math.abs(depth))*(back?-1:1));
        draw();c.restore()
      }
      seal(-.443,17.2,false,()=>{
        circle(0,0,17.2,18.5,'#f7ac39','#ffeed1',2.38);
        circle(0,0,13,14,'#e88231','#fff1bd',1.8);
        circle(0,0,8,8.5,'#ffde72','#fffdb5',2.2);
        circle(0,0,5.5,5.9,'#fff7ca');solisSpark(c,0,0,5,'#fff',t*.7)
      });
      seal(.443,10,false,()=>{
        circle(0,0,10,10.8,'#a95227','#fff6ae',2.46);
        circle(0,0,6.1,6.6,'#ffdf80',wh,1.5);
        circle(0,0,3.5,3.8,wh);
        mirror(()=>{path([[2,-13],[12,-11,16,-1,14,6]]);line('#fff7cd',1.82);circle(14,6,2,2,mint)})
      });
      // Leaf veins are drawn in local coordinates on the reverse surface.
      // Upside down they run from the crown below to the gem above.
      seal(0,17,true,()=>{
        mirror(()=>{
          path([[0,21],[0,9,6,7,16,1],[21,-3,22,-7,21,-12]]);line('#9b561d',4.1);line(mint,2.6);
          path([[2,-9],[11,-12,12,-18]]);line('#fff2c0',2.2);
          circle(21,-11,2.4,2.4,wh)
        });
        circle(0,22,3.1,3.1,mint,wh,1.3);
        circle(0,-8,8,8,'#b97521','#fffad2',2);solisSpark(c,0,-8,7,mint,0)
      });
      for(const upper of [true,false]){
        const facing=upper?S:-S;
        if(facing<.38)continue;
        c.save();c.globalAlpha*=Math.min(1,(facing-.38)*1.8);
        c.translate(0,(upper?-1:1)*C*27);
        c.scale(1,facing);
        circle(0,0,upper?20:17,upper?16:11,null,'#ffe8a7',1.4);
        if(upper){
          path([[-16,1],[-6,5,0,-7],[6,5,16,1]]);line('#fef5ad',2.31);
          solisSpark(c,0,-2,7,'#fffde5',0)
        }else{
          path([[-19,0],[-5,6,5,6,19,0]]);line('#a85527',1.97)
        }
        c.restore()
      }
      c.restore();
      if(S>0){c.save();c.globalAlpha*=Math.min(1,S/.24);crest(-1);crest(1);c.restore()}
      if(S<0){c.save();c.globalAlpha*=Math.min(1,-S/.24);pads();c.restore()}
    }
  }
  c.restore()
}
function drawSpirits(c,f,layer,low) {
  const {PI:pi,sin,cos}=Math,tau=2*pi,front=layer==='front',t=f.t||0,cell=f.cell||31.5;
  const sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>(x=sat(x),x*x*(3-2*x));
  const arc=(x,y,r,a,b,color,w)=>{c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()};
  function oval(x,y,rx,ry,color,w){
    if(rx<.01||ry<.01)return;
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.lineWidth=w;c.strokeStyle=color;c.stroke()
  }
  function streak(x,y,X,Y,width,color){
    c.beginPath();c.moveTo(x,y);
    c.lineTo(X-width*.5,Y);c.lineTo(X+width*.5,Y);c.closePath();c.fillStyle=color;c.fill()
  }
  function slam(e){
    const q=sat(e.age/(e.duration||.81)),R=e.r||8*cell, z=1-(1-sat(q*1.9))**3;
    if(q>=1)return;
    c.save();c.translate(e.x,e.y);c.scale(R/252,R/252);
    c.globalAlpha*=1-smooth((q-.22)/.78);
    if(!front){
      const g=c.createRadialGradient(0,0,0,0,0,252);
      g.addColorStop(0,'#ffeddca1');g.addColorStop(.25,'#e29cff6d');g.addColorStop(.84,'#6e44d53d');g.addColorStop(1,'#b277fc9a');
      c.fillStyle=g;c.beginPath();c.arc(0,0,252,0,tau);c.fill();
      arc(0,0,252,0,tau,'#dfb6ffa8',3);
      const r=12+240*z;
      arc(0,0,r,0,tau,'#dd89ff45',18-8*z);arc(0,0,r,0,tau,'#fff2da',2.14);
      arc(0,0,.93*r,0,tau,'#ab8bff',2.5);
      for(let i=0;i<7;i++){
        const u=tau*i/7+q*1.7;
        arc(0,0,r*.82,u,u+.41,i%2?'#ffdb73':'#d9acf6',2);
        solisSpark(c,r*.82*cos(u),r*.82*sin(u),6.5,'#fff8bc',u)
      }
      c.save();c.globalAlpha*=1-smooth(q/.64);
      const v=c.createLinearGradient(0,-233,0,12);
      v.addColorStop(0,'#7736e200');v.addColorStop(.45,'#b075ff6d');v.addColorStop(1,'#ffdbf1ca');
      c.save();
      for(let j=-3;j<=3;j++){
        c.globalAlpha*=.98;
        const x=19*j;
        c.beginPath();c.moveTo(x*1.5-21,-230);c.lineTo(x*1.5+21,-230);
        c.lineTo(x+10,16);c.lineTo(x-10,16);c.closePath();c.fillStyle=v;c.fill()
      }
      c.restore();
      for(let j=-4;j<=4;j++)streak(18*j,-194+53*sin(j*8.51),16*j,1,8,j%2?'#faecffad':'#eaa7ffb7');
      c.restore()
    }else{
      // The field is removed on the second impact. Keep the small spirit just
      // long enough to compress at ground level and dissolve into the stars.
      if(q<.48 && !(f.suns||[]).some(o=>o.x===e.x&&o.y===e.y)){
        const k=sat(q/.48), squash=.22*sin(pi*sat(k/.68));
        c.save();c.globalAlpha*=1-smooth((k-.23)/.77);
        c.translate(0,18*squash);c.scale(1+squash*.5,1-squash);
        paintSpirit(c,f.art,0,0,90*(1-.3*k*k),0,t,low,{arms:.8-.47*sin(pi*k)});
        c.restore()
      }
      const reach=72+139*z;
      for(let i=0;i<(low?13:28);i++){
        const a=i*2.39996,d=(.51+.45*Math.abs(sin(12*i)))*reach;
        const x=d*cos(a),y=d*.5*sin(a)-44*sin(pi*q);
        solisSpark(c,x,y,2+7*(1-q)*(i%3?.7:1),i%3?'#f2d3ff':'#ffe176',.15*a);
        if(i%3===0)streak(x,y,x*.88,y+27*(1-q),1.9,'#ffd582')
      }
      if(q<.63){
        c.save();c.globalAlpha*=1-smooth(q/.63);
        const w=48+171*z;
        oval(0,19,w,21+z*17,'#dfa5ff8c',8);
        oval(0,19,w,21+z*17,'#fff1fc',2.8);
        oval(0,18,w*.86,16+z*17,'#ffe989',1.6);
        for(let i=-1;i<=1;i+=2)solisSpark(c,i*w,19,20,'#fff8d6',.09);
        c.restore()
      }
    }
    c.restore()
  }
  function field(s){
    const a=s.age;if(!(a>=0&&a<6))return;
    const j=s.index||0, radius=s.r||8*cell, local=a>=4?a-4:a;
    const idle=local>=2, rise=local<1, k=idle?0:rise?1-(1-local)**2:1-(local-1)**3.15;
    const alpha=(.2+.8*smooth(a/.29))*(1-.7*smooth((a-5.82)/.18));
    const size=cell*(90+15*k)/31.5;
    const z=Math.min(radius*.46,cell*3.77,Math.max(0,s.y-(f.bounds?.y??45)-size*.54))*k;
    const phase=a*.34+j*1.017;
    c.save();c.translate(s.x,s.y);
    if(!front){
      c.globalAlpha*=alpha;
      const fill=c.createRadialGradient(0,0,2,0,0,radius);
      fill.addColorStop(0,'#fbd95228');fill.addColorStop(.57,'#5bcf5909');fill.addColorStop(.88,'#93dd5211');fill.addColorStop(1,'#ffc54a39');
      c.fillStyle=fill;c.beginPath();c.arc(0,0,radius,0,tau);c.fill();
      arc(0,0,radius,0,tau,'#453115c4',4.2);arc(0,0,radius,0,tau,'#ffe186e0',1.83);
      arc(0,0,radius-7,0,tau,'#98f68199',1.38);
      const n=low?12:24;
      for(let i=0;i<n;i++){
        const u=phase+i*tau/n,v=i%(n/4)===0,d=radius-12;
        arc(0,0,d,u+.024,u+tau/n-.024,i%2?'#ffe6a9bd':'#87ee8abd',v?3.35:1.67);
        if(v){
          c.save();c.rotate(u);c.translate(d,0);c.rotate(pi/4);
          c.fillStyle='#3b7831';c.fillRect(-6.4,-6.4,12.8,12.8);c.lineWidth=1.5;c.strokeStyle='#ffeca2';c.strokeRect(-6.4,-6.4,12.8,12.8);
          solisSpark(c,0,0,6.6,'#fff7b5',pi*.25);c.restore()
        } else if(i%3===1)solisSpark(c,d*cos(u),d*sin(u),3.9,'#fff6b1',u)
      }
      if(!rise&&!idle){
        const rr=radius*(.14+.82*(1-smooth(local-1)));
        for(let i=0;i<4;i++){
          const u=pi/2*i-1.6*local;
          arc(0,0,rr,u,u+1.48,'#edeb83af',1.28);
          solisSpark(c,rr*cos(u),rr*sin(u),5,'#efffd4',u)
        }
      }
      c.beginPath();c.ellipse(0,11,size*(.35-.15*k),size*(.12-.055*k),0,0,tau);
      c.fillStyle='#170e1e86';c.fill();
      if(k>.02){
        const beam=c.createLinearGradient(0,-z,0,8);
        beam.addColorStop(0,'#c684ff00');beam.addColorStop(.58,'#a86dff30');beam.addColorStop(1,'#ffd67048');
        c.fillStyle=beam;c.fillRect(-size*.18,-z,size*.36,z+8);
        oval(0,8,size*.30,7,'#ffe191bc',1.3);
        solisHaze(c,0,8,30,'#e9a7ff90','#ce8eff00');
      }
    } else {
      c.globalAlpha*=.2+.8*smooth(a/.2);
      if(!idle){
        for(let i=0;i<(low?5:11);i++){
          const u=2.39996*i+a*2.72+j,v=(i*.611+a*.8)%1,d=size*(.41+v*.36);
          const xx=cos(u)*d,yy=-z*.6+sin(u)*d*.39+.43*size-z*v*.59;
          solisLeaf(c,xx,yy,2.2+2.7*sin(pi*v),u+(rise?.6:-.6),i%3===0)
        }
      }
      const pitch=rise?tau*(.57*local+.43*smooth(local)):0;
      const wing=idle?.8-.47*smooth((local-2)/.27):.33+.44*smooth(local/.66)-.62*smooth((local-.96)/.48)+.65*smooth((local-1.55)/.44);
      const squash=idle&&local<2.26?.22*sin((local-2)*pi/.26):0;
      const yy=-z+18*squash;
      if(rise&&local>0){
        // The two sparks move together down the sides of the same vertical
        // meridian. They never orbit the head or travel between field centres.
        c.save();c.translate(0,yy);c.globalAlpha*=sin(pi*local);
        for(const d of [-1,1]){
          const X=d*size*.27,ry=size*.34,rx=size*.055;
          for(let n=0;n<(low?3:7);n++){
            const u=pitch-.108*n;
            c.beginPath();c.moveTo(X+d*rx*cos(u),ry*sin(u));
            c.lineTo(X+d*rx*cos(u-.108),ry*sin(u-.108));
            c.lineWidth=(1-n*.12)*2.4;c.strokeStyle=n%2?'#f9dd80b0':'#d1ffbee3';c.stroke()
          }
          solisSpark(c,X+d*rx*cos(pitch),ry*sin(pitch),5.2,'#fffbd4',.04)
        }
        c.restore()
      }
      if(!idle&&local>=1){
        const fall=smooth((local-1.22)/.64);
        c.save();c.translate(0,yy);c.globalAlpha*=fall;
        const beam=c.createLinearGradient(0,-126,0,12);
        beam.addColorStop(0,'#7e43ff00');beam.addColorStop(.57,'#bb79ff62');beam.addColorStop(1,'#f8d7fbbe');
        c.fillStyle=beam;c.fillRect(-27,-127,54,136);
        for(let i=-4;i<=4;i++){
          const xx=i*size*.087;
          streak(xx,-99-24*sin(i*7.9),xx,2,2.3,i%2?'#f0c5ff':'#ffe47e')
        }
        c.restore()
      }
      c.translate(0,yy);c.scale(1+squash*.5,1-squash);
      paintSpirit(c,f.art,0,0,size,0,t+j,low,{pitch,arms:wing});
    }
    c.restore()
  }
  c.save();c.lineCap=c.lineJoin='round';
  for(const s of f.suns||[])field(s);
  for(const e of f.events||[]){
    if(e.age<0||e.age>=e.duration)continue;
    if(e.type==='slam')slam(e)
  }
  const a=f.assist,o=f.owner;
  if(a&&o&&!f.kick&&a.age>=0){
    const r=o.r||27,pose=spiritPose(f),age=a.age,dir=Math.max(-1,Math.min(1,a.dir??1));
    const pop=smooth(age/.2),angle=.082*sin(4.1*age+.35),sway=sin(age*4.1+.38);
    const W=r*(a.enhanced?2.86:2.63),xx=o.x+r*(.24*dir-.28*sway),yy=o.y-r*(2.83+.115*sin(age*3.8));
    c.save();
    if(!front){
      c.globalAlpha*=pop;
      c.beginPath();c.ellipse(o.x,o.y+r*.77,r*.9,r*.224,0,0,tau);c.fillStyle='#140e237c';c.fill();
      const aura=c.createLinearGradient(xx,yy,pose.x,pose.y+r);
      aura.addColorStop(0,'#ffd35353');aura.addColorStop(.5,'#7fe35c21');aura.addColorStop(1,'#6bc44901');
      c.beginPath();c.moveTo(xx-W*.39,yy);c.lineTo(xx+W*.39,yy);c.lineTo(pose.x+r*1.15,pose.y+r);c.lineTo(pose.x-r*1.15,pose.y+r);c.fillStyle=aura;c.fill();
      if(a.enhanced)solisHaze(c,xx,yy,W*1.05,'#ecc46c80','#fed64600');
      for(let i=0;i<(low?5:10);i++){
        const v=(i*.681+age*.93)%1,x=o.x-r*dir*(.65+v*2.9),y=o.y+r*(.18-1.66*v+.5*sin(5*i+8*v));
        c.save();c.globalAlpha*=sin(pi*v);solisLeaf(c,x,y,r*(.073+.11*sin(pi*v)),v*3.6+i,i%3===0);c.restore();
      }
    } else {
      c.globalAlpha*=pop;
      for(const side of [-1,1]){
        const x1=xx+W*.28*side,y1=yy+W*(.045-.058*sin(t*8)+side*.28*angle);
        const x2=pose.x+r*pose.scale*(.84*side*cos(pose.angle)+.52*sin(pose.angle));
        const y2=pose.y+r*pose.scale*(.84*side*sin(pose.angle)-.52*cos(pose.angle));
        const xm=(x1+x2)/2+side*r*(.16+.072*cos(age*5.2+side)),ym=(y1+y2)/2+r*.13;
        c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(xm,ym,x2,y2);
        for(const [color,w]of [['#382d10',4.35],['#ffbf43',3.15],['#fff4bc',1.35]]){
          c.lineWidth=w*r/27;c.strokeStyle=color;c.stroke()
        }
        const q=(age*1.52+(side===1?0:.45))%1,h=1-q;
        solisSpark(c,h*h*x1+2*h*q*xm+q*q*x2,h*h*y1+2*h*q*ym+q*q*y2,3.85,'#fff9d4',0);
        c.save();c.translate(x2,y2);c.rotate(pi/4+pose.angle);c.fillStyle='#239553';c.fillRect(-3.43,-3.43,6.86,6.86);c.strokeStyle='#ffe386';c.lineWidth=1.55;c.strokeRect(-3.43,-3.43,6.86,6.86);c.restore();
        solisSpark(c,x2,y2,3.04,'#ffffcd',pose.angle);
      }
      paintSpirit(c,f.art,xx,yy,W,angle,t,low);
    }
    c.restore()
  }
  c.restore()
}

// Sigrika • the host supplies the analysis fraction, life of each mark and both impact events.
function drawRunes(c,f,layer,low){
  const ground=layer==='ground', fields=f.runes||[], events=f.events||[];
  if((!ground&&layer!=='front')||(!fields.length&&!events.length))return;
  const P=Math.PI,T=P*2,{cos,sin}=Math,unit=n=>Math.max(0,Math.min(1,n));
  const smooth=n=>(n=unit(n),n*n*(3-2*n)),out=n=>1-(1-unit(n))**3;
  const gold='#ffda71',lime='#a4ff79',mint='#62fca7',cream='#fff8c4',snow='#ffffef';
  const amber='#ffbe3f',pale='#ffecae',ink='#38240d',amethyst='#bc91ff';
  const hash=n=>{n=sin(n*19.173+57.11)*21583.224;return n-Math.floor(n)};
  function stroke(col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
  function fill(col){c.fillStyle=col;c.fill()}
  function arc(r,a,b,col,w){
    if(!(b>a&&r>0))return;
    c.beginPath();c.arc(0,0,r,a,b);stroke(col,w)
  }
  function path(xy,close=false){
    c.beginPath();c.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
    if(close)c.closePath()
  }
  function glow(x,y,r,col,a){
    if(r<.15||a<=0)return;
    c.save();c.globalAlpha*=unit(a);
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col);g.addColorStop(.42,col+'70');g.addColorStop(1,col+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
  }
  function kite(x,y,a,h,w,col){
    const u=cos(a),v=sin(a);
    path([x+h*u,y+h*v,x-v*w,y+u*w,x-h*u,y-h*v,x+v*w,y-u*w],true);fill(col)
  }
  function star(x,y,a,s,col){
    kite(x,y,a,s,s*.105,col);kite(x,y,a+P/2,s*.69,s*.12,col)
  }
  function glyph(i,hue,w){
    // Five individual glyphs, read clockwise from the top of the outer track.
    const marks=[
      [-5,-4,0,-8,5,-4,0,0,0,7],[-5,4,-5,-5,0,0,5,-5,5,4,0,8,-5,4],
      [5,-7,-4,-2,4,2,-5,7],[-5,-6,5,-6,0,1,-5,-6,0,1,0,7],
      [-5,-5,0,0,5,-5,0,0,5,5,0,8,-5,5,0,0]
    ];
    path(marks[i]);stroke(hue,w)
  }
  // Solar seal. Its eight split rays echo the spoke pattern in drawSigrikaSigil.
  function seal(a,q,lit){
    const hue=lit?cream:gold,border=lit?cream:pale;
    c.save();c.rotate(a);
    arc(81,0,T,hue+'80',1.42);arc(78,0,T,hue+'40',.87);
    for(let j=0;j<8;j++){
      const big=j%2===0;
      const R=big?103:88;
      const done=lit||q>j/8;
      c.rotate(P/4);
      path([35,-4,53,-7,65,-3,R,0,65,3,53,7,35,4,48,0],true);
      fill(done?'#79ed9853':'#ffae2868');stroke(done?gold:amber,1.3);
      kite(63,0,0,big?17:12,big?2.5:1.7,done?cream:pale);
      arc(46,.16,.625,done?mint:amber,2.3);
      if(big){
        path([86,-8,96,0,86,8]);stroke(done?mint:amber,1.35);
        kite(111,0,0,4.4,2.5,done?cream:pale)
      }
    }
    c.restore();
    c.save();
    const g=c.createRadialGradient(0,0,2,0,0,38);
    g.addColorStop(0,lit?'#67ac56ad':'#ea9c1aae');g.addColorStop(1,'#351e09cb');
    c.beginPath();c.arc(0,0,36,0,T);fill(g);stroke(hue,2.2);
    arc(31,0,T,border+'b0',.85);
    path([-26,0,-14,-10,-6,-12,0,-19,6,-12,14,-10,26,0,14,10,6,12,0,19,-6,12,-14,10],true);
    stroke(hue,1.9);kite(0,0,P/2,14,7.1,hue);kite(0,0,P/2,9.5,4.1,ink);
    star(0,0,P/2,6,snow);c.restore()
  }
  function field(o){
    const q=unit(o.progress||0),lit=o.ready||q>=1,age=o.age||0;
    const phase=Number.isFinite(f.t)?f.t:age,spin=phase*.18,step=T/5;
    const delay=lit&&Number.isFinite(o.delay)?unit(o.delay/3):null;
    const turn=delay===null?0:1-delay;
    const live=!!o.active&&!lit;
    const R=o.r||8*(f.cell||31.5);
    c.save();c.translate(o.x,o.y);c.scale(R/252,R/252);
    c.globalAlpha*=.67+.33*smooth(age/.38);
    const bg=c.createRadialGradient(0,0,0,0,0,252);
    bg.addColorStop(0,lit?'#f2e36144':'#e69a234a');
    bg.addColorStop(.5,lit?'#9eab311c':'#99541220');
    bg.addColorStop(.86,lit?'#6d622226':'#45280452');
    bg.addColorStop(1,lit?'#f7ce4c4a':'#ffae194b');
    c.beginPath();c.arc(0,0,252,0,T);fill(bg);
    // Fixed outer radius. The inner band counts five cumulative seconds in separate sections.
    arc(252,0,T,ink+'a6',3.8);arc(252,0,T,lit?cream:gold,1.65);
    arc(229,0,T,lit?'#96ff91b8':'#ffd15ab0',.94);
    for(let j=0;j<5;j++){
      const a=-P/2+j*step,b=a+step,start=a+.031,end=b-.031;
      const segment=unit(5*q-j),done=segment>=1;
      const top=start+(end-start)*segment;
      arc(242,start,end,ink+'ea',7.7);
      arc(242,start,end,'#f4ae35d2',2);
      if(segment>0){
        arc(242,start,top,gold,6.5);
        arc(242,start,top,mint,4.13);
        arc(242,start,top,'#fffada',1.03);
      }
      c.save();c.rotate(b);
      path([225,0,240,-11.5,254,0,240,11.5],true);
      fill(done?'#365928':ink);stroke(done?gold:amber,1.66);
      c.translate(240,0);c.rotate(P/2);glyph(j,done?cream:pale,1.5);c.restore();
      // A tall outline runs under each completed segment. Unlit notches remain amber.
      c.save();c.rotate((a+b)/2);
      path([137,-45,159,-41,172,-19,210,0,172,19,159,41,137,45]);
      stroke(done?'#c4ff8a7a':'#ffc34697',1.24);
      path([167,-14,188,0,167,14,174,0],true);fill(done?'#fcd37596':'#ed9b1696');
      kite(204,0,0,9.4,3.4,done?cream:amber);
      c.restore();
      for(let k=1;k<10;k++){
        if(low&&k%2===1&&k!==5)continue;
        const angle=a+k*step/10;
        kite(223*cos(angle),223*sin(angle),angle,k===5?6.2:2.3,k===5?2.15:.89,segment>=k/10?gold:'#ffcb6ae2')
      }
    }
    if(!lit&&q>0){
      const b=-P/2+T*q,x=242*cos(b),y=242*sin(b);
      glow(x,y,18,mint,live?.91:.35);star(x,y,b,live?11+2.4*sin(age*7):6,cream);
    }
    c.save();c.rotate(spin);
    for(let j=0;j<8;j++){
      c.rotate(P/4);
      arc(126,.045,P/4-.046,lit?'#ffe492b5':'#ffcc60c9',1.23);
      if(!low)arc(131,.21,.58,lit?'#9dff9fbf':'#ffc754a6',1.65);
      kite(126,0,0,5.5,3.3,q>j/8?lime:amber)
    }
    c.restore();
    if(live||lit){
      const n=low?9:19;
      for(let j=0;j<n;j++){
        const a=j*2.40+spin,v=(age*.37+hash(j))%1,d=109+(1-v)*(60+hash(7+j)*55);
        star(cos(a)*d,sin(a)*d,a,(1.5+3.2*hash(j+18))*sin(P*v),j%2?mint:gold)
      }
    }
    if(delay!==null){
      arc(119,-P/2,-P/2+T*delay,gold,3.4);
      if(!low)glow(0,0,140,lime,.08+.14*turn);
    }
    seal(-spin*1.51,q,lit);
    // A short counter is anchored inside the seal to avoid the character in the centre.
    if((q>0&&!lit)||delay!==null){
      const label=lit?'II   '+(Math.ceil(delay*30-1e-6)/10).toFixed(1)+'s':(Math.floor(q*50+1e-8)/10).toFixed(1)+' / 5s';
      c.save();c.translate(0,170);
      path([-48,0,-36,-12,36,-12,48,0,36,12,-36,12],true);
      fill('#261b10f1');stroke(lit?gold:live?mint:amber,1.19);
      c.font='bold 13.5px "DejaVu Sans", sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.fillStyle=lit?cream:live?'#bcffb9':pale;c.fillText(label,0,.3);c.restore()
    }
    c.restore()
  }
  function blast(e){
    const p=unit(e.age/(e.duration||1.15)),second=e.index===2;
    const k=out(p*(second?2.62:2.18)),fade=1-smooth((p-.16)/.84);
    const reach=19+233*k,R=e.r||8*(f.cell||31.5),spark=1-smooth(p/.43);
    const edge=second?gold:mint,core=second?cream:'#dcffb0';
    c.save();c.translate(e.x,e.y);c.scale(R/252,R/252);
    c.globalAlpha*=fade*(e.instant&&!second?.11+.36*smooth((p-.22)/.4):ground?.91:.78);
    if(ground){
      const g=c.createRadialGradient(0,0,0,0,0,252);
      g.addColorStop(0,second?'#ffd453aa':'#8cff997f');
      g.addColorStop(.44,second?'#b353282d':'#836c1e32');g.addColorStop(.89,second?'#ffb53553':'#6efb835b');
      g.addColorStop(1,edge+'30');
      c.beginPath();c.arc(0,0,252,0,T);fill(g);stroke(edge,2.55);
      glow(0,0,203,edge,.12+.5*spark);
      c.save();c.globalAlpha*=1-smooth((p-.25)/.47);
      arc(reach,0,T,edge+'50',14-9*k);arc(reach,0,T,core,2.43);
      arc(reach*.91,0,T,second?mint:gold,1.65);
      const rays=second?8:5;
      for(let j=0;j<rays;j++){
        c.save();c.rotate(j*T/rays+(second?-.35*p:.24*p)-P/2);
        const S=reach/252;c.scale(S,S);
        const w=second?29:36;
        path([6,0,119,-w*.56,164,-w,151,-w*.47,239,0,151,w*.47,164,w,119,w*.56],true);
        const ray=c.createLinearGradient(0,0,239,0);
        ray.addColorStop(0,'#ffffff0c');ray.addColorStop(.59,edge+'59');ray.addColorStop(1,core+'a8');
        fill(ray);stroke(core+'a1',1.02);
        kite(157,0,0,81,3.12,core);
        path([192,-19,227,0,192,19]);stroke(edge,2.26);
        if(second){
          c.rotate(P/rays);
          kite(149,0,0,63,6.3,'#b79affb8');
          path([117,-11,151,0,117,11]);stroke(cream,1.68)
        }
        c.restore()
      }
      c.restore()
    }else{
      const count=low?16:second?40:32;
      for(let j=0;j<count;j++){
        const seed=j+(second?103:46),a=seed*2.39996+(second?-.26:.28)*p;
        const u=unit((p-.074*hash(seed))/(.56+.44*hash(seed+51)));
        if(u<=0||u>=1)continue;
        const d=(24+207*hash(seed+38))*out(u*2.03),x=d*cos(a),y=d*sin(a)-u*u*34;
        const size=(3+8*hash(seed+79))*(1-u*u)*smooth(u/.08);
        if(j%3===0){star(x,y,a+u,size*1.46,j%2?gold:snow);continue}
        kite(x,y,a+.36*sin(u*7+j),size*(1.92-.93*u),size*.27,second&&j%4===1?amethyst:j%4===2?mint:gold);
      }
      if(spark>0){
        c.save();c.globalAlpha*=spark*(e.instant?.72:1);
        glow(0,0,117,edge,.8);glow(0,0,64,cream,.81);
        if(second){
          const n=low?3:7;
          for(let j=0;j<n;j++){
            const x=(j-(n-1)/2)*12,h=65+136*hash(j+8);
            kite(x,-.43*h,P/2,.68*h,2.2+7*hash(j),j%2?'#b4ff989c':'#ffed9a98')
          }
        }
        star(0,0,second?P/2:-.1,49+59*spark,snow);
        star(0,0,P/4,27+44*spark,core);c.restore()
      }
    }
    c.restore()
  }
  function unlock(e){
    const p=unit(e.age/(e.duration||.72)),q=out(p*1.78);
    c.save();c.translate(e.x,e.y);const s=(e.r||8*(f.cell||31.5))/252;c.scale(s,s);
    c.globalAlpha*=1-smooth((p-.28)/.72);
    // Five seals snap shut in response to the single supplied resolve event.
    for(let i=0;i<5;i++){
      const a=-P/2+i*T/5;
      arc(241,a+.046,a+.046+q*(T/5-.092),gold,6.1);
      arc(241,a+.046,a+.046+q*(T/5-.092),mint,3.1);
      c.save();c.rotate(a);c.translate(106+134*q,0);star(0,0,0,12+7*q,cream);c.restore();
    }
    c.restore()
  }
  c.save();
  try{
    c.lineJoin=c.lineCap='round';
    if(ground)for(const o of fields)field(o);
    for(const e of events){
      if(!(e.age>=0&&e.age<(e.duration||(e.type==='resolve'?.72:1.15))))continue;
      if(e.type==='runeBlast')blast(e);
      else if(e.type==='resolve'&&!ground)unlock(e)
    }
  }finally{c.restore()}
}

// Shared primitives in game units. Deterministic at any replay time.
function solInk(c,low){
 const {sin,cos,PI:p}=Math,turn=p*2;
 const gold='#ffcf51',leaf='#5ced8c',mint='#b4ffc2',plum='#6934b3',violet='#c28bff',cream='#fff7cb',dark='#17142d',white='#fffef3';
 const sat=v=>Math.min(1,Math.max(0,v)),out=v=>1-(1-sat(v))**3,smooth=v=>(v=sat(v),v*v*(3-2*v)),mix=(a,b,k)=>a+(b-a)*k;
 function glow(x,y,r,hue,a){
  if(a<=0||r<=.01)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,hue);g.addColorStop(1,hue+'00');
  c.save();c.globalAlpha*=sat(a);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()
 }
 function arc(x,y,r,a,b,col,w=1){if(r<=0)return;c.beginPath();c.arc(x,y,r,a,b);stroke(col,w)}
 function stroke(h,w){c.strokeStyle=h;c.lineWidth=w;c.stroke()}
 function fill(h){c.fillStyle=h;c.fill()}
 function path(a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1])}
 function line(a,h,w=1){path(a);stroke(h,w)}
 function poly(a,h){path(a);c.closePath();fill(h)}
 function star(x,y,r,h,angle=0,k=.7){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r*k);c.beginPath();c.moveTo(0,-1);
  c.quadraticCurveTo(.11,-.11,1,0);c.quadraticCurveTo(.11,.11,0,1);c.quadraticCurveTo(-.11,.11,-1,0);c.quadraticCurveTo(-.11,-.11,0,-1);c.closePath();
  fill(h);c.restore()
 }
 function shard(x,y,r,w,a,h){const dx=cos(a),dy=sin(a);poly([x-dx*r,y-dy*r,x-dy*w,y+dx*w,x+dx*r,y+dy*r,x+dy*w,y-dx*w],h)}
 function leafspray(x,y,R,k,n,seed=0){
  c.save();c.translate(x,y);c.globalAlpha*=(1-k*k);
  for(let i=0;i<(low?Math.ceil(n*.57):n);i++){
   const a=i*2.4+seed,k0=sin(i*73.11+1.6),d=R*(.69+.24*k0)*out(k*1.42),u=cos(a)*d,v=sin(a)*d;
   const s=(.038+.025*sin(34*i))*R*(1-.5*k);
   if(!(i%4)){star(u,v,s,cream,a+k);continue}
   c.save();c.translate(u,v);c.rotate(a+1.35*k);c.beginPath();c.moveTo(-s,0);c.quadraticCurveTo(-s*.17,-s*.67,s,0);c.quadraticCurveTo(.13*s,.38*s,-s,0);fill(i%3?leaf:gold);line([-s,0,s*.46,-s*.08],cream,.63);c.restore()
  }c.restore()
 }
 return {sin,cos,p,turn,sat,out,smooth,mix,glow,arc,stroke,fill,path,line,poly,star,shard,leafspray,gold,leaf,mint,plum,violet,cream,dark,white};
}

// Independent, transparent contour masks sampled from the two reference glyphs.
const glyphMeshes={"sun":[[[0.44,-13.67],[-0.02,-13.38],[-0.42,-12.75],[-0.57,-12.33],[-0.79,-11.5],[-1.1,-10.51],[-1.43,-9.73],[-1.52,-9.51],[-1.32,-9.29],[-0.63,-8.49],[-0.3,-7.66],[-0.63,-7.36],[-1.5,-7.22],[-2.5,-7.01],[-3.37,-6.79],[-3.89,-6.4],[-4.56,-5.89],[-5.37,-6.02],[-5.7,-6.49],[-5.52,-6.99],[-5.36,-7.46],[-5.63,-7.86],[-6.25,-8.37],[-6.67,-8.59],[-7.5,-8.82],[-8.37,-9.16],[-8.88,-9.51],[-9.44,-9.73],[-9.74,-9.43],[-9.51,-8.86],[-9.17,-8.36],[-8.79,-7.57],[-8.49,-6.91],[-8.16,-6.38],[-7.77,-5.65],[-7.45,-5.38],[-7,-5.52],[-6.51,-5.67],[-6.09,-5.36],[-6.02,-4.55],[-6.43,-3.86],[-6.78,-3.36],[-7.07,-2.5],[-7.3,-1.63],[-7.65,-1.18],[-8.45,-0.99],[-9.14,-1.43],[-9.55,-1.73],[-10.03,-1.5],[-10.6,-1.13],[-11.5,-0.82],[-12.37,-0.62],[-12.89,-0.34],[-13.37,0.29],[-13.51,0.49],[-13.31,0.54],[-12.5,0.71],[-11.53,0.99],[-10.8,1.42],[-10.34,1.68],[-9.64,1.82],[-9.14,1.45],[-8.45,0.99],[-7.67,1.17],[-7.34,1.63],[-7.07,2.5],[-6.83,3.39],[-6.48,3.96],[-6.07,4.58],[-5.97,5.39],[-6.56,5.78],[-7.48,5.81],[-8.23,6.36],[-8.54,6.81],[-8.81,7.54],[-9.11,8.42],[-9.46,9.04],[-9.64,9.49],[-9.35,9.76],[-8.62,9.66],[-8.09,9.46],[-7.43,9.14],[-6.57,8.74],[-5.91,8.4],[-5.56,7.88],[-5.46,7.51],[-5.52,7.14],[-5.62,6.56],[-5.35,6.16],[-4.6,6.17],[-4.02,6.51],[-3.41,6.97],[-2.68,7.38],[-2.27,7.55],[-1.54,7.87],[-1.05,8.54],[-1.41,9.25],[-1.69,9.67],[-1.63,10.36],[-1.44,10.85],[-1.09,11.55],[-0.79,12.48],[-0.54,13.24],[-0.24,13.56],[0.4,13.77],[0.83,13.39],[1.09,12.5],[1.33,11.66],[1.54,11.2],[1.74,10.47],[1.64,9.67],[1.39,9.25],[1.07,8.54],[1.56,7.9],[2.32,7.58],[2.71,7.42],[3.48,7.05],[4.23,6.59],[4.67,6.35],[5.38,6.21],[5.81,6.61],[5.97,7.5],[6.18,8.33],[6.62,8.65],[7.5,8.92],[8.38,9.15],[8.93,9.47],[9.44,9.67],[9.72,9.36],[9.67,8.63],[9.42,8.11],[8.98,7.44],[8.7,6.57],[8.35,5.97],[7.5,5.73],[6.68,5.57],[6.45,5.32],[6.44,4.67],[6.61,4.25],[7.11,3.56],[7.48,2.96],[7.72,2.39],[7.98,1.58],[8.57,1.13],[9.33,1.34],[9.77,1.55],[10.42,1.72],[10.98,1.48],[11.59,1.05],[12.5,0.71],[13.34,0.57],[13.59,0.32],[13.34,-0.33],[12.5,-0.66],[11.52,-0.99],[10.75,-1.41],[10.48,-1.54],[10.19,-1.45],[9.46,-1.16],[8.54,-0.94],[7.85,-1.54],[7.61,-2.34],[7.42,-2.78],[6.99,-3.43],[6.49,-3.99],[6.09,-4.59],[6.11,-5.36],[6.6,-5.72],[7.5,-5.84],[8.34,-6.09],[8.7,-6.61],[9,-7.42],[9.44,-8.06],[9.71,-8.61],[9.8,-9.37],[9.47,-9.68],[8.94,-9.48],[8.39,-9.1],[7.57,-8.79],[6.93,-8.49],[6.44,-8.11],[5.96,-7.44],[5.86,-6.55],[5.41,-5.97],[4.61,-6.08],[4.06,-6.5],[3.42,-6.9],[2.56,-7.2],[1.88,-7.46],[1.42,-7.75],[1.07,-8.47],[1.43,-9.16],[1.75,-9.64],[1.72,-10.39],[1.44,-10.96],[1,-11.58],[0.79,-12.5],[0.69,-13.36]],[[-2.34,-5.7],[-2.78,-5.44],[-3.44,-5.02],[-4.01,-4.51],[-4.52,-4.01],[-5.07,-3.44],[-5.45,-2.78],[-5.67,-2.34],[-5.94,-1.5],[-6.19,-0.5],[-6.27,0.5],[-6.07,1.5],[-5.76,2.37],[-5.48,2.89],[-5.11,3.53],[-4.59,4.2],[-4.19,4.59],[-3.55,5.08],[-2.98,5.49],[-2.4,5.8],[-1.5,6.03],[-0.5,6.21],[0.5,6.11],[1.5,6],[2.5,5.83],[3.5,5.39],[4.32,4.71],[4.71,4.32],[5.42,3.5],[6.01,2.5],[6.33,1.5],[6.48,0.5],[6.53,-0.32],[6.47,-0.73],[6.27,-1.51],[5.97,-2.43],[5.56,-3.09],[5.17,-3.62],[4.64,-4.3],[4.3,-4.65],[3.63,-5.2],[3.14,-5.54],[2.45,-5.87],[1.5,-6.15],[0.5,-6.26],[-0.5,-6.13],[-1.5,-5.98]],[[-1.36,-3.75],[-1.85,-3.41],[-2.42,-2.86],[-2.86,-2.36],[-3.32,-1.67],[-3.55,-1.23],[-3.77,-0.48],[-3.75,0.42],[-3.51,1.06],[-3.23,1.61],[-2.84,2.4],[-2.44,2.98],[-1.9,3.45],[-1.37,3.77],[-0.5,3.99],[0.5,3.93],[1.34,3.71],[1.8,3.45],[2.47,3.03],[3.1,2.51],[3.49,1.99],[3.77,1.4],[3.93,0.5],[3.93,-0.5],[3.76,-1.38],[3.47,-1.91],[3.04,-2.48],[2.47,-3.04],[1.86,-3.45],[1.36,-3.71],[0.5,-3.9],[-0.5,-3.92]]],"moon":[[[-1.42,-12.67],[-2.04,-12.51],[-2.61,-12.35],[-3.5,-12.18],[-4.4,-11.85],[-4.98,-11.51],[-5.59,-11.14],[-6.32,-10.67],[-6.73,-10.39],[-7.39,-9.91],[-7.9,-9.43],[-8.43,-8.86],[-8.78,-8.36],[-9.1,-7.61],[-9.53,-7.05],[-10.02,-6.42],[-10.33,-5.64],[-10.54,-5.15],[-10.82,-4.45],[-10.99,-3.5],[-11.01,-2.5],[-11,-1.5],[-11,-0.5],[-10.92,0.5],[-10.73,1.4],[-10.5,1.99],[-10.36,2.49],[-10.51,2.96],[-10.77,3.58],[-10.86,4.5],[-10.66,5.34],[-10.34,5.78],[-9.72,6.34],[-9.32,6.53],[-8.66,6.56],[-8.2,6.45],[-7.55,6.1],[-6.98,5.44],[-6.77,4.5],[-6.96,3.56],[-7.43,2.88],[-7.79,2.37],[-8.17,1.63],[-8.5,1.12],[-8.76,0.44],[-8.83,-0.5],[-8.78,-1.5],[-8.77,-2.5],[-8.74,-3.45],[-8.52,-4.16],[-8.26,-4.64],[-7.87,-5.49],[-7.56,-6.27],[-7.32,-6.68],[-6.85,-7.36],[-6.38,-7.85],[-5.76,-8.38],[-5.33,-8.69],[-4.62,-9.12],[-4.09,-9.5],[-3.43,-9.81],[-2.5,-10.04],[-1.62,-10.31],[-1.09,-10.51],[-0.43,-10.67],[0.43,-10.66],[1.07,-10.5],[1.62,-10.3],[2.5,-10.06],[3.48,-9.85],[4.25,-9.56],[4.67,-9.31],[5.38,-8.87],[5.91,-8.45],[6.45,-7.95],[6.93,-7.44],[7.43,-6.86],[7.78,-6.36],[8.14,-5.58],[8.48,-4.94],[8.73,-4.39],[8.9,-3.5],[8.97,-2.5],[8.99,-1.5],[8.9,-0.5],[8.84,0.5],[8.69,1.35],[8.42,1.83],[7.91,2.47],[7.52,3.09],[7.25,3.62],[7.2,4.5],[7.38,5.33],[7.68,5.73],[8.35,6.31],[8.81,6.52],[9.4,6.57],[9.86,6.47],[10.45,6.12],[10.88,5.44],[10.97,4.5],[10.91,3.5],[10.8,2.5],[10.82,1.5],[10.97,0.5],[11.01,-0.5],[11,-1.5],[11,-2.5],[11,-3.5],[10.89,-4.5],[10.65,-5.33],[10.44,-5.77],[10.05,-6.44],[9.53,-7.05],[9.14,-7.61],[8.9,-8.4],[8.47,-8.98],[7.93,-9.48],[7.43,-9.95],[6.85,-10.43],[6.36,-10.78],[5.61,-11.18],[5.04,-11.52],[4.42,-11.86],[3.5,-12.15],[2.62,-12.36],[2.08,-12.52],[1.43,-12.66],[0.5,-12.7],[-0.5,-12.7]],[[-2.33,-6.66],[-2.76,-6.41],[-3.42,-5.96],[-3.97,-5.39],[-4.39,-4.69],[-4.62,-4.3],[-5.03,-3.5],[-5.23,-2.5],[-5.28,-1.5],[-5.2,-0.5],[-4.99,0.44],[-4.51,1.12],[-3.99,1.53],[-3.53,1.79],[-3.27,1.4],[-3.32,0.5],[-3.29,-0.5],[-2.97,-1.44],[-2.53,-2.1],[-2.1,-2.53],[-1.44,-2.94],[-0.5,-3.12],[0.5,-3.07],[1.5,-2.87],[2.31,-2.58],[2.62,-2.31],[3.08,-1.6],[3.49,-1.03],[3.76,-0.41],[3.79,0.48],[3.55,1.23],[3.44,1.57],[3.67,1.89],[4.39,1.85],[4.94,1.39],[5.32,0.66],[5.56,0.2],[5.87,-0.53],[5.98,-1.5],[5.91,-2.5],[5.67,-3.34],[5.45,-3.78],[5.09,-4.48],[4.58,-5.17],[4.17,-5.58],[3.53,-6.09],[2.94,-6.5],[2.39,-6.84],[1.5,-7.08],[0.5,-7.12],[-0.5,-7.07],[-1.5,-6.94]],[[-0.47,4.06],[-1.21,4.43],[-1.58,4.8],[-1.91,5.53],[-1.78,6.4],[-1.5,6.98],[-1.25,7.59],[-1.12,8.5],[-1.05,9.5],[-1.06,10.5],[-1.06,11.5],[-0.85,12.44],[-0.38,13.12],[0.42,13.23],[1.04,12.55],[1.44,11.86],[1.56,11.52],[1.45,11.19],[1.23,10.46],[1.26,9.5],[1.33,8.61],[1.55,8.06],[1.91,7.42],[2.09,6.5],[2.04,5.5],[1.64,4.69],[1.31,4.38],[0.5,4.04]],[[-4.44,6.13],[-5.11,6.55],[-5.46,7.17],[-5.67,7.65],[-5.94,8.5],[-5.97,9.42],[-5.52,9.85],[-4.99,9.52],[-4.5,9.01],[-3.99,8.45],[-3.55,7.84],[-3.34,7.36],[-3.37,6.65],[-3.66,6.28]],[[4.69,6.39],[4.42,6.69],[4.27,7.39],[4.52,7.94],[4.98,8.5],[5.47,9.07],[5.91,9.59],[6.46,10.21],[6.94,10.5],[7.42,10.6],[7.6,10.46],[7.47,10.07],[7.2,9.43],[6.94,8.5],[6.75,7.61],[6.49,7.04],[6.12,6.51],[5.44,6.17]]]};
function solRuneMark(c,ink,variant,t,hud){
 const {cos,sin,turn,p,arc,poly,fill,stroke,glow,line,star}=ink;
 const moon=variant==='moon',tone=moon?'#79ddff':'#ffdb69',base=moon?'#0c284a':'#4c2d12';
 const pulse=.5+.5*sin(t*3.88);
 c.save();
 if(!hud){
   glow(0,0,33,tone,.25+.18*pulse);glow(0,0,22,base,.82);
   for(let j=0;j<5;j++){
    const phi=j*2.4+t*.63,rad=21+3*cos(t*2.6+j);
    star(cos(phi)*rad,sin(phi)*rad,1.1+.88*sin(t*5+j),j%2?tone:'#fffde1',phi*.1,1.28)
   }
 }
 c.beginPath();
 for(const pts of glyphMeshes[moon?'moon':'sun']){
   let last=pts[pts.length-1];c.moveTo((last[0]+pts[0][0])/2,(last[1]+pts[0][1])/2);
   for(let j=0;j<pts.length;j++){
     const u=pts[j],v=pts[(j+1)%pts.length];
     c.quadraticCurveTo(u[0],u[1],(u[0]+v[0])/2,(u[1]+v[1])/2)
   }
   c.closePath()
 }
 const g=c.createLinearGradient(0,-15,0,15);
 g.addColorStop(0,moon?'#c7f5ff':'#fff6a4');g.addColorStop(.44,'#fffef6');g.addColorStop(1,tone);
 stroke(base,hud?1.75:1.43);c.fillStyle=g;c.fill('evenodd');
 c.restore()
}
// Each glyph denotes the active task, independently of its order of appearance.
function drawPuzzle(c,f,layer,low){
 const ink=solInk(c,low),{sin,cos,p,turn,sat,out,smooth,glow,arc,stroke,fill,line,poly,star,leafspray,gold,leaf,mint,plum,violet,cream,dark,white}=ink;
 function glyph(id,x,y,s,h){
  c.save();c.translate(x,y);c.scale(s,s);
  const l=a=>line(a,h,.14),o=(x,y,r)=>arc(x,y,r,0,turn,h,.13);
  if(id===2){for(const i of [-.58,.09])l([i-.14,-.65,i+.48,0,i-.14,.65]);}
  if(id===3){l([.67,-.79,.67,.79]);l([-.69,-.72,.16,0,-.69,.72]);l([-.69,.33,-.69,.72,-.3,.72])}
  if(id===4){o(-.48,.16,.39);o(.48,.16,.39);l([0,-.42,0,-.86]);l([-.36,-.32,-.58,-.56]);l([.36,-.32,.58,-.56])}
  if(id===5){l([-.77,-.55,0,-.84,.73,-.55,.59,.26,0,.89,-.61,.26,-.77,-.55]);l([.13,-.72,-.19,-.02,.22,-.11,-.14,.64])}
  if(id===6){for(let i=0;i<3;i++)l([-.8+i*.5,.65,-.27+i*.5,-.65])}
  if(id===7){o(0,.02,.73);l([0,-.44,0,.04,.38,.27]);l([-.18,-.95,.18,-.95])}
  c.restore()
 }
 if(layer==='ground'&&f.pickup){
  const u=f.pickup,a=f.t*3,zoom=f.cell/26;
  const moon=u.variant==='moon';
  c.save();c.translate(u.x,u.y);c.scale(zoom,zoom);
  c.save();c.translate(0,19);c.scale(1,.21);
  glow(0,0,22,'#0a1528',.91);glow(0,0,16,moon?'#59ccff':'#ffd34f',.56);
  arc(0,0,12+1.5*sin(a),0,turn,moon?'#b9eeff':'#ffdb6e',1.09);c.restore();
  c.translate(0,-3.8+1.53*sin(a));solRuneMark(c,ink,u.variant,f.t,false);c.restore()
 }
 const q=f.puzzle;
 if(layer==='front'&&q&&q.solved<7){
  const o=f.owner,r=o.r||27,x=o.x,y=o.y+(o.y-r-43<f.bounds.y?1:-1)*(r+25);
  c.save();c.translate(x,y);
  if(q.id===1){
   const variant=f.pickup?.variant??q.variant,moon=variant==='moon';
   glow(0,0,25,moon?'#53bffa':'#f3b736',.39);
   c.beginPath();c.arc(0,0,14.6,0,turn);fill('#0b172dee');stroke(moon?'#a8eaff':'#ffe48f',.97);
   c.save();c.scale(.72,.72);solRuneMark(c,ink,variant,f.t,true);c.restore();
  }else{
   glow(0,0,26,plum,.65);
   c.beginPath();c.arc(0,0,14.6,0,turn);fill('#181228eb');stroke('#ae82e3',.98);
   arc(0,0,16,-p/2,-p/2+turn*sat(q.progress),leaf,2);
   glyph(q.id,0,0,9.8,cream);
  }
  for(let j=0;j<7;j++){let a=(j-3)*.26+p/2;star(21*cos(a),21*sin(a),2.8,j<q.solved?gold:'#9178b5',a)}
  c.restore()
 }
 for(const e of f.events||[])if(e.type==='solve'){
  const k=sat(e.age/e.duration),d=out(k),r=31+42*d;
  c.save();c.translate(e.x,e.y);c.globalAlpha*=1-smooth((k-.41)/.59);
  if(layer==='ground'){
    glow(0,0,78,leaf,.54);arc(0,0,r,0,turn,cream,1.52);
    for(let i=0;i<7;i++){const a=i*turn/7+d;arc(0,0,r-5,a,a+.68,gold,2.3);star(r*cos(a),r*sin(a),6,white,a)}
  }else{
    leafspray(0,0,110,k,17,e.rank);
    const x=0,y=-38-33*d;
    star(x,y,18,gold,.22,1);star(x,y,10,cream,.22,1);
  }c.restore()
 }
}
// Optional fixed-screen HUD. It renders host-provided state only.
function solStatus(c,f,opts={}){
 const q=f.puzzle;
 if(!q)return;
 const label=['','拾取符文','累计移动','触碰边界','碰撞敌人','累计承伤','受到攻击','连续未受击'];
 const units=['','枚','格','次','次','点','次','秒'],max=[0,1,300,15,3,200,5,7];
 const rewards=['全部锁定','普攻解锁','大招解锁','技能解锁','强化普攻 · 衍生踢击','强化大招','日灵光圈','日灵留印'];
 const z=opts.scale||1,n=Math.max(0,Math.min(7,q.solved|0));
 const p=Math.max(0,Math.min(1,q.progress||0)),id=q.id;
 c.save();c.translate(opts.x??10,opts.y??10);c.scale(z,z);c.fillStyle='#111323e8';
 c.beginPath();if(c.roundRect)c.roundRect(0,0,238,59,8);else c.rect(0,0,238,59);c.fill();
 c.font='bold 12px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';c.textBaseline='middle';c.textAlign='left';c.fillStyle='#ffdf8a';
 c.fillText(n===7?'七谜完成':(label[id]||'解谜'),11,14);
 if(n<7&&max[id]){
  const v=q.value??(id===7?(max[id]*p).toFixed(1):Math.floor(max[id]*p));
  c.fillStyle='#adffa8';c.fillText(v+' / '+max[id]+' '+units[id],89,14)
 }
 c.textAlign='right';c.fillStyle='#fff7d7';c.fillText(n+' / 7',226,14);
 for(let j=0;j<7;j++){const x=11+31*j;c.fillStyle=j<n?'#f7cd5e':'#544568';c.fillRect(x,26,28,3.5);if(j===n){c.fillStyle='#84ed92';c.fillRect(x,26,28*p,3.5)}}
 c.font='11px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';c.textAlign='left';c.fillStyle='#dcbffc';c.fillText(rewards[n],11,44);
 c.textAlign='right';c.fillStyle='#e7e7d8';c.fillText(n===7?'完成':n===0?'普攻  ·  大招  ·  技能':'已解开 '+n+' 道',226,44);c.restore()
}

// Screen-space rune accessory. Symmetric amethyst inlay and moving facet reflections.
function solRuneKnife(c,x,y,w,ang,t,shine,low){
 const {glow,poly,stroke,fill,line,shard,star,sin,cos}=solInk(c,low);
 c.save();c.translate(x,y);c.rotate(ang);c.scale(w/176,w/176);
 const ink='#140e28',periwinkle='#d2bbff',snow='#fff9ff',edge='#f8c888';
 const gem=(v,h,s=0,co=ink)=>{poly(v,h);if(s)stroke(co,s)};
 function ramp(x,y,u,v,colors){
  const g=c.createLinearGradient(x,y,u,v);
  for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i]);return g
 }
 const pulse=.45+.38*sin(3.8*t);
 // Dark leaf at the base, with a separate violet reflection.
 gem([27,-7,44,-8,52,-14,71,-11,90,0,71,11,52,14,44,8,27,7],ink,2.9);
 gem([45,0,54,-11,69,-8,86,0,68,8,54,11],ramp(45,-11,62,12,['#d5b2eb','#51355f','#362140','#966fbe']));
 gem([50,0,62,-6.9,82,0,62,6.9],'#2b143f');
 gem([51,0,62,-4.7,73,0,62,4.7],'#b092e9');
 gem([53,0,62,-4,65,0,62,1.6],'#f8deff');
 line([48,-5,54,-11,69,-8,83,-1],'#edb5ff',1.8);
 gem([-3,-8,43,-8,49,0,43,8,-3,8],ramp(14,-8,15,8,['#341c3b','#8e5567','#583046','#24132b']),3.4);
 for(let i=0;i<5;i++){
   const u=7+i*7;
   gem([u,-6.4,u+5,-6.4,u+.6,6,u-4.2,6],i%2?'#38233e':'#53304b');
   line([u+1,-6,u-2,4.7],'#c18c93',1.07)
 }
 gem([36,-9.4,42,-8.6,44,0,42,8.6,36,9.4,38,0],ramp(37,-9,39,9,['#c07964','#ffe3a1','#794154']),2.6);
 // The pale edge is deliberately subordinate to the broad violet plane.
 const shell=[-91,0,-49,-11,-18,-16,-5,-15,5,-20,10,-8,8,0,10,8,5,20,-5,15,-18,16,-49,11];
 gem(shell,'#21153a',3.7);
 const s=sin(t*3.12)*.5+.5;
 gem([-90,0,-50,-10,-20,-14,-6,-13,3,-17,-3,0,-53,4],ramp(-77,-4,-1,3,['#fff7ff','#bc9bfc','#9e72e4','#6642b4','#c49cff']));
 gem([-90,0,-14,.7,3,14,-20,14,-50,9],ramp(-62,0,-14,15,['#7e5ab2','#594093','#2e175c']));
 gem([-87,0,-47,3,-14,10,-3,9,-20,14,-58,7],'#b794fb');
 gem([-84,0,-49,-8,-10,-12,-47,-4],'#f7eeff');
 gem([-84,0,-26,-7,-6,-12,-11,0,-5,12,-27,6],'#38265d');
 gem([-68,0,-29,-4.6,-16,0,-29,4.6],'#a68cf5');
 gem([-54,0,-25,-2.3,-12,0,-25,2.3],'#2a1749');
 gem([-88,0,-46,7,-23,12,-9,12,-18,14,-46,10],'#eee4ff');
 gem([-16,-11,-8,-8,5,-18,1,-4,-6,0,1,4,5,18,-8,8,-16,11,-11,0],ramp(-11,-14,-7,14,['#987ac7','#261134','#683d8d']),1.94);
 gem([-26,0,-13,-3,-9,-11,-5,-3,2,0,-5,3,-9,11,-13,3],'#f5deff');
 gem([-15,0,-9,-3.7,-4,0,-9,3.7],'#7840eb');
 gem([2,-10,8,-13,12,-9,10,0,12,9,8,13,2,10,5,0],ramp(4,-12,8,13,['#8e4650','#f6c886','#fee6b0','#944654']),2.68);
 line([-85,-.1,-46,-10,-18,-14.6,0,-14],'#e3c6ff',1.52);
 if(!low){
   c.save();c.beginPath();c.moveTo(shell[0],shell[1]);for(let i=2;i<shell.length;i+=2)c.lineTo(shell[i],shell[i+1]);c.closePath();c.clip();
   const beam=-104+130*((t*.69)%1);
   gem([beam-11,16,beam+1,-16,beam+22,-16,beam+5,16],ramp(beam-9,0,beam+21,0,['#fffaff00','#ffecff7a','#ffffff00']));
   c.restore()
 }
 glow(-9,0,17,'#934cea',.18+.16*pulse+.24*shine);
 star(-9,0,5+2*pulse+4*shine,snow,.04,1.27);
 c.restore()
}

// All jumps, recoil and follow-through are visual. No host position is changed.
function solSling(f){
 const o=f.owner,k=f.kick,a=k.age,b=f.bounds||{x:45,y:45,w:630,h:630};
 const sat=x=>Math.min(1,Math.max(0,x)),E=(s,l)=>(s=sat((a-s)/l),s*s*(3-2*s));
 const dir=k.dir<0?-1:1,sz=o.r||27;
 const x=k.tx,y=k.ty,clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
 const pad=sz*1.6,xmin=b.x+pad,xmax=b.x+b.w-pad,ymin=b.y+pad,ymax=b.y+b.h-pad;
 const sx=x-175*dir,sy=y-234;
 // Choose a clear side of the target if the corner would hide the pullback.
 const U=clamp(sx<xmin||sx>xmax?x+175*dir:sx,xmin,xmax);
 const V=clamp(sy<ymin?y+215:sy,ymin,ymax);
 const L=Math.hypot(x-U,y-V)||1,dx=(x-U)/L,dy=(y-V)/L;
 const t=E(.09,.58),draw=E(.46,.88),send=sat((a-1.48)/.52),back=E(2.07,.4);
 const fire=send*send*(1.94-.94*send);
 const bx=U+dx*L*.443,by=V+dy*L*.443;
 const run=L-(sz+25)*.98;
 const off=16*Math.sin(t*Math.PI);
 const my=by+(V-by)*draw+run*dy*fire;
 // The anchor is the centre of a taut V, with the stretched point at the dango.
 const X=(1-t)*o.x+t*(bx+(U-bx)*draw+run*dx*fire)-off*dir;
 const Y=(1-t)*o.y+t*my-off*1.9;
 const spring=Math.sin(Math.PI*sat((a-2)/.35));
 const pose={x:X+(o.x-X)*back-dx*spring*14,y:Y+(o.y-Y)*back-dy*spring*14,
  angle:dir*(-.5*t+.14*draw+.76*E(1.45,.37)-.40*E(1.95,.43)),
  scale:1+.18*t+.27*draw-.24*send-.21*E(1.99,.43)+.11*Math.sin(Math.PI*send)};
 const wing=E(.09,.54),fork=(18+87*wing+12*draw)*(1-.09*E(1.46,.18));
 const anchors=[-1,1].map(side=>({side,x:clamp(bx-side*dy*fork-dx*(1-wing)*70,xmin,xmax),y:clamp(by+side*dx*fork-dy*(1-wing)*70,ymin,ymax)}));
 return {pose,anchors,dx,dy,U,V,L,bx,by,fire,draw,send,wing}
}
function solLiberation(c,f,layer,low,pose,k,kit){
 const {sin,cos,p,turn,sat,out,smooth,mix,glow,arc,stroke,fill,line,poly,star,shard,gold,mint,violet,cream,white}=solInk(c,low);
 const {anchors,dx,dy,U,V,L,bx,by,fire,draw,send,wing}=solSling(f);
 const a=k.age,X=pose.x,Y=pose.y,T=Math.atan2(dy,dx),front=layer==='front';
 const E=(s,l)=>smooth((a-s)/l),win=(s,l,e,d)=>E(s,l)*(1-E(e,d));
 const starry=win(.16,.64,1.77,.26),stretch=win(.13,.41,1.58,.21),burst=win(1.45,.24,1.98,.29);
 const seed=j=>{let x=sin(j*98.313+71.25)*32798.4;return x-Math.floor(x)};
 function blur(x,y,w,h,col,alpha,angle=0){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(1,h/w);glow(0,0,w,col,alpha);c.restore()
 }
 function shine(x,y,size,col,z=0){
   glow(x,y,size*1.44,col,.68);star(x,y,size,col,z,1.18);star(x,y,size*.65,white,z,1.27);shard(x,y,size*1.72,.7,z,white)
 }
 function ring(x,y,rx,ry,ang,col,w){
   c.beginPath();c.ellipse(x,y,rx,ry,ang,0,turn);stroke(col,w)
 }
 if(!front&&starry>0){
   c.save();c.globalAlpha*=starry;
   const g=c.createRadialGradient(bx,by,0,bx,by,449);
   g.addColorStop(0,'#562c71ed');g.addColorStop(.48,'#291c52f7');g.addColorStop(1,'#070f29fb');
   c.fillStyle=g;c.fillRect(bx-900,by-900,1800,1800);
   c.translate(bx,by);c.rotate(T);c.globalCompositeOperation='lighter';
   for(let i=0;i<(low?6:13);i++){
     const n=seed(i),x=-280+560*n,y=210*sin(i*2.4+a*.42);
     blur(x,y,162+126*n,32+24*n,i%2?'#384ca3':'#9941ad',.31,.19+.44*sin(i*2.23))
   }
   for(let i=0;i<(low?57:153);i++){
     const n=seed(i+53),x=680*((seed(i)+1-a*.076-send*.22)%1)-340,y=630*(seed(i+175)-.5);
     if(i%7===0)star(x,y,1.9+n*3.9,i%2?'#ffde90':'#d1f4ff',-T,.8);
     else shard(x,y,.6+n*(1.6+31*send),.44+n*.58,0,i%3?'#ead5ff9a':'#ffe49db0')
   }
   c.restore()
 }
 if(!front&&stretch>0){
   c.save();c.globalAlpha*=stretch;
   // Two spaced rims frame the taut bands. They collapse outwards on release.
   const r=42+62*wing+12*draw;
   c.save();c.translate(bx,by);c.rotate(T);
   for(let j=0;j<2;j++){
    const xx=-9-j*8;
    ring(xx,0,r*(.39+j*.1),r,0,j?'#ffd49ebe':'#d1a1ff9a',j?1.32:3.5);
    for(let i=0;i<10;i++){
      const phi=i*turn/10+a*.51+j*p*.5;
      star(xx+r*(.39+j*.1)*cos(phi),r*sin(phi),i%3?2.48:5.2,i%3?mint:cream,phi,1.12);
    }
   }
   c.restore();
   // The two companions pull out and away. After separation the band recoils.
   const release=E(1.635,.161),pullX=X-dx*(pose.scale*21),pullY=Y-dy*(pose.scale*21);
   const cx=mix(pullX,bx+dx*17,release),cy=mix(pullY,by+dy*17,release);
   for(const {x,y,side:s} of anchors){
    const dX=x-cx,dY=y-cy,dist=Math.hypot(dX,dY)||1;
    const nx=-dY/dist,ny=dX/dist;
    const sag=s*((1-draw)*32+4*cos(a*7)+sin(release*p)*31);
    const mx=(x+cx)*.5+nx*sag,my=(y+cy)*.5+ny*sag;
    c.save();c.globalAlpha*=1-E(1.68,.11);
    c.beginPath();c.moveTo(cx,cy);c.quadraticCurveTo(mx,my,x,y);
    stroke('#5b166b84',13.2);stroke('#ff954b83',8);stroke('#ffcf58',4.42);stroke('#fffdeb',1.85);
    c.beginPath();c.moveTo(cx+nx*5,cy+ny*5);c.quadraticCurveTo(mx+nx*9,my+ny*9,x,y);stroke('#ffd989c7',1.37);
    for(let j=0;j<7;j++){
     const u=(j/7+a*.85)%1,l=1-u;
     const px=x*l*l+2*mx*u*l+cx*u*u,py=y*l*l+2*my*u*l+cy*u*u;
     if(j%2)star(px,py,5.7,white,T,1);
     else{shard(px,py,4.8,2.67,Math.atan2(dY,dX),cream);glow(px,py,10,gold,.63)}
    }
    c.restore()
   }
   c.save();c.translate(X,Y);c.rotate(T);
   blur(0,0,92,72,'#dd99ff',.54);
   for(let j=0;j<2;j++){
     const b=j*p+a*3.5;kit.ribbon(0,0,48+draw*18,46+draw*17,.23,b,2.23,6.5,j?'#9c69e8':'#f79b3a',j?'#f3d8ff':'#fff0a3',7)
   }
   c.restore();c.restore()
 }
 if(front&&a<1.98){
   const on=win(.09,.34,1.66,.31);
   c.save();c.globalAlpha*=on;
   for(const {x,y,side:s} of anchors){
     const recoil=E(1.55,.39),w=(55+wing*24+draw*11)*(1-recoil*.3);
     const u=x-dx*recoil*46-s*dy*recoil*18,h=y-dy*recoil*46+s*dx*recoil*18;
     blur(u,h,w*.89,w*.69,'#ffd565',.43);
     ring(u,h+2,w*.41,w*.36,T,'#ffeeb387',1.23);
     paintSpirit(c,f.art,u,h,w,s*.27+sin(4*a)*.08,f.t+s,low,{arms:.84});
     shine(u+dy*s*15,h-dx*s*15,6.88,'#ffe7a4',0)
   }
   c.restore();
   const snap=win(1.29,.22,1.52,.2);
   if(snap){
    c.save();c.globalAlpha*=snap;
    shine(X+dx*51,Y+dy*51,13+13*snap,'#ffd589',0);
    c.restore()
   }
 }
 if(!front&&burst>0){
   c.save();c.translate(X,Y);c.rotate(T);c.globalAlpha*=burst;
   const tail=Math.min(370,L*fire+44),wid=36+18*fire;
   blur(-tail*.5,0,tail*.8,wid*1.74,'#a444ff',.73);
   for(const s of [-1,1]){
    const g=c.createLinearGradient(-tail,0,31,0);
    g.addColorStop(0,'#cc65ff00');g.addColorStop(.27,s>0?'#a557ff92':'#699aff8f');g.addColorStop(.7,'#ffd6a7d8');g.addColorStop(1,'#ffffdd');
    c.beginPath();c.moveTo(-tail,s*wid*1.57);c.bezierCurveTo(-tail*.42,s*wid*.91,-32,s*wid*1.62,42,0);
    c.quadraticCurveTo(-28,s*7,-tail,-s*24);fill(g);
    kit.ribbon(-tail*.5,0,tail*.67,wid*1.04,0,s<0?p:0,p,8.8,'#a36bff','#ffecae',7);
   }
   // Golden contours emerge from the trailing edge rather than a second actor.
   for(let i=0;i<(low?14:37);i++){
     const u=seed(i+83),mx=-tail*(seed(i+67)*.98),my=(i%2?-1:1)*(16+u*(wid+61));
     shard(mx,my,tail*(.035+.41*seed(i)),.4+1.24*seed(i+7),0,i%3?'#f7d6ffbe':'#ffdc84')
   }
   for(let j=0;j<3;j++){
     const q=sat((send-.28-j*.17)/.47);if(q<=0||q>=1)continue;
     c.save();c.globalAlpha*=sin(q*p);
     ring(-tail*q*.81,0,13+21*q,49+76*q,0,j%2?'#fff5c9':'#e1b5ff',3.8-2.9*q);
     c.restore()
   }
   c.restore()
 }
 if(front&&a>=1.44&&a<=2.18){
   c.save();c.translate(X,Y);c.rotate(T);c.globalAlpha*=burst*(1-E(2,.18));
   const tip=49+3*send;
   for(let s of [-1,1]){
     c.beginPath();c.moveTo(-7,s*39);c.quadraticCurveTo(27,s*33,tip,0);c.quadraticCurveTo(22,s*19,10,s*34);
     fill(s<0?'#fff7b0':'#ffcf6d');stroke('#fff7df',1.24)
   }
   shine(tip,0,18+8*send,'#ffd158',-T);c.restore()
 }
}
function solRadiance(c,e,layer,low){
 const {sin,cos,p,turn,sat,out,smooth,glow,arc,stroke,fill,line,poly,star,shard,gold,mint,cream}=solInk(c,low);
 const t=e.age/e.duration,g=layer==='ground',r=e.r,u=out(t*2.71),R=r*(.08+.92*u),fade=1-smooth((t-.18)/.80),sheen=1-smooth(t/.31);
 const ang=e.angle??(f.kick?.enhanced?(()=>{const s=solSling(f);return Math.atan2(s.dy,s.dx)})():.932);
 c.save();c.translate(e.x,e.y);c.globalAlpha*=fade;
 if(g){
  const v=c.createRadialGradient(0,0,1,0,0,R);
  v.addColorStop(0,'#ffefd0e6');v.addColorStop(.42,'#eda2fa82');v.addColorStop(.78,'#7333e241');v.addColorStop(.976,'#9afadd94');v.addColorStop(1,'#ffc3521c');
  c.beginPath();c.arc(0,0,R,0,turn);fill(v);
  arc(0,0,r,0,turn,'#fff0a8',1.82);arc(0,0,R,0,turn,'#c2ffcf88',6.7);arc(0,0,R,0,turn,cream,1.85);
  for(let j=0;j<16;j++){
    const z=j*turn/16+.4*t;
    arc(0,0,R*.9,z,z+turn*.043,j%2?'#ffde7b':'#ffc8ff',2.7);
    star(R*cos(z),R*sin(z),j%4?4:12,gold,z,1.04)
  }
  c.save();c.rotate(ang);
  const length=260*(1-t*.65);
  const beam=c.createLinearGradient(-length,0,90,0);beam.addColorStop(0,'#eed7ff00');beam.addColorStop(.68,'#9e6eff83');beam.addColorStop(.92,'#fee8c6cd');beam.addColorStop(1,'#fff9cf00');
  c.beginPath();c.moveTo(-length,-43);c.lineTo(97,0);c.lineTo(-length,43);fill(beam);
  shard(0,0,length,3.61,0,cream);c.restore();
  const n=low?15:35;
  for(let j=0;j<n;j++){
    const z=j*2.4+.13,d=R*(.58+.24*sin(j*35.8));
    shard(d*cos(z),d*sin(z),R*(.15+.08*cos(j*7)),j%3?.97:2.37,z,j%4?'#fff5bc':'#bbffc4')
  }
 }else{
  if(sheen){
   c.save();c.globalAlpha*=sheen;
   glow(0,0,83,'#ffe59b',.79);star(0,0,82,cream,.07,.93);star(0,0,102,'#ffffffd3',ang,.15);
   c.restore()
  }
  for(let j=0;j<(low?13:33);j++){
    const phi=j*2.4,d=r*(.53+.32*cos(24*j))*out(t*1.7),x=cos(phi)*d,y=sin(phi)*d;
    star(x,y,3.8+2.96*sin(51*j),j%3?'#fff7dd':mint,phi+t,.98)
  }
 }
 c.restore()
}

// All poses are render offsets. Only the host determines the target and impact time.
function kickPose(f){
 const {owner:o,kick:k}=f,a=k.age,h=k.enhanced,d=k.dir<0?-1:1;
 const clamp=n=>Math.max(0,Math.min(1,n)),E=(t,w)=>(t=clamp((a-t)/w),t*t*(3-2*t));
 if(h)return solSling(f).pose;
 const top=f.bounds?.y??45,size=o.r||27;
 const x0=o.x,y0=o.y,dx=k.tx-x0,dy=k.ty-y0;
 const rise=E(.13,.62),cast=E(.92,.36),flip=E(1.22,.65),home=E(1.79,.46);
 const air=rise*(1-home),H=Math.min(Math.max(y0-top-1.5*size,0),107);
 let x,y,angle;
 if(!h){
   x=x0+(dx*.29*cast-12*rise-63*d*flip)*(1-home);
   y=y0+(.28*dy*cast-H*(.66+.32*Math.sin(Math.PI*flip)))*air;
   angle=d*(.2*rise-.52*cast-Math.PI*2*flip+.32*home);
 }
 const b=f.bounds||{x:45,y:45,w:630,h:630},pad=size*1.17;
 return {x:Math.min(b.x+b.w-pad,Math.max(b.x+pad,x)),y:Math.min(b.y+b.h-pad,Math.max(b.y+pad,y)),angle,scale:1+air*.08}
}
function drawCombat(c,f,layer,low){
 const {sin,cos,p,turn,sat,out,smooth,mix,glow,arc,stroke,fill,path,line,poly,star,shard,gold,leaf,mint,plum,violet,cream,dark,white}=solInk(c,low);
 const ground=layer==='ground',o=f.owner,events=f.events||[];
 const hit=events.find(e=>e.type==='punch'&&e.age>=0&&e.age<e.duration);
 const unlocked=f.basicUnlocked??((f.puzzle?.solved??0)>=1);
 const lavender='#dda4ff',lilac='#ae71ff',amber='#ffac38';
 if(!ground&&unlocked&&!f.kick){
   const k=f.knife||{},side=k.side===-1?-1:1,z=f.assist?spiritPose(f):o,r=o.r||27;
   const b=f.bounds,enter=smooth((k.age??1)/.26),q=hit?hit.age/hit.duration:1;
   const alpha=smooth((q-.74)/.26)*enter*(k.opacity??1);
   const hover=sin(f.t*3.49),w=r*2.98,u=z.x-side*r*(1.72+.04*hover);
   const y=z.y-r*.33+hover*3.32-9*(1-enter);
   const sx=b?Math.min(b.x+b.w-24,Math.max(b.x+24,u)):u;
   const sy=b?Math.min(b.y+b.h-w*.47,Math.max(b.y+w*.47,y)):y;
   c.save();c.globalAlpha*=alpha;c.translate(sx,sy);c.scale(side,1);
   solRuneKnife(c,0,0,w*(.62+.38*enter),1.98+.087*hover-1.75*(1-enter),f.t,0,low);
   c.restore()
 }
 // Arcs taper to points. Each ribbon is sampled along an ellipse and filled once.
 function ribbon(x,y,rx,ry,rot,start,sweep,w,col,shade,glint=0){
  c.save();c.translate(x,y);c.rotate(rot);
  const n=low?17:34,pts=[],b=start+sweep;
  for(let i=0;i<=n;i++){
    const t=i/n,a=start+t*sweep,th=w*sin(p*t)**.76;
    pts.push([rx*cos(a),ry*sin(a),(rx-th)*cos(a),(ry-th)*sin(a)])
  }
  const g=c.createLinearGradient(pts[0][0],pts[0][1],rx*cos(b),ry*sin(b)+.0001);
  g.addColorStop(0,col+'00');g.addColorStop(.54,col+'aa');g.addColorStop(1,shade);
  c.beginPath();pts.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));
  for(let i=n;i>=0;i--)c.lineTo(pts[i][2],pts[i][3]);c.closePath();fill(g);
  c.beginPath();pts.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));stroke(shade,1.3);
  if(glint){const ex=rx*cos(b),ey=ry*sin(b);glow(ex,ey,glint*1.55,col,.86);star(ex,ey,glint,white,-rot,.85)}
  c.restore()
 }
 function strike(e,q){
   if(!unlocked)return;
   const d=e.length||4*f.cell,x=e.hitX??d*.46,k=out(q*1.53),fade=1-smooth((q-.49)/.51);
   c.translate(e.x,e.y);c.rotate(e.angle||0);c.globalAlpha*=fade;
   if(ground){
    glow(x,0,43,'#dd92ff',.52);
    ribbon(d*.46,0,d*.51,30,-.16,-2+1.7*k,3.25,13,'#8549db','#fff4dc',8);
    ribbon(d*.5,0,d*.49,27,-.21,.8+1.7*k,2.59,8,'#ffb55f','#ffeac9');
    shard(d*.53,0,d*.48,1.9,-.07,cream)
   }else{
    const a=-1.15+2.13*k;
    c.save();c.translate(d*.21+.42*d*cos(a),.29*d*sin(a));c.rotate(a+.08);c.scale(-1,1);
    solRuneKnife(c,0,0,85,0,f.t,1-q,low);c.restore();
    star(x,0,24*(1-q)**2,white,0,1.34);
    for(let j=0;j<(low?5:10);j++){
     const a=j*2.4,u=(26+14*sin(j*4.9))*k+9;
     star(x+cos(a)*u,sin(a)*u,5*(1-q),j%2?cream:lavender,a*.11,1.27)
    }
   }
 }
 function stun(e,q){
  c.translate(e.x,e.y-(e.bodyR||25)-10);c.globalAlpha*=1-smooth((q-.88)/.12);
  c.beginPath();c.ellipse(0,0,21,5.7,-.12,0,turn);stroke('#57358a',3.2);stroke(gold,1.5);
  for(let i=0;i<3;i++){
   const a=turn*i/3+e.age*5.4,x=21*cos(a),y=5.7*sin(a)-x*.12;
   star(x,y,7.6,plum,a*.4,1);star(x,y,6.1,cream,a*.4,1)
  }
 }
 function flare(x,y,r,hue,angle=0){
  glow(x,y,r*1.28,hue,.79);star(x,y,r*.91,hue,angle,.82);star(x,y,r*.67,white,angle,.94);shard(x,y,r*1.38,.88,angle,white)
 }
 function gate(x,y,R,t,power,hot){
   c.save();c.translate(x,y);c.globalAlpha*=power;
   const a=t*.38;
   glow(0,0,R*1.4,'#914df4',.49);
   for(let i=0;i<4;i++){
     const z=p*i/2;
     arc(0,0,R,z+.1,z+p*.5-.1,'#8c448b',3.15);
     arc(0,0,R,z+.1,z+p*.5-.1,'#ffdc90',1.76);
     arc(0,0,R*.913,z+.16,z+p*.5-.16,'#ffeca9',1);
     c.save();c.rotate(z);
     const l=i%2?1:hot?1.65:1;
     star(R,0,R*.29*l,amber,0,.62);star(R,0,R*.235*l,cream,0,.62);
     if(hot) {
       shard(R*1.44,0,R*.33,R*.043,0,gold);
       for(let j of [-1,1])line([R*1.18,j*4,R*1.53,j*R*.1,R*1.96,j*R*.11],'#ffe798b3',1.2)
     }
     c.restore()
   }
   for(let j=0;j<3;j++){
    const z=j*turn/3-a*6;
    ribbon(0,0,R*1.1,R*1.1,0,z,1.82,R*.13,'#7a43ca','#ffe3ff',R*.081)
   }
   c.restore()
 }
 function impact(e,q){
   const h=e.enhanced,R=e.r,step=out(q*2.57),fade=1-smooth((q-.14)/.84),r=R*(.12+.88*step);
   c.translate(e.x,e.y);c.globalAlpha*=fade;
   if(ground){
     const g=c.createRadialGradient(0,0,0,0,0,r);
     g.addColorStop(0,h?'#ffffd2c8':'#fff9ccc9');g.addColorStop(.37,h?'#ab5df39c':'#ffb04d70');g.addColorStop(.85,h?'#8132d57d':'#ae62fd4c');g.addColorStop(.987,h?'#eca7ffa8':'#ffdc87af');g.addColorStop(1,'#fff2e300');
     c.beginPath();c.arc(0,0,r,0,turn);fill(g);
     arc(0,0,R,0,turn,'#e2adff96',1.45);
     for(let i=0;i<3;i++){
       let z=i*turn/3+q*3;
       ribbon(0,0,r,r,0,z,2.05,(h?24:13)*(1-.8*q),i%2?'#ffb347':'#9a57ff',i%2?cream:'#f5d9ff',6)
     }
     for(let j=0;j<(low?11:h?37:17);j++){
       const z=j*2.4+.5,d=r*(.6+.19*cos(7.5*j));
       shard(d*cos(z),d*sin(z),r*.21,1.4+2.5*(1-step),z,j%3?'#fff1c3a0':'#ebc0ff')
     }
   }else{
     let flash=1-smooth(q/.29);
     if(flash>0){
      c.save();c.globalAlpha*=flash;
      flare(0,0,Math.min(79,R*.48),h?'#edb3ff':'#ffd669');
      for(let j of [-1,1])for(let i=0;i<(h?8:4);i++){
        const a=-p/2+j*(.22+.15*i),l=(h?135:68)*(.7+.29*sin(7.92*i))*(.64+.36*step);
        shard(cos(a)*l*.6,sin(a)*l*.6,l*.5,2.8,a,i%2?gold:'#f8d7ff')
      }c.restore()
     }
     for(let i=0;i<(low?10:h?42:23);i++){
       const a=i*2.4,d=R*(.67+.28*sin(i*7.82))*out(q*1.49),y=sin(a)*d-31*sin(q*p);
       star(cos(a)*d,y,(4+3*sin(i*5.71))*(1-q*q),i%3?cream:lavender,.18*i,.97)
     }
   }
 }
 function flight(k){
  const a=k.age,h=k.enhanced,pose=kickPose(f),d=k.dir===-1?-1:1;
  const E=(start,len)=>smooth((a-start)/len),x=k.tx,y=k.ty,r=k.r;
  const up=E(.14,.42);
  const px=pose.x,py=pose.y;
  if(ground&&a<2){
    c.save();c.globalAlpha*=.38+.52*up;
    arc(x,y,r,0,turn,'#3c1c5a',2.6);arc(x,y,r,0,turn,'#d09dfd',1.28);
    arc(x,y,r-3,-p/2,-p/2+p*a,cream,1.93);
    for(let i=0;i<8;i++){
      const z=i*p/4;
      star(x+r*cos(z),y+r*sin(z),5.2,i%2?gold:cream,z,1)
    }
    c.restore()
  }
  if(!h){
   // Third-hit somersault. A small companion pulls in the opposite direction.
   if(ground){
    const pull=E(.42,.68),release=E(1.05,.34),spring=E(1.23,.61);
    const bx=px-d*(30+39*pull),by=py-53-26*pull;
    if(a<1.54){
      c.save();c.globalAlpha*=up*(1-E(1.12,.42));
      c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(px-26*d,py-12,px,py);stroke('#c56aff7a',3.8);stroke(cream,1.11);
      paintSpirit(c,f.art,bx,by,55,-.27*d,f.t,low);c.restore()
    }
    const twin=E(.36,.5)*(1-E(1.64,.38));
    c.save();c.translate(x,y-18);c.scale(.84,1);gate(0,0,53+24*pull,a,twin,false);c.restore();
    if(a<2){
     c.save();c.translate(px,py);c.scale(d,1);c.globalAlpha*=up*(1-E(1.79,.21));
     const z=1.52-6.25*spring;
     ribbon(0,0,58,55,0,z+2.19,-2.19,11,'#8d4aea','#fff1bd',10);
     ribbon(0,0,54,50,0,z+1.9,-1.9,6,'#ff903d','#ffffdf',4);c.restore()
    }
    if(a>.86&&a<2){
     c.save();const x0=o.x-d*67,y0=o.y-82,v=E(1.48,.52);
     c.globalAlpha*=E(.86,.24)*(1-E(1.97,.1));
     const qx=mix(x0,x,v),qy=mix(y0,y,v)+53*sin(p*v);
     c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(mix(x0,qx,.58),qy+56*v,qx,qy);stroke('#b766fb48',12);stroke('#ebbdff',2.5);stroke('#ffe5ba',1.1);
     flare(qx,qy,11+9*release,'#ffb654');c.restore()
    }
   }else if(a<1.68){
     c.save();c.globalAlpha*=up*(1-E(1.29,.36));const hit=E(1.05,.15)*(1-E(1.25,.35));
     if(hit>0){c.globalAlpha*=hit;flare(x,y-18,31,'#ebb8ff',.04);star(x,y-18,62,white,0,.052)}
     c.restore()
   }
   return
  }
  solLiberation(c,f,layer,low,pose,k,{ribbon,flare});
 }
 if(f.kick){c.save();flight(f.kick);c.restore()}
 for(const e of events){
   if(!(e.age>=0&&e.age<e.duration))continue;
   const q=e.age/e.duration;c.save();
   if(e.type==='punch')strike(e,q);
   if(e.type==='stun'&&!ground)stun(e,q);
   if(e.type==='kickHit'){if(e.enhanced)solRadiance(c,e,layer,low);else impact(e,q)};
   c.restore()
 }
}

function create(opts={}){
 const low=opts.quality==='low';
 function draw(c,input,layer){
  if(!input?.owner||!['ground','front'].includes(layer))return;
  const f={cell:31.5,bounds:{x:45,y:45,w:630,h:630},events:[],suns:[],runes:[],t:0,art:opts.art||{},...input};
  const b=f.bounds;c.save();
  try{
   c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();c.lineJoin=c.lineCap='round';
   for(const painter of [drawRunes,drawSpirits,drawPuzzle,drawCombat]){
    c.save();try{painter(c,f,layer,low)}finally{c.restore()}
   }
  }finally{c.restore()}
 }
 function pose(f){return f.kick?kickPose(f):f.assist?spiritPose(f):{x:f.owner.x,y:f.owner.y,angle:0,scale:1}}
 return {draw,pose,status:solStatus}
}
root.SigrikaFX=Object.freeze({create});

})(typeof window==='undefined'?globalThis:window);
