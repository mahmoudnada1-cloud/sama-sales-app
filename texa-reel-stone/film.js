// بديل الحجر (PU STONE) تكسا — 30s: hero install + 6-colour range. Pure function of time; music only.
import * as M from './lib/motion.js';
const { W, H, FORMAT, E, prog, lerp, clamp, springU, springKeys, SPRING, wobble, shake, font, fill, cover, rrect, bump, TAU } = M;

const C = { cream:'#faf9f7', navy:'#16213d', orange:'#cc5500', gold:'#e8b33d', grey:'#5b6478', white:'#fff', line:'#eee6da' };
const FACE = 'Tj, TjL';
const S = FORMAT.safe, CX = S.x + S.w / 2;

// 6 colour panels, shown as a montage 8..30 beats (seg = 22/6 ≈ 3.667 beats each)
const COLS = [
  { r:'r1', name:'أبيض' },{ r:'r2', name:'كريمي' },{ r:'r3', name:'رمادي فاتح' },
  { r:'r4', name:'رمادي' },{ r:'r5', name:'رملي' },{ r:'r6', name:'فحمي' },
];
const PAL0 = 8, PALSEG = 22/6; // montage start + per-colour beats

const HITS = [
  [0,'hook','impact'],[2,'w','pop',{pitch:'A4'}],[3,'w','pop',{pitch:'C5'}],[4,'chip','click'],
  ...COLS.map((c,i)=>[PAL0+i*PALSEG,'col'+i, i===0?'whoosh':'pop', {pitch:['C5','D5','E5','F#5','A5','C6'][i]}]),
  [30,'to home','whoosh',{len:0.5,from:600,to:2400}],[32,'label','thud'],[34,'chip','pop',{pitch:'D5'}],[36,'chip','pop',{pitch:'E5'}],
  [40,'choose','whoosh',{len:0.4}],[41,'row','tick'],[42.5,'row','tick'],[44,'row','tick'],
  [50,'end','impact'],[52,'logo','bell',{pitch:'D6'}],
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
function backdrop(ctx,u){
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#1b2746');g.addColorStop(0.55,'#141f3a');g.addColorStop(1,'#0e1730');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const gx=W*(0.5+0.08*Math.sin(u*0.25)), gy=H*0.38;
  const rg=ctx.createRadialGradient(gx,gy,60,gx,gy,W*0.9);
  rg.addColorStop(0,'rgba(204,85,0,.15)');rg.addColorStop(1,'rgba(204,85,0,0)');
  ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);
}
// one colour panel as a floating card that springs in at ustart
function panelCard(ctx,img,u,ustart,name){
  if(!img)return;
  const k=springU(u,ustart,SPRING.bouncy); if(k<=0)return;
  const boxW=W*0.70, boxH=H*0.48, ar=img.width/img.height;
  let cw=boxW, ch=cw/ar; if(ch>boxH){ ch=boxH; cw=ch*ar; }
  const sc=0.9+0.1*Math.min(k,1)+0.03*clamp((u-ustart)/4); // settle + slow push
  const drift=Math.sin((u-ustart)*0.5)*9;
  cw*=sc; ch*=sc;
  const x=(W-cw)/2, y=H*0.30-ch/2+drift;
  ctx.save();ctx.globalAlpha*=clamp(k*3);
  ctx.shadowColor='rgba(0,0,0,.55)';ctx.shadowBlur=58;ctx.shadowOffsetY=26;
  rrect(ctx,x,y,cw,ch,30);ctx.fillStyle='#0b1226';ctx.fill();ctx.shadowColor='transparent';
  ctx.save();rrect(ctx,x,y,cw,ch,30);ctx.clip();ctx.drawImage(img,x,y,cw,ch);ctx.restore();
  ctx.restore();
  if(name){ const kn=springU(u,ustart+0.3,SPRING.snappy);
    pill(ctx,name,CX,y+ch+74,54,900,'#fff',C.navy,{sc:kn,a:kn*3,padX:0.65}); }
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
  pill(ctx,'ألوان كثيرة لكل ذوق',CX,1245,74,900,C.orange,'#fff',{sc:kp,a:kp*3});
  const kc=springU(u,4,SPRING.snappy);
  T(ctx,'واجهات · مداخل · جدران مميزة',CX,1375,46,700,'#ffe9d6',{a:kc*3,shadow:true});
}
function scenePalette(ctx,u,IMG){
  backdrop(ctx,u);
  const idx=Math.min(COLS.length-1,Math.floor((u-PAL0)/PALSEG));
  const ustart=PAL0+idx*PALSEG;
  panelCard(ctx,IMG[COLS[idx].r],u,ustart,COLS[idx].name);
  const kl=springU(u,PAL0+0.2,SPRING.snappy);
  pill(ctx,'ألوان تناسب كل ذوق',CX,300,70,900,C.navy,C.gold,{sc:kl,a:kl*3,padX:0.6});
  // colour counter dots
  const n=COLS.length, dw=34, gap=22, tot=n*dw+(n-1)*gap, x0=CX-tot/2;
  const ky=1460;
  for(let i=0;i<n;i++){ const on=i<=idx; ctx.save();ctx.globalAlpha*=clamp(springU(u,PAL0,SPRING.snappy)*3);
    ctx.beginPath();ctx.arc(x0+i*(dw+gap)+dw/2,ky,on?10:7,0,TAU);
    ctx.fillStyle=on?C.orange:'rgba(255,255,255,.3)';ctx.fill();ctx.restore(); }
  // top scrim for logo
  const g2=ctx.createLinearGradient(0,0,0,H*0.24);
  g2.addColorStop(0,'rgba(14,23,48,.75)');g2.addColorStop(1,'rgba(14,23,48,0)');
  ctx.fillStyle=g2;ctx.fillRect(0,0,W,H*0.24);
}
function sceneHome(ctx,u,IMG){
  heroRoom(ctx,IMG.r0,u,30,10,0.6,0.3,0.45);
  const kl=springU(u,31.6,SPRING.bouncy);
  pill(ctx,'في بيتك ومشروعك',CX,300,70,900,C.navy,C.gold,{sc:kl,a:kl*3,padX:0.6});
  ['جدار مميز بلمسة راقية','عزل حراري وخفيف الوزن','تركيب سريع باللصق'].forEach((c,i)=>chip(ctx,u,33+i*2,c,1030+i*150));
}
function sceneChoose(ctx,u){
  fill(ctx,C.cream);
  const w=(uu)=>springU(u,uu,SPRING.snappy);
  T(ctx,'كيف تختار لونك؟',CX,430,80,900,C.navy,{a:w(40.2)*3,dy:(1-w(40.2))*40});
  const rows=[['واجهة خارجية','لون رملي أو فاتح'],['جدار داخلي','أبيض أو رمادي ناعم'],['لمسة فخمة','تدرّج فحمي غامق']];
  rows.forEach((r,i)=>{
    const k=springU(u,40.8+i*1.5,SPRING.bouncy); if(k<=0)return;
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
  const k=springU(u,50,SPRING.bouncy),size=320;
  ctx.save();ctx.globalAlpha*=clamp(k*2);
  rrect(ctx,CX-size/2,430,size,size,64);ctx.fillStyle='#fff';ctx.shadowColor='rgba(22,33,61,.16)';ctx.shadowBlur=50;ctx.shadowOffsetY=20;ctx.fill();ctx.shadowColor='transparent';
  if(IMG.texa)ctx.drawImage(IMG.texa,CX-size/2+34,464,size-68,size-68);
  ctx.restore();
  T(ctx,'تِكسا للديكور',CX,900,70,900,C.navy,{a:springU(u,50.4,SPRING.snappy)*3});
  const k2=springU(u,51.3,SPRING.bouncy);
  pill(ctx,'اطلب الحين',CX,1040,92,900,C.navy,C.gold,{sc:k2,a:k2*3,padX:0.7});
  const k3=springU(u,52.2,SPRING.snappy);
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
    else if(u<30.2){ ctx.save(); const o=E.inCubic(prog(u,29.7,30.15)); ctx.globalAlpha=1-o; scenePalette(ctx,u,IMG); ctx.restore(); logoTop(ctx,u,IMG); }
    else if(u<40.2){ ctx.save(); const o=E.inCubic(prog(u,39.7,40.15)); ctx.globalAlpha=1-o; sceneHome(ctx,u,IMG); ctx.restore(); logoTop(ctx,u,IMG); }
    else if(u<50.1) sceneChoose(ctx,u);
    else sceneEnd(ctx,u,IMG);
  },
});
