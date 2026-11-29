// بديل الحجر (PU STONE) تكسا — hero installs + panel colour range. Pure function of time; music only.
import * as M from './lib/motion.js';
const { W, H, FORMAT, E, prog, lerp, clamp, springU, springKeys, SPRING, wobble, shake, font, fill, cover, rrect, bump, TAU } = M;

const C = { cream:'#faf9f7', navy:'#16213d', orange:'#cc5500', gold:'#e8b33d', grey:'#5b6478', white:'#fff', line:'#eee6da' };
const FACE = 'Tj, TjL';
const S = FORMAT.safe, CX = S.x + S.w / 2;

const HITS = [
  [0,'hook','impact'],[2,'w','pop',{pitch:'A4'}],[3,'w','pop',{pitch:'C5'}],[4,'chip','click'],
  [8,'to proj','whoosh',{len:0.5}],[10,'label','thud'],[12,'chip','pop',{pitch:'D5'}],[14,'chip','pop',{pitch:'E5'}],[16,'chip','pop',{pitch:'F#5'}],
  [18,'to home','whoosh',{len:0.5,from:600,to:2400}],[20,'label','thud'],[22,'chip','pop',{pitch:'D5'}],[24,'chip','pop',{pitch:'E5'}],
  [28,'choose','whoosh',{len:0.4}],[29,'row','tick'],[30.5,'row','tick'],[32,'row','tick'],
  [34,'end','impact'],[36,'logo','bell',{pitch:'D6'}],
];

function T(ctx,str,x,y,size,weight,color,o={}){
  const {align='center',a=1,sc=1,dy=0,shadow=false}=o;
  if(a<=0.003||sc<=0.003)return;
  ctx.save();ctx.globalAlpha*=clamp(a);ctx.translate(x,y+dy);ctx.scale(sc,sc);
  ctx.font=font(size,weight,FACE);ctx.fillStyle=color;ctx.textAlign=align;ctx.direction='rtl';
  if(shadow){ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=24;ctx.shadowOffsetY=3;}
  ctx.fillText(str,0,0);ctx.restore();
}
function tw(ctx,str,size,weight){ctx.font=font(size,weight,FACE);return ctx.measureText(str).width;}
function pill(ctx,str,x,y,size,weight,bg,fg,o={}){
  const {a=1,sc=1,padX=0.5,r=0.42}=o; if(a<=0.003||sc<=0.003)return;
  const w=tw(ctx,str,size,weight)+size*padX*2,h=size*1.5;
  ctx.save();ctx.globalAlpha*=clamp(a);ctx.translate(x,y-size*0.4);ctx.scale(sc,sc);
  rrect(ctx,-w/2,-h/2,w,h,size*r);ctx.fillStyle=bg;ctx.fill();
  ctx.font=font(size,weight,FACE);ctx.fillStyle=fg;ctx.textAlign='center';ctx.direction='rtl';
  ctx.fillText(str,0,size*0.37);ctx.restore();
}
function chip(ctx,u,u0,str,y){
  const k=springU(u,u0,SPRING.bouncy); if(k<=0)return;
  ctx.save();ctx.globalAlpha*=clamp(k*3);
  const size=52,w=tw(ctx,str,size,700)+size*2.0,h=size*1.7,x=S.x+S.w-w;
  ctx.translate((1-Math.min(k,1))*120,0);
  rrect(ctx,x,y,w,h,h/2);ctx.fillStyle='rgba(255,255,255,.96)';ctx.fill();
  ctx.beginPath();ctx.arc(x+h/2,y+h/2,size*0.42,0,TAU);ctx.fillStyle=C.orange;ctx.fill();
  ctx.strokeStyle='#fff';ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';
  const cxp=x+h/2,cyp=y+h/2,rr=size*0.42;
  ctx.beginPath();ctx.moveTo(cxp-rr*0.4,cyp);ctx.lineTo(cxp-rr*0.08,cyp+rr*0.34);ctx.lineTo(cxp+rr*0.42,cyp-rr*0.3);ctx.stroke();
  T(ctx,str,x+w-size*0.55,y+h/2+size*0.36,size,700,C.navy,{align:'right'});
  ctx.restore();
}
// full-bleed install photo with ken-burns + scrims
function heroRoom(ctx,img,u,u0,dur,fx0,fx1,fy=0.5){
  if(!img)return;
  const p=clamp((u-u0)/dur);
  cover(ctx,img,0,0,W,H,{fx:lerp(fx0,fx1,p),fy,zoom:1.1+p*0.12});
  const g=ctx.createLinearGradient(0,H*0.45,0,H);
  g.addColorStop(0,'rgba(16,20,30,0)');g.addColorStop(1,'rgba(16,20,30,.82)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const g2=ctx.createLinearGradient(0,0,0,H*0.28);
  g2.addColorStop(0,'rgba(16,20,30,.5)');g2.addColorStop(1,'rgba(16,20,30,0)');
  ctx.fillStyle=g2;ctx.fillRect(0,0,W,H*0.28);
}
// navy brand backdrop + warm glow (for panel cards)
function backdrop(ctx,u){
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#1b2746');g.addColorStop(0.55,'#141f3a');g.addColorStop(1,'#0e1730');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const gx=W*(0.5+0.08*Math.sin(u*0.25)), gy=H*0.38;
  const rg=ctx.createRadialGradient(gx,gy,60,gx,gy,W*0.9);
  rg.addColorStop(0,'rgba(204,85,0,.15)');rg.addColorStop(1,'rgba(204,85,0,0)');
  ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);
}
// a PU-stone panel presented as a floating card (contain-fit), with its colour name
function panelCard(ctx,img,u,u0,dur,name){
  backdrop(ctx,u);
  if(!img)return;
  const p=clamp((u-u0)/dur);
  const boxW=W*0.72, boxH=H*0.50, ar=img.width/img.height;
  let cw=boxW, ch=cw/ar; if(ch>boxH){ ch=boxH; cw=ch*ar; }
  const scale=1.0+0.05*p, drift=Math.sin((u-u0)*0.4)*10;
  cw*=scale; ch*=scale;
  const x=(W-cw)/2, y=H*0.30-ch/2+drift;
  ctx.save();
  ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=58;ctx.shadowOffsetY=26;
  rrect(ctx,x,y,cw,ch,30);ctx.fillStyle='#0b1226';ctx.fill();ctx.shadowColor='transparent';
  ctx.save();rrect(ctx,x,y,cw,ch,30);ctx.clip();ctx.drawImage(img,x,y,cw,ch);ctx.restore();
  ctx.restore();
  if(name){ const kn=springU(u,u0+0.4,SPRING.snappy);
    pill(ctx,name,CX,y+ch+70,52,900,'#fff',C.navy,{sc:kn,a:kn*3,padX:0.6}); }
  // top scrim for logo
  const g2=ctx.createLinearGradient(0,0,0,H*0.24);
  g2.addColorStop(0,'rgba(14,23,48,.75)');g2.addColorStop(1,'rgba(14,23,48,0)');
  ctx.fillStyle=g2;ctx.fillRect(0,0,W,H*0.24);
}
function logoTop(ctx,u,IMG){
  const k=springU(u,-0.5,SPRING.snappy),size=116;
  if(k<=0)return;
  ctx.save();ctx.globalAlpha*=clamp(k*2);
  const x=S.x+S.w-size,y=70;
  rrect(ctx,x,y,size,size,28);ctx.fillStyle='#fff';ctx.fill();
  if(IMG.texa)ctx.drawImage(IMG.texa,x+12,y+12,size-24,size-24);
  T(ctx,'تِكسا للديكور',x-24,y+size/2+16,40,900,'#fff',{align:'right',shadow:true});
  ctx.restore();
}

// scenes -------------------------------------------------------
function sceneHook(ctx,u,IMG){
  heroRoom(ctx,IMG.r0,u,0,8,0.35,0.6,0.42);
  const w=(uu)=>springU(u,uu,SPRING.snappy);
  T(ctx,'بديل الحجر',CX,980,108,900,'#fff',{a:w(1.6)*3,dy:(1-w(1.6))*50,shadow:true});
  T(ctx,'لمسة الحجر الطبيعي',CX,1095,88,900,'#fff',{a:w(2.3)*3,dy:(1-w(2.3))*50,shadow:true});
  const kp=springU(u,3.2,SPRING.bouncy);
  pill(ctx,'اختر لونك ولمستك',CX,1245,76,900,C.orange,'#fff',{sc:kp,a:kp*3});
  const kc=springU(u,4,SPRING.snappy);
  T(ctx,'واجهات · مداخل · جدران مميزة',CX,1375,46,700,'#ffe9d6',{a:kc*3,shadow:true});
}
// use1 — panel colour range on brand backdrop
function scenePanels(ctx,u,u0,panels,label,chips){
  const lu=u-u0, seg=10/panels.length;
  const idx=Math.min(panels.length-1,Math.floor(lu/seg));
  panelCard(ctx,panels[idx].img,u,u0+idx*seg,seg+0.5,panels[idx].name);
  const kl=springU(u,u0+1.6,SPRING.bouncy);
  pill(ctx,label,CX,300,70,900,C.navy,C.gold,{sc:kl,a:kl*3,padX:0.6});
  chips.forEach((c,i)=>chip(ctx,u,u0+3.2+i*2,c,1230+i*150));
}
// use2 — full-bleed installs (home)
function sceneHomes(ctx,u,u0,imgs,fxs,label,chips){
  const lu=u-u0, seg=(imgs.length>1)?(10/imgs.length):10;
  const idx=Math.min(imgs.length-1,Math.floor(lu/seg));
  heroRoom(ctx,imgs[idx],u,u0+idx*seg,seg+0.5,fxs[idx][0],fxs[idx][1],fxs[idx][2]??0.5);
  const kl=springU(u,u0+1.6,SPRING.bouncy);
  pill(ctx,label,CX,300,70,900,C.navy,C.gold,{sc:kl,a:kl*3,padX:0.6});
  chips.forEach((c,i)=>chip(ctx,u,u0+3+i*2,c,1040+i*150));
}
function sceneChoose(ctx,u){
  fill(ctx,C.cream);
  const w=(uu)=>springU(u,uu,SPRING.snappy);
  T(ctx,'كيف تختار لون حجرك؟',CX,430,80,900,C.navy,{a:w(28.2)*3,dy:(1-w(28.2))*40});
  const rows=[['واجهة خارجية','لون رملي أو فاتح'],['جدار داخلي','أبيض أو رمادي ناعم'],['لمسة فخمة','تدرّج غامق']];
  rows.forEach((r,i)=>{
    const k=springU(u,28.8+i*1.5,SPRING.bouncy); if(k<=0)return;
    const y=600+i*210, h=170;
    ctx.save();ctx.globalAlpha*=clamp(k*3);ctx.translate((1-Math.min(k,1))*-60,0);
    rrect(ctx,S.x,y,S.w,h,30);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle=C.line;ctx.lineWidth=2;ctx.stroke();
    const size=46, pw=tw(ctx,r[0],size,900)+size*1.0;
    pill(ctx,r[0],S.x+S.w-26-pw/2,y+h/2+size*0.36,size,900,C.orange,'#fff',{padX:0.5});
    T(ctx,r[1],S.x+S.w-26-pw-40,y+h/2+size*0.36,48,700,C.navy,{align:'right'});
    ctx.restore();
  });
}
function sceneEnd(ctx,u,IMG){
  fill(ctx,C.cream);
  const k=springU(u,34,SPRING.bouncy),size=320;
  ctx.save();ctx.globalAlpha*=clamp(k*2);
  rrect(ctx,CX-size/2,430,size,size,64);ctx.fillStyle='#fff';ctx.shadowColor='rgba(22,33,61,.16)';ctx.shadowBlur=50;ctx.shadowOffsetY=20;ctx.fill();ctx.shadowColor='transparent';
  if(IMG.texa)ctx.drawImage(IMG.texa,CX-size/2+34,464,size-68,size-68);
  ctx.restore();
  T(ctx,'تِكسا للديكور',CX,900,70,900,C.navy,{a:springU(u,34.4,SPRING.snappy)*3});
  const k2=springU(u,35.3,SPRING.bouncy);
  pill(ctx,'اطلب الحين',CX,1040,92,900,C.navy,C.gold,{sc:k2,a:k2*3,padX:0.7});
  const k3=springU(u,36.2,SPRING.snappy);
  ctx.save();ctx.globalAlpha*=clamp(k3*3);ctx.font=font(60,700,FACE);ctx.fillStyle=C.navy;ctx.textAlign='center';ctx.direction='ltr';
  ctx.fillText('texadecore.store · 0591409002',CX,1200);ctx.restore();
}

M.film({
  fonts:[font(100,900,FACE),font(60,700,FACE),font(40,500,FACE),font(100,900,'Tj'),font(60,700,'Tj'),font(100,900,'TjL'),font(60,700,'TjL')],
  images:{texa:'assets/logo/texa.png',r0:'assets/img/0.jpg',r1:'assets/img/1.jpg',r2:'assets/img/2.jpg',r3:'assets/img/3.jpg',r4:'assets/img/4.jpg',r5:'assets/img/5.jpg',r6:'assets/img/6.jpg'},
  hits:HITS, samples:8,
  draw(ctx,u,t,IMG){
    fill(ctx,C.navy);
    if(u<8.2){ ctx.save(); const o=E.inCubic(prog(u,7.7,8.15)); ctx.globalAlpha=1-o; sceneHook(ctx,u,IMG); ctx.restore(); logoTop(ctx,u,IMG); }
    else if(u<18.2){ ctx.save(); const o=E.inCubic(prog(u,17.7,18.15)); ctx.globalAlpha=1-o;
      scenePanels(ctx,u,8,[{img:IMG.r2,name:'أبيض'},{img:IMG.r3,name:'رملي'},{img:IMG.r4,name:'فحمي'}],'للواجهات والمشاريع',['عزل حراري وخفيف الوزن','تركيب سريع باللصق','يشبه الحجر الطبيعي']); ctx.restore(); logoTop(ctx,u,IMG); }
    else if(u<28.2){ ctx.save(); const o=E.inCubic(prog(u,27.7,28.15)); ctx.globalAlpha=1-o;
      sceneHomes(ctx,u,18,[IMG.r0],[[0.6,0.3,0.45]],'للبيوت والمجالس',['جدار مميز بلمسة راقية','ألوان عصرية متعددة']); ctx.restore(); logoTop(ctx,u,IMG); }
    else if(u<34.1) sceneChoose(ctx,u);
    else sceneEnd(ctx,u,IMG);
  },
});
