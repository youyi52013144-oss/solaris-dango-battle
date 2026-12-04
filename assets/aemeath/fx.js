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
 const rotation=-1.10+.61*raise+.064*push+.026*sink-.012*recover;
 const scale=.78+.072*raise+.032*push;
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
 function hold(c,wx,wy,angle){
  at(c,wx,wy,angle);
  plate(c,[-45,-16,-26,-33,8,-34,31,-23,35,21,14,33,-27,30,-46,12],ink,2.2);
  plate(c,[-49,-15,-30,-31,-10,-27,3,-12,-6,13,-21,33,-39,27,-47,4],enamel(c,-27,28),2.26);
  poly(c,[-45,-14,-32,-26,-27,-16,-34,7,-41,8],pearl);
  line(c,[-44,-9,-36,-13,-29,-8,-28,10,-19,21],blue,1.9);
  for(let i=3;i>=0;i--){
   const y=-24+i*15.6,k=[1,4,1,-4][i];
   at(c,k,y,-.068+.018*i);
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
return {draw,hand,frame,lower}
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
 at(c,0,0);c.scale(.85,1);
 relief(c,[-18,-407,-15,-516,-24,-543,-16,-562,0,-577,16,-562,24,-543,15,-516,18,-407],edge,deep,4.5);
 poly(c,[-11,-454,-12,-528,0,-533,12,-528,11,-454],'#1d1924');
 for(let i=0;i<6;i++)line(c,[-12,-465-i*10,11,-471-i*10],rim,2.4);
 poly(c,[-21,-544,0,-568,20,-544,0,-550],pale);c.restore();
 // Long, continuous ivory-gold facets. Both edges converge towards a fine point.
 relief(c,[0,0,-9,-40,-17,-106,-22,-194,-26,-327,-29,-375,-24,-406,24,-406,29,-375,26,-327,22,-194,17,-106,9,-40],edge,outline,3.4);
 twin(c,side=>{
  poly(c,[0,-5,7,-49,15,-115,20,-208,24,-343,17,-391,5,-369,5,-139],side<0?'#fff8de':'#c79559');
  poly(c,[1,-17,8,-58,17,-164,22,-311,18,-356,11,-280,8,-145],side<0?'#d6b57d':'#fbdea1');
  line(c,[0,-3,8,-43,16,-111,21,-209,25,-341],side<0?snow:rim,2.2);
  line(c,[9,-127,13,-213,16,-322],bronze,1.35,.83);
  poly(c,[6,-288,17,-341,24,-380,27,-369,24,-324,12,-310],bevel);
  line(c,[8,-308,21,-337,26,-367],pale,2.3)
 });
 relief(c,[0,-47,-5,-114,-9,-290,-13,-355,0,-416,13,-355,9,-290,5,-114],grad(c,0,-398,0,-51,['#3c4862','#16555f','#137977','#5ce8df']),bronze,1.65);
 poly(c,[0,-45,-3,-116,-5,-294,-9,-363,0,-386,9,-363,5,-294,3,-116],tide,.91);
 line(c,[0,-373,0,-140,0,-60],'#f5fffc',2.9,.44+.5*heat);
 twin(c,side=>{poly(c,[0,-335,18,-373,9,-362,6,-378,0,-367],tide);line(c,[0,-347,15,-371],snow,1.85)});
 gl(c,0,-208,19,'#60fff5',.72*heat,8.5);
 const y=-383+345*smooth((t-.97)/.93);
 gl(c,0,y,45,'#c5fff6',heat*.66,.72);
 if(d<0)star(c,0,y,9.2,snow,.75,.14,1.55);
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
 gem(c,0,-432,6,12,tide);gl(c,0,-432,20,tide,.72);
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

root.AemeathVFX={draw,hit,weapon,blade,mech,glintActor,lightSword,arcWall,centralSword};
})(typeof window==='undefined'?globalThis:window);
