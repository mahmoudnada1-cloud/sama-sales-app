// Texa FB/LinkedIn covers — 1200x630, brand split layout. usage: node build.mjs <spec.json> <outdir>
import pw from '/opt/node-tools/node_modules/playwright/index.js';
const { chromium } = pw;
import fs from 'fs';

const RF = '/home/user/sama-sales-app/texa-carousels/'; // fonts + logo
const RC = '/home/user/sama-sales-app/texa-covers/';
const b64f = (f) => fs.readFileSync(RF + f).toString('base64');
const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const outdir = process.argv[3];
fs.mkdirSync(outdir, { recursive: true });

const C = { cream:'#faf9f7', navy:'#16213d', orange:'#cc5500', gold:'#e8b33d', grey:'#5b6478', white:'#fff' };
const font = (w) => `@font-face{font-family:Tj;src:url(data:font/woff2;base64,${b64f(`ar-${w}.woff2`)}) format('woff2');font-weight:${w};}@font-face{font-family:Tj;src:url(data:font/woff2;base64,${b64f(`la-${w}.woff2`)}) format('woff2');font-weight:${w};unicode-range:U+0000-024F;}`;
const LOGO = `data:image/png;base64,${b64f('logo.png')}`;

const css = (accent) => `
${font(500)}${font(700)}${font(900)}
*{margin:0;box-sizing:border-box;font-family:Tj,sans-serif}
body{width:1200px;height:630px;background:${C.navy};color:#fff;direction:rtl;overflow:hidden;position:relative}
.photo{position:absolute;inset:0 0 0 0;background-size:cover;background-position:center}
.panel{position:absolute;top:0;right:0;width:560px;height:100%;padding:52px 56px;display:flex;flex-direction:column;justify-content:center}
.logo{width:92px;height:92px;object-fit:contain;background:#fff;border-radius:24px;padding:11px;box-shadow:0 8px 22px rgba(0,0,0,.3)}
.kick{display:inline-block;background:${accent};color:#fff;font-weight:900;font-size:28px;padding:9px 26px;border-radius:999px}
</style>`;

function html(s){
  const accent = s.accent || C.orange;
  // photo on the left (LTR left = visual left), navy panel pinned right with gradient blend
  return `<div class="photo" style="background-image:url('${s.photo}')"></div>
  <div style="position:absolute;inset:0;background:linear-gradient(90deg, rgba(16,21,40,.15) 0%, rgba(16,21,40,.55) 42%, rgba(16,21,40,.96) 60%)"></div>
  <div class="panel">
    <div style="display:flex;flex-direction:row;align-items:center;gap:18px;margin-bottom:30px">
      <img class="logo" src="${LOGO}"><span style="font-weight:900;font-size:40px;color:#fff">تِكسا للديكور</span>
    </div>
    <div><span class="kick">${s.kick}</span></div>
    <div style="font-weight:900;font-size:62px;line-height:1.2;margin-top:24px">${s.title}</div>
    <div style="font-weight:700;font-size:32px;line-height:1.5;color:#e9e4da;margin-top:18px">${s.sub}</div>
    <div style="font-weight:700;font-size:26px;color:${C.gold};margin-top:30px;direction:ltr;text-align:right">texadecore.store · 0591409002</div>
  </div>`;
}

const browser = await chromium.launch({ args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
for (const s of spec.covers) {
  const photo = `data:image/png;base64,${fs.readFileSync(RC + s.src).toString('base64')}`;
  await page.setContent(`<!doctype html><html><head><meta charset=utf8><style>${css(s.accent||C.orange)}</style></head><body>${html({ ...s, photo })}</body></html>`);
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${outdir}/${s.name}.png` });
  console.log('->', s.name);
}
await browser.close();
