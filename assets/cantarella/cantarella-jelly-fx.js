/* 索拉里斯团子大对局 | 坎特蕾拉 · 水母追爆 | Canvas 2D, visual effects only */
(function(root){
'use strict';
// Host time is in seconds. Layer order: ground, units, front, floating numbers.
function create(options={}){
  const LOW_POWER_DEVICE=options.quality==='low';
  function draw(ctx,frame,layer){
    if(!frame||!ctx||(layer!=='ground'&&layer!=='front'))return;
    const ground=layer==='ground',cell=frame.cell||31.5;
    const B=frame.bounds||{x:45,y:45,w:630,h:630};
    const smooth=v=>(v=Math.max(0,Math.min(v,1)),v*v*(3-2*v));
    const amount=(hi,lo)=>LOW_POWER_DEVICE?lo:hi;
    const fract=v=>v-Math.floor(v);
    const hash=n=>fract(Math.sin(77.271*n+31.47)*9034.28);

// Original cantarellaVfx artwork from Solaris Dango Battle, c4836ba.
// Rendering helpers and medusa only. The original HP and attack layers are omitted.
    const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function colorWithAlpha(hex, alpha) {
    const safeHex = String(hex).replace("#", "");
    if (safeHex.length !== 6) return `rgba(255,255,255,${alpha})`;
    const value = Number.parseInt(safeHex, 16);
    const r = (value >> 16) & 255;
    const g = (value >> 8) & 255;
    const b = value & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  }

    const { sin, cos, PI: pi } = Math, tau = 2 * pi;
    const ice = "#a2faff", white = "#f6fcff", lilac = "#c3b5ff", rose = "#ffb1ee";
    const blue = "#448aff", iris = "#8762fa", deep = "#170f3c", ink = "#0c1332";
    const tint = colorWithAlpha, unit = x => clamp(x, 0, 1), out = v => 1 - (1 - unit(v)) ** 3;
    const sides = [-1, 1];
    function paint(c) { ctx.fillStyle = c; ctx.fill(); }
    function line(c,w) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); }
    function begin(x,y) { ctx.beginPath(); ctx.moveTo(x,y); }
    function oval(x,y,r,h=r,a=0,start=0,end=tau) {
      ctx.beginPath(); ctx.ellipse(x,y,r,h,a,start,end);
    }
    function ramp(x,y,x1,y1,...colors) {
      const g=ctx.createLinearGradient(x,y,x1,y1);
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
      return g;
    }
    function glow(x,y,r,c,opacity) {
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,tint(c,opacity)); g.addColorStop(0.44,tint(c,opacity*0.47));
      g.addColorStop(1,tint(c,0)); ctx.fillStyle=g; ctx.fillRect(x-r,y-r,2*r,2*r);
    }
    function sparkle(x,y,r,c,a=0) {
      ctx.save(); ctx.translate(x,y); ctx.rotate(a);
      begin(0,-r);
      ctx.quadraticCurveTo(r*0.08,-r*0.1,r*0.66,0);
      ctx.quadraticCurveTo(r*0.08,r*0.1,0,r);
      ctx.quadraticCurveTo(-r*0.08,r*0.1,-r*0.66,0);
      ctx.quadraticCurveTo(-r*0.08,-r*0.1,0,-r);
      paint(c); ctx.restore();
    }
    function bubble(x,y,r) {
      oval(x,y,r); paint("#489dff24"); line(tint(ice,0.74),Math.max(0.55,r*0.087));
      oval(x,y,r*0.79,r*0.79,0,3.42,4.63);line(white,Math.max(0.65,r*0.16));
      oval(x,y,r*0.84,r*0.84,0,0.38,1.53);line(rose,r*0.11);
    }
    // Four translucent petals echo the flower in her hair and on the parasol.
    function flower(x,y,r,a,bright=false) {
      ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(r,r);
      const g=ramp(0,0,0,-1,bright?white:ice,bright?ice:"#899dff",bright?lilac:"#5037ac");
      for(let i=0;i<4;i++) {
        begin(0,0);ctx.bezierCurveTo(-0.33,-0.22,-0.48,-0.74,-0.13,-0.97);
        ctx.quadraticCurveTo(0,-0.86,0.14,-1.04);
        ctx.bezierCurveTo(0.46,-0.71,0.32,-0.28,0,0);paint(g);line("#ceecffca",0.043);
        ctx.rotate(pi/2);
      }
      sparkle(0,0,0.46,white,0.58);ctx.restore();
    }
    function band(r,start,span,w,c) {
      ctx.save();ctx.rotate(start);
      ctx.beginPath();ctx.arc(0,0,r,0,span);
      for(let j=14;j>=0;--j) {
        const a=j*span/15,d=r-w*sin(pi*j/15);
        ctx.lineTo(d*cos(a),d*sin(a));
      }
      ctx.closePath();paint(c);ctx.restore();
    }
    function medusa(r,t,giant,flash=0) {
      const pulse=sin(t*3.7), w=r*(1+0.068*pulse);
      ctx.save();ctx.scale(w/100,r*(1-0.068*pulse)/100);ctx.lineCap="round";
      glow(0,-13,giant?166:174,blue,giant?0.46:0.54);
      const shroud=ramp(0,-10,0,giant?279:172,"#e6fafff0","#7ce8ffbd","#9893ff9c","#b970ff00");
      const threads=giant?(LOW_POWER_DEVICE?7:13):5;
      for(let i=0;i<threads;i++) {
        const k=2*i/(threads-1)-1, a=t*2.1+i*1.71;
        const x=66*k, length=(giant?215:133)+35*cos(4.9*i)+14*cos(a);
        const offset=(giant?1.9:1.15)*x+(giant?43:26)*sin(a*0.74);
        const v=(giant?56:31)*sin(a), end=offset+sin(a+2)*17;
        begin(x,0);ctx.bezierCurveTo(x+v,length*0.28,offset-v*1.18,length*0.58,end,length);
        if(i%3===1 || (!giant && i===2)) {
          ctx.bezierCurveTo(offset-v*1.5+12,length*0.62,x+v+18,length*0.33,x+11,3);
          paint(shroud);
        }
        line(shroud,giant?1.02:4.1);
        if(giant && i%3!==1) {
          const m=(t*0.23+i*0.41)%1, z=1-m;
          const ax=z**3*x+3*z*z*m*(x+v)+3*z*m*m*(offset-v*1.18)+m**3*end;
          const ay=length*(3*z*z*m*0.28+3*z*m*m*0.58+m**3);
          sparkle(ax,ay,4.1*(1-m)+1.3,white,a);
        }
      }
      for(const s of sides) {
        ctx.save();ctx.scale(s,1);
        const v=12*sin(t*2.3+s);
        const wave=giant?213:126;
        begin(61,-14);
        ctx.bezierCurveTo(154+v,50,15-v,95,98+v,wave);
        ctx.bezierCurveTo(7-v,97,128+v,58,44,-12);
        paint(ramp(0,0,0,wave,"#c3fbff","#799cffae","#935effa8","#b776ff00"));
        line(shroud,giant?1.2:3.2);ctx.restore();
      }
      oval(0,-2,98,23);paint(ramp(-99,0,99,0,"#538eff","#3e37ae","#251474","#8447be","#5998fa"));
      line("#a996ff",giant?1.4:5);
      glow(0,8,52,rose,0.8);
      for(const s of sides) {
        oval(s*16,6,12,20,s*0.55);paint("#ff98dfbd");
      }
      sparkle(0,8,giant?18:24,white,0.15);
      const shell=ramp(0,-102,0,13,flash>0.5?white:"#eafaff","#5edfffed","#567dffe0","#5e3ccec9","#bc87fae6");
      begin(-100,0);ctx.bezierCurveTo(-99,-56,-66,-96,0,-96);
      ctx.bezierCurveTo(66,-96,99,-56,100,0);
      for(let i=0;i<6;i++) {
        const x=100-i*100/3;
        ctx.quadraticCurveTo(x-50/3,21+6*cos(i),x-100/3,-3);
      }
      ctx.closePath();paint(shell);line(ice,giant?1.55:7.3);
      ctx.save();ctx.clip();
      for(let i=-2;i<=2;i++) {
        const x=33.33*i;
        begin(0,-96);ctx.bezierCurveTo(x*1.5,-78,x*1.17,-32,x,-3);
        ctx.quadraticCurveTo(x*0.8,-41,0,-96);
        paint("#cbfaff39");line("#d7ffff99",giant?0.88:3.3);
      }
      glow(-25,-61,52,ice,0.52);
      if(giant) {
        for(let j=0;j<3;j++) {
          const a=0.89*t+j*1.9;
          begin(-97,-26-j*14);
          ctx.bezierCurveTo(-58,-69+16*cos(a),24,-12-23*j+12*sin(a),98,-38-11*j);
          line("#adf4ff49",1.1);
        }
        for(let i=0;i<36;i++) {
          const x=93*sin(i*49), y=-94+90*((i*0.618+t*0.12)%1);
          oval(x,y,0.36+0.7*(0.5+0.5*cos(i*2.3)));paint("#e7feffe3");
        }
        for(let i=0;i<6;i++) {
          const x=-83.33+33.33*i;
          begin(x-16,-10);ctx.quadraticCurveTo(x,-41+4*sin(t*1.5+i),x+16,-10);
          ctx.quadraticCurveTo(x,2,x-16,-10);paint("#5754d749");line("#e4fcff9b",0.77);
          sparkle(x,-12,3.3,ice);
        }
      }
      ctx.restore();
      begin(-94,-30);ctx.bezierCurveTo(-63,-119,63,-119,94,-30);
      line(ramp(-94,-30,94,-30,ice,rose,white,rose,ice),giant?2.8:6.7);
      oval(-32,-70,26,6,-0.46);paint("#f6ffffbb");
      begin(-99,0);ctx.bezierCurveTo(-65,-31,65,-31,99,0);line("#9bf8ffdb",giant?1.35:4.2);
      if(giant) {
        for(let i=-3;i<=3;i++) {
          const x=i*32.4,h=8+7*cos(i*2.1+t);
          begin(x,-2);ctx.lineTo(x,h+4);line("#e2fbffac",0.81);
          sparkle(x,h+6,3.8,white);
        }
        flower(0,-53,15,0.73+0.12*sin(t),true);
      } else sparkle(-35,-63,16,white);
      ctx.restore();
    }

    // Draw the swimmer from the host's current position, without simulating its route.
    function swimmer(u) {
      const a=u.age,T=u.duration||5;
      if(!(a>=0&&a<T))return;
      const t=a+(u.phase||0),remaining=T-a;
      const warn=smooth((1.3-remaining)/.27),build=unit(1-remaining/1.3);
      const pinch=smooth(1-remaining/.16), swell=sin(5.6*t+build*build*13);
      const r=u.r||11,range=u.radius||3*cell;
      const dir=Math.atan2(u.vy||0,u.vx||0);
      const motion=unit(Math.hypot(u.vx||0,u.vy||0)/(4*cell));
      ctx.save();ctx.translate(u.x,u.y);
      ctx.globalAlpha*=.58+.42*smooth(a/.15);
      if(ground) {
        if(warn>0){
          ctx.save();ctx.globalAlpha*=warn;
          const g=ctx.createRadialGradient(0,0,0,0,0,range);
          g.addColorStop(0,'#482ab935');g.addColorStop(.62,'#332baf18');g.addColorStop(.89,'#8276ff26');
          g.addColorStop(1,tint(ice,.14+.10*build));oval(0,0,range);paint(g);
          line('#1e185e9e',2.8);line(ramp(-range,0,range,0,ice,lilac,rose,ice),1.32);
          const n=amount(12,8);
          for(let i=0;i<n;i++){
            const q=tau*i/n,major=i%(n/4)===0;
            const h=range-3.2;band(h,q-.18,.36,major?2.65:1.19,major?white:ice);
            if(major)sparkle(range*cos(q),range*sin(q),4.8+1.3*swell,white,q);
          }
          // Only the inner current contracts. The true radius is stationary in local space.
          const D=range*(.15+.8*(1-build)**.87);
          for(let i=0;i<4;i++){
            const q=tau*i/4+build*1.52;
            band(D,q,1.32,1.8+1.23*build,i%2?'#b3fbffd0':'#cfb2ffdb');
            sparkle(D*cos(q),D*sin(q),3.1+1.2*build,white,q);
          }
          ctx.restore();
        }
        oval(0,r*.86,r*1.1,r*.34);paint('#0713357a');
        ctx.save();ctx.rotate(dir);
        const d=Math.min(a*5*cell,cell*2.05*motion)*(1-pinch);
        if(d>2){
          for(const side of sides){
            const g=ramp(-d,0,0,0,'#7958ff00','#9d85ff64','#68e8ff9f');
            const w=side*6.6;
            begin(-d,0);ctx.bezierCurveTo(-d*.61,w*sin(t*5.4+side),-d*.31,w*1.83,0,w*.48);
            ctx.bezierCurveTo(-d*.26,w*1.02,-d*.61,w*sin(t*5.4+side),-d,0);paint(g);
          }
          for(let j=0;j<amount(9,5);j++){
            const p=fract(t*1.25+j*.618),x=-d*p,y=(4+8*p)*sin(j*3.9+2.6*p);
            ctx.save();ctx.globalAlpha*=sin(pi*p);
            if(j%2)bubble(x,y,1+1.2*hash(j));else sparkle(x,y,1.5+1.8*hash(j),ice,t);
            ctx.restore();
          }
        }ctx.restore();
      } else {
        const b=1+.13*warn*(1+swell)-.28*pinch;
        if(a<.42){
          ctx.save();ctx.globalAlpha*=(1-a/.42)**2;
          oval(0,0,r*(1+1.6*out(a/.42)));line(ice,1.6);ctx.restore()
        }
        glow(0,0,r*(2+warn),iris,.38+warn*.23);
        ctx.save();ctx.translate(0,1.32*sin(t*3));
        ctx.rotate(clamp((u.vx||0)*.0018,-.38,.38)+.075*sin(t*3.1));
        medusa(r*1.1*b,t,false,pinch);ctx.restore();
        if(warn){
          glow(0,-2,r*1.72,rose,(.22+.16*swell)*warn+.62*pinch);
          sparkle(0,-2,(3+3*swell+pinch*11)*warn,white,t*.72);
        }
      }
      ctx.restore();
    }

    // Four petal lobes, six scallops on the bell and the original parasol colours.
    function burst(e){
      const t=e.age,D=e.duration||1.12;
      if(!(t>=0&&t<D))return;
      const p=t/D,seed=e.seed||0,R=e.radius||3*cell;
      const wave=out(t/.34),shine=1-smooth(t/.32);
      const alpha=1-smooth((p-.22)/.78);
      const center=out(t/.14)*(1-smooth((t-.19)/.51));
      ctx.save();ctx.translate(e.x,e.y);ctx.scale(R/100,R/100);
      ctx.globalAlpha*=alpha;
      if(ground){
        // Damage outline is at exactly R from the first frame, independent of the moving foam.
        const fill=ctx.createRadialGradient(0,0,0,0,0,100);
        fill.addColorStop(0,'#ab9bff98');fill.addColorStop(.34,'#7852dd91');
        fill.addColorStop(.79,'#32289765');fill.addColorStop(.95,'#6389ff82');fill.addColorStop(1,'#7ae5ff83');
        oval(0,0,100);paint(fill);line('#43318dc7',3.4);
        const rim=ramp(-98,-26,98,26,ice,'#b1a4ff','#f9ccff',white,ice);
        line(rim,1.25+1.35*shine);
        const edge=16+84*wave;
        if(!LOW_POWER_DEVICE){
          ctx.save();ctx.globalAlpha*=.64*(1-smooth((t-.24)/.63));
          for(let i=0;i<6;i++){
            ctx.save();ctx.rotate(i*pi/3-.33+.23*wave);
            const span=pi*.29;
            ctx.beginPath();
            for(let j=0;j<=28;j++){
              const a=span*j/28;
              const d=edge*(.87+.051*sin(a*7.4+8*p)+.029*cos(16*a-3*p+i));
              if(!j)ctx.moveTo(d,0);else ctx.lineTo(d*cos(a),d*sin(a));
            }
            line(i%2?'#9d72ff98':'#4dcbff76',3.8);
            line('#eefbff',1.12);
            ctx.restore()
          }
          ctx.restore()
        }
        ctx.save();ctx.globalAlpha*=1-smooth(t/.71);
        oval(0,0,edge);line('#67beff64',9.7-5*wave);line(rim,1.85);
        for(let i=0;i<8;i++){
          const a=i*pi/4+.42*p;
          band(97,a-.34,.65,2.9+shine*2.8,i%2?lilac:ice);
          if(i%2===0)sparkle(99*cos(a),99*sin(a),5+3*shine,white,a);
        }
        ctx.restore();
        // A rotating membrane splits into eight curved, tapered ribbons.
        const n=amount(8,4);
        for(let i=0;i<n;i++){
          ctx.save();ctx.rotate(i*tau/n+.15+.57*wave+.58*p);
          const h=edge*(.85+.1*cos(i*pi)),w=(.55+center*.6)*(1-p);
          ctx.scale(h/100,h*w/100);
          const silk=ramp(0,0,99,0,'#a379ff00',i%2?'#8477ff92':'#398bffd3',i%2?'#efa9fbbb':'#83f7ffbf','#e6ffff47');
          begin(4,0);ctx.bezierCurveTo(38,-21,54,18,92,-8);
          ctx.bezierCurveTo(84,3,68,10,56,8);
          ctx.quadraticCurveTo(75,11,92,4);
          ctx.bezierCurveTo(72,33,41,1,4,0);
          paint(silk);line(i%2?'#ffe5ffbc':'#cbffffd6',1.1);
          begin(17,-2);ctx.bezierCurveTo(44,-9,59,9,87,-4);line('#f5fcffbb',1);
          ctx.restore()
        }
        // Smaller scalloped pressure wave from the skirt of the medusa.
        const ripple=out((t-.045)/.49);
        if(ripple>0&&ripple<1){
          ctx.save();ctx.globalAlpha*=1-smooth((ripple-.72)/.28);
          const d=90*ripple;
          for(let i=0;i<6;i++){
            ctx.rotate(pi/3);begin(d*.866,-d*.5);
            ctx.quadraticCurveTo(d*1.161,0,d*.866,d*.5);
            line(i%2?ice:'#ffc4fa',1.41)
          }ctx.restore();
        }
        glow(0,0,96,iris,.41+.28*shine);
        if(center>.001){
          ctx.save();ctx.rotate(.49+p*.89);ctx.globalAlpha*=.85*center;
          const h=35+wave*29;
          for(let i=0;i<4;i++){
            ctx.rotate(pi/2);
            begin(0,0);ctx.bezierCurveTo(-h*.46,-h*.45,-h*.52,-h*.78,-h*.13,-h);
            ctx.quadraticCurveTo(0,-h*.83,h*.13,-h);
            ctx.bezierCurveTo(h*.52,-h*.77,h*.44,-h*.45,0,0);
            paint(ramp(0,0,0,-h,'#fff5ff','#aef6ffae','#ba8fff95','#613fc088'));line('#bcfcfff1',1.05);
          }ctx.restore()
        }
      } else {
        const count=amount(51,23);
        for(let i=0;i<count;i++){
          const b=i*7+seed*41,h=hash(b),a=i*2.39996+seed*.28+p*(.3+.3*h);
          const delay=.06*hash(b+2),life=.55+.45*hash(b+3),q=unit((p-delay)/life);
          if(q<=0||q>=1)continue;
          const d=(10+out(q*2.10)*(42+43*h)),x=cos(a)*d,y=sin(a)*d-26*q*q;
          const size=1.6+4.4*hash(b+1);
          ctx.save();ctx.globalAlpha*=smooth(q/.09)*(1-smooth((q-.45)/.55));
          if(i%4===0)bubble(x,y,size*(.63+.45*q));
          else if(i%4===1)sparkle(x,y,size*1.38,i%3?white:ice,a+.8*q);
          else {
            ctx.translate(x,y);ctx.rotate(a+pi/2+.5*q);const len=size*(2.85-1.98*q);
            begin(0,-len);ctx.bezierCurveTo(-size*.88,-len*.07,-size*.53,len*.11,0,len*.14);
            ctx.bezierCurveTo(size*.5,len*.15,size*.43,-len*.25,0,-len);
            paint(i%3?'#99ebffe6':'#efaeffdd');line('#efffffbc',.67);
          }
          ctx.restore();
        }
        ctx.save();ctx.globalAlpha*=1-smooth(t/.69);
        glow(0,0,48+shine*28,ice,.47+shine*.3);
        flower(0,0,12+18*center,.72+.63*p,true);
        ctx.rotate(-.14);sparkle(0,0,18+23*shine,white,pi/2);
        sparkle(0,0,9+19*shine,white);ctx.restore();
      }
      ctx.restore()
    }

    // Called only for a host-provided healing cue. The numbers belong to the host HUD.
    function heal(e){
      const t=e.age, D=e.duration||1.05, o=e.owner||frame.owner;
      if(!o||!(t>=0&&t<D))return;
      const p=t/D,r=o.r||27,k=out(p*2.1),mint='#7affd9';
      const {x,y}=o, dx=x-e.x,dy=y-e.y;
      const H=Math.min(cell*2.4,Math.hypot(dx,dy)*.34);
      function pos(s){return [e.x+dx*s,e.y+dy*s-4*s*(1-s)*H]}
      ctx.save();ctx.globalAlpha*=1-smooth((p-.32)/.68);
      if(ground){
        if(H>6&&t<.62){
          const b=unit(t/.43),a=unit((t-.18)/.44);
          ctx.save();ctx.globalAlpha*=.78;
          for(let i=0;i<amount(13,8);i++){
            const v=i/amount(13,8),q=a+(b-a)*v;
            const c=pos(q),d=pos(a+(b-a)*(i+1)/amount(13,8));
            begin(...c);ctx.lineTo(...d);line(tint(i<7?lilac:mint,.32+.58*v),.47+2.22*v);
            if(i%3===0)sparkle(c[0],c[1]+sin(i+p*21)*6,2.3,ice,q);
          }
          const z=pos(b);glow(...z,15,mint,.68);sparkle(...z,7,white,p*3);ctx.restore();
        }
        ctx.translate(x,y);glow(0,0,r*1.98,mint,.6);
        const R=r*(1.06+.4*k);
        oval(0,0,R);line('#50efcd8b',3.5);line('#dafff5',1);
        for(let j=0;j<4;j++)band(R+4,j*pi/2+p*2,1.22,2,mint);
      }else{
        ctx.translate(x,y);
        for(let j=0;j<amount(8,5);j++){
          const a=(j%2?-1:1),u=fract(p*1.25+j*.618);
          const xx=a*r*(.82+.47*hash(j)+.11*sin(7*u)),yy=r*(1.35-2.68*u);
          ctx.save();ctx.globalAlpha*=sin(u*pi);
          if(j%3===0){
            const l=3.25+hash(j)*1.83;ctx.translate(xx,yy);
            ctx.fillStyle=mint;ctx.fillRect(-l,-1.05,l*2,2.10);ctx.fillRect(-1.05,-l,2.1,2*l);
          }else sparkle(xx,yy,2.7+2*hash(j),j%2?white:mint,u);
          ctx.restore()
        }
      }
      ctx.restore()
    }

    ctx.save();
    try {
      ctx.beginPath();ctx.rect(B.x,B.y,B.w,B.h);ctx.clip();
      ctx.lineCap=ctx.lineJoin='round';
      for(const u of frame.jellies||[])swimmer(u);
      for(const e of frame.events||[]){
        if(e.type==='burst')burst(e);
        if(e.type==='heal')heal(e);
      }
    } finally { ctx.restore() }
  }
  return {draw}
}
root.CantarellaJellyFX=Object.freeze({create});

})(typeof window==='undefined'?globalThis:window);
