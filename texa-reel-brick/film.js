// بديل الطوب تكسا — panel showcase on brand background. Pure function of time; music only, no VO.
import * as M from './lib/motion.js';
const { W, H, FORMAT, E, prog, lerp, clamp, springU, springKeys, SPRING, wobble, shake, font, fill, cover, rrect, bump, TAU } = M;

const C = { cream:'#faf9f7', navy:'#16213d', orange:'#cc5500', gold:'#e8b33d', grey:'#5b6478', white:'#fff', line:'#eee6da' };
const FACE = 'Tj, TjL';
const S = FORMAT.safe, CX = S.x + S.w / 2;

const HITS = [
  [0,'hook','impact'],[2,'w','pop',{pitch:'A4'}],[3,'w','pop',{pitch:'C5'}],[4,'chip','click'],
  [8,'to homes','whoosh',{len:0.5}],[13.3,'card','pop',{pitch:'A4'}],[18.7,'card','pop',{pitch:'C5'}],[11,'chip','pop',{pitch:'D5'}],[14,'chip','pop',{pitch:'E5'}],[17,'chip','pop',{pitch:'F#5'}],
  [24,'to cafes','whoosh',{len:0.5,from:600,to:2400}],[29.3,'card','pop',{pitch:'A4'}],[34.7,'card','pop',{pitch:'C5'}],[27,'chip','pop',{pitch:'D5'}],[30,'chip','pop',{pitch:'E5'}],[33,'chip','pop',{pitch:'F#5'}],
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
// a product chip (check + text) sliding from the right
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
// warm navy brand backdrop with a soft glow behind the panel
function backdrop(ctx,u,u0){
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#1b2746');g.addColorStop(0.55,'#141f3a');g.addColorStop(1,'#0e1730');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // soft warm radial glow drifting slowly
  const p=clamp((u-u0)/10);
  const gx=W*(0.5+0.08*Math.sin((u)*0.25)), gy=H*0.40;
  const rg=ctx.createRadialGradient(gx,gy,60,gx,gy,W*0.9);
  rg.addColorStop(0,'rgba(204,85,0,.16)');rg.addColorStop(1,'rgba(204,85,0,0)');
  ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);
}
// a brick panel presented as a large floating card with ken-burns drift
function panelCard(ctx,img,u,u0,dur){
  backdrop(ctx,u,u0);
  if(!img)return;
  const p=clamp((u-u0)/dur);
  const iw=img.width,ih=img.height,ar=iw/ih;
  // card fills most of the width, centered a bit above middle
  const cw=W*0.96, ch=cw/ar;
  const scale=1.0+0.06*p; // slow push
  const drift=Math.sin((u-u0)*0.4)*14;
  const cwS=cw*scale, chS=ch*scale;
  const x=(W-cwS)/2, y=H*0.30-chS/2+drift;
  ctx.save();
  ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=60;ctx.shadowOffsetY=26;
  rrect(ctx,x,y,cwS,chS,38);ctx.fillStyle='#0e1730';ctx.fill();
  ctx.shadowColor='transparent';
  ctx.save();rrect(ctx,x,y,cwS,chS,38);ctx.clip();
  ctx.drawImage(img,x,y,cwS,chS);ctx.restore();
  ctx.restore();
  // bottom scrim so white text sits clean
  const g=ctx.createLinearGradient(0,H*0.5,0,H);
  g.addColorStop(0,'rgba(14,23,48,0)');g.addColorStop(1,'rgba(14,23,48,.9)');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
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
  panelCard(ctx,IMG.r5,u,0,8);
  const w=(uu)=>springU(u,uu,SPRING.snappy);
  T(ctx,'بديل الطوب',CX,980,110,900,'#fff',{a:w(1.6)*3,dy:(1-w(1.6))*50,shadow:true});
  T(ctx,'دفء وطابع الطوب الحقيقي',CX,1100,80,900,'#fff',{a:w(2.3)*3,dy:(1-w(2.3))*50,shadow:true});
  const kp=springU(u,3.2,SPRING.bouncy);
  pill(ctx,'اختر الصح لجدارك',CX,1250,76,900,C.orange,'#fff',{sc:kp,a:kp*3});
  const kc=springU(u,4,SPRING.snappy);
  T(ctx,'داخلي · خارجي · كافيهات ومطاعم',CX,1380,46,700,'#ffe9d6',{a:kc*3,shadow:true});
}
function sceneUse(ctx,u,u0,len,imgs,label,chips){
  const lu=u-u0;
  const seg=(imgs.length>1)?(len/imgs.length):len;
  const idx=Math.min(imgs.length-1,Math.floor(lu/seg));
  panelCard(ctx,imgs[idx],u,u0+idx*seg,seg+0.5);
  const kl=springU(u,u0+1.6,SPRING.bouncy);
  pill(ctx,label,CX,300,70,900,C.navy,C.gold,{sc:kl,a:kl*3,padX:0.6});
  chips.forEach((c,i)=>chip(ctx,u,u0+3+i*2,c,1040+i*150));
}
function sceneChoose(ctx,u){
  fill(ctx,C.cream);
  const w=(uu)=>springU(u,uu,SPRING.snappy);
  T(ctx,'كيف تختار طوبك؟',CX,430,80,900,C.navy,{a:w(40.2)*3,dy:(1-w(40.2))*40});
  const rows=[['جدار داخلي','طوب فاتح وناعم'],['واجهة أو كافيه','طوب غامق وخشن'],['مساحة صغيرة','لون فاتح يوسّع']];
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
    else if(u<24.2){ ctx.save(); const o=E.inCubic(prog(u,23.7,24.15)); ctx.globalAlpha=1-o;
      sceneUse(ctx,u,8,16,[IMG.r0,IMG.r3,IMG.r1],'للبيوت والمجالس',['دفء وطابع الطوب','تركيب باللصق بدون بناء','وزن خفيف وعزل']); ctx.restore(); logoTop(ctx,u,IMG); }
    else if(u<40.2){ ctx.save(); const o=E.inCubic(prog(u,39.7,40.15)); ctx.globalAlpha=1-o;
      sceneUse(ctx,u,24,16,[IMG.r4,IMG.r2,IMG.r5],'للكافيهات والمشاريع',['طابع صناعي عصري','ألوان وأشكال متعددة','مثالي للضيافة']); ctx.restore(); logoTop(ctx,u,IMG); }
    else if(u<50.1) sceneChoose(ctx,u);
    else sceneEnd(ctx,u,IMG);
  },
});
