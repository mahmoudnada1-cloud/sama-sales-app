import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import path from 'path'; import fs from 'fs';
const R = path.resolve('../texa-eoy-reel'); const A = path.resolve('assets');
const css = `
@font-face{font-family:D;src:url(file://${R}/fonts/tajawal-arabic-900-normal.woff2);unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:D;src:url(file://${R}/fonts/tajawal-latin-900-normal.woff2);unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:U;src:url(file://${R}/fonts/tajawal-arabic-700-normal.woff2);unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:U;src:url(file://${R}/fonts/tajawal-latin-700-normal.woff2);unicode-range:U+0000-00FF,U+2000-206F}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1350px;direction:rtl;font-family:U;background:#A30D25;color:#fff;position:relative;overflow:hidden}
.top{position:absolute;top:44px;right:56px;left:56px;display:flex;justify-content:space-between;align-items:center}
.logo{display:flex;align-items:center;gap:16px;font-family:D;font-size:34px}
.logo img{width:76px;height:76px;border-radius:16px;background:#fff}
.tag{background:#fff;color:#A30D25;font-family:D;font-size:30px;padding:10px 26px;border-radius:999px}
.foot{position:absolute;bottom:40px;right:56px;left:56px;display:flex;justify-content:space-between;align-items:center;font-size:30px}
.foot b{background:#fff;color:#A30D25;padding:10px 24px;border-radius:999px;font-family:D;direction:ltr}
.foot span{color:#FFE6B0}
h1{font-family:D;line-height:1.15}
.pill{display:inline-block;background:#FFF7EA;color:#2a0a10;border-radius:999px;padding:10px 26px;font-size:30px}
.cream{color:#FFE6B0}
`;
const top = `<div class="top"><div class="logo"><img src="file://${R}/assets/logo.png"><span>تكسا ديكور</span></div><div class="tag">عروض نهاية العام</div></div>`;
const foot = `<div class="foot"><span>حتى نفاذ الكمية</span><b>texadecore.store</b></div>`;
const product = p => `<style>${css}
.img{position:absolute;top:160px;right:56px;left:56px;height:500px;border-radius:36px;overflow:hidden;box-shadow:0 20px 50px #0006;background:#fff}
.img{padding:14px;display:flex;align-items:center;justify-content:center}.img img{width:100%;height:100%;object-fit:contain;border-radius:14px}
.badge{position:absolute;top:186px;left:82px;background:#A30D25;color:#fff;font-family:D;font-size:40px;padding:12px 26px;border-radius:20px;transform:rotate(-4deg)}
.info{position:absolute;top:690px;right:56px;left:56px}
h1{font-size:${p.fs||74}px}
.specs{display:flex;gap:14px;flex-wrap:wrap;margin-top:22px}
.price{position:absolute;bottom:116px;right:56px;left:56px;display:flex;flex-direction:column;align-items:flex-start;gap:18px}
.num{font-family:D;font-size:${p.price>99?190:230}px;line-height:.8;direction:ltr}
.num small{font-size:60px;font-family:D;margin-right:14px}
.was{background:#7E0A1C;border-radius:22px;padding:12px 26px;font-size:34px;color:#FFE6B0}
</style>${top}
<div class="img"><img src="file://${A}/${p.id}.jpg"></div>
<div class="info"><h1>${p.name}</h1><div class="specs">${p.specs.map(s=>`<span class="pill">${s}</span>`).join('')}</div></div>
<div class="price"><div style="display:flex;align-items:flex-end;gap:18px"><span class="num">${p.price}</span><span style="font-family:D;font-size:64px;padding-bottom:6px">ريال</span></div><div class="was">السعر السابق ${p.was} ريال</div></div>${foot}`;

const wall = `<style>${css}
.h{position:absolute;top:170px;right:56px;left:56px}
.h h1{font-size:88px;white-space:nowrap}.h p{font-size:40px;margin-top:10px;color:#FFE6B0}
.row{position:absolute;right:56px;left:56px;height:330px;background:#FFF7EA;color:#2a0a10;border-radius:36px;display:flex;overflow:hidden}
.row img{width:330px;height:100%;object-fit:cover}
.row .t{flex:1;padding:30px 36px}
.row h2{font-family:D;font-size:44px;white-space:nowrap}
.row .c{font-size:32px;margin-top:8px;color:#5a3a3f}
.row .n{font-family:D;font-size:104px;color:#A30D25;line-height:1;margin-top:14px}
.row .n span{font-size:46px}
.row .w{font-size:28px;color:#5a3a3f}
.note{position:absolute;bottom:112px;right:56px;left:56px;font-size:27px;color:#FFE6B0}
</style>${top}
<div class="h"><h1>جدار تلفزيون كامل بكم؟</h1><p>جدار عرض 3 متر × ارتفاع 2.90 متر</p></div>
<div class="row" style="top:440px"><img src="file://${A}/35951.jpg"><div class="t"><h2>بديل الخشب السادة · بيج</h2><div class="c">5 ألواح عرض 60 سم × 79 ريال</div><div class="n">395 <span>ريال</span></div><div class="w">بالسعر السابق 645 ريال</div></div></div>
<div class="row" style="top:800px"><img src="file://${A}/35978.jpg"><div class="t"><h2>بديل خشب مضلّع · بني</h2><div class="c">20 لوح × 19 ريال</div><div class="n">380 <span>ريال</span></div><div class="w">بالسعر السابق 700 ريال</div></div></div>
<div class="note">الحساب للألواح فقط، بدون الإكسسوارات ونسبة الهالك.</div>
<div class="foot"><span>حتى نفاذ الكمية</span><b>texadecore.store</b></div>`;

const marble = `<style>${css}
.h{position:absolute;top:170px;right:56px;left:56px}.h h1{font-size:110px}.h p{font-size:40px;color:#FFE6B0;margin-top:6px}
.g{position:absolute;top:420px;right:56px;left:56px;display:flex;gap:22px}
.c{flex:1;background:#FFF7EA;color:#2a0a10;border-radius:32px;overflow:hidden;text-align:center;padding-bottom:26px}
.c img{width:100%;height:400px;object-fit:cover}
.c h2{font-family:D;font-size:50px;margin-top:18px}
.c .n{font-family:D;font-size:120px;color:#A30D25;line-height:1}
.c .r{font-family:D;font-size:38px;color:#A30D25}
.c .w{font-size:25px;color:#5a3a3f;margin-top:8px}
</style>${top}
<div class="h"><h1>بديل الرخام</h1><p>ثلاثة ألوان · أي واحد يناسب بيتك؟</p></div>
<div class="g">${[['36138','البيج',95,160],['36150','الرمادي',99,155],['36141','الأبيض 3D',179,319]].map(m=>`<div class="c"><img src="file://${A}/${m[0]}.jpg"><h2>${m[1]}</h2><div class="n">${m[2]}</div><div class="r">ريال</div><div class="w">السعر السابق ${m[3]}</div></div>`).join('')}</div>${foot}`;

const P = [
 {id:'35978',name:'بديل خشب مضلّع',specs:['اللون: بني','155 × 9 × 2900 مم','مقاوم للرطوبة'],price:19,was:35,save:46},
 {id:'36085',name:'بديل خشب مضلّع عريض',specs:['اللون: رمادي','203 × 25 × 2900 مم','بروز ثلاثي الأبعاد'],price:29,was:45,save:36,fs:66},
 {id:'35951',name:'بديل الخشب السادة',specs:['اللون: بيج','600 × 8 × 2900 مم','مقاوم للرطوبة والخدش'],price:79,was:129,save:39},
 {id:'35969',name:'بديل الخشب السادة',specs:['اللون: بني','400 × 8 × 2900 مم','مقاوم للرطوبة والخدش'],price:49,was:75,save:35},
 {id:'36141',name:'بديل الرخام 3D',specs:['اللون: أبيض','سطح ثلاثي الأبعاد 3D'],price:179,was:319,save:44},
 {id:'36138',name:'بديل الرخام البيج',specs:['اللون: بيج','سطح بارز Embossed'],price:95,was:160,save:41},
];
const b = await chromium.launch(); const pg = await b.newPage({viewport:{width:1080,height:1350}});
const shot = async (html,name)=>{ fs.writeFileSync('out/_t.html',`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><body>${html}</body></html>`); await pg.goto('file://'+path.resolve('out/_t.html')); await pg.evaluate(()=>document.fonts.ready); await pg.waitForTimeout(300); await pg.screenshot({path:`out/${name}.png`}); };
for (const [i,p] of P.entries()) await shot(product(p),`${i+1}-${p.id}`);
await shot(wall,'7-wall'); await shot(marble,'8-marble');
fs.unlinkSync('out/_t.html'); await b.close();
