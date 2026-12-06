import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import path from 'path'; import fs from 'fs';
const R = path.resolve('../texa-eoy-reel');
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
const foot = `<div class="foot"><span>حتى نفاذ الكمية · السعر للّوح</span><b>texadecore.store</b></div>`;
const product = p => `<style>${css}
.img{position:absolute;top:160px;right:56px;left:56px;height:560px;border-radius:36px;overflow:hidden;box-shadow:0 20px 50px #0006;background:#fff}
.img img{width:100%;height:100%;object-fit:cover}
.badge{position:absolute;top:186px;left:82px;background:#A30D25;color:#fff;font-family:D;font-size:40px;padding:12px 26px;border-radius:20px;transform:rotate(-4deg)}
.info{position:absolute;top:752px;right:56px;left:56px}
h1{font-size:${p.fs||74}px}
.specs{display:flex;gap:14px;flex-wrap:wrap;margin-top:22px}
.price{position:absolute;bottom:118px;right:56px;left:56px;display:flex;align-items:flex-end;justify-content:space-between}
.num{font-family:D;font-size:230px;line-height:.8;direction:ltr}
.num small{font-size:60px;font-family:D;margin-right:14px}
.was{background:#7E0A1C;border-radius:22px;padding:14px 26px;font-size:36px;color:#FFE6B0;margin-bottom:10px}
</style>${top}
<div class="img"><img src="file://${R}/assets/p/${p.id}.jpg"></div><div class="badge">وفّر ${p.save}%</div>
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
<div class="row" style="top:440px"><img src="file://${R}/assets/p/35959.jpg"><div class="t"><h2>بديل الخشب السادة · رمادي</h2><div class="c">8 ألواح × 45 ريال</div><div class="n">360 <span>ريال</span></div><div class="w">بالسعر السابق 600 ريال</div></div></div>
<div class="row" style="top:800px"><img src="file://${R}/assets/p/35973.jpg"><div class="t"><h2>بديل خشب مضلّع · بيج</h2><div class="c">20 لوح × 19 ريال</div><div class="n">380 <span>ريال</span></div><div class="w">بالسعر السابق 700 ريال</div></div></div>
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
<div class="g">${[['36140','البني',85,139],['36148','الأبيض',90,139],['36151','اللامع',99,155]].map(m=>`<div class="c"><img src="file://${R}/assets/p/${m[0]}.jpg"><h2>${m[1]}</h2><div class="n">${m[2]}</div><div class="r">ريال</div><div class="w">السعر السابق ${m[3]}</div></div>`).join('')}</div>${foot}`;

const P = [
 {id:'35973',name:'بديل خشب مضلّع',specs:['اللون: بيج','155 × 9 × 2900 مم','مقاوم للرطوبة'],price:19,was:35,save:46},
 {id:'35959',name:'بديل الخشب السادة',specs:['اللون: رمادي','400 × 8 × 2900 مم','مقاوم للرطوبة والخدش'],price:45,was:75,save:40},
 {id:'36090',name:'بديل خشب داخلي',specs:['اللون: أسود','بروفايل ديكور PS','خفيف وقابل للدهان'],price:9,was:13,save:31},
 {id:'36140',name:'بديل الرخام البني',specs:['اللون: بني','سطح مقاوم للرطوبة والبقع'],price:85,was:139,save:39},
 {id:'36148',name:'بديل الرخام الأبيض',specs:['اللون: أبيض','سطح مقاوم للرطوبة والبقع'],price:90,was:139,save:35},
 {id:'36151',name:'بديل الرخام اللامع',specs:['اللون: أبيض','سطح لامع Lamination'],price:99,was:155,save:36},
];
const b = await chromium.launch(); const pg = await b.newPage({viewport:{width:1080,height:1350}});
const shot = async (html,name)=>{ fs.writeFileSync('out/_t.html',`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><body>${html}</body></html>`); await pg.goto('file://'+path.resolve('out/_t.html')); await pg.evaluate(()=>document.fonts.ready); await pg.waitForTimeout(300); await pg.screenshot({path:`out/${name}.png`}); };
for (const [i,p] of P.entries()) await shot(product(p),`${i+1}-${p.id}`);
await shot(wall,'7-wall'); await shot(marble,'8-marble');
fs.unlinkSync('out/_t.html'); await b.close();
