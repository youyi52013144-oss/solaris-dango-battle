/* Aemeath • Canvas 2D. Seconds, radians, logical cell size. No game state or combat RNG. */
(function(root){
'use strict';
const PI=Math.PI,T=2*PI,{sin,cos,abs,pow}=Math;
const sat=(v)=>Math.max(0,Math.min(1,v)), smooth=v=>(v=sat(v),v*v*(3-2*v)),ease=v=>1-(1-sat(v))**3;
const hash=n=>{const v=sin(n*97.721+32.1)*38798.5;return v-Math.floor(v)};
const snow='#fffaff',mint='#89fffc',cyan='#24dafa',blue='#567aff',rose='#ff6ca7',pink='#ffafda',amber='#ffcb75',gold='#fff2b4',ink='#081327';
const palette=[snow,mint,cyan,rose,pink,gold];
function at(c,x=0,y=0,a=0,s=1,alpha=1){c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1)c.scale(s,s);c.globalAlpha*=sat(alpha)}
function path(c,p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
function poly(c,p,col,a=1){if(a<=0)return;const k=c.globalAlpha;c.globalAlpha*=sat(a);path(c,p);c.closePath();c.fillStyle=col;c.fill();c.globalAlpha=k}
function line(c,p,col,w=1,a=1){if(a<=0)return;const k=c.globalAlpha;c.globalAlpha*=sat(a);path(c,p);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.globalAlpha=k}
function ring(c,r,col,w=1,opacity=1,a=0,b=T,ry=r){if(opacity<=0||r<=0)return;const k=c.globalAlpha;c.globalAlpha*=sat(opacity);c.beginPath();c.ellipse(0,0,r,ry,0,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke();c.globalAlpha=k}
function gl(c,x,y,r,col,opacity=1,h=1,rot=0){
 if(r<=.01||opacity<=0)return;at(c,x,y,rot,1,opacity);c.scale(1,h);
 const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col+'ea');g.addColorStop(.24,col+'83');g.addColorStop(.6,col+'26');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
function star(c,x,y,r,col,a=1,rot=0,sy=1){if(r<=.01||a<=0)return;at(c,x,y,rot,r,a);c.scale(1,sy);c.beginPath();c.moveTo(0,-1);c.quadraticCurveTo(.105,-.105,1,0);c.quadraticCurveTo(.105,.105,0,1);c.quadraticCurveTo(-.105,.105,-1,0);c.quadraticCurveTo(-.105,-.105,0,-1);c.fillStyle=col;c.fill();c.restore()}
function gem(c,x,y,w,h,col,a=1){poly(c,[x-w,y,x,y-h,x+w,y,x,y+h],col,a)}
function blade(c,img,x,y,angle,len,a=1){
 if(!img||a<=0)return;at(c,x,y,angle,1,a);let k=len/1200.166655;
 c.scale(k,-k);c.rotate(-Math.atan2(704,-972));c.drawImage(img,-1203,-239,1531,1011);c.restore()
}
function sparks(c,t,size,n=32,hue=0){
 if(t<0||t>=1)return;
 for(let j=0;j<n;j++){let v=sat((t-.12*hash(j+71))/.88),r=(.10+ease(v)*(.3+.67*hash(j+2)))*size,a=T*hash(j+44),w=(1-v)**1.55,k=palette[(j+hue)%6];
 at(c,r*cos(a),r*sin(a)+9*v*v,a,1,w);if(j%4===0)star(c,0,0,2+4*hash(j+9),k,1,.4+v,1.43);
 else if(j%4===1)gem(c,0,0,2.2,2.2,k);else gem(c,0,0,1+size*.14*w*hash(j+23),1.13,k);c.restore()}
}
function contact(c,x,y,t,s=1){
 if(t<0||t>.68)return;
 at(c,x,y,0,s);c.globalCompositeOperation='lighter';
 const f=(1-sat(t/.31))**2,r=15+ease(t/.42)*84;
 gl(c,0,0,95,rose,f*1.1);gl(c,0,0,69,amber,f);gl(c,0,0,159,pink,f,.08);
 for(let j=0;j<3;j++)ring(c,r+j*3.4,j?amber:snow,1.35,(1-sat(t/.42))**2,j*2.094+t,j*2.094+1.45+t);
 star(c,0,0,107*f,amber,.9,.38,1.13); star(c,0,0,77*f,snow,1,-.11,1.45);sparks(c,t/.68,126,37,3);c.restore()
}
function face(c,A,gray=false){c.save();c.scale(-1,1);c.drawImage(gray?A.gray:A.face,-52,-48,104,104*158/174);c.restore()}
function mech(c,A,t,open=0,tilt=0){
 at(c,0,0,tilt);const f=sat(open);
 gl(c,0,1,88,blue,.24);gl(c,0,-22,79,mint,.22);
 for(const side of [-1,1]){
  at(c);c.scale(side,1);
  for(let j=0;j<3;j++){
   const an=-.9+j*.68+sin(t*4+j)*.046+(1-f)*.32;
   at(c,37,1+j*4,an,.72+.31*f);
   let l=44-j*4+f*(21-j*3);
   poly(c,[-9,-4,6,-12,l,-6,l-10,2,6,11,-9,6],ink);
   poly(c,[-6,-3,8,-10,l-3,-6,l-16,-2,15,2,3,7],'#dfedff');
   poly(c,[3,7,15,2,l-16,-2,l-11,0,6,9],'#6d89cb');
   line(c,[8,-3,l-12,-5],cyan,1.5);
   poly(c,[l-14,-2,l-2,-5,l+4+f*11,-6,l-6,-1,l-18,2],j===2?pink:mint);
   c.restore()
  }c.restore()
 }
 c.drawImage(A.mech,-71,-72,142,142);star(c,0,-4,4.5+1.8*sin(t*6),snow,1,.1,1.32);c.restore()
}
// 机兵专属「星翎」 • local (0,0) = suspension point. The crystal wings move independently.
function glintLance(c,t=0,spread=.2,glow=1){
 const p=sat(spread),blink=.5+.5*cos(t*6.283),outer='#151932',steel='#3d497b',ice='#e1edff',opal='#9ceeff',warm='#ffc594';
 c.save();c.lineCap='round';c.lineJoin='round';
 function plate(v,color,edge=outer,w=1.6){relief(c,v,color,edge,w)}
 function sides(draw){for(const s of [-1,1]){c.save();c.scale(1,s);draw(s);c.restore()}}
 function flare(x,y,size,a=1){
  gl(c,x,y,size*1.95,cyan,.62*a);star(c,x,y,size*1.05,mint,.9*a,.05,1.25);
  star(c,x,y,size*.77,'#ffffff',a,.05,1.26)
 }
 // Long facets stay narrow even as the detached vanes spread.
 gl(c,156,0,110,cyan,glow*(.36+.17*p),.23);
 gl(c,-92,0,60,'#9688ff',glow*.44,.29);
 plate([-95,0,-67,-4.1,-27,-3.3,-15,-4,32,-4,65,-6.3,101,0,70,6,31,4,-19,4,-64,4.1],grad(c,0,-5,0,5,['#aac7e2',snow,'#a0afd7','#414871']));
 poly(c,[-60,-2,-21,-1.2,14,-2,33,0,-29,1.1,-50,0],snow);
 poly(c,[-23,0,-17,-3.3,17,-3.3,25,0,10,3.4,-15,3.4],steel);
 line(c,[-17,-1,15,-1,20,0],ice,1.1);
 for(const i of [-1,1]){at(c,i*19,0);c.scale(i,1);
  plate([-3,-4,1,-5.3,6,-3.6,3,0,6,3.7,1,5.3,-3,4,0,0],grad(c,0,-5,0,5,[gold,'#c38060',gold]),outer,1);c.restore()}
 // Rear crystal, with a smaller inverted crest.
 plate([-140,0,-84,-6.8,-63,-4,-51,0,-68,5,-88,6.4],grad(c,-136,0,-67,0,[snow,opal,'#877dea']),'#33447b',1.3);
 poly(c,[-138,0,-88,6.3,-68,3.8,-85,.6],'#858fe0');
 poly(c,[-140,0,-88,-4.1,-72,-.4,-92,1.4],snow);
 line(c,[-137,0,-86,.8,-79,0],mint,1.5);
 sides(s=>{
  plate([-46,.7,-58,5,-69,5,-79,11,-73,4,-89,7,-77,0,-60,-1],steel,outer,1.25);
  poly(c,[-48,.5,-63,3.1,-72,2.9,-85,6.1,-74,.2,-66,1],ice);
  poly(c,[-70,4,-80,10.1,-74,2,-62,.9],s<0?opal:pink);
  plate([-55,5,-66,9,-70,14,-74,9,-82,8,-72,6,-65,3],s<0?ice:'#f6e8ff',outer,1.1);
  line(c,[-53,1,-62,2,-74,6.5],warm,1.3)
 });
 gem(c,-70,0,10,6,outer);gem(c,-70,0,7.4,4.5,amber);gem(c,-70,0,6,3.8,steel);
 flare(-70,0,4.8+.8*blink);
 // Split white outer feathers, blue and rose backs. A strip of sky separates each pair.
 sides(s=>{
  const cool=s<0,S=cool?opal:'#ffb7d7',M=cool?'#6999e9':'#b478b4';
  at(c,92,0,-.035+p*.155+sin(t*4+s)*.012);
  plate([-63,11,-25,12,3,8,39,11,17,18,-9,20,-33,17],grad(c,0,9,0,21,[steel,M,'#d1b4fa']),outer,1.45);
  poly(c,[-60,11,-15,14,24,11,-7,17,-28,16],S);
  poly(c,[-55,11,-26,12,10,11,-12,14],snow);
  plate([-28,11,-12,8,20,8,53,11,25,17,4,24,-24,29,-6,21,3,17,-15,18],grad(c,0,9,0,29,[steel,'#7290cb',ice]),outer,1.4);
  poly(c,[-22,27,0,19,35,14,12,20,-3,24],snow);
  poly(c,[-12,24,18,18,36,13,9,15],S);
  poly(c,[-9,13,7,10,38,11,5,16],outer);
  line(c,[-11,15,4,13,18,12],warm,1);
  poly(c,[-23,29,-7,24,15,21,-4,25],S);
  c.restore()
 });
 // The long, luminous central edge.
 plate([53,0,76,-7,103,-8.6,133,-10.1,178,-7.4,214,-4,244,0,200,5.5,142,10.6,111,9.7,81,6.9],grad(c,80,0,241,0,['#285283','#3f88d8','#77faff','#ffffff']),'#233567',1.85);
 poly(c,[110,0,146,9.1,201,4.7,244,0,188,1.2,155,.9],'#4077d2');
 poly(c,[116,-2,147,-8,203,-4.6,244,0,167,-2.3],snow);
 poly(c,[105,-1,148,-5,218,-2.1,244,0,161,4.2],mint);
 poly(c,[109,-.5,143,-3,203,-.7,244,0,157,1.5],snow);
 line(c,[145,8.8,213,3.4,244,0],ice,1.05);
 sides(s=>{
  let S=s<0?opal:'#ffcce8';
  plate([20,2,35,3,52,1,65,3,80,0,102,4,117,2,161,4,184,7,149,10,132,14,102,13,85,9,68,10,47,8],grad(c,0,0,0,12,[iron,'#545793',outer]),outer,1.4);
  poly(c,[21,2,46,2,63,4,75,3,62,7,47,7],ice);
  poly(c,[36,4,54,4,63,5,53,7],S);
  poly(c,[68,6,84,3,112,6,97,10,84,7,72,9],slvr);
  poly(c,[93,7,106,8,137,6,151,7,120,12,105,12],steel);
  poly(c,[101,9,121,7,144,5,174,6.8,144,8.6,129,12,111,13,126,9.5],ice);
  poly(c,[111,13,146,7.4,165,6.8,130,12],S);
  line(c,[74,6,91,6.5,108,4,133,5.3],warm,1.55);
  poly(c,[99,8,113,8,126,6,116,9],S);
  line(c,[143,10,177,7.3,194,5.8],S,1.35)
 });
 plate([43,0,62,-3.4,89,-4.8,112,-2,149,0,105,2.8,85,5,66,4],outer,outer,1);
 poly(c,[49,0,68,-1.9,98,-1,150,0,85,1.8],mint);
 poly(c,[98,-2,124,-1,157,0,133,.9,96,1.2],snow);
 // Forehead star repeated at the main junction.
 plate([56,0,78,-6,84,-14,91,-6,117,0,92,5,84,14,77,6],grad(c,0,-14,0,14,['#fff2ae','#e1905c','#fff5ba']),outer,1.6);
 poly(c,[66,0,79,-4,84,-11,89,-4,106,0,89,4,84,10,79,4],outer);
 gem(c,84,0,14,7.4,'#0277a5');gem(c,84,0,10,6,cyan);
 flare(84,0,8.1+blink*.9);
 if(glow>0){
  gl(c,175,0,78,cyan,.26*glow,.135);
  let u=(t*.78+.32)%1;if(u<0)u++;
  flare(117+115*u,-4*(1-u),(3+6*p)*sin(PI*u),glow);
  star(c,151,5,3+blink*2,snow,.92*glow,.14,1.65);
  star(c,-88,-4,2+1.6*blink,snow,.87*glow,.16,1.54);
  gl(c,241,0,14,mint,.46*glow);star(c,243,0,1.6+p*4.4,snow,glow,.13,1.43)
 }
 c.restore()
}
function heldLance(c,t,x,y,a,k,p=0,opacity=1){
 if(opacity<=0||k<=0)return;at(c,x,y,a,k,opacity);glintLance(c,t,p);c.restore()
}
function glintIdle(c,art,t,open=.52,tilt=0,form=1,facing=1){
 mech(c,art,t,open,tilt);
 const f=sat(form);
 c.save();
 c.scale(facing,1);
 heldLance(c,t,35,55+2.3*sin(PI*t),-.51+.035*cos(PI*t)+.12*tilt,.665*(.33+.67*f),.14+.09*sin(t*PI),f);
 c.restore();
}

// The hand tracks the moving mech. The tip tracks the arc at the original attack position.
function sweepLance(c,t,angle,facing,tipRadius,originX,originY){
 const progress=smooth((t-.045)/.39),strike=sin(PI*progress);
 const wind=smooth((t+.26)/.305),recoil=smooth((t-.435)/.195),back=smooth((t-.63)/.27);
 const homeX=35*facing,homeY=55+2.3*sin(PI*t);
 const tilt=-.51+.035*cos(PI*t)+.12*.21*sin(8*t);
 const homeAngle=facing<0?PI-tilt:tilt;
 if(t<.63){
  const tipAngle=angle-PI/2+PI*progress,handAngle=tipAngle-.15*strike;
  const reach=48+5*strike,side=54-7*strike;
  const forward=110*smooth((progress-.55)/.45);
  const handX=reach*cos(handAngle)-side*sin(handAngle)+forward*cos(angle);
  const handY=reach*sin(handAngle)+side*cos(handAngle)+forward*sin(angle);
  const dx=originX+tipRadius*cos(tipAngle)-handX;
  const dy=originY+tipRadius*sin(tipAngle)-handY;
  const delta=Math.atan2(dy,dx)-homeAngle;
  const rotation=homeAngle+wind*Math.atan2(sin(delta),cos(delta))+.15*recoil;
  const length=.665+wind*(Math.hypot(dx,dy)/244-.665);
  heldLance(c,t,homeX+(handX-homeX)*wind,homeY+(handY-homeY)*wind,rotation,
    length*(1-.75*recoil),.17+.25*wind+.58*strike,1-recoil);
 }
 if(back>0){
  heldLance(c,t,homeX+facing*22*(1-back),homeY,homeAngle+facing*.26*(1-back),.665*(.25+.75*back),.15,back);
 }
}

function glintActor(c,art,{kind='idle',t=0,angle=0,bodyScale=1,unit=64,facing=1,originX=0,originY=0}={}){
 c.save();
 c.scale(bodyScale,bodyScale);
 c.lineCap='round';
 c.lineJoin='round';
 switch(kind){
 case 'rebirth': {
  const age=Math.max(0,t-5),scale=.69+ease(age/.26)*.31;
  c.scale(scale,scale);
  glintIdle(c,art,t,ease(age/.27),0,smooth((age-.12)/.34),facing);
  break;
 }
 case 'brake': {
  const hit=sat(t/.3);
  c.scale(1-(1-hit)*.15,1+(1-hit)*.07);
  c.save();
  c.rotate(angle);
  heldLance(c,t,-43,42-5*hit,-2.32-.28*hit,.54+.06*hit,.17);
  c.restore();
  mech(c,art,t,.13+.55*smooth((t-2.5)/.42),-.14*(1-hit));
  break;
 }
 case 'slash': {
  const strike=sin(PI*smooth((t-.045)/.39));
  if(art.mech)mech(c,art,t,.66+.34*strike,.21*sin(8*t));
  sweepLance(c,t,angle,facing,316*unit/(64*bodyScale),originX/bodyScale,originY/bodyScale);
  break;
 }
 case 'wings': {
  const fade=1-smooth((t-3)/.38);
  glintIdle(c,art,t,smooth(t/.65)*fade,0,1-smooth((t+.08)/.3)+smooth((t-3)/.34),facing);
  break;
 }
 case 'finish':
  finish(c,art,t,1);
  break;
 default:
  glintIdle(c,art,t,.52,0,1,facing);
 }
 c.restore();
}
function halo(c,t,r,col,a){
 at(c,0,0,t*.37,1,a);
 ring(c,r,col,1,.38);for(let i=0;i<8;i++){
  ring(c,r-4,i%2?snow:col,1.5,.86,.02,.50);line(c,[r-6,0,r+4,0],col,1,.7);
  if(i%2===0){gem(c,r,0,5,3,col);star(c,r,0,8,snow,.88,-t*.45,1.5)}c.rotate(T/8)
 }c.restore()
}
function thrust(c,A,t,L){
 const p=ease((t-.035)/.145),v=smooth((t-.24)/.39),f=1-smooth((t-.22)/.42),reach=256;
 if(L===0&&t>=0&&t<.84){
  at(c);c.globalCompositeOperation='lighter';
  const tip=33+223*p,tail=32+(tip-32)*v;
  gl(c,tip,0,88,rose,.68*f,.48);gl(c,(tip+tail)*.5,0,(tip-tail)*.75,rose,.93*f,.21);
  for(const sign of [-1,1]){
   at(c);c.scale(1,sign);
   poly(c,[tail,0,tail+17,22*f,tip,0,tail+6,6],rose,.77*f);
   poly(c,[tail,0,tail+8,8*f,tip,0],snow,.95*f);
   for(let i=0;i<10;i++){
    const u=(t*1.7+hash(i))%1,d=15+hash(i+4)*28;
    const x=tail+u*(tip-tail);
    line(c,[Math.max(tail,x-23-33*hash(i+20)),d*(1-u*.7),x,d*(1-u*.8)],i%2?pink:gold,1.1,.9*f);
   }c.restore()
  }
  for(let i=0;i<3;i++){let u=sat((t-i*.044)/.28);if(u>0){at(c,47+175*u,0,0,1,sin(PI*u)*.8);ring(c,8+7*u,i%2?mint:gold,1.5,.95,0,T,27+u*27);c.restore()}}
  star(c,tip,0,32*f,snow,1,.1,1.36);c.restore()
 }
 if(L===1){
  const lean=smooth((t+.13)/.15)-p,base=27+52*p-52*v-9*lean,ang=-.56*(1-p)-.68*v;
  blade(c,A.sword,base,4*(1-p),ang,126+51*(p-v));if(!A.face)return;at(c,(p-v)*12-6*lean,0,.083*(p-v));face(c,A);c.restore()
 }
}
function attune(c,A,t,L,n){
 const p=sat(t/1.28),k=1-smooth((t-.74)/.77);
 if(L===1){at(c,0,-7*sin(p*PI),0,1+.05*sin(p*PI));face(c,A);c.restore()}
 if(t<0||t>=1.4||L===1)return;
 if(L===0){
  gl(c,0,0,168,rose,k*.65);halo(c,t,79+ease(p)*56,pink,k*.78);
  for(let j=0;j<4;j++){
   const on=j<n,ang=-PI/2+j*PI/2+1.13*(1-smooth(t/.5)),r=77+(1-ease(t/.43))*102;
   at(c,cos(ang)*r,sin(ang)*r,ang+PI/2,.7+.3*ease(t/.22),k);
   gem(c,0,0,13,22,on?gold:'#57768e');gem(c,0,0,10,18,on?rose:ink);if(on){gl(c,0,0,33,pink,.89);star(c,0,0,10,snow,1,0,1.62)}c.restore()
  }
 }else{
  for(let i=0;i<36;i++){let v=sat((t-hash(i+12)*.21)/.64);if(v<=0||v>=1)continue;let r=162*(1-v)+10,ang=i*2.399+v*.96;star(c,cos(ang)*r,sin(ang)*r,2+4*hash(i+26),i%2?pink:gold,sin(PI*v),v*.67,1.7)}
  const u=sat((t-.36)/.72);gl(c,0,0,192,rose,sin(u*PI)*.84,.078);star(c,0,-40,34*sin(u*PI),gold,.74,-.24,1.55);
  if(t>.39){at(c,0,-98-25*ease((t-.39)/.45),0,1,k);for(let j=0;j<4;j++){gem(c,(j-1.5)*19,0,8,10,j<n?gold:'#506578');gem(c,(j-1.5)*19,0,6,7.7,j<n?rose:ink)}c.restore()}
 }
}
function rebirth(c,A,t,L){
 const after=t-5,phase=sat(t/5),end=1-smooth(after/.86),u=smooth(t/.36);
 if(L===1){
  if(t<0)face(c,A);else if(t<5){at(c,0,0,0,1-.22*u,.91);face(c,A,true);c.restore()}
  else glintActor(c,A,{kind:'rebirth',t})
  return
 }
 if(t<0||t>6.25)return;
 if(L===0){
  gl(c,0,0,190,blue,(.24+.56*phase)*end);halo(c,-t,98,mint,u*end*.62);
  ring(c,78,'#6989b5',3,u*end*.62);
  ring(c,78,mint,3.4,end,-PI/2,-PI/2+T*phase);
  for(let i=0;i<5;i++){const a=i*T/5-PI/2;gem(c,78*cos(a),78*sin(a),4,6,i<=t?gold:'#567698',end)}
  for(let i=0;i<46;i++){
   let v=(t*.45+.5523*i)%1,r=151-v*(56+76*smooth(t-4)),a=i*2.399+t*.19;
   at(c,r*cos(a),r*sin(a),PI/4,1,sin(PI*v)*u*end);
   const w=1+hash(i)*4;c.fillStyle=i%3?mint:pink;c.fillRect(-w/2,-w/2,w,w);c.restore()
  }
  if(t>.35&&t<5.3){
   const power=smooth((t-.35)/3.7)*(1-smooth((t-4.42)/.88));
   for(let i=0;i<6;i++){
    const dir=i%2===0?1:-1,step=Math.floor(i/2);
    const q=smooth((t-.62-.53*i)/.73)*(1-smooth((t-4.42)/.62));
    if(q<=0)continue;
    at(c,dir*(113+38*(1-q)),(step-1)*64+sin(3.2*t+step)*4,0,.77,q);
    c.scale(dir,1);c.rotate(-.71+step*.65);
    gl(c,24,0,53,blue,.6,.41);
    poly(c,[-13,0,17,-13,76,-9,43,6,5,9],blue,.42);
    poly(c,[-8,0,18,-9,74,-9,21,-1,0,5],mint,.7);
    line(c,[-13,0,17,-13,76,-9,43,6,5,9,-13,0],mint,.82,.86);
    star(c,72,-8,4.8,snow,.83,0,1.4);c.restore()
   }
   at(c,0,0,-.19,1,power);ring(c,173,mint,.78,.5,t,t+2.34,53);ring(c,173,pink,.85,.65,t+PI,t+PI+2.34,53);c.restore()
  }
  if(t>3.8){const f=smooth((t-3.8)/1.2)*end;
   for(let j=-9;j<=9;j++){
    const x=j*8.6,d=18+f*(110+174*hash(j));
    const g=c.createLinearGradient(0,0,0,-d);g.addColorStop(0,mint);g.addColorStop(1,blue+'00');
    line(c,[x,21,x,-d],g,1+7*hash(j+21),f*.5)
   }
   gl(c,0,0,86,mint,f*.7,4.5)
  }
 }else{
  sparks(c,t/.77,161,54);
  if(t<.29)gl(c,0,0,87,snow,(1-t/.29)*.86,.5);
  if(t<5){
   let a=-PI/2+T*phase;star(c,78*cos(a),78*sin(a),9,mint,1,t*.55,1.4);
   if(t>.22&&t<4.91){
    const y=36*sin(3.76*t);gl(c,0,y,48,mint,.47,.115);line(c,[-40,y,40,y],mint,.76,.69);
   }
   if(t>=4){const u=t-4;for(let i=0;i<6;i++){
    at(c,0,0,i*PI/3+.17+u*.47);const d=152-107*u;
    poly(c,[d,0,d+26,-8,d+73,1,d+26,8],mint,u*.67);line(c,[d,0,d+64,0],snow,1.6,u);c.restore()
   }}
  }else{
   const v=sat(after/.8),f=1-smooth(after/.4);
   ring(c,44+192*ease(v),mint,2,1-v);gl(c,0,0,234,mint,f,.18);gl(c,0,0,125,snow,f,2.65);
   star(c,0,0,106*f,snow,.95,.035,2.3);sparks(c,after/1.07,254,65);
  }
 }
}
function brake(c,A,t,L){
 const post=t-2.5,hit=sat(t/.3),a=(1-smooth(post/.36));
 if(L===1){glintActor(c,A,{kind:'brake',t});return}
 if(t<0||t>2.88)return;
 if(L===0){
  at(c,48,0);gl(c,0,0,114,amber,a*.66,.35,PI/2);line(c,[0,-122,0,122],gold,2,.75*a);
  for(let j=0;j<15;j++){const y=(j-7)*15;line(c,[-7,y,0,y-7,0,y+7],amber,2.1,a*(.4+.5*abs(sin(t*4+j))))}c.restore();
  ring(c,82,amber,2.4,.22*a);ring(c,82,gold,3,a,-PI/2,-PI/2+T*sat(1-t/2.5));
  for(let j=0;j<12;j++){at(c,0,0,j*T/12);line(c,[85,0,91,0],amber,1.4,a);c.restore()}
  for(const s of [-1,1]){at(c,-35,27*s,.35*s,1,a);gl(c,-31,0,51,cyan,.85,.23);poly(c,[0,-6,-44-7*sin(24*t),0,0,6],mint,.88);c.restore()}
 }else{
  at(c,48,0);sparks(c,t/.62,135,35,4);c.restore();if(post>=0){gl(c,0,0,148,cyan,a,.19);sparks(c,post/.46,106,24)}
 }
}
function band(c,r,a,b,w,col,alpha,twist=0){
 if(alpha<=0||b<=a)return;const p=[],z=[];
 for(let j=0;j<=44;j++){const v=j/44,q=a+(b-a)*v,R=r+twist*(1-v),m=w*(.07+.93*Math.pow(sin(PI*v),.69));
 p.push(R*cos(q),R*sin(q));z.unshift((R-m)*cos(q),(R-m)*sin(q))}
 poly(c,p.concat(z),col,alpha)
}
function slash(c,A,t,L){
 let u=smooth((t-.045)/.39),ang=-PI/2+u*PI,tail=-PI/2+PI*smooth((t-.295)/.42),f=1-smooth((t-.37)/.39);
 if(L===1){glintActor(c,A,{kind:'slash',t});return}
 if(t<0||t>.97)return;
 if(L===0){
  const g=c.createRadialGradient(0,0,0,0,0,320);g.addColorStop(0,blue+'00');g.addColorStop(.65,blue+'18');g.addColorStop(1,mint+'55');
  c.save();c.globalAlpha*=f;c.beginPath();c.moveTo(0,0);c.arc(0,0,320,-PI/2,PI/2);c.fillStyle=g;c.fill();c.restore();
  ring(c,320,mint,1.7,f*.78,-PI/2,PI/2);line(c,[0,-320,0,320],mint,1,f*.45);
  for(let j=0;j<17;j++){at(c,0,0,j*PI/16-PI/2);line(c,[320,0,j%4?312:304,0],mint,j%4?1:2,f*.8);c.restore()}
  at(c);c.globalCompositeOperation='lighter';
  band(c,318,tail,ang,83,blue,.78*f,-58);band(c,319,tail,ang,32,cyan,.95*f,-7);band(c,316,tail+.02,ang,13,snow,.97*f,-3);
  band(c,268,tail,ang,14,pink,.92*f,-68);band(c,283,tail,ang,3,gold,f,-65);
  for(let j=0;j<10;j++){const r=181+hash(j+6)*134;band(c,r,tail+(ang-tail)*hash(j)*.46,ang,1+hash(j+16)*4,j%2?mint:pink,f*.77,-45)}
  at(c,0,0,ang);gl(c,220,0,145,cyan,.55*f,.29);star(c,316,0,21*f,snow,.82,0,1.51);c.restore();c.restore()
 }else{for(let j=0;j<44;j++){const q=hash(j)*PI-PI/2,z=sat((t-.1-hash(j)*.31)/.54);if(z<=0||z>=1)continue;
  const r=225+hash(j+2)*87+37*ease(z);at(c,r*cos(q),r*sin(q),q+PI/2,1,1-z);if(j%5)gem(c,0,0,3+hash(j+12)*16,1.65,palette[j%6]);else star(c,0,0,8,snow,.83,.2,1.6);c.restore()
 }}
}
function vane(c,t,power){
 const wobble=sin(3.1*t)*.05;
 at(c,0,0,wobble);gl(c,-22,0,66,cyan,.51+.32*power,.52);
 for(const s of [-1,1]){
  at(c);c.scale(1,s);
  poly(c,[22,0,1,8,-17,19,-65,29,-44,13,-29,6,-19,3,-7,1],ink);
  poly(c,[15,1,-12,13,-59,26,-38,13,-14,4],snow);
  poly(c,[-10,11,-33,15,-59,26,-17,15],blue,.71);
  poly(c,[-1,9,-27,9,-56,23,-25,13],mint);
  poly(c,[-13,5,-52,9,-40,3,-20,0],pink);
  line(c,[-7,3,-25,11,-49,19],gold,1.6);c.restore()
 }
 poly(c,[-41,0,-12,-6,23,0,-12,6],ink);gem(c,1,0,23,5.1,amber);gem(c,3,0,20,3.3,mint);
 star(c,10,0,9+7*power,snow,.97,0,1.55);c.restore()
}
function beam(c,dt,len,n){
 if(dt<0||dt>=.48)return;
 const v=sat(dt/.48),f=1-smooth((dt-.07)/.35),w=1+.08*n;
 at(c,0,0,0,1,f);c.globalCompositeOperation='lighter';
 const g=c.createLinearGradient(0,-24*w,0,24*w);
 for(const [p,col] of [[0,'#6655ff00'],[.3,'#477bff84'],[.43,'#3cfbffeb'],[.5,'#ffffff'],[.57,'#d9fffffc'],[.72,'#ff66a977'],[1,'#ff317d00']])g.addColorStop(p,col);
 c.fillStyle=g;c.fillRect(0,-24*w,len,48*w);
 line(c,[0,0,len,0],snow,(4.5+7*(1-v)**3)*w);
 for(let i=0;i<8;i++){const y=(i%2?1:-1)*(8+hash(i)*19+v*14),x=len*((hash(i+37)+v*.82)%1);line(c,[x*.75,y,x,y],i%2?mint:pink,1.3,.76)}
 gl(c,0,0,92,mint,.85,.56);star(c,0,0,48*(1-v),snow,1,0,1.52);
 for(let i=0;i<3;i++){let x=(v+i*.19)*len;if(x<len){at(c,x,0);ring(c,6+i*1.5,i%2?pink:mint,1.5,.91,0,T,28+16*v);c.restore()}}
 c.restore()
}
function wings(c,A,t,L,n,o){
 const slots=o.ports,delay=o.firstShot??2,done=delay+1;
 const fade=1-smooth((t-done)/.38);
 if(L===1){glintActor(c,A,{kind:'wings',t});return}
 if(t<0||t>done+.55)return;
 if(L===0){
  const k=ease(t/.54)*fade;
  halo(c,-t,114,mint,.63*k);gl(c,0,0,200,blue,.51*k);
  ring(c,151,cyan,.9,k*.51,0,T*smooth(t/1.14));
  for(let i=0;i<6;i++){const q=slots[i],v=t-.2*i,d=v-delay;if(v<0||d>=0)continue;
   const f=ease(v/.25),l=q.length??1440;
   line(c,[0,0,q.x*f,q.y*f],mint,1.25,.37*f);
   at(c,q.x,q.y,q.angle,1,f);
   const lock=smooth((d+.38)/.38);
   c.setLineDash([9,6]);c.lineDashOffset=-38*t;line(c,[19,0,l,0],mint,.97,.58);c.setLineDash([]);
   if(lock>0){gl(c,0,0,55,rose,.74*lock);line(c,[19,0,l,0],gold,1.6,lock)}
   for(let j=0;j<6;j++){let x=32+j*66+(t*66)%66;if(x<l)line(c,[x-5,-3,x,0,x-5,3],lock>.6?gold:mint,1.3,.73)}
   c.restore()
  }
 }else{
  for(let i=0;i<6;i++){const q=slots[i],v=t-.2*i,d=v-delay;if(v<0||d>=.48)continue;
   const f=ease(v/.25),cool=1-smooth(d/.32),len=q.length??1440;
   at(c,q.x*f,q.y*f,q.angle);
   beam(c,d,len,n);
   at(c,-11*sin(PI*sat(d/.24)),0,(1-f)*.88,.4+.6*f,f*cool);
   vane(c,v,smooth((d+.43)/.43));c.restore();
   if(d>0)sparks(c,d/.46,48,14,i);else if(v<.25)sparks(c,v/.25,45,11,i);
   c.restore()
  }
 }
}
// 机兵限定技 · 拉海洛降临。以施法者脚下为原点，每格 64 个局部绘图单位。
// 所有轨迹按时钟采样。绘制层既不读战斗随机数，也不触发伤害或位移。
// 屏幕左方持剑、另一臂展开。腕部从剑柄坐标反推，脚掌在下压段保持接地。
// 将原作的斜向压剑动作投影到固定战场镜头。触地前剑尖不越过原点。
function titanPose(t){
 const d=t-2,raise=smooth((t-.49)/1.05),drop=sat((t-1.67)/.33),push=drop**2.62;
 const set=smooth((t-.12)/.59),lean=smooth((t-1.53)/.55),sink=ease(d/.105),recover=smooth((d-.11)/.65);
 const fade=1-smooth((d-1.22)/.72),alpha=smooth((t-.12)/.42)*fade;
 const drive=.30*lean+.70*push+.16*sink-.11*recover;
 const rotation=-1.05+.455*raise+.056*push+.018*sink-.012*recover;
 const scale=1.053+.122*raise+.041*push;
 const tipY=d<0?(-65-105*raise-33*(1-set))*(1-push):55*ease(d/.071)-7*smooth((d-.071)/.19);
 const tipX=d<0?(96-145*raise)*(1-push):Math.tan(-rotation)*tipY;
 const gripX=tipX+sin(rotation)*489*scale,gripY=tipY-cos(rotation)*489*scale;
 const rootX=77+49*raise+13*drive+16*(1-set),rootY=-407-57*raise+110*drive+55*(1-set)-20*recover;
 const size=1.76+.08*set+.055*drive,tilt=.07-.08*raise-.139*drive;
 return {alpha,headY:rootY-size*(18-12*drive),headX:rootX-size*(4+9*drive),tipX,tipY,gripX,gripY,rootX,rootY,size,tilt,drive,raise,set,rotation,scale,
  drop,open:ease((t-.80)/.60),appear:smooth((t-.51)/.39),fade,strike:d>=0,surge:1-smooth(d/.34),d}
}
const bladePose=titanPose;
// Summoned upper body. Reference plane: x=856 centreline, y=650 collar.
// The two shoulder shells, head, rib cage and arm joints are independent rigid groups.
const titanArt=(()=>{
const night='#100f1d',shadow='#1c1b2c',iron='#383451',lilac='#766e95',lav='#bdb7da',milk='#fbfbff',silver='#c2c3d4',grey='#787986',umber='#5f3e21',bronze='#996834',amber='#e6b366',shine='#ffeab0',sea='#69ffed',frost='#e1fffb';
const violet=['#d9d3f2','#938bb4','#645d82','#302d4b'],golden=['#fff4c8','#e6bf76','#b7833f','#775029'],pearl=['#fffefa','#e0e0e8','#b3b5c9','#6a6c7b'];
function mirrors(c,f){for(const s of [-1,1]){c.save();if(s<0){c.translate(1712,0);c.scale(-1,1)}f(s);c.restore()}}
function plate(c,xy,hue,edge=night,w=3.7){poly(c,xy,hue);line(c,xy.concat(xy.slice(0,2)),edge,w)}
function curved(c,arr,hue,edge=night,w=3.7){
 c.beginPath();c.moveTo(arr[0],arr[1]);for(const a of arr.slice(2))if(a.length===2)c.lineTo(...a);else if(a.length===4)c.quadraticCurveTo(...a);else c.bezierCurveTo(...a);
 c.closePath();c.fillStyle=hue;c.fill();if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
}
function pin(c,x,y,r,h=lav){c.beginPath();c.arc(x,y,r,0,T);c.fillStyle=night;c.fill();c.beginPath();c.arc(x-r*.16,y-r*.12,r*.55,0,T);c.fillStyle=h;c.fill()}
function helm(c,z,t){
 at(c,856-29*z,546+15*z,-.025-.075*z,1);c.translate(-856,-546);
 mirrors(c,s=>{
  // The crown sits off the temple. Leave the space between the two prongs clear.
  plate(c,[878,422,872,353,882,340,885,310,890,306,904,341,919,406,898,440],grad(c,882,365,917,357,golden));
  poly(c,[880,397,879,340,900,359,911,399,896,415],iron);
  line(c,[884,333,891,351,904,359],night,4);
  line(c,[881,395,881,362,888,367,896,401],lav,2.5);
  plate(c,[896,439,943,382,950,359,963,336,971,348,973,428,956,465,964,489,922,503,902,477,942,449,945,412,910,449],shadow);
  poly(c,[899,438,949,382,952,369,964,350,960,401,951,390],iron);
  plate(c,[900,486,969,478,976,501,910,517],grad(c,940,482,944,509,golden));
  for(let k=0;k<3;k++)line(c,[911,494+k*7,969,484+k*7],umber,2.4);
  for(let k=0;k<3;k++)line(c,[922+12*k,491-2*k,929+12*k,505-2*k],shine,1.7);
  plate(c,[903,516,946,544,951,565,899,530],grad(c,917,528,909,541,violet));
  at(c,969,482,s*(.01*z-.008*sin(4*t)));c.translate(-969,-482);
  curved(c,[970,521,[944,459],[957,401],[975,367],[1004,313],[1025,231],[1008,227],[1007,163],[1050,124,1084,50,1096,42],[1094,154,1064,273,1019,382],[1022,408,1055,394],[1048,425],[1002,455],[984,496]],grad(c,986,190,1090,218,violet));
  curved(c,[1010,165,[1059,102,1089,55],[1037,176],[1011,220]],iron,null);
  poly(c,[1013,221,1031,161,1070,106,1036,180,1035,216,1021,211],night);
  poly(c,[1013,221,1016,207,1029,198,1027,217],amber);
  line(c,[1013,165,1052,120,1093,46,1084,141,1070,207],lav,2.6);
  curved(c,[1019,380,[1061,263,1080,136,1092,57],[1088,155,1061,287,1019,380]],'#4c466a',null);
  curved(c,[974,398,[999,330],[1033,209],[1037,267,1025,327,998,396],[981,421]],shadow,night,3);
  curved(c,[980,390,[999,315,1011,267,1028,269],[1032,310,1014,374,997,407],[985,416]],grad(c,1001,277,1014,363,pearl),night,2.7);
  curved(c,[979,414,[986,375,998,327,1012,310],[1025,300,1016,352,1004,380],[990,415,979,414]],grad(c,986,349,1014,359,golden),umber,2);
  line(c,[986,403,996,361,1010,322],shine,3.5);
  for(let j=0;j<5;j++)line(c,[1005-j*2,333+j*6,1012-j*2,330+j*6],umber,1.8);
  pin(c,1011,323,3.6,night);
  poly(c,[971,517,954,437,961,402,965,428,983,434,1011,399,1049,397,1000,448],lilac);
  line(c,[955,407,974,438,990,427,1019,384,1026,399,1051,395],lav,3.2);
  line(c,[972,491,982,457,994,440],lav,2.6);line(c,[969,501,980,478],milk,2.1);
  c.restore()
 });
 // Small closed porcelain face, four luminous slits and a fluted, fan-like brow.
 plate(c,[855,566,824,544,813,513,789,491,776,441,802,444,817,430,856,414,896,431,911,445,936,441,920,490,900,513,887,545],grad(c,805,448,889,544,violet));
 plate(c,[856,562,838,550,819,517,831,497,880,497,894,518,875,551],grad(c,830,526,887,532,['#b6ac94','#fffdf2','#d5d7e6','#9e906b']),night,3.3);
 mirrors(c,s=>{
  poly(c,[856,554,877,525,882,521,874,545,856,563],s===1?'#afb1c4':milk);
  plate(c,[856,520,872,490,909,464,930,447,915,488,895,494,874,512,856,535],grad(c,884,474,898,509,violet),shadow,3.1);
  poly(c,[858,515,895,486,910,483,886,503,866,519],shadow);
  poly(c,[866,521,876,507,902,498,883,518,870,522],golden[1]);
  poly(c,[866,518,877,506,900,497,883,514],sea);
  line(c,[871,515,881,508,894,501],milk,3.3);
  poly(c,[872,527,882,519,889,518,882,526],sea);
  line(c,[875,525,886,519],frost,2.7);
  gl(c,881,512,37,'#27ffe4',.64,.36,-.51);
  line(c,[860,518,886,496,913,481,928,448],lav,2.7);
  poly(c,[856,532,868,520,860,536,856,541],bronze)
 });
 const crown=grad(c,799,428,900,468,['#7b5b32','#e2c68b','#fffbd8','#dec08c','#9a7035','#e7c477']);
 curved(c,[856,514,[833,483],[805,462],[801,447],[812,413,854,409,886,418],[906,427,914,451,906,465],[881,485]],crown,shadow,5);
 mirrors(c,s=>{
  line(c,[856,416,874,418,901,430,910,450,906,463,882,485,861,509],sea,5.5);
  line(c,[858,422,878,424,901,437],frost,2.7);
  poly(c,[861,502,873,452,892,438,887,470],s>0?'#997038':'#fff5d5',.56);
  for(let k=0;k<5;k++)line(c,[860+k*7,425+k*2,859+k*6,450+k,859+k*4,493-k*5],k%2?shine:umber,1.9,.82);
  plate(c,[884,438,891,424,915,409,905,431],grad(c,891,419,900,437,golden),night,2.4);
  line(c,[889,434,896,426,906,424],lightGold,2)
 });
 line(c,[856,427,857,484,856,505],shine,3.2);gem(c,856,461,12,15,champagneTone,.48);
 line(c,[847,460,856,454,866,461,856,468,847,460],umber,1.8,.73);
 star(c,832,427,9,milk,.63+.22*sin(t*7),.14,1.55);
 c.restore()
}
const lightGold='#fff6c5',champagneTone='#fff3ca';

function breast(c){
 // Sharp stacked breast and waist plates. Most of the gold is on the shoulders.
 plate(c,[753,608,806,577,809,506,854,474,903,512,906,578,965,610,990,677,856,736,725,668],grad(c,803,573,908,573,['#1d192d','#554e72','#242338','#534d69',night]));
 mirrors(c,s=>{
  plate(c,[855,559,883,536,907,514,899,573,920,603,892,627,855,602],grad(c,864,557,902,574,violet));
  poly(c,[856,578,887,549,877,588,856,608],bronze);
  for(let i=0;i<5;i++)line(c,[857,574+i*6,883-i*1.6,553+i*7],shine,2.3);
  plate(c,[856,618,881,594,904,570,913,581,967,600,1011,602,1030,653,986,739,966,793,929,832,941,881,925,942,954,1020,913,1133,856,1195],grad(c,879,671,966,736,[iron,shadow,night]));
  poly(c,[864,632,899,591,910,586,951,601,920,617],iron);
  line(c,[888,604,928,605,955,614],lilac,2.4);
  plate(c,[855,1147,905,1083,946,1024,955,988,943,973,934,924,881,861,856,849],grad(c,878,997,939,989,violet));
  for(let k=0;k<3;k++){
   const y=761+k*64,u=979-23*k;
   plate(c,[856,y+69,u-27,y-14,u,y+18,u-21,y+56,889,y+114,856,y+140],grad(c,892,y+11,928,y+68,pearl));
   poly(c,[866,y+103,u-21,y+36,u-6,y+33,u-33,y+78],grey,.68);
   line(c,[883,y+97,u-27,y+56,u-21,y+40],milk,3.8);
   line(c,[868,y+99,900,y+73],shadow,2.9)
  }
  plate(c,[858,872,903,830,920,845,901,904,912,949,954,1002,899,983,876,1117,855,1173],s<0?grad(c,788,855,865,1041,['#c1c1cf',milk,'#f3f0e9']):grad(c,863,907,923,975,['#d8d9e1','#a4a5b2','#808191']),night,3.2);
  poly(c,[859,883,887,871,872,931,861,1096],s<0?'#ffffff':'#e4e3ed');
  line(c,[899,901,903,950,930,991,905,981,892,1011],grey,2.3);
  line(c,[870,1101,858,1156],sea,3);
  plate(c,[856,718,944,697,981,726,951,765,925,784,898,831,856,882],s<0?'#f4f5f9':'#c4c4d0');
  poly(c,[858,770,921,711,952,731,921,749,856,803],grey);
  poly(c,[857,794,922,727,941,735,898,795,856,831],milk);
  line(c,[857,804,884,778,886,762,917,735,916,724],iron,10);
  line(c,[857,804,884,778,886,762,917,735,916,724],sea,5.7);
  line(c,[856,818,905,780,912,768,931,753],grey,2.9);
  line(c,[856,847,903,802,924,787],grey,2);
  poly(c,[860,868,897,834,908,814,874,842],milk);
  plate(c,[902,729,1013,666,1021,708,947,729,978,751,1027,763,1023,795,970,764,937,743],grad(c,949,711,982,771,golden));
  line(c,[942,725,965,749,1021,780],shine,3.5);
  line(c,[950,722,979,742,1014,753],umber,2.75);
  plate(c,[856,648,995,641,1042,660,970,697,856,759],s<0?grad(c,917,647,910,728,pearl):grad(c,986,749,942,653,['#646570','#bebdca','#fffffa']));
  poly(c,[856,705,949,679,1025,657,936,700,856,755],s===1?grey:'#e7e5e4');
  poly(c,[856,701,907,677,984,656,958,675],milk);
  line(c,[886,691,925,671,942,667,957,651],grey,2.3);
  line(c,[862,708,894,697,934,686],milk,2);
  plate(c,[856,639,899,632,940,648,919,659,856,705],goldOrnament(c),shadow,3.2);
  poly(c,[856,642,882,648,916,649,860,690],shine);
  line(c,[857,686,880,660,899,655],bronze,3.7);
  line(c,[856,674,866,665,868,642],sea,5.8)
 });
 line(c,[856,711,856,752],silver,3.4);line(c,[856,880,856,1112],milk,2.5);
 gem(c,856,642,15,28,shadow);line(c,[845,643,856,668,867,643],sea,3.9);
 gl(c,856,784,100,'#51ffed',.23,.8)
}
function goldOrnament(c){return grad(c,868,629,895,676,golden)}
function shoulder(c,side,b,z,set,t){
 const warm=side===1;
 const body=warm?['#ffecb0','#cfab68','#a67f40','#684424']:['#c7bbdf','#9087b0','#68617f','#332f4d'];
 const blade=warm?'#bc9552':'#837b9d',hi=warm?'#fff1b0':'#d3c9ee',lo=warm?'#72502d':'#4a4367';
 const delta=warm?(.07-.055*b-.14*z):(.09-.25*b+.28*z);
 at(c,1092,648,delta+.29*(1-set));c.translate(-1092,-648);
 // Large, upward-curved asymmetric mantles. They connect directly to the shoulder socket.
 curved(c,[1068,575,[1140,482],[1189,441],[1224,425],[1254,461,1262,472,1298,466],[1401,443],[1425,450],[1440,439],[1560,398,1668,372],[1640,436,1575,516,1493,568],[1449,608,1427,653,1392,670],[1396,678],[1306,733],[1256,749],[1238,731],[1100,783],[1044,731]],grad(c,1477,403,1551,616,body),night,5.3);
 curved(c,[1070,728,[1177,595],[1296,622],[1400,563],[1509,491],[1564,451],[1549,489,1505,536,1457,556],[1374,648],[1269,700],[1194,727],[1099,775]],blade,null);
 curved(c,[1436,445,[1520,414,1632,375,1665,373],[1602,411,1578,450,1537,477],[1468,507],[1396,571],[1367,567]],grad(c,1547,392,1583,484,[lo,blade,hi,blade]),null);
 line(c,[1446,442,1562,402,1662,375,1636,422,1589,476],hi,2.7);
 line(c,[1579,403,1553,459,1505,505,1485,513,1462,544,1418,572],lo,3.1);
 poly(c,[1512,492,1564,464,1528,503,1476,529],lo);
 plate(c,[1112,657,1137,555,1191,446,1225,425,1265,474,1399,444,1381,473,1438,439,1415,514,1378,551,1337,563,1302,610,1268,634,1202,658,1147,679],shadow,night,4);
 curved(c,[1116,588,[1187,462],[1185,446],[1223,424],[1252,455,1254,475,1297,467],[1373,449,1404,444],[1366,494,1363,515,1325,536],[1271,549,1279,598,1261,633],[1225,646],[1205,647],[1181,594],[1151,655],[1083,657]],grad(c,1275,430,1220,619,body.slice().reverse()),night,4);
 poly(c,[1191,450,1222,429,1254,457,1298,471,1366,458,1331,484,1271,505,1183,553],hi,.18);
 line(c,[1187,448,1223,425,1259,466,1297,468,1398,444],hi,3.5);
 line(c,[1223,646,1261,633,1274,583,1290,552,1334,526],lo,2.6);
 line(c,[1418,460,1405,491,1393,509,1377,518],sea,7.4);
 line(c,[1400,461,1384,494,1366,512],sea,4.6);
 for(let j=0;j<3;j++){
  const x=1280+j*12;
  c.beginPath();c.moveTo(x,598-j*3);c.bezierCurveTo(x+29,599-j*3,x+13,558-j*3,x+35,547-j*3);c.strokeStyle=j===1?frost:sea;c.lineWidth=4.1;c.stroke()
 }
 gl(c,1307,573,72,sea,.38,.45,-.64);
 for(const [x,y] of [[1357,534],[1382,523],[1167,642],[1159,652]])gem(c,x,y,5,6,frost);
 for(let j=0;j<3;j++)line(c,[1114+j*8,610,1131+j*8,624,1147+j*8,632],sea,4.3);
 line(c,[1245,723,1332,672,1364,631,1400,601,1442,579],lo,4);
 line(c,[1266,719,1324,687,1365,644,1400,619],night,3.2);
 poly(c,[1273,733,1358,678,1404,662,1391,681,1309,730],lo,.77);
 plate(c,[1320,619,1325,609,1352,619,1374,639,1507,703,1512,716,1352,644],iron,night,3);
 line(c,[1331,617,1361,633,1402,658,1505,707],silver,2.8);
 // Vertical gold spar, slotted shoulder tab, dark pivot, and teal inlay.
 plate(c,[994,660,1012,629,1000,571,1031,522,1034,560,1046,578,1069,509,1069,564,1127,526,1096,637,1050,666],grad(c,1027,546,1084,582,body),night,4);
 line(c,[1008,566,1029,532],sea,5);line(c,[1024,548,1037,581,1056,590],hi,2.8);
 for(let i=0;i<3;i++)pin(c,1024+i*17,588-i*13,7,hi);
 plate(c,[1084,513,1135,383,1201,218,1175,374,1149,502,1127,599,1084,703,1038,819,1050,699],grad(c,1080,491,1151,510,golden),night,4);
 poly(c,[1109,491,1174,330,1201,218,1146,499,1092,635,1056,746],gradientSpar(c));
 line(c,[1058,742,1095,611,1122,507,1199,220],shine,4);
 poly(c,[1043,797,1069,672,1090,647,1066,720],umber);
 plate(c,[1083,577,1096,532,1126,507,1124,558,1106,586,1098,613],grad(c,1090,551,1116,569,golden),umber,3);
 gem(c,1109,551,14,23,shadow);gem(c,1109,549,8,12,sea);gl(c,1109,548,32,sea,.63);star(c,1109,547,9,milk,.83,.19,1.46);
 plate(c,[1098,785,1118,654,1142,604,1191,566,1187,646,1150,788,1116,801],grad(c,1119,668,1183,685,[lo,amber,shine,amber]),night,4.2);
 line(c,[1104,780,1123,654,1147,603,1186,571],lightGold,4.7);
 for(let i=0;i<6;i++){const u=1159-5.2*i,v=628+19*i;line(c,[u-6,v+4,u+5,v-1,u-1,v+11,u-8,v+15],umber,3.1)}
 pin(c,1125,775,4.1,umber);pin(c,1215,736,5.5,hi);pin(c,1201,737,3.4,hi);
 for(let j=0;j<5;j++)line(c,[1212+j*13,548-j*6,1221+j*13,544-j*6],hi,3.1,.79);
 c.restore()
}
function gradientSpar(c){return grad(c,1120,478,1161,489,[umber,amber,shine])}

// Articulated half-model: enamel over graphite rails, a floating forearm shell and jointed gold fingers.
const exoArms=(()=>{
 const ink='#171525',black='#0e0f1a',slate='#48475a',pearl='#fffdf6',grey='#a7a9b6',blue='#686087',
       purple='#393351',gold='#c29458',darkgold='#6c462c',light='#ffe1a5',teal='#74f4e5';
 function plate(c,p,k,w=2){poly(c,p,k);line(c,p.concat(p[0],p[1]),ink,w)}
 function alloy(c,y,Y){return grad(c,0,y,0,Y,['#ffedc3','#cfaa74','#977041','#583824'])}
 function enamel(c,y,Y){return grad(c,0,y,0,Y,['#fffef9','#e5e5e6','#bbbcc5','#787c8c'])}
 function rivet(c,x,y,r){
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fillStyle=ink;c.fill();
  line(c,[x-.46*r,y-.35*r,x+.45*r,y-.35*r],grey,.66*r)
 }
 function joint(c,x,y,a,r){
  at(c,x,y,a,r);c.scale(1,.82);
  for(const [k,v] of [[1,ink],[.86,slate],[.75,black],[.56,darkgold],[.45,gold],[.29,ink]]){
    c.beginPath();c.arc(0,0,k,0,2*Math.PI);c.fillStyle=v;c.fill()
  }
  ring(c,.62,light,.074,.9,-2.76,-.27);line(c,[-.24,0,.24,0],grey,.102);c.restore()
 }
 // All shells have normalized longitudinal coordinates. Short spans fold into the elbow.
 function span(c,x,y,X,Y,s,fore){
  const L=Math.hypot(X-x,Y-y);
  if(L<3)return;
  at(c,x,y,Math.atan2(Y-y,X-x));
  c.scale(L/180,s*Math.min(1,.42+L/155));
  plate(c,[-3,-13,14,-22,63,-25,107,-18,147,-19,183,-13,182,15,146,21,91,21,35,26,-7,14],slate,3);
  poly(c,[4,-13,41,-19,160,-13,181,1,152,16,113,10,69,17,5,12],black);
  for(const k of [-1,1]){
   line(c,[13,14*k,55,17*k,93,10*k,142,13*k,175,9*k],darkgold,5);
   line(c,[13,13*k,55,16*k,93,9*k,142,12*k,168,9*k],light,1.55)
  }
  if(!fore){
   plate(c,[6,-12,23,-29,73,-37,102,-34,135,-20,144,-10,121,-12,90,-22,62,-14,29,-7],enamel(c,-36,0));
   poly(c,[22,-25,74,-35,101,-32,73,-29,49,-20],pearl);
   line(c,[62,-16,81,-27,102,-29,109,-24,131,-17],slate,1.45);
   line(c,[86,-28,106,-25],grey,1.1);
   plate(c,[27,3,70,-13,106,-7,129,6,171,13,146,24,110,31,73,26,49,20],enamel(c,-8,37));
   poly(c,[34,4,72,-10,98,-6,71,-3,61,4,85,19,133,22,102,27,66,23],grey);
   line(c,[75,-7,93,3,125,10,143,19],pearl,2.1);
   plate(c,[10,-5,44,-21,78,-16,96,-4,84,8,45,12,15,6],grad(c,8,-13,78,12,[purple,blue,'#a6a0c2',purple]));
   plate(c,[8,-7,42,-15,62,-10,74,-5,58,-1,21,2],black,1.6);
   for(let i=0;i<3;i++)line(c,[21,-6+3*i,49,-11+3*i,62,-8+2*i],i===1?light:gold,1.4);
   line(c,[41,10,77,4,89,-2],grey,1.1);rivet(c,80,-1,2.7);
   plate(c,[107,-11,133,-15,160,-21,190,-11,196,8,158,16,128,11],ink);
   plate(c,[117,-5,153,-13,187,-5,186,5,150,10,135,7],alloy(c,-12,12),1.5);
   line(c,[125,-4,155,-8,183,-3],light,2.1);
   line(c,[137,3,177,2],darkgold,2.3);
   for(let i=0;i<3;i++)line(c,[143+i*5,-8,147+i*5,7],ink,1.12)
  }else{
   plate(c,[-14,9,32,12,55,3,82,1,142,9,184,11,162,24,115,32,66,39,27,38,4,29],enamel(c,6,40));
   poly(c,[9,25,34,31,70,30,111,20,159,17,112,29,65,37,29,36],grey);
   line(c,[14,22,30,26,73,24,115,11,137,11],slate,1.25);
   plate(c,[-20,-27,14,-35,52,-32,94,-17,148,-10,172,0,132,14,78,23,34,16,21,4,47,4,20,-17],enamel(c,-26,31));
   poly(c,[-16,-26,12,-32,51,-29,92,-15,59,-16,51,-10,23,-20],pearl);
   poly(c,[49,5,77,-8,117,-3,146,1,119,5,85,16,72,15],pearl);
   line(c,[26,-15,40,-14,51,-5,74,-10,95,-8,113,-3],slate,1.36);
   line(c,[32,10,63,16,84,14,150,2],grey,1.45);
   line(c,[41,3,73,-6,81,-5],grey,1.2);rivet(c,32,-20,2.1);
   plate(c,[116,19,152,18,173,5,164,-13,188,-15,181,2,189,11,168,23,154,24],alloy(c,-4,27),1.75);
   // Long violet buckler with pale edge, recessed gold pinstripe and black antenna.
   plate(c,[2,-52,48,-55,98,-48,137,-37,168,-20,177,-12,152,-12,127,-14,101,-7,67,-8,49,-24,39,-25,31,-36],grad(c,52,-56,49,-10,['#9996b3','#696488','#4f476e','#2a253f']));
   poly(c,[5,-52,43,-53,83,-47,111,-40,65,-45,43,-42],grey);
   poly(c,[65,-39,97,-33,136,-23,153,-14,130,-17,101,-11,71,-13,79,-26],blue);
   line(c,[14,-50,51,-48,97,-41,136,-31,168,-16],gold,2.8);
   line(c,[14,-51,51,-49,97,-42,136,-32,168,-17],light,1.1);
   line(c,[41,-27,67,-27,81,-18,99,-14,118,-18],grey,1.4);
   plate(c,[105,-29,88,-65,111,-34,114,-27],black,1.4);
   line(c,[90,-61,107,-33],grey,1.1);rivet(c,110,-30,2.25);
   plate(c,[69,-18,86,-27,96,-21,125,-19,150,-11,170,-1,131,2,106,-4,85,-4],enamel(c,-20,1),1.48);
   line(c,[79,-17,90,-20,106,-14,127,-13],gold,1.52)
  }
  c.restore()
 }
 function arm(c,sx,sy,ex,ey,wx,wy,side){
  const sign=side<0?-1:1,theta=Math.atan2(wy-ey,wx-ex);
  span(c,sx,sy,ex,ey,sign,false);joint(c,ex,ey,theta,24);
  span(c,ex,ey,wx,wy,sign,true);
  at(c,ex,ey,theta);c.scale(1,sign);
  plate(c,[-23,0,-8,-11,16,-12,37,-3,17,6,-3,8],black,1.6);
  plate(c,[-15,0,-7,-6,13,-7,26,-3,13,3,-8,4],alloy(c,-6,4),1.2);
  line(c,[-10,-2,12,-4,22,-2],light,1.3);rivet(c,2,0,3.4);c.restore();
  joint(c,wx,wy,theta,17)
 }
 function open(c,wx,wy,angle){
  at(c,wx,wy,angle);
  plate(c,[-11,-13,12,-22,34,-17,44,-6,39,13,21,19,-5,16],alloy(c,-22,15),2.3);
  for(let i=3;i>=0;i--){
   const y=-16+10*i,rot=[-.27,-.1,.08,.32][i];
   at(c,30,y,rot,[.96,1.06,.97,.8][i]);
   plate(c,[-3,-5,9,-7,24,-5,30,-1,27,5,9,6,-1,4],alloy(c,-6,6),1.68);
   line(c,[6,-4,22,-3,28,0],light,1.38);
   plate(c,[23,-2,29,-5,45,0,48,6,43,9,27,5],gold,1.73);
   poly(c,[28,0,41,2,45,7,28,4],darkgold);
   plate(c,[41,2,50,4,63,17,45,12,41,8],alloy(c,4,14),1.54);
   line(c,[49,6,61,15],light,1.15);rivet(c,27,0,2.94);rivet(c,45,6,2.52);
   line(c,[32,-2,39,0],teal,1.48);c.restore()
  }
  plate(c,[0,7,14,9,31,24,37,38,53,42,41,46,28,42,19,30,5,25],alloy(c,12,38),1.94);
  line(c,[15,18,28,30,33,40,43,42],light,1.37);rivet(c,31,36,3.35);
  plate(c,[-16,-9,0,-22,30,-19,43,-9,29,-6,21,12,4,11,-9,19],enamel(c,-19,15),1.94);
  poly(c,[-8,-9,4,-16,32,-13,18,-7,5,6],pearl);
  plate(c,[0,-9,15,-13,23,-6,12,2,6,1],slate,1.38);
  poly(c,[5,-8,14,-10,18,-6,11,-2],teal);c.restore()
 }
 function hold(c,wx,wy,angle,closure=1){
  at(c,wx,wy,angle);
  plate(c,[-45,-16,-26,-33,8,-34,31,-23,35,21,14,33,-27,30,-46,12],ink,2.2);
  plate(c,[-49,-15,-30,-31,-10,-27,3,-12,-6,13,-21,33,-39,27,-47,4],enamel(c,-27,28),2.26);
  poly(c,[-45,-14,-32,-26,-27,-16,-34,7,-41,8],pearl);
  line(c,[-44,-9,-36,-13,-29,-8,-28,10,-19,21],blue,1.9);
  for(let i=3;i>=0;i--){
   const y=-24+i*15.6,k=[1,4,1,-4][i];
   at(c,k+(1-closure)*(12+3*i),y-(1-closure)*(4-i)*1.9,-.068+.018*i-(1-closure)*.18);
   plate(c,[-27,-5,-16,-9,6,-9,20,-7,31,-3,32,5,21,9,7,6,-11,8,-23,5],alloy(c,-8,7),2);
   poly(c,[-22,-4,-14,-7,4,-7,12,-3,-9,-3,-17,0],light);
   line(c,[8,-8,14,-2,13,5],ink,1.9);line(c,[15,-6,23,-3,30,1],light,1.55);
   line(c,[-23,3,-15,3,1,1],darkgold,1.69);
   rivet(c,22,2,2.25);c.restore()
  }
  plate(c,[-35,-12,-27,-29,-15,-37,7,-38,23,-31,17,-21,1,-23,-10,-19,-23,-9],alloy(c,-35,-10),2.05);
  line(c,[-27,-24,-15,-33,3,-35,17,-30],light,1.92);
  line(c,[0,-36,3,-30,1,-23],ink,2);
  plate(c,[-35,-15,-24,-24,-14,-21,-22,-11,-31,-7],purple,1.4);
  line(c,[-31,-13,-25,-19,-20,-20],teal,1.5);c.restore()
 }
 return {arm,open,hold,fore(c,x,y,X,Y){span(c,x,y,X,Y,-1,true);joint(c,X,Y,Math.atan2(Y-y,X-x),17)}}
})();

// Segmented legs. The pelvis follows the torso and each ankle pivots about a planted toe.
const lower=(()=>{
 const enamel=(c,x,y,u,v)=>grad(c,x,y,u,v,['#fffefa','#f4f4ff','#c4c6d8','#818397']);
 const gun=(c,x,y,u,v)=>grad(c,x,y,u,v,['#908cac','#4e4967','#29263e','#161624']);
 const gild=(c,x,y,u,v)=>grad(c,x,y,u,v,['#fff3c1','#d8b779','#ae7843','#633b25']);
 const pl=(c,p,k,b=night,w=2.05)=>plate(c,p,k,b,w);
 const trim='#b4b6cb',white='#fffef8',steel='#74758d',ink='#242131',ebony='#12101d';
 function riv(c,x,y,r){
  for(const [f,color] of [[1,night],[.85,steel],[.72,ink],[.58,bronze],[.45,shine],[.29,iron]]){
   c.beginPath();c.arc(x,y,r*f,0,T);c.fillStyle=color;c.fill()
  }
  line(c,[x-.17*r,y+.12*r,x+.17*r,y-.12*r],lav,r*.13)
 }
 function pelvis(c){
  pl(c,[689,1090,764,1016,852,1004,959,1027,1026,1100,970,1211,856,1313,743,1211],gun(c,758,1008,941,1275),night,5.5);
  mirrors(c,side=>{
   pl(c,[856,1204,917,1088,977,1058,947,1168,856,1299],gild(c,876,1123,937,1191),night,4.6);
   poly(c,[856,1242,924,1130,941,1112,920,1181,856,1288],side<0?shine:bronze);
   line(c,[856,1278,924,1171,945,1117],shine,4.1);
   pl(c,[921,915,947,944,963,1006,988,1041,968,1105,914,1166,895,1105],gun(c,910,964,979,1114),night,4.2);
   for(let i=0;i<3;i++){
    const y=1002+i*24;
    pl(c,[902+i*6,y+42,930,y+26,949+i*7,y,964+i*7,y+14,959+i*7,y+34,916,y+61],gild(c,930,y,947,y+41),umber,2.8);
    line(c,[909+i*5,y+42,939,y+23,950+i*7,y+6],shine,2.9)
   }
  })
 }
 function thigh(c){
  // The two flared white hip fins overlap the recessed bronze hip bearing.
  pl(c,[6,129,42,86,88,113,105,158,96,237,85,332,71,379,34,338,31,269,19,230,-4,188],gun(c,12,163,82,252));
  pl(c,[2,140,19,135,40,171,27,236,13,225,1,187],gild(c,2,186,36,173));
  poly(c,[2,147,14,149,21,184,18,220,9,195],amber);
  for(let j=0;j<3;j++)line(c,[4+j*6,163+j*3,12+j*5,185,13+j*5,200],umber,1.3);
  riv(c,64,138,32);
  pl(c,[24,128,35,112,66,104,86,138,82,206,65,274,43,326,32,305,29,230,37,193],gun(c,23,145,79,175));
  pl(c,[27,240,38,222,43,277,40,328,34,340],gild(c,28,249,42,255),ink,1.5);
  pl(c,[43,151,57,128,79,139,102,207,96,281,87,333,76,352,51,330,36,292,43,201],enamel(c,55,150,116,168));
  poly(c,[43,151,58,131,72,159,63,193,51,237,46,292,39,285,45,202],white);
  poly(c,[42,294,60,260,82,197,99,225,85,260,61,304,55,324],trim);
  line(c,[45,301,59,248,68,227,69,210,79,213,84,204],steel,1.1);
  line(c,[48,297,65,269,83,226,94,215],white,1.85);
  pl(c,[44,316,61,273,100,211,93,281,81,344,74,360,54,346],ink);
  pl(c,[62,298,81,262,96,235,89,300,76,343,59,331],enamel(c,57,296,93,310),steel,1.4);
  poly(c,[66,323,79,291,89,275,86,302,76,339,63,330],white);
  line(c,[60,315,72,320,84,294],steel,1.2);
  pl(c,[77,139,89,144,99,190,94,211,86,222,75,201],gild(c,75,164,103,158));
  poly(c,[80,149,90,162,95,199,87,212,80,197],white);
  line(c,[85,152,92,172,91,196],trim,1.3);
  pl(c,[58,109,62,86,69,63,82,47,90,81,87,105,77,119],enamel(c,69,62,93,69));
  line(c,[62,102,68,80,82,52,77,78,76,94],steel,1.3);
  pin(c,71,85,2.3);
  pl(c,[56,116,82,95,107,119,122,171,145,244,127,233,110,190,94,147,76,130,60,127],enamel(c,74,110,105,142));
  poly(c,[82,99,94,110,97,123,129,202,143,241,131,230,115,185,99,150,84,130,69,123],white);
  poly(c,[97,125,107,130,142,239,132,223,113,168],amber);
  line(c,[80,104,85,120,104,131,133,218],steel,1.4);
  line(c,[84,99,102,112,110,137],milk,2);
  pin(c,99,115,3.1,shine);pin(c,89,109,1.75);
 }
 function shin(c){
  pl(c,[32,-33,62,-22,80,0,77,41,43,75,29,51,7,15],gun(c,10,-38,78,10));
  riv(c,49,0,29);
  // A pronounced raised kneecap and an ivory tapered greave with a swept outer edge.
  pl(c,[26,-31,43,-1,70,17,87,-4,102,-85,122,-114,138,-81,143,-2,163,64,147,101,134,245,124,321,106,341,85,319,76,189,39,94,21,57],enamel(c,45,70,147,88));
  curved(c,[92,-27,[96,-79,110,-103,122,-114],[147,-87,144,-17,150,24],[156,49,164,65],[144,114,132,200,134,245],[126,309],[111,319],[92,251],[94,181,82,111,67,69],[95,34,93,-3]],grad(c,78,67,148,74,['#a1a5b7','#f3f4ff','#fffef6','#e1dfeb']),steel,1.5);
  poly(c,[101,-25,108,-81,122,-107,133,-81,140,3,159,64,126,57,101,47],white);
  poly(c,[104,53,158,68,142,106,133,179,131,257,113,282,99,224],milk,.57);
  poly(c,[85,49,107,68,91,119,99,180,110,284,94,297,84,225,75,149,46,96],trim);
  line(c,[121,-104,119,-63,122,-38,120,-9],shine,2.5);
  for(let i=0;i<5;i++)line(c,[119,-87+7*i,124,-82+7*i,120,-77+7*i],bronze,1.4);
  line(c,[102,-44,104,-6,98,27,109,50],silver,1.25);
  line(c,[122,114,119,131,124,160,121,211,126,237],trim,1.05);
  line(c,[132,237,127,219,132,151,134,142,138,101],white,1.9);
  line(c,[120,135,120,156],amber,2);
  pl(c,[18,3,39,-21,46,1,73,22,82,6,94,-31,89,17,75,41,52,25,33,30],enamel(c,36,-8,63,32));
  poly(c,[35,4,46,6,73,27,80,24,75,37,51,20,39,22],white);
  pl(c,[16,33,30,19,68,47,78,89,58,71,29,67,11,55],enamel(c,19,25,48,71),steel,1.6);
  pl(c,[19,48,37,58,54,68,67,105,90,206,101,284,90,268,69,158,48,117,34,88],gild(c,41,76,65,69),ink,1.65);
  line(c,[26,58,46,78,56,112,74,163,91,246],shine,2.35);
  pl(c,[19,78,42,91,53,127,73,178,87,235,92,267,83,241,57,163,31,119],enamel(c,28,90,55,105),steel,1.6);
  line(c,[34,98,43,111,51,135],grey,1.2);
  pin(c,43,103,4.1,amber);
  pl(c,[89,268,106,252,114,279,129,261,135,282,138,323,117,351,85,330],gun(c,78,298,132,285));
  pl(c,[102,266,108,248,119,268,134,281,131,307,111,293],enamel(c,102,267,132,302));
  poly(c,[111,271,119,278,126,301,115,291],amber);
  riv(c,107,314,20)
 }
 function foot(c){
  // Faceted violet heel rudder and a separate long gold-edged toe.
  pl(c,[-22,-6,-26,-75,-40,-109,-53,-121,-62,-65,-56,23,-44,58,-21,44,-6,19],gun(c,-57,-66,-29,-73));
  poly(c,[-49,-113,-42,-98,-29,-44,-24,-7,-46,0,-54,-57],lilac);
  line(c,[-50,-111,-56,-60,-48,-15,-40,21],lav,2.3);
  line(c,[-36,-78,-35,-48,-28,-30,-29,-7],amber,2.1);
  pl(c,[-39,-31,-20,-9,-1,-5,8,18,-16,46,-32,29],grad(c,-31,-15,-13,28,violet));
  pl(c,[-15,-12,4,-24,33,3,43,38,52,87,23,79,1,61,-5,27],gun(c,-8,3,44,32));
  riv(c,3,16,20);
  pl(c,[6,-24,30,-16,49,9,45,34,51,62,67,96,85,160,100,180,82,171,39,114,16,77,26,57,29,36,22,2],enamel(c,22,70,58,50));
  poly(c,[30,60,48,71,57,88,79,156,91,174,64,141,40,97,24,78],white);
  poly(c,[24,27,35,10,43,31,41,58,30,49],night);
  line(c,[22,-6,33,4,40,17],milk,2.4);
  line(c,[34,78,42,85,53,86],steel,1.4);
  pl(c,[9,47,14,67,38,86,76,154,87,151,107,185,94,181,74,165,31,98,5,73],gild(c,54,129,61,122),umber,1.45);
  line(c,[27,85,40,100,75,158,103,182],shine,2.35);
  line(c,[52,103,78,155],white,2.8);pin(c,40,78,2.05,steel)
 }
 function neutral(c){
  mirrors(c,side=>{
   at(c,856,800,0,2.38);
   thigh(c);at(c,27,356);shin(c);at(c,107,314);foot(c);c.restore();c.restore();c.restore()
  });pelvis(c)
 }
 // Link two projected joints. Depth foreshortens each segment along its own axis.
 function link(c,from,to,side,k,len,offsetX,offsetY,draw){
  const dx=to[0]-from[0],dy=to[1]-from[1],a=-Math.atan2(dx,dy);
  at(c,from[0],from[1],a);c.scale(side*k,Math.hypot(dx,dy)/len);c.translate(-offsetX,-offsetY);
  draw(c);c.restore()
 }
 function world(c,p,f,t){
  const {x,y,s,angle}=f,C=cos(angle),S=sin(angle),z=p.drive,k=2.11*s;
  const pelvisX=x-s*S*468,pelvisY=y+s*C*468;
  const landing=1-p.set,lift=58*landing;
  for(const side of [1,-1]){
   const near=side<0;
   const hip=[pelvisX+side*(139*s)*C,pelvisY+side*(139*s)*S];
   const tx=(near?-250:334)-side*46*landing,ty=(near?514:465)-lift;
   const roll=(near?-.143:-.12)+.083*z;
   const ankle=[tx-side*k*(107*cos(roll)-185*sin(roll)),ty-k*(185*cos(roll)+107*sin(roll))];
   const dx=ankle[0]-hip[0],dy=ankle[1]-hip[1],dist=Math.hypot(dx,dy);
   // Most knee flexion goes into depth, leaving the two bevelled greaves distinct.
   const bend=(near?57:18)+(near?36:23)*z+14*landing;
   const along=.41-(near?.034:.015)*z;
   const knee=[hip[0]+dx*along+side*bend*dy/dist,hip[1]+dy*along-side*bend*dx/dist];
   at(c,tx,ty,0,1,p.set);
   gl(c,0,3,126,'#060919',.81,.16);
   gl(c,0,0,69,'#4ddbcf',.49,.13);
   ring(c,47,sea,1.75,.54,0,T,6);
   const q=p.d;if(q>0&&q<.48)ring(c,41+80*ease(q/.48),shine,2.4,1-smooth(q/.48),0,T,9+6*q);
   c.restore();
   link(c,hip,knee,side,k,214,63,142,thigh);
   at(c,ankle[0],ankle[1],side*roll);c.scale(side*k,k);foot(c);c.restore();
   // The shin's sculpted axis is inclined outwards by 58 units.
   at(c,knee[0],knee[1],-Math.atan2(ankle[0]-knee[0],ankle[1]-knee[1])+side*Math.atan2(58,314));
   c.scale(side*k,Math.hypot(ankle[0]-knee[0],ankle[1]-knee[1])/319.3);
   c.translate(-49,0);shin(c);c.restore()
  }
  at(c,x,y,angle,s);c.translate(-856,-650);pelvis(c);c.restore()
 }
 return {neutral,world}
})();

// The shoulder pivots are anchored to the collar. The moving hand stays at the blade's grip.
function frame(p){
 const z=p.drive,b=p.raise;
 return {x:p.rootX-76-11*z,y:p.rootY+73-17*z,angle:p.tilt*.78,s:.444+.031*p.set+.004*z}
}
function draw(c,t,p,n){
 if(p.alpha<=0)return;
 const z=p.drive,b=p.raise,{x,y,s,angle}=frame(p),C=cos(angle),S=sin(angle);
 const socket=(a,h)=>[x+s*(a*C-h*S),y+s*(a*S+h*C)];
 at(c,0,0,0,1,p.alpha);
 gl(c,x,y-50,497,'#5167ce',.44,.77);gl(c,x,-45,368,'#448ad2',.47,.23);
 lower.world(c,p,{x,y,s,angle},t);
 const exL=-282-45*b+43*z,eyL=-149-126*b+127*z,
       exR=279+24*b+57*z,eyR=-148-11*b-58*z,
       wx=398+52*b+36*z,wy=-121-55*b-141*z;
 exoArms.arm(c,...socket(308,70),exR,eyR,wx,wy,1);
 exoArms.open(c,wx,wy,.59-.27*b-.55*z);
 exoArms.arm(c,...socket(-308,70),exL,eyL,p.gripX,p.gripY,-1);
 at(c,x,y,angle,s);c.translate(-856,-650);
 breast(c);
 mirrors(c,side=>shoulder(c,side,b,z,p.set,t));
 helm(c,z,t);c.restore();
 exoArms.fore(c,exL,eyL,p.gripX,p.gripY);
 c.restore()
}
function hand(c,t,p){
 if(p.alpha<=0)return;at(c,0,0,0,1,p.alpha);
 exoArms.hold(c,p.gripX,p.gripY,p.rotation);c.restore()
}
return {draw,hand,frame,lower,helm,breast,shoulder,exoArms}
})();

const navy='#10172e',deep='#080e20',iron='#283354',slvr='#869aca',frost='#dcf5ff',brass='#bc713a',honey='#ffb752';
function grad(c,x0,y0,x1,y1,stops){
 const g=c.createLinearGradient(x0,y0,x1,y1);
 stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g
}
function relief(c,p,col,edge=deep,w=3.2){
 poly(c,p,col);line(c,p.concat(p.slice(0,2)),edge,w)
}
function twin(c,fn){for(const s of [-1,1]){c.save();c.scale(s,1);fn(s);c.restore()}}
function sigil(c,t,n){
 const k=sat(t/2),d=t-2,p=ease(t/.29),f=p*(1-smooth((d-.12)/.63)),power=n/4;
 if(f<=0)return;
 at(c,0,0,0,1,f);
 const fill=c.createRadialGradient(0,0,0,0,0,640);
 fill.addColorStop(0,'#295eb541');fill.addColorStop(.5,'#20367c22');fill.addColorStop(.92,'#2d62be32');fill.addColorStop(1,'#32dcff4c');
 c.beginPath();c.arc(0,0,640,0,T);c.fillStyle=fill;c.fill();
 ring(c,640,deep,9,.75);ring(c,640,mint,3.7,.95);ring(c,628,cyan,1.9,.72);
 ring(c,634,gold,6,1,-PI/2,-PI/2+k*T);
 for(let j=0;j<60;j++){
  at(c,0,0,j*T/60);
  if(j%5===0){
   poly(c,[619,-12,608,0,619,12,583,0],j%15?mint:gold,.92);
   gem(c,633,0,11,6,gold);
   line(c,[575,0,535,0],mint,1.5,.51)
  }else line(c,[623,0,615,0],frost,1.7,.8);
  c.restore()
 }
 for(let i=0;i<4;i++){
  const on=i<n;
  at(c,0,0,PI/4+PI*i/2);
  gem(c,590,0,26,17,deep);gem(c,590,0,23,14,on?gold:slvr);gem(c,590,0,18,10,on?rose:navy);
  if(on){gl(c,590,0,52,rose,.67);star(c,590,0,13,snow,.94,.25,1.22)}
  ring(c,554,gold,1.63,.59,-.23,.23);c.restore()
 }
 for(let i=0;i<6;i++){
  at(c,0,0,i*T/6+t*.18);
  ring(c,414+12*sin(t*2),mint,1.7,.35,.03,.51);
  ring(c,426+12*sin(t*2),mint,1.1,.48,.21,.58);
  star(c,414+12*sin(t*2),4,9,mint,.9,t,1.4);c.restore()
 }
 if(t<2){
  const pull=1-smooth((t-1.58)/.4);
  at(c,0,0,0,1,pull);
  // Six streams spiral in and gather under the floating blade.
  for(let i=0;i<6;i++){
   let a=i*PI/3+t*.87;at(c,0,0,a);
   const r=414-230*smooth((t-.16)/1.39);
   const col=i%2?mint:pink;
   c.beginPath();c.moveTo(68,33);c.bezierCurveTo(132,140,r+48,94,r+84,-3);
   c.bezierCurveTo(r+16,80,157,104,68,33);c.closePath();c.fillStyle=col+'74';c.fill();
   const len=39+42*(1-k);at(c,r+83,-4,-1.2);gl(c,0,0,70,col,.54,.65);
   poly(c,[-len,0,-19,-12,18,-9,len,0,0,12],col,.86);
   poly(c,[-len*.71,1,-24,-6,len,-1,0,4],snow,.96);
   star(c,len,0,14,snow,.94,.3,1.55);c.restore();c.restore()
  }
  for(let i=0;i<50;i++){
   const q=(hash(i+31)+t*(.64+.4*hash(i)))%1,r=561-491*q,b=i*2.4+q*.75;
   at(c,cos(b)*r,sin(b)*r,b-.33,1,sin(PI*q));
   gem(c,0,0,6+25*hash(i+37),1.8+hash(i)*1.5,palette[i%6]);c.restore()
  }
  c.restore()
 }
 gl(c,0,0,243,blue,.50+.23*k,.66);halo(c,-t*3.2,142+15*(1-k),mint,.8);
 if(d<0){const r=539-472*ease(k);ring(c,r,cyan,2.4,.48);ring(c,r-5,mint,1.4,.62)}
 c.restore()
}
// The thin illuminated blade retains its original grip anchor and ground contact.
// Slightly concave bevels. At the low camera angle the forward third is much nearer
// the viewer than the guard. The same control points drive the moving reflections.
function bladeBreadth(h,f){
 const end=21.8+25*f,heel=29+6*f;
 if(h<76)return end*Math.max(0,h/76);
 if(h<132)return end+(2.5+1.5*f)*(h-76)/56;
 if(h<343)return end+2.5+1.5*f+(heel-end-2.5-1.5*f)*(h-132)/211;
 return heel
}
function crystalEdge(c,t,p,edge,bevel,outline,heat){
 const f=p.lens??.095, w=h=>bladeBreadth(h,f), tooled=grad(c,0,-396,0,-8,['#64432a','#fbd683','#ae6936','#fff1bb','#b26626','#fff2bc']);
 const body=[0,0,-w(76),-76,-w(132),-132,-w(343),-343,-w(360),-382,-22,-411,22,-411,w(360),-382,w(343),-343,w(132),-132,w(76),-76];
 relief(c,body,tooled,outline,2.7);

 const tint=grad(c,0,-389,0,-31,['#0d1733','#175880','#0da9bd','#66ebdc','#d7ffdd']);

 twin(c,side=>{
  const dark=side<0;
  const face=grad(c,0,-392,0,-4,dark?['#77472e','#d8964c','#75432a','#cf853b','#fff0be']:['#ffe7a7','#b77937','#fff5c4','#f3bb6d','#ffedb2']);
  poly(c,[0,0,w(76),-76,w(132),-132,w(343),-343,w(343),-377,19,-407,0,-391],face);
  poly(c,[0,0,w(76)*.89,-77,w(132)*.88,-132,w(343)*.83,-353,w(343)*.98,-374,w(343)*.94,-341,w(132)*.94,-130,w(76)*.96,-76],dark?'#633224':'#fffbed');
  poly(c,[0,-16,w(76)*.83,-79,w(132)*.83,-132,w(343)*.73,-344,w(343)*.79,-359,w(132)*.9,-131,w(76)*.9,-76],dark?'#fff3b9':'#975124');
  poly(c,[0,-15,w(76)*.65,-85,w(132)*.76,-134,w(343)*.71,-341,w(343)*.4,-383,0,-400],dark?'#ffe3a2':'#fef2be');
  poly(c,[0,-28,w(76)*.63,-89,w(132)*.69,-133,w(343)*.61,-340,w(343)*.47,-361,0,-393],grad(c,0,-400,0,-36,['#27203c','#563422','#bd8038','#743820']));
  line(c,[0,0,w(76),-76,w(132),-132,w(343),-343,w(343),-382],dark?'#ffd88d':'#fffbe6',1.55);
  line(c,[0,-32,w(76)*.57,-89,w(132)*.65,-130,w(343)*.60,-341],'#ffdc9e',.77);
  for(let j=0;j<3;j++){
   let h=267+j*11,x=w(h);
   line(c,[x*.64,-h+4,x*.79,-h,x*.88,-h-8],dark?'#6c432d':'#c58740',1.22,.88)
  }
 });
 // A recessed luminous channel set within the gold rim. Keep its facets visible at peak charge.
 const channel=[0,-43,-w(76)*.43,-88,-w(132)*.51,-133,-w(343)*.48,-331,-12,-360,0,-391,12,-360,w(343)*.48,-331,w(132)*.51,-133,w(76)*.43,-88];
 relief(c,channel,tint,'#443133',1.39);
 c.save();path(c,channel);c.closePath();c.clip();
 twin(c,side=>{
  poly(c,[0,-46,w(76)*.35,-96,w(132)*.39,-133,w(343)*.26,-336,0,-370],side<0?'#85fff8':'#209aba',.89);
  poly(c,[0,-53,w(76)*.23,-126,w(343)*.16,-308,0,-365],side<0?'#ebffff':'#6dffef',.94);
  line(c,[w(76)*.35,-88,w(132)*.46,-132,w(343)*.43,-322,w(343)*.15,-356],'#befcff',1.53,.72)
 });
 const pass=1-smooth((t-1.47)/.50);
 gl(c,0,-74-255*pass,52,'#f2ffeb',.31+.33*heat,.92);
 for(let j=0;j<11;j++){
  const h=57+((t*276+hash(j+114)*310)%310);
  const x=(hash(83+j)-.5)*w(h)*.83;
  line(c,[x,-h,x,-h-10-hash(57+j)*38],snow,.43+.87*hash(256+j),.75)
 }
 c.restore();
 twin(c,side=>{
  poly(c,[0,-371,w(343)*.61,-349,w(343)*.42,-376,11,-398,0,-405],side<0?'#ad7236':'#ffedac');
  poly(c,[0,-334,11,-362,7,-379,0,-390],side<0?'#034967':'#0c899b');
  line(c,[0,-338,9,-364,6,-379],mint,1.6);
  line(c,[0,-36,w(76)*.19,-62,w(76)*.4,-83],gold,.9,.96)
 });
 gl(c,0,-195,15+f*8,'#36fbef',.41*heat,6.4);
 gem(c,0,-357,3.8,11,'#d5fff5',.87);
}

function greatsword(c,t,p,n){
 if(p.appear<=0||p.fade<=0)return;
 const d=p.d,k=smooth((t-.66)/.87),flash=d<0?0:1-smooth(d/.44),heat=.40+.55*k+.05*n/4;
 at(c,0,0,0,1,p.appear*p.fade);
 if(d>=0){c.beginPath();c.rect(-1050,-1400,2100,1401);c.clip()}
 c.translate(p.tipX,p.tipY);c.rotate(p.rotation);c.scale(p.scale,p.scale);
 const outline='#151327',bronze='#926139',rim='#efc57b',pale='#fff2ca',tide='#54f8ef';
 const edge=grad(c,-25,-200,26,-205,['#976233','#edd296','#fff5d7','#d8b475','#815532']),
       bevel=grad(c,0,-403,0,0,['#946539','#f3ce88','#fff1cb','#b4834e','#ffe2a9']),
       violet=grad(c,-43,-415,40,-430,['#302945','#827ca7','#4d456c','#242137','#70658c']);
 gl(c,0,-201,49,'#64efe5',.25*heat,4.3);
 // The hand occupies y=-489. Width and position of the grip stay independent of the blade.
 at(c,0,-489);c.scale(.85*Math.min(1,1.27/p.scale),Math.min(1,1.28/p.scale));c.translate(0,489);
 relief(c,[-18,-407,-15,-516,-24,-543,-16,-562,0,-577,16,-562,24,-543,15,-516,18,-407],edge,deep,4.5);
 poly(c,[-11,-454,-12,-528,0,-533,12,-528,11,-454],'#1d1924');
 for(let i=0;i<6;i++)line(c,[-12,-465-i*10,11,-471-i*10],rim,2.4);
 poly(c,[-21,-544,0,-568,20,-544,0,-550],pale);c.restore();
 crystalEdge(c,t,p,edge,bevel,outline,heat);
 at(c,0,-435);c.scale(.93,.92);c.translate(0,435);
 // Split violet guard. The points sweep towards the blade, leaving open space on either side.
 twin(c,side=>{
  relief(c,[0,-456,21,-471,41,-461,54,-444,74,-408,85,-360,60,-389,52,-405,44,-429,26,-435,15,-411,0,-396],violet,outline,3.9);
  poly(c,[55,-436,72,-404,82,-365,63,-394,51,-423],bevel);
  poly(c,[57,-412,83,-363,66,-382,49,-418,45,-438,32,-453],pale);
  poly(c,[5,-454,23,-466,42,-454,51,-440,28,-450,12,-423],side<0?'#9895b8':'#504863');
  line(c,[25,-444,41,-439,52,-421],rim,2.1);
  line(c,[11,-452,25,-462,43,-454],'#e2dcff',1.75);
  poly(c,[3,-433,20,-452,26,-437,23,-408,34,-383,15,-393],violet);
 });
 relief(c,[0,-468,-19,-439,-12,-404,0,-372,12,-404,19,-439],violet,outline,2.7);
 line(c,[-13,-434,0,-446,13,-434],rim,2.7);
 line(c,[0,-390,0,-423],pale,2.2);
 gem(c,0,-432,6,12,tide);gl(c,0,-432,20,tide,.72);c.restore();
 if(d<0){
  const v=smooth((t-1.56)/.36);
  for(let i=0;i<15;i++){let x=(hash(i+12)-.5)*176,f=hash(i+199),y=-46-375*((t*2.6+f)%1);
   line(c,[x,y,x,y-65-120*f],i%3?mint:gold,1.3+f*2,v*.69)}
  gl(c,0,-9,72,'#ffc780',.57,.21);star(c,0,0,12,snow,.91,.1,1.64)
 }else gl(c,0,-46,81,'#fff3cd',flash,.85);
 c.restore()
}
// A ground-plane shatter with branching seams. All crests stop at the 10-cell rim.
function impactFloor(c,d,n){
 if(d<0||d>2.29)return;
 const strength=.65+.0875*n,unfold=ease(d/.40),f=1-smooth((d-.57)/1.52);
 at(c,0,0,0,1,f);
 gl(c,0,0,260,amber,.67*strength,.56);gl(c,0,0,481,'#ff784c',.47*strength,.28);
 for(let j=0;j<16;j++){
  const angle=(j+.27*hash(j+39))*T/16,sz=(j%2===0?550:375)*(.69+.30*hash(j+119));
  const len=sz*ease((d-hash(j+81)*.073)/.32);if(len<=1)continue;
  at(c,0,0,angle,1,.63+.34*hash(j));
  let points=[14,0],fork=[],left=[],right=[];
  for(let m=1;m<=7;m++){
   const x=sz*m/7,dy=(hash(j*12+m+5)-.5)*(.52+m*.072)*99;
   const last=points.length-1,xx=Math.min(x,len),y=points[last]+(dy-points[last])*sat((len-points[last-1])/(x-points[last-1]));
   points.push(xx,y);
   const w=1.6+(8-m)*2.6;left.push(xx,y-w*.75);right.unshift(xx,y+w*.8);
   if(m===3||m===5){const dir=m===3?1:-1,dx=Math.min(93,(len-xx)*.55),h=dx*dir;fork.push([xx,y,xx+.25*dx,y-.57*h,xx+.68*dx,y-.61*h,xx+dx,y-1.07*h])}
   if(xx>=len)break
  }
  poly(c,[9,0,...left,...right],deep,.79);
  line(c,points,deep,8,.9);line(c,points,j%3?amber:pink,3.7,.94);line(c,points,snow,1.21,.91);
  for(const pts of fork){line(c,pts,deep,4.3);line(c,pts,j%3?gold:mint,1.7,.95)}
  c.restore()
 }
 const wave=ease(d/.56),R=17+623*wave,wet=1-smooth((d-.09)/.63);
 if(wet>0){
  at(c,0,0,0,1,wet);
  const w=c.createRadialGradient(0,0,0,0,0,R);w.addColorStop(0,'#ffda8300');w.addColorStop(.55,'#ffbc550b');w.addColorStop(.87,'#ff8e4d48');w.addColorStop(.97,'#ffd18882');w.addColorStop(1,'#fffac415');
  c.fillStyle=w;c.beginPath();c.arc(0,0,R,0,T);c.fill();
  ring(c,R,gold,6.4,1);ring(c,R*.97,snow,2.8,.89);ring(c,R*.88,pink,2.1,.74);
  for(let j=0;j<12;j++){
   at(c,0,0,j*T/12+.11*wave);
   band(c,R,.03,.46,10+34*hash(j),j%2?gold:mint,.88,-14);
   ring(c,R*.95,amber,3.3,.88,.03,.36);c.restore()
  }
  c.restore()
 }
 if(d>.08){
  const v=ease((d-.08)/.62),r=v*600;
  ring(c,r,cyan,2,(1-v)*.93);ring(c,r*.77,mint,2.9,(1-v)*.88)
 }
 at(c,0,0,0,1,unfold);
 ring(c,146,amber,4,.81,0,T,39);ring(c,128,deep,13,.81,0,T,32);
 ring(c,125,gold,3.1,.83,0,T,32);
 for(let j=0;j<17;j++){
  const a=(j+.17*hash(j))*T/17,x=98*cos(a),y=27*sin(a),z=12+hash(j+9)*19;
  at(c,x,y,a+.67,.55+hash(j+1)*.62);
  relief(c,[-z,0,-z*.18,-z*.74,z,-4,z*.65,z*.58,-8,z*.72],iron,deep,3);
  poly(c,[-z,0,-z*.18,-z*.74,z,-4,0,-1],slvr);line(c,[-z,0,0,-1,z,-4],amber,1.9,.86);c.restore()
 }
 c.restore();c.restore()
}
// A short fan of molten fragments on the ground, clear of the helmet and wrist.
function eruption(c,d,n){
 if(d<0||d>.68)return;
 const f=(1-smooth((d-.13)/.55))*(.68+.08*n);
 at(c,0,2,0,1,f);
 gl(c,0,0,328,'#ff8543',.84,.32);
 twin(c,s=>{
  for(let j=0;j<7;j++){
   const u=sat((d-hash(j+41*s)*.052)/(.35+.25*hash(j+112*s)));
   if(!u||u>=1)continue;
   const arc=4*u*(1-u),l=(92+hash(33*j+s)*205)*ease(u),x=22+l;
   const y=-(42+112*hash(j+62*s))*arc+16*sin(j),w=6+16*(1-u);
   poly(c,[x*.42,6,x*.82,y*.39-w,x,y,x*.88,y*.34,x*.78,w*.39],j%2?'#ff9242':honey,.86*(1-u));
   poly(c,[x*.46,5,x*.82,y*.38-w*.45,x,y,x*.77,y*.20],gold,.96*(1-u));
   line(c,[x*.5,3,x*.84,y*.51,x,y],snow,2,(1-u)*.91);
   gem(c,x,y,2.6,7,gold,arc)
  }
 });
 c.restore()
}
function debris(c,t,n){
 const d=t-2;if(d<0||d>2.34)return;
 const heat=1-smooth(d/.32),rise=ease(d/.27);
 const gain=.68+.08*n;
 if(d<.77){
  at(c,0,0,0,1,(1-smooth((d-.11)/.64))*gain);
  for(let i=0;i<16;i++){
   const angle=i*T/16+.113,dist=100+rise*(188+155*hash(i+9));
   at(c,0,0,angle);
   const start=54+rise*137,len=dist-start;
   poly(c,[start,0,start+.34*len,-12*heat-4,dist,0,start+17,7*heat+3],i%3?gold:mint,.84);
   line(c,[start,0,dist,0],snow,2.6,.84);c.restore()
  }
  c.restore()
 }
 if(heat>0){
  gl(c,0,0,620,honey,heat,.104);gl(c,0,0,355,snow,.78*heat,.068);
  gl(c,0,0,223,cyan,.73*heat,.44);
  star(c,0,0,145*heat,snow,.92,.034,1.50);
  star(c,0,0,347*heat,gold,.9,-.053,.13)
 }
 for(let i=0;i<34+6*n;i++){
  const start=.124*hash(i+435),u=sat((d-start)/(.48+.68*hash(i+126)));
  if(u<=0||u>=1)continue;
  const angle=i*2.4+hash(i)*.53,speed=148+hash(i+113)*394,r=speed*(1-(1-u)**2.3);
  const x=cos(angle)*r,y=sin(angle)*r*.69-(126+hash(i+49)*183)*4*u*(1-u);
  const size=(4+hash(i+6)*13)*gain;
  at(c,x,y,angle+u*(i%2?5:-3),size*(1-.38*u),1-smooth((u-.52)/.49));
  if(i%3===0){
   relief(c,[-.96,.17,-.6,-.58,.62,-.9,1,.25,-.03,.9],iron,deep,.23);
   poly(c,[-.96,.17,-.6,-.58,.62,-.9,.11,-.05],slvr);
   line(c,[-.96,.17,.11,-.05,1,.25],gold,.17)
  }else if(i%3===1)gem(c,0,0,1.8,.41,i%2?gold:mint);
  else star(c,0,0,1.05,i%2?pink:snow,1,0,1.47);
  c.restore()
 }
 for(let j=0;j<40;j++){
  const u=sat((d-.14-hash(j)*.68)/1.44);
  if(!u||u>=1)continue;
  const x=(hash(j+15)-.5)*916+sin(u*4+j)*38,y=(hash(j+70)-.5)*361-u*(192+153*hash(j+9));
  const f=sin(PI*u);
  if(j%3)star(c,x,y,4+hash(j+17)*7,j%2?gold:mint,.98*f,u*.72,1.46);
  else gem(c,x,y,2.2,7,amber,f)
 }
}
// Fade the assembled plates as a single silhouette so covered joints stay occluded.
const summonBuffers=new WeakMap();
function summon(c,A,t,p,n){
 if(p.alpha<=0)return;
 function body(g,q){
  titanArt.draw(g,t,q,n);greatsword(g,t,q,n);titanArt.hand(g,t,q)
 }
 if(p.alpha===1||!A||typeof A.create!=='function'){body(c,p);return}
 let sheet=summonBuffers.get(A);
 if(!sheet){sheet=A.create(600,578);summonBuffers.set(A,sheet)}
 const g=sheet.getContext('2d');
 g.clearRect(0,0,sheet.width,sheet.height);g.save();g.lineCap=g.lineJoin='round';
 g.translate(sheet.width/2,sheet.height/2);g.scale(sheet.width/1600,sheet.height/1540);
 body(g,{...p,alpha:1,fade:1});g.restore();
 at(c,0,0,0,1,p.alpha);c.drawImage(sheet,-800,-790,1600,1540);c.restore()
}
function finish(c,A,t,L,n){
 const p=bladePose(t),d=p.d;
 if(L===1){
  const bloom=smooth(t/.49)*(1-smooth((d-.35)/1.13));
  at(c,0,0,0,1-.12*bloom);
  mech(c,A,t,.34+.66*bloom);c.restore();return
 }
 if(t<0||t>=4.34)return;
 if(L===0){
  sigil(c,t,n);impactFloor(c,d,n);
  summon(c,A,t,p,n);eruption(c,d,n)
 }else{
  if(d<0){
   const a=smooth((t-.47)/.47)*(1-smooth((t-1.70)/.3));
   at(c,p.tipX,p.tipY,0,1,a);
   const r=88+18*sin(t*7);
   ring(c,r,mint,2.9,.94,0,T,18);ring(c,r*1.15,gold,1.65,.75,0,T,23);
   c.restore()
  }else debris(c,t,n)
 }
}

// The pilot charges at the cast origin; the summoned titan lands at the arena centre.
function finishCharge(c,A,t,L){
 if(L===1){finish(c,A,t,1);return}
 if(t<0||t>=2)return;
 const progress=sat(t/2),pulse=.65+.2*cos(t*PI*4);
 if(L===0){
  gl(c,0,0,108,mint,.4*pulse);
  ring(c,68,cyan,1.6,.66);
  ring(c,68,gold,3,.95,-PI/2,-PI/2+T*progress);
 }else{
  for(let i=0;i<6;i++){
   const u=(t*1.2+i/6)%1,angle=i*T/6+progress*.6;
   const r=24+86*(1-u),a=sin(PI*u);
   line(c,[(r+13)*cos(angle),(r+13)*sin(angle),r*cos(angle),r*sin(angle)],i%2?pink:mint,2.2,a);
   star(c,r*cos(angle),r*sin(angle),3.3,a>.6?snow:mint,a,angle);
  }
 }
}

function arcWall(c,{x,y,angle,radius,age,delay},layer){
 const elapsed=age-delay;
 if(radius<=0||age<0||elapsed>=.55)return;
 const progress=sat(age/delay),opacity=1-smooth((elapsed-.16)/.39);
 const start=angle-PI/2,end=angle+PI/2;
 c.save();c.translate(x,y);c.scale(radius/320,radius/320);
 c.lineJoin=c.lineCap='round';
 if(layer==='back'){
  // Both rails straddle the exact edge of the melee fan.
  ring(c,320,ink,9,opacity*.78,start,end);
  ring(c,320,mint,2.9,opacity*(.55+.4*progress),start,end);
  ring(c,315,blue,2,opacity*.75,start,end);
  ring(c,320,snow,4,opacity,start,start+PI*progress);
  for(let i=0;i<=16;i++){
   const a=start+i*PI/16,r=i%4===0?303:313;
   line(c,[r*cos(a),r*sin(a),320*cos(a),320*sin(a)],i%4===0?gold:mint,1.9,opacity*.92);
  }
 }else if(elapsed>=0){
  const height=64*ease((elapsed+.013)/.14),panels=16;
  const fill=c.createLinearGradient(0,-height,0,height);
  fill.addColorStop(0,'#9ffdfd69');fill.addColorStop(.55,'#6998ff59');fill.addColorStop(1,'#cf9cff66');
  for(let i=0;i<panels;i++){
   const a=start+i*PI/panels,b=start+(i+1)*PI/panels;
   const x1=320*cos(a),y1=320*sin(a),x2=320*cos(b),y2=320*sin(b);
   poly(c,[x1,y1,x2,y2,x2,y2-height,x1,y1-height],fill,.94*opacity);
   line(c,[x1,y1,x1,y1-height,x2,y2-height],i%4===0?gold:mint,2.2,opacity);
   line(c,[x1,y1,x2,y2-height],snow,1.3,opacity*.44);
   if(i%4===0)star(c,x1,y1-height,4+4*opacity,snow,opacity,0,1.45);
   if(i===panels-1)line(c,[x2,y2,x2,y2-height],mint,2.2,opacity);
  }
 }
 c.restore()
}

function centralSword(c,art,attack,layer){
 // Re-time the original raised-sword animation so its ground contact is still exact.
 const {x,y,age,delay,radius,tier}=attack;
 const t=age<delay?2*age/delay:2+(age-delay);
 if(t>=4.34)return;
 at(c,x,y,0,radius/640);c.lineJoin=c.lineCap='round';
 if(layer==='back'&&t<.29)ring(c,640,mint,3.7,.95*(1-ease(t/.29)));
 finish(c,art,t,layer==='back'?0:2,tier);
 c.restore()
}
function draw(c,A,o){
 const {kind,x=0,y=0,unit=64,t=0,angle=0,layer='all'}=o,n=Math.max(0,Math.min(4,Math.round(o.tier??4)));
 const render={thrust,attune,rebirth,brake,slash,wings,finish:finishCharge}[kind];if(!render)return;
 at(c,x,y,angle,unit/64);c.lineJoin='round';c.lineCap='round';
 for(let i=0;i<3;i++)if(layer==='all'||layer===['back','actor','front'][i]){c.save();render(c,A,t,i,n,o);c.restore()}
 c.restore()
}
function hit(c,{x=0,y=0,t=0,unit=64}){contact(c,x,y,t,unit/64)}
// The game draws the portrait at the fighter’s current position and keeps the strike at its gameplay origin.
function weapon(c,A,kind,t){
 if(kind==='thrust')thrust(c,A,t,1);
 if(kind==='slash')slash(c,A,t,1)
}
// 人形二段：160 个局部单位对应 2.5 格。唯一的时钟来自实际对局。
function lightSword(c,{x,y,age,delay,radius},layer){
 const p=sat(age/delay),after=age-delay,k=sat(after/.46);
 const fade=1-smooth(k),charge=ease(p*3.5),pulse=sin(PI*p),end=sat((p-.68)/.32);
 const unit=radius/160;
 if(k>=1||unit<=0)return;
 at(c,x,y,0,unit);c.lineCap='round';c.lineJoin='round';
 if(layer==='back'){
  // Fixed outer edge. The inner arc fills up to the instant the blade hits.
  const rim=c.createRadialGradient(0,0,4,0,0,160);
  rim.addColorStop(0,'#ffe3a522');rim.addColorStop(.49,'#ff6ca70a');
  rim.addColorStop(.89,'#ff6ca72e');rim.addColorStop(1,'#ffbc7657');
  at(c,0,0,0,1,fade);c.fillStyle=rim;c.beginPath();c.arc(0,0,160,0,T);c.fill();
  ring(c,160,'#662644',6,.65);ring(c,160,pink,3.4,.98);ring(c,159,snow,1.4,.98);
  ring(c,149,gold,1.2,.44);ring(c,150,amber,5,.84,-PI/2,-PI/2+T*p);
  ring(c,150,snow,1.75,1,-PI/2,-PI/2+T*p);
  const a=-PI/2+T*p;
  gl(c,150*cos(a),150*sin(a),22,rose,.97);
  star(c,150*cos(a),150*sin(a),13,snow,1,a,1.5);
  for(let i=0;i<8;i++){
   at(c,0,0,i*PI/4+.11*p);
   const big=i%2===0;
   ring(c,139,big?pink:gold,1.65,.88,-.18,.18);
   poly(c,[152,0,139,-6,123,0,139,6],big?rose:amber,.8);
   gem(c,139,0,big?10:6,3,snow);
   if(big)star(c,160,0,14+3*pulse,snow,.96,0,1.3);
   for(const s of [-1,1])line(c,[128,s*4,135,s*12,133,s*23],gold,1.7,.85);
   c.restore();
  }
  at(c,0,0,-p*.75,1,charge);
  for(let j=0;j<4;j++){ring(c,34+62*(1-p),mint,1.9,.75,.12,.88);c.rotate(PI/2)}
  c.restore();gl(c,0,0,93,rose,.5+.3*p);star(c,0,0,21+12*p,gold,.99,0,1.17);
  for(let j=0;j<14;j++){
   const v=(p*.91+hash(75+j))%1,r=131-90*v,theta=hash(96+j)*T+p*.6;
   star(c,r*cos(theta),r*sin(theta),2+5*hash(133+j),j%3?gold:mint,sin(v*PI),.18,1.55);
  }
  c.restore();
  if(after>=0){
   const b=ease(after/.24),f=1-smooth(after/.33);
   gl(c,0,0,182,rose,.65*f);gl(c,0,0,151,gold,.92*f);
   ring(c,20+b*139,snow,3+9*(1-b),f);ring(c,18+b*132,rose,5,f*.96);
   for(let i=0;i<12;i++){
    at(c,0,0,i*T/12+.1,1,f);
    const r=24+b*(101+31*hash(i+100));
    poly(c,[r-69*(1-b),-1,r-16,-5,r,0,r-16,5,r-69*(1-b),1],i%3?gold:mint,.93);
    star(c,r,0,8,snow,1,0,1.3);c.restore()
   }
  }
 }else{
  // The point remains directly above the mark. The hilt carries the pilot's wing motif.
  const onset=smooth((p-.09)/.24),fall=end*end*(1.45-.45*end);
  // Compress the drop near the upper border without moving the damage centre.
  const room=Math.max(0,(y-5)/unit);
  const bladeScale=Math.min(1,Math.max(.35,room/246));
  const lift=Math.min(109+14*(1-p)+5*sin(PI*p),Math.max(0,room-173*bladeScale));
  const tip=-(1-fall)*lift+10*sin(PI*sat(after/.135));
  const alpha=onset*(1-smooth((after-.105)/.24));
  if(alpha>0){
   const flicker=1+.046*sin(PI*6*p),w=.91+.09*charge;
   at(c,0,tip,0,w*bladeScale,alpha);
   gl(c,0,-84,74,rose,.68,1.89);gl(c,0,-57,39,amber,.66,2.2);
   if(end>0&&after<.12){
    for(let i=-2;i<=2;i++){
     const len=169+69*hash(i+5)+80*end;
     line(c,[i*13,-22-abs(i)*37,i*13,-len],i===0?snow:(i%2?pink:gold),i?2:4,.55*end*(1-sat(after/.12)));
    }
   }
   // Slim pearlescent edge, gold spine, prismatic hollow guard.
   poly(c,[0,1,-13,-82,-8,-109,0,-123,8,-109,13,-82],'#97355d');
   poly(c,[0,0,-10.5,-83,-6,-110,0,-117,6,-110,10.5,-83],snow);
   poly(c,[0,-5,-1,-109,-8,-83],pink);
   poly(c,[0,-10,1,-109,8,-83],mint);
   poly(c,[0,-8,-2.2,-73,0,-100,2.2,-73],gold);
   line(c,[0,-1,0,-103],snow,2.25);
   line(c,[0,-109,0,-151],'#913861',9);line(c,[0,-111,0,-151],gold,5);
   for(let j=0;j<3;j++)line(c,[-3,-127-6*j,3,-130-6*j],rose,2.5);
   gem(c,0,-157,7,12,amber);gem(c,0,-157,4,8,snow);
   for(const side of [-1,1]){
    at(c);c.scale(side,1);
    const y0=-131-5*sin(PI*p);
    poly(c,[0,-105,15,-117,50,y0,34,-110,16,-102,3,-99],'#8b305e');
    poly(c,[2,-106,17,-116,49,y0,33,-112,16,-105,4,-102],gold);
    poly(c,[10,-109,45,y0+3,32,-115],snow);
    poly(c,[13,-102,31,-108,22,-98,7,-96],pink);
    poly(c,[18,-121,28,-137,44,-144,32,-129],mint,.97);
    line(c,[18,-121,32,-133,44,-144],snow,1.6);
    c.restore()
   }
   gem(c,0,-108,15,21,'#ba477b');gem(c,0,-108,12,18,gold);
   gem(c,0,-108,8,12,rose);gem(c,0,-108,4,8,snow);
   star(c,0,-108,16*flicker,snow,.97,0,.75);
   star(c,0,-2,11+8*end,snow,1,0,1.65);c.restore();
  }
  if(after>=0){
   const f=(1-sat(after/.22))**2;
   at(c);c.globalCompositeOperation='lighter';
   gl(c,0,0,178,rose,.81*f,.125);gl(c,0,-61,65,amber,.94*f,2.6);
   star(c,0,0,104*f,gold,.84,0,1.41);star(c,0,0,86*f,snow,1,0,.54);
   sparks(c,k,161,26,3);
   c.restore()
  }
 }
 c.restore()
}

// Exostrider — custom keyframed cut-in. Gameplay owns time, coordinates and damage.
// All distances are in 1080-high projection space. No video decoder, audio or timers.
const cinematic=(()=>{
 const cache=new WeakMap(), mix=(a,b,k)=>a+(b-a)*k, ramp=(t,a,b)=>smooth((t-a)/(b-a));
 const dustSky=typeof Image==='undefined'?null:new Image();
 if(dustSky)dustSky.src='data:image/webp;base64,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';
 const add=c=>c.globalCompositeOperation='lighter';
 function fill(c,x,y,w,h,col,a=1){if(a<=0)return;const o=c.globalAlpha;c.globalAlpha=o*sat(a);c.fillStyle=col;c.fillRect(x,y,w,h);c.globalAlpha=o}
 function cross(c,x,y,R,tint,an,a=1){
  if(a<=0||R<=0)return;at(c,x,y,an,1,a);add(c);
  gl(c,0,0,R*.79,tint,.72,.44);gl(c,0,0,R*2.62,tint,.53,.037);
  star(c,0,0,R*.81,tint,.85,0,.24);star(c,0,0,R*.49,snow,.97,0,.49);
  star(c,0,0,R*.13,snow,.83,.785,.94);c.restore()
 }
 function horizon(c,t,w,x,y,sz,alpha){
  // An eclipsed planetary limb, broken up into separate hot filaments.
  at(c,x,y,-.24+.028*t,sz,alpha);
  const g=c.createRadialGradient(0,0,598,0,0,850);
  for(const [u,v] of [[0,'#090c22c0'],[.22,'#172d604a'],[.32,'#4899ea88'],[.355,'#8ae2ffef'],[.364,'#f9ffff'],[.37,'#50bcf7a0'],[.46,'#6c6cf040'],[1,'#5e68df00']])g.addColorStop(u,v);
  fill(c,-858,-859,1716,1718,g);
  add(c);ring(c,693,mint,1.6,.82,3.34,6.27);ring(c,734,'#8fb2ff',1,.4);
  for(let i=0;i<66;i++){
   let a=hash(i+64)*T-.073*t,b=a+.015+.16*hash(i+413),r=701+60*hash(i+10);
   ring(c,r,i%7?'#8cbbff':pink,hash(i+90)*2.4+.5,.16+.47*hash(53+i),a,b)
  }
  c.restore()
 }
 function sky(c,A,t,w,beat,focus){
  const q=t-2.70, im=A.atmosphere||dustSky, k=beat===1?1.58:beat===2?1.02:1.23;
  const hot=ramp(t,2.67,2.83)*(1-ramp(t,3.02,3.85));
  fill(c,-w/2,0,w,1080,'#06091b');
  let X=110*sin(t*1.7)-50,Y=440-65*cos(t*1.68);
  if(im&&im.width){
   at(c,X,Y,-.074-.025*t,1.16*k);c.drawImage(im,-1130,-718,2260,1412);
   add(c);c.globalAlpha*=.49; c.rotate(-.44+.09*t);c.scale(-1.29,1.26);c.drawImage(im,-1110,-740,2220,1387);c.restore()
  }
  if(beat!==1)horizon(c,t,w,beat===2?-130:290,beat===2?920+40*t:1110-33*t,beat===2?1.05:1.39,.87);
  at(c);add(c);
  gl(c,-260,676,803,'#8672ff',.53,.39,-.17);
  gl(c,130,570,620,'#b23eb0',.41,.60,-.24);
  gl(c,-174,754,1180,'#fc7041',hot*.95,.7);
  for(let i=0;i<194;i++){
   const d=hash(i+220),u=hash(i+81),v=hash(i+142),x=(u-.5)*2180+(t-1)*d*37,y=(v*1260+1250-t*(22+52*d))%1260-40,r=.75+d*1.3;
   if(i%20===0)star(c,x,y,3+7*d,mint,.86,.19,1.6);
   else fill(c,x,y,r,r,i%3?frost:mint,.32+.3*sin(t*2.4+i))
  }
  // Curved ion trails behind the armour, at different depths.
  for(let i=0;i<15;i++){
   let x=(hash(i+32)-.5)*2110,y=631+(hash(i+102)-.5)*570,l=280+hash(i+27)*900;
   at(c,x,y,.44-.7*hash(i+99)-.15*t,.95,.51);
   let an=3.93+t*.32+hash(i+73)*1.3;ring(c,l,i%3?'#7ac8ff':pink,1.25,.56,an,an+.43,.48*l);
   star(c,l*cos(an+.43),.48*l*sin(an+.43),7.8,snow,.95,0,1.3);c.restore()
  }
  c.restore()
 }
 function rock(c,x,y,size,rotation,j,hot=0,shade=1){
  at(c,x,y,rotation,size,shade);
  const u=hash(j+87),v=hash(j+62),bx=.21+.73*u;
  c.transform(1,.27*(v-.5),u-.32,.69+v*.61,0,0);
  const main=hot>.3?'#200f20':'#0d1024',l1=hot>.3?'#67302d':'#282d53',rim=hot>.3?'#ff9b36':'#798fc7';
  poly(c,[-1,-.19,-.43,-.55,bx,-.48,1,.12,.34,.65,-.62,.43],main);
  poly(c,[-1,-.19,-.43,-.55,bx,-.48,.12,.04,-.56,.11],l1);
  poly(c,[bx,-.48,1,.12,.34,.65,.12,.04],hot>.3?'#411b22':'#1b1e38');
  poly(c,[-1,-.19,-.43,-.55,bx,-.48,-.32,-.46,-.78,-.18],rim,.67);
  poly(c,[-.52,.13,.13,.03,.5,-.2,.1,.12,-.17,.16],rim,.47);
  if(v>.37)line(c,[bx,-.47,.19,.04,-.06,.21,.12,.33,-.21,.55],rim,.02,.61);
  if(hot>.27)line(c,[-1,-.19,-.43,-.55,bx,-.48,.89,-.12],amber,.032,hot);
  c.restore()
 }
 function shelf(c,t,w,y,hot,tilt,phase){
  at(c,0,y,tilt);
  fill(c,-1380,-4,2760,574,grad(c,0,0,0,400,[hot>.3?'#6d302a':'#424979','#1a1d3b','#0b0c23','#060717']));
  for(let j=0;j<3;j++){
   const k=1+j,off=phase*12*k;
   for(let i=-10;i<11;i++){
    const ix=i+31*j+50,x=i*128+off+hash(ix+98)*35,y=j*j*54+74*hash(24+ix)-22-abs(x)*.084;
    const l=64+102*hash(ix+32)+j*31,h=(45+70*hash(ix+299))*(1+.52*j);
    at(c,x,y,-.42*(.5-hash(ix+42))-.00024*x);c.scale(l,h);
    rock(c,0,0,1,0,ix,hot);c.restore()
   }
  }
  // Sharp raised strata on the lower edge keep the impact well behind the lens.
  for(let j=0;j<43;j++){
   let ix=j+18,x=(hash(j+43)-.5)*2380+phase*58,y=125+hash(j+52)*240-abs(x)*.048;
   const size=42+hash(j+41)*203;
   at(c,x,y,-.00044*x+.27*(hash(j+32)-.5));c.scale(1,.42+.91*hash(j+105));
   rock(c,0,0,size,.12,j+811,hot);c.restore()
  }
  c.restore()
 }
 function wind(c,t,w,action,x,y,amount,hot=0){
  if(amount<.001)return;at(c,x,y,0,1,amount);add(c);
  for(let i=0;i<96;i++){
   const a=hash(i+3)*T,v=hash(95+i),d=(hash(i+231)+t*(.25+.83*v))%1;
   const r=80+(action?d:1-d)**1.6*1270,l=4+d*(12+v*215)*amount;
   let X=cos(a),Y=sin(a);
   poly(c,[r*X,r*Y,(r+l)*X-Y*(1+v*2),(r+l*1.05)*Y+X*(1+v*2),(r+l*1.63)*X,(r+l*1.63)*Y],hot>.38?(i%2?amber:'#fff0b9'):(i%5?mint:pink),(.15+.66*v)*d)
  }
  c.restore()
 }
 // A separate close-up rig gives the sword hand an exaggerated foreground projection.
 // The wrist and blade share an anchor. The far arm counterbalances the thrust.
 function pose(t,beat){
  const v=t-2.7,r=ramp(t,1,1.89),drop=sat((t-2.38)/.32)**3,brake=ease(v/.086),recover=ramp(t,2.87,3.89);
  const z=drop+.16*brake-.25*recover;
  const tall=beat===2;
  let p=titanPose(1.15);
  p.drive=z;p.raise=r;p.set=1;p.appear=p.alpha=p.fade=1;p.d=v;
  p.rotation=-.924+.513*r+.115*ramp(t,1.89,2.44)-.106*z;
  p.scale=(tall?1.14:1.32)+.065*r+.052*z;
  p.tipX=mix(-104,-148,r)-28*ramp(t,1.98,2.44)+78*z;
  p.tipY=mix(132,-166,r)-42*ramp(t,1.9,2.4)+267*drop+76*brake-20*recover;
  // Project the sword towards the lens without scaling the pilot or the giant.
  // Lock the tip to the old contact point at t = 2.70. Everything else follows the wrist.
  if(tall){
   const lift=ramp(t,1.242,1.854);
   p.scale=1.72+.073*lift;
   p.rotation=-.527+.358*lift;
   p.tipX=-194-105*lift;
   p.tipY=335-371*lift;
   p.lens=.066+.06*lift;
  }else if(beat===3){
   const surge=ramp(t,1.85,2.48),settle=ramp(t,2.70,3.40);
   p.tipY+=(107+23*surge)*(1-drop);
   p.tipX+=32*(1-drop);
   p.rotation-=.104+.071*surge-.086*drop;
   p.scale=1.704+.073*surge-.156*settle;
   p.lens=.68+.46*surge-.65*settle;
  }else{
   p.scale*=1.15;p.lens=.065
  }
  p.gripX=p.tipX+sin(p.rotation)*489*p.scale;p.gripY=p.tipY-cos(p.rotation)*489*p.scale;
  // Keep the tip below the visible edge only once it has struck.
  p.rootX=128+70*r-46*z;p.rootY=-367-56*r+97*z;p.tilt=.20-.33*r-.135*z;
  return p
 }
 function rig(c,p,t,beat,eye){
  const {helm,breast,shoulder,lower,exoArms:arm}=titanArt;
  const z=p.drive,b=p.raise,close=beat===1,wide=beat===2;
  const X=p.rootX-76,Y=p.rootY+73,s=wide?.485:.515,an=p.tilt;
  const C=cos(an),S=sin(an),joint=(u,v)=>[X+s*(u*C-v*S),Y+s*(u*S+v*C)];
  const left=joint(-300,73),right=joint(306,66);
  const ex=-335-103*b+18*z+Math.min(0,p.gripX+395)*.52,
        ey=-92-329*b+202*z+Math.min(0,p.gripY+560)*.36;
  const rx=306+71*b+105*z,ry=-115-40*b-124*z;
  const hx=452+148*b+105*z,hy=-58-97*b-240*z;
  if(!close){
   lower.world(c,p,{x:X,y:Y,s,angle:an},t);
   arm.arm(c,...right,rx,ry,hx,hy,1);arm.open(c,hx,hy,.52-.46*b-.33*z);
   arm.arm(c,...left,ex,ey,p.gripX,p.gripY,-1)
  }
  at(c,X,Y,an,s);
  c.transform(1,-.045*b,.105*b,1,0,0);
  c.translate(-856,-650);
  at(c,856,646);c.scale(1.09,1);c.translate(-856,-646);breast(c);c.restore();
  for(let side of [-1,1]){
   c.save();c.translate(856,650);c.scale(side*(side<0?.96:1.13),side<0?1.03:.97);c.translate(-856,-650);
   shoulder(c,side,b,z,1,t);c.restore()
  }
  const nod=close?.84-1.07*ramp(t,.46,.90):-.04+.96*z+.17*sin(3*t);
  at(c,856,546,-.035-.075*b,close?1.1:1.025);c.translate(-856,-546);helm(c,nod,t);
  const m=c.getTransform(),a=-.025-.075*nod;
  for(let side of [-1,1]){
   const x=856-29*nod+cos(a)*25*side+sin(a)*34,y=546+15*nod-34*cos(a)+25*side*sin(a);
   eye.push([m.a*x+m.c*y+m.e,m.b*x+m.d*y+m.f,Math.atan2(m.b,m.a),Math.hypot(m.a,m.b)])
  }
  c.restore();c.restore();
  if(close)return;
  arm.fore(c,ex,ey,p.gripX,p.gripY);
  // The gold filaments precede the blade by one and two frames.
  if(t>2.42&&t<2.76){
   at(c);add(c);
   for(let j=1;j<=5;j++){
    const prev=pose(t-.017*j,beat);
    poly(c,[p.gripX,p.gripY,p.tipX,p.tipY,prev.tipX,prev.tipY,prev.gripX,prev.gripY],j%2?mint:'#ffcf97',.062);
    line(c,[prev.gripX,prev.gripY,prev.tipX,prev.tipY],j%3?mint:gold,2.1,.57/j)
   }
   c.restore()
  }
  // Re-use the same slender gold and turquoise facets as the board sprite.
  greatsword(c,1.10+.9*ramp(t,1.05,2.70)+Math.max(0,p.d),{...p,d:p.d<0?p.d:-.001},4);
  at(c,p.gripX,p.gripY,p.rotation);c.scale(1.31,1.31);
  arm.hold(c,0,0,0,ramp(t,1.02,1.39));c.restore()
 }
 function project(t,beat,w,film){
  const d=t-2.70,wide=beat===2,close=beat===1,open=beat===0;
  const rush=ramp(t,1.57,1.85),u=ramp(t,1.85,2.5),v=ramp(t,2.47,2.69);
  const hit=ease(d/.14),pull=ramp(t,2.85,3.94),square=w<1340;
  const shake=d<0?0:Math.exp(-7.6*d);
  let scale=wide?.792+.074*ease((t-1.265)/.47)+.34*rush:close?8.3-2.91*ease((t-.46)/.58):open?2.37-1.16*ease(t/.46):1.31+.24*u+.16*v-.40*hit-.32*pull;
  let ax=wide?-36-60*rush:close?-55+80*ramp(t,.46,1.03):open?-10:-46+18*u+155*v-140*hit;
  let ay=wide?366+48*rush:close?570:open?525:758+87*u-64*v+35*hit+15*pull;
  let tilt=wide?.085-.144*ease((t-1.03)/.76):close?-.155+.20*ramp(t,.46,1.03):open?-.24+.18*ease(t/.46):-.095+.145*u-.145*v+.093*hit;
  if(!wide&&!close&&!open){
   ax+=shake*26*sin(148*d);ay+=shake*28*cos(174*d);tilt+=.025*shake*cos(d*122)
  }
  if(wide&&t<1.265){
   const focus=pose(t,beat), k=ease((t-1.035)/.23);
   scale=4.70-1.59*k;tilt=.222-.225*k;
   const dx=focus.gripX,dy=focus.gripY+300;
   ax=-w*(.06+.09*k)-scale*(dx*cos(tilt)-dy*sin(tilt));
   ay=478-137*k-scale*(dx*sin(tilt)+dy*cos(tilt));
   return {scale,ax,ay,tilt}
  }
  if(square&&!close){scale*=.91;ax*=.6;if(wide)ax+=53*(1-rush)}
  return {scale,ax,ay,tilt}
 }
 function robot(c,g,t,w,P,beat,film){
  const p=pose(t,beat),{scale,ax,ay,tilt}=P,eyes=[],h=g.canvas.height,k=h/1080,d=t-2.70;
  g.save();g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,g.canvas.width,h);
  g.lineJoin=g.lineCap='round';
  g.translate(g.canvas.width/2,0);g.scale(k,k);
  g.translate(ax,ay);g.rotate(tilt);g.scale(scale,scale);
  const anchor=beat===2?-300:beat===1?-365:beat===0?-328:0;
  if(beat===1)g.translate(-(p.rootX-76),-p.rootY-3);
  else g.translate(0,-anchor);
  const mt=g.getTransform();
  const tip=[(mt.a*p.tipX+mt.c*p.tipY+mt.e-g.canvas.width/2)/k,(mt.b*p.tipX+mt.d*p.tipY+mt.f)/k];
  rig(g,p,t,beat,eyes);
  g.setTransform(k,0,0,k,g.canvas.width/2,0);
  // Three coloured light sources are bound to the moving figure's alpha, not the sky.
  g.globalCompositeOperation='source-atop';
  let dark=beat===0?.84:beat===1?.74-.39*ramp(t,.50,.84):beat===2?(t<1.265?.28:.27):.36;
  let cold=grad(g,-w*.36,975,w*.26,108,['#211031','#351e4f','#081139','#02071e']);
  fill(g,-w/2,0,w,1080,cold,dark);
  let shadow=grad(g,-40,0,140,920,['#050921a0','#06134415','#0c183321','#03091c8e']);
  fill(g,-w/2,0,w,1080,shadow,.85);
  gl(g,tip[0],tip[1],612,d<0?'#ffa3bb':'#ff9029',.67,.91);
  gl(g,351,908,760,'#ff916e',d<0?.26:.71,.64,-.4);
  gl(g,-605,215,668,'#6f9fff',.4,.82);
  g.restore();
  c.drawImage(g.canvas,-w/2,0,w,1080);
  // A travelling ribbon of radiance along the inlay and the edge of the gold guard.
  if(beat===3||beat===2){
   c.save();c.translate(tip[0],tip[1]);c.rotate(p.rotation+tilt);c.scale(scale*p.scale,scale*p.scale);
   add(c);
   const f=p.lens, q=(t*1.22)%1, charge=ramp(t,1.84,2.46)*(1-ramp(t,2.66,3.45));
   gl(c,0,-190,30+20*f,'#00dafa',.43,.94*170/(30+20*f));
   // Raking light on the metallic outer planes, travelling down towards the tip.
   const sun=.27+.56*charge+.22*ramp(t,1.28,1.63);
   const edgeH=[18,76,132,343,376];
   for(const side of [-1,1]){
    const edgePts=edgeH.flatMap(h=>[side*bladeBreadth(h,f)*.94,-h]);
    const innerPts=edgeH.slice().reverse().flatMap(h=>[side*bladeBreadth(h,f)*.69,-h+4]);
    const orange=grad(c,0,-377,0,-10,['#bf682700','#e689372b','#fd963f5f','#ff9d3f98','#ffe293c8']);
    poly(c,[...edgePts,...innerPts],orange,(side===1?.95:.72)*sun);
    line(c,edgePts,side===1?'#ffc369':'#ff963d',1.21,sun*.73);
    const bend=bladeBreadth(76,f);
    gl(c,side*bend*.86,-81,19+f*7,'#ec8029',sun*.49,2.15,-side*.18)
   }
   const beam=ramp(t,1.88,2.58);
   gl(c,0,-118,13+f*11,'#74ffef',.28*sun,3.75);
   line(c,[0,-58,0,-212,0,-308],'#dcffff',1.5,.34+.15*beam);
   const y=-366+305*q,hw=bladeBreadth(-y,f);
   cross(c,-hw,y,20+14*f,gold,.19,sin(q*PI)*.94);
   if(t<1.265){
    cross(c,11,-493,30,gold,.14,Math.exp(-(((t-1.154)/.048)**2)));
    gl(c,0,-416,68,'#1880b3',.44,1.08)
   }
   if(charge>0){
    for(let k=0;k<2;k++){
     const v=(t*1.43+.53*k)%1,dy=332-259*v,w=bladeBreadth(dy,f),side=k?1:-1;
     gl(c,w*side,-dy,23,'#ffb941',charge*.51,3.3);
     line(c,[side*w,-dy,side*(w+1),-dy-12],gold,1,charge*.62)
    }
   }
   c.restore()
  }
  // Visor pivot follows the actual animated head matrix, including bank and nod.
  const ignite=beat===1?ramp(t,.555,.69):beat===0?.29:.83;
  for(let i=0;i<eyes.length;i++){
   const pt=eyes[i],x=(pt[0]-g.canvas.width/2)/k,y=pt[1]/k,s=pt[3]/k,a=pt[2];
   at(c,x,y,a,1,ignite);add(c);
   gl(c,0,0,53*s,'#25ffe9',.96,.64);gl(c,0,0,126*s,'#00aeff',.58,.17);gl(c,0,0,s*89,'#18fff7',.7,.05);
   at(c,0,0,(i?-.54:.54),s);
   gem(c,0,0,17,3.9,'#69faff');gem(c,0,0,11,2.1,snow);c.restore();c.restore()
  }
  if(beat===1){
   const e=eyes[0],b=eyes[1],amp=Math.exp(-(((t-.707)/.077)**2));
   const x=(e[0]+b[0]-g.canvas.width)/k/2,y=(e[1]+b[1])/k/2;
   at(c,x,y,e[2],1,ignite);add(c);gl(c,0,0,w*.81,'#2ab9ec',.94,.014+.03*amp);gl(c,0,0,750,'#4bdbe7',amp*.91,.36);
   line(c,[-w,0,w,0],mint,1.9,.66*amp);c.restore();
   cross(c,(b[0]-g.canvas.width/2)/k,b[1]/k,86+129*amp,mint,e[2],ignite)
  }
  return tip
 }
 function pilot(c,A,t,x,y,k,theta){
  if(!A.mech||!A.mech.width)return;
  at(c,x,y,theta,k);
  at(c);add(c);gl(c,0,0,178,'#62faff',.87,.63);gl(c,0,0,271,'#ff56c2',.77,.5);
  for(let s of [-1,1]){
   at(c);c.scale(s,1);
   for(let i=0;i<3;i++){
    at(c,8,7,-.86+.5*i+.057*sin(5*t+i));let len=(171-i*26)*(1+.058*cos(t*5));
    poly(c,[7,0,len*.45,-10,len,-3,len*.48,6],i===1?mint:pink,.86);
    line(c,[5,1,len,0,len+62,-4],snow,1.46,.81);c.restore()
   }c.restore()
  }
  c.restore();mech(c,A,t,1,0);c.restore()
 }
 function plasma(c,t,x,y,S,hot){
  at(c,x,y,-.059,S);add(c);
  const k=sat(1-(t-2.77)/.68);c.globalAlpha*=.78;
  gl(c,0,0,451,hot?'#f85412':'#ef42aa',.94,.46);
  gl(c,0,0,210,hot?'#ffa132':'#d471f3',.97,.69);
  gl(c,0,0,880,hot?'#ff8128':'#ff75bf',.75,.039);
  gl(c,0,0,650,hot?'#ffd888':'#ffc6e6',.82,.013);
  for(let i=0;i<3;i++)ring(c,(86+29*i)*(1+.08*sin(t*8+i)),i===1?pink:frost,1.6,.82,0,T,12+6*i);
  for(let i=0;i<27;i++){
   let a=hash(i+23)*T,r=29+137*hash(i+51),z=(t*1.55+hash(i+92))%1;
   let u=r*cos(a),v=.32*r*sin(a);
   line(c,[u,v,u+17*z,v-z*70],i%3?pink:mint,1.4,1-z);
   gem(c,u+17*z,v-z*70,2.4,5.1,snow,1-z)
  }
  c.restore();cross(c,x,y,135*S,hot?gold:pink,-.071,k)
 }
 function impact(c,t,w,x,y){
  const d=t-2.7;if(d<0)return;
  const u=ease(d/.67),k=1-ramp(d,.23,1.22),ringT=ease(d/.59);
  at(c,x,y,0,1,k);
  at(c);add(c);
  gl(c,0,0,1410,'#fd4112',.81,.55);
  gl(c,0,0,830,'#ff8522',.95,.64);
  const s=1-ramp(d,.105,.77);
  gl(c,0,-270,610,'#ff8125',s,.99);
  for(let i=0;i<83;i++){
   const a=hash(i+251)*2.86-1.43,f=hash(i+533),v=(.42+.65*hash(i+730));
   const len=(170+940*f)*(1-.33*abs(a))*(.29+.94*ease(d/.19))*(1-ramp(d,.12+v*.23,.55+v*.34));
   if(len<1)continue;
   const bw=(13+v*85)*s,l=sin(a)*len,h=-cos(a)*len;
   const col=grad(c,0,0,l,h,['#fff9bf','#ffd046','#ff5a17','#fd210000']);
   poly(c,[-bw,0,l*.47-bw*.26,h*.51,l,h,l*.42+bw*.51,h*.38,bw,0],col,.69);
   line(c,[l*.1,h*.12,l*.62,h*.62,l,h],i%2?'#ffeea8':'#ff9645',1+f*4,s*.7)
  }
  const r=40+1390*ringT;
  for(let j=0;j<5;j++){
   at(c,0,0,-.048+.019*j);
   ring(c,r-j*26,'#ff9944',j===0?13:4,s*.75,0,T,r*(.146-j*.009));
   ring(c,r-j*26,snow,2,s,0,T,r*(.146-j*.009));c.restore()
  }
  gl(c,0,0,970,'#ffb738',s,.073);gl(c,0,0,265,'#fff3ac',k,.62);
  c.restore();
  // Ballistic foreground fragments pass in front of the light and the subject.
  for(let i=0;i<89;i++){
   let v=hash(i+21),a=(i%2?1:-1)*(.26+hash(i+96)*1.41),depth=hash(i+209);
   let r=(.43+v)*1180*(d*1.29+.033),xx=sin(a)*r,yy=-cos(a)*r+810*d*d+17;
   let L=2+depth**4*49+((i%16)===0?47:0);
   rock(c,xx,yy,L*(.27+.83*u),a*2+d*(3+7*v),i,k)
  }
  at(c);add(c);
  for(let i=0;i<168;i++){
   const a=hash(300+i)*PI,v=(.28+hash(160+i))*1870;
   const h=hash(i+63),r=v*(d+.027),b=cos(a),e=sin(a),l=3+h**3*92;
   let xx=b*r,yy=-e*r+920*d*d;
   line(c,[xx,yy,xx-b*l,yy+e*l-d*11],i%2?gold:'#ff852d',1+2*h,.92);
   if(!(i%7))star(c,xx,yy,4+h*9,snow,.84,a,.55)
  }
  c.restore();c.restore()
 }
 function flash(c,t,w,beat,x,y){
  const d=t-2.70;
  if(d>=-.034&&d<.0167){
   at(c,x,y);
   const inv=d>=-.001,col=inv?'#0a0b1b':'#fff7eb';
   fill(c,-2100,-1400,4200,2800,inv?'#fffbef':'#050414',.96);
   for(let i=0;i<122;i++){
    let a=hash(71+i)*T,b=a+.003+hash(112+i)**4*.13,r=32+hash(802+i)**3*500;
    poly(c,[r*cos(a),r*sin(a),1850*cos(a),1850*sin(a),1520*cos(b),1520*sin(b)],col,.95)
   }
   ring(c,157,col,17,.88);ring(c,203,col,3,.76);star(c,0,0,708,col,1,-.093,.67);c.restore()
  }
  if(d>=.0167)fill(c,-w/2,0,w,1080,'#fff3ce',.88*(1-ramp(d,.019,.113)));
  for(const e of [.46,1.035,1.265,1.85]){
   const u=t-e;if(u<-.06||u>.12)continue;
   const k=u<0?ramp(u,-.06,0):1-ramp(u,0,.12);
   at(c);add(c);gl(c,-35,486,w*.95,e===1.035?'#57ebff':'#93a7ff',k*.92,.26,-.14);fill(c,-w/2,0,w,1080,'#aeedff',.38*k);c.restore()
  }
 }
 function scene(c,g,A,t,w,film){
  const d=t-2.70,q=t<.46?0:t<1.035?1:t<1.85?2:3,P=project(t,q,w,film);
  const hot=ramp(t,2.69,2.79)*(1-ramp(t,3.05,3.83));
  const exit=ramp(t,3.00,3.90),u=ramp(t,1.265,1.85);
  c.lineJoin=c.lineCap='round';
  sky(c,A,t,w,q,0);
  if(q===2){
   at(c,-20,372,-.09,1);add(c);
   gl(c,0,0,747,'#7bbaff',.7,.91);
   for(let i=0;i<3;i++){
    const r=(284+i*29)*(1+.11*u);
    ring(c,r,i===1?'#fff1d9':'#95eeff',i===1?3.5:1.2,.91);
    for(let j=0;j<12;j++){
     const a=j*PI/6+i*.21+t*.29;
     ring(c,r+9,mint,3.4,.66,a,a+.13);star(c,(r+9)*cos(a),(r+9)*sin(a),j%3?4:14,snow,.93,a,1.43)
    }
   }
   c.restore()
  }
  if(q!==1){
   for(let j=0;j<44;j++){
    let x=(hash(j+331)-.5)*2200,y=1020-((t*(25+hash(j+19)*88)+hash(j+51)*890)%918);
    if(abs(x)<260)continue;
    rock(c,x+22*sin(j+t),y,6+hash(j+4)**3*64,t*.61+j,j,hot,.78)
   }
  }
  const tip=robot(c,g,t,w,P,q,film);
  if(q===0){
   let k=ease(t/.47);
   at(c,5,670-124*k,-.31+.2*k);
   add(c);for(let i=0;i<6;i++)ring(c,184+90*k+i*21,i%2?mint:pink,i===2?4:1.6,.68,t+i*.89,t+i*.89+2);
   gl(c,0,0,627,'#6cd7ff',.56,.66);
   c.restore();
   pilot(c,A,t,0,647-k*116,2.86-k*1.46,.08-.18*k);wind(c,t,w,1,0,531,.52+.4*k)
  }else if(q===1){
   wind(c,t,w,1,-40,550,.31+ramp(t,.92,1.035)*.58)
  }else{
   const ypos=q===2?1056+57*u:924+23*sin(t*6)+61*exit;
   if(t>=1.265)shelf(c,t,w,ypos,hot,P.tilt*.24,t-.68);
   if(q===2&&t<1.265){wind(c,t,w,1,-120,439,.67)}else if(q===2){
    at(c,tip[0],tip[1]);add(c);gl(c,0,0,379,'#fc68cc',.63,.47);c.restore();
    cross(c,tip[0],tip[1],101,pink,-.16,.82);
    pilot(c,A,t,w*.275-64*u,884-56*u,.86-.17*u,-.11);
    wind(c,t,w,0,16,454,.26+.56*ramp(t,1.67,1.85))
   }else{
    const X=tip[0],Y=Math.min(tip[1],ypos-21);
    if(d<.14)plasma(c,t,X,Y,.83+ramp(t,2.28,2.69)*.51,d>=0);
    if(d<0)wind(c,t,w,0,X,Y,.25+.74*ramp(t,2.27,2.68));
    else { impact(c,t,w,X,Y);wind(c,t,w,1,X,Y,.91*(1-ramp(d,.1,.58)),1) }
    const leap=1-ramp(d,-.04,.11)+ramp(d,.15,.48);
    if(leap>.002){at(c,0,0,0,1,leap);pilot(c,A,t,w*.295+42*sin(t*2.2),762+48*sin(t*3.5)-145*exit,.89+.55*exit,-.103+.095*sin(t*4.1));c.restore()}
   }
   at(c);add(c);
   gl(c,-210,ypos-84,1058,hot>.33?'#fc5813':'#ac7ced',.44,.127,-.08);
   gl(c,286,ypos-67,737,hot>.33?'#ffab42':'#638aff',.53,.084,.133);
   c.restore()
  }
  // Sparse glowing wake, with larger near-camera facets.
  for(let i=0;i<72;i++){
   const v=hash(822+i),xx=(hash(i+719)-.5)*w+(t-2)*42,yy=1110-(hash(557+i)*1200+t*(42+v*141))%1210;
   const size=1.5+v*v*3.5;
   line(c,[xx,yy,xx+8*v,yy-13*v],hot>.22?amber:(i%2?mint:pink),1.9,.63);
   if(i%5===0)star(c,xx,yy,size*2.27,hot>.22?amber:snow,.86,.2,1.4)
  }
  const v=c.createRadialGradient(0,518,206,0,540,Math.hypot(w*.55,553));v.addColorStop(0,'#04091800');v.addColorStop(.65,'#04061725');v.addColorStop(1,'#020313eb');
  fill(c,-w/2,0,w,1080,v);
  flash(c,t,w,q,tip[0],tip[1])
 }
 return function cinematic(ctx,A,t,width,height){
  const film=!!A.film;
  if(!Number.isFinite(t)||t<0||t>=(film?4.18:3.45)||!A.create)return;
  const out=film?1:ramp(t,0,.105);
  if(!out)return;
  const w=1080*width/height,h=Math.min(1080,Math.max(480,Math.round(height*Math.hypot(ctx.getTransform().a,ctx.getTransform().b))));
  let bank=cache.get(A);
  if(!bank||bank.H!==h||bank.W!==Math.round(w*h/1080)){
   let W=Math.round(w*h/1080);bank={H:h,W,rig:A.create(W,h),plate:A.create(W,h)};cache.set(A,bank)
  }
  let c=bank.plate.getContext('2d'),g=bank.rig.getContext('2d');
  c.save();c.setTransform(h/1080,0,0,h/1080,bank.W/2,0);
  scene(c,g,A,t,w,film);c.restore();
  // A moving light edge reveals the real arena. Never cross-fade two different poses.
  ctx.save();ctx.globalAlpha*=out;
  if(!film&&t>3.052){
   const u=ramp(t,3.052,3.45),y=1390-u*1690,a=-.179;
   ctx.translate(width/2,0);ctx.scale(height/1080,height/1080);
   ctx.save();ctx.translate(0,y);ctx.rotate(a);ctx.beginPath();ctx.rect(-w,-2250,2*w,2250);ctx.clip();
   ctx.rotate(-a);ctx.translate(0,-y);ctx.drawImage(bank.plate,-w/2,0,w,1080);
   ctx.restore();
   at(ctx,0,y,a,1,sin(PI*u));add(ctx);
   fill(ctx,-w,-181,2*w,353,grad(ctx,0,-181,0,172,['#ff512100','#ff893457','#fff1bdff','#fa8c3933','#da633300']));
   line(ctx,[-w,0,w,0],snow,4);line(ctx,[-w,9,w,9],amber,1.6);
   cross(ctx,(u-.5)*w,0,182,gold,.06);
   for(let j=0;j<32;j++){
    const x=w*(hash(j+38)-.5),k=hash(j+221),f=(u*2.3+hash(j+717))%1;
    gem(ctx,x,-f*148,1+3*k,4+14*k,gold,1-f)
   }
   ctx.restore()
  }else ctx.drawImage(bank.plate,0,0,width,height);
  ctx.restore()
 }
})();

root.AemeathVFX={cinematic,draw,hit,weapon,blade,mech,glintActor,lightSword,arcWall,centralSword};
})(typeof window==='undefined'?globalThis:window);
