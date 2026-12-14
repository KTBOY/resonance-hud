#!/usr/bin/env node
/* ==========================================================================
   对比度实测：把文本元素临时隐藏后取真实渐变底，按 WCAG 算当前值与候选令牌的最差对比度。
   node contrast.mjs [--tmp <目录>]
   只量不改：不写共享 CSS，取值确认后再同步 SKILL.md 与 assets/resonance.css。
   ========================================================================== */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ROOT, TMP_ROOT, launch, openPage } from './lib.mjs';

const VP = { width: 1440, height: 890 };
const HUD_VP = { width: 1440, height: 720 };
const LAUNCHER_VP = { width: 1440, height: 780 };

/* 三处真实信息位：设置页标签、HUD 坐标、启动器日期；另带两处次要中文/拉丁文本 */
const SPOTS = [
  { id: 'settings-label', source: 'templates/settings.html', viewport: VP, selector: '.cat[data-cat="display"] .card-head .en', token: 'gold', note: '设置页拉丁标签' },
  { id: 'settings-hint', source: 'templates/settings.html', viewport: VP, selector: '.cat[data-cat="display"] .hint', token: 'cream', note: '设置页刻度说明' },
  { id: 'hud-coord', source: 'templates/hud.html', viewport: HUD_VP, selector: '.minimap .coord', token: 'gold', note: 'HUD 小地图坐标' },
  { id: 'hud-key', source: 'templates/hud.html', viewport: HUD_VP, selector: '.slot .key', token: 'cream', note: 'HUD 技能键位' },
  { id: 'launcher-date', source: 'templates/launcher.html', viewport: LAUNCHER_VP, selector: '.tl-item .date', token: 'gold', note: '启动器公告日期' },
  { id: 'launcher-hint', source: 'templates/launcher.html', viewport: LAUNCHER_VP, selector: '.hint', token: 'cream', note: '启动器版本说明' },
];

const TOKENS = {
  gold: { name: '--gold-dim → --gold-text', rgb: [201, 172, 103], current: 0.3, candidate: 0.68, sweep: [0.3, 0.45, 0.55, 0.68] },
  cream: { name: '--cream-dim', rgb: [250, 250, 233], current: 0.45, candidate: 0.5, sweep: [0.45, 0.5, 0.55, 0.6] },
};
const NEED = 4.5;

function parseArgs(argv) {
  const opts = { tmp: TMP_ROOT };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--tmp') opts.tmp = resolve(argv[++i]);
    else if (argv[i] === '--help' || argv[i] === '-h') opts.help = true;
    else throw new Error(`未知参数：${argv[i]}`);
  }
  return opts;
}

const chan = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * chan(r) + 0.7152 * chan(g) + 0.0722 * chan(b);
function ratio(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
}
const over = (rgb, alpha, bg) => rgb.map((c, i) => Math.round(alpha * c + (1 - alpha) * bg[i]));
const hex = ([r, g, b]) => `#${[r, g, b].map((c) => c.toString(16).padStart(2, '0')).join('')}`;

function parseColor(str) {
  const m = str.match(/rgba?\(([^)]+)\)/);
  if (!m) throw new Error(`读不到颜色：${str}`);
  const [r, g, b, a = '1'] = m[1].split(',').map((v) => Number(v.trim()));
  return [r, g, b, a];
}

/* 隐藏文本后截元素框，在页面里解 PNG，按相对亮度取 10 / 50 / 90 分位 */
async function sampleBackground(page, selector) {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`找不到元素：${selector}`);
  const clip = {
    x: Math.max(0, Math.floor(box.x)), y: Math.max(0, Math.floor(box.y)),
    width: Math.max(1, Math.ceil(box.width)), height: Math.max(1, Math.ceil(box.height)),
  };
  await page.evaluate((s) => { document.querySelector(s).style.visibility = 'hidden'; }, selector);
  const png = (await page.screenshot({ clip, type: 'png' })).toString('base64');
  await page.evaluate((s) => { document.querySelector(s).style.visibility = ''; }, selector);

  return page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const px = ctx.getImageData(0, 0, c.width, c.height).data;
    const chan = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
    const rows = [];
    for (let i = 0; i < px.length; i += 4) {
      const rgb = [px[i], px[i + 1], px[i + 2]];
      rows.push([0.2126 * chan(rgb[0]) + 0.7152 * chan(rgb[1]) + 0.0722 * chan(rgb[2]), rgb]);
    }
    rows.sort((p, q) => p[0] - q[0]);
    const at = (q) => rows[Math.min(rows.length - 1, Math.floor(rows.length * q))][1];
    return { p10: at(0.1), p50: at(0.5), p90: at(0.9), pixels: rows.length };
  }, png);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) { console.log('用法：node contrast.mjs [--tmp 目录]'); return; }

  const browser = await launch();
  const rows = [];
  for (const spot of SPOTS) {
    const { context, page } = await openPage(browser, spot);
    try {
      const bg = await sampleBackground(page, spot.selector);
      const color = parseColor(await page.evaluate((s) => getComputedStyle(document.querySelector(s)).color, spot.selector));
      const size = await page.evaluate((s) => getComputedStyle(document.querySelector(s)).fontSize, spot.selector);
      const t = TOKENS[spot.token];
      const worst = bg.p90;
      const current = ratio(over(color.slice(0, 3), color[3], worst), worst);
      const candidate = ratio(over(t.rgb, t.candidate, worst), worst);
      const sweep = t.sweep.map((a) => ({ alpha: a, ratio: ratio(over(t.rgb, a, worst), worst) }));
      let minAlpha = null;
      for (let a = 0.3; a <= 1.0001; a += 0.01) {
        if (ratio(over(t.rgb, a, worst), worst) >= NEED) { minAlpha = Number(a.toFixed(2)); break; }
      }
      rows.push({ spot, bg, color, size, current, candidate, sweep, minAlpha });
    } finally {
      await context.close();
    }
  }
  await browser.close();

  console.log(`判定线：次要文本 ≥ ${NEED}:1（WCAG AA 常规文本）。最差底色取元素框内相对亮度 90 分位。\n`);
  for (const r of rows) {
    const { spot, bg, color } = r;
    console.log(`■ ${spot.note} · ${spot.source} · ${spot.selector} · ${r.size}`);
    console.log(`  底色 ${hex(bg.p10)} → ${hex(bg.p50)} → ${hex(bg.p90)}（${bg.pixels} 像素）`);
    console.log(`  当前 ${color.join(', ')} → ${r.current.toFixed(2)}:1 ${r.current >= NEED ? '✓' : '✗'}`);
    const cand = TOKENS[spot.token];
    console.log(`  候选 ${cand.name} α ${cand.candidate} → ${r.candidate.toFixed(2)}:1 ${r.candidate >= NEED ? '✓' : '✗'}`);
    console.log(`  达标所需最小 α：${r.minAlpha == null ? '到 1.0 仍不达标' : r.minAlpha}`);
    console.log(`  扫描 ${r.sweep.map((s) => `α${s.alpha}=${s.ratio.toFixed(2)}`).join('  ')}`);
  }

  mkdirSync(opts.tmp, { recursive: true });
  const report = join(opts.tmp, `contrast-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  writeFileSync(report, `${JSON.stringify({ when: new Date().toISOString(), need: NEED, rows }, null, 2)}\n`);
  console.log(`\n报告：${report}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
