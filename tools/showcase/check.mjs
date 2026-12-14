#!/usr/bin/env node
/* ==========================================================================
   检查：清单自检、产物解码与预算、首中尾帧差异、页面独立复跑、
   Markdown / HTML 引用大小写与锚点、汇总预算。
   node check.mjs --id M01 | --batch A | --all [--only gif|jpg]
                  [--tmp <目录>] [--md README.md,docs/gallery.md] [--no-pages] [--no-refs]
   任何一项不通过都以非零退出。
   ========================================================================== */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, isAbsolute, join, relative, resolve } from 'node:path';
import {
  ROOT, TMP_ROOT, fmtBytes, frameSamples, launch, openPage, probe, runActions,
} from './lib.mjs';
import { pickScenes, scenes } from './scenes.mjs';

const MB = 1e6;
const BUDGET = {
  readme: { total: 5 * MB, jpg: 1.5 * MB, gif: 3.5 * MB },
  jpg: 5 * MB,
  flow: 20 * MB,
  each: 10 * MB,
  examples: 35 * MB,
};

function parseArgs(argv) {
  const opts = {
    ids: [], batch: null, all: false, only: null, tmp: TMP_ROOT,
    md: ['README.md', 'docs/gallery.md', 'docs/motion.md'], pages: true, refs: true,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--id') opts.ids.push(...argv[++i].split(',').filter(Boolean));
    else if (a === '--batch') opts.batch = argv[++i];
    else if (a === '--all') opts.all = true;
    else if (a === '--only') opts.only = argv[++i];
    else if (a === '--tmp') opts.tmp = resolve(argv[++i]);
    else if (a === '--md') opts.md = argv[++i].split(',').filter(Boolean);
    else if (a === '--no-pages') opts.pages = false;
    else if (a === '--no-refs') opts.refs = false;
    else if (a === '--help' || a === '-h') opts.help = true;
    else throw new Error(`未知参数：${a}`);
  }
  return opts;
}

function usage() {
  console.log('用法：node check.mjs --id M01 | --batch A | --all [--only gif|jpg] [--tmp 目录] [--md 文件,文件] [--no-pages] [--no-refs]');
  console.log(`可用 ID：${scenes.map((s) => `${s.id}(${s.batch})`).join(' ')}`);
}

/* ---------- 清单自检：ID、输出路径、扩展名、源文件、必填字段 ---------- */
function checkManifest() {
  const problems = [];
  const ids = new Set();
  const outs = new Map();
  for (const s of scenes) {
    if (ids.has(s.id)) problems.push(`ID 重复：${s.id}`);
    ids.add(s.id);
    if (outs.has(s.out)) problems.push(`输出路径重复：${s.out}（${outs.get(s.out)} 与 ${s.id}）`);
    outs.set(s.out, s.id);
    const ext = extname(s.out).toLowerCase();
    if (ext !== `.${s.kind}`) problems.push(`${s.id}：kind=${s.kind} 与扩展名 ${ext} 不符`);
    if (!s.out.startsWith('examples/')) problems.push(`${s.id}：输出不在 examples/ 下（${s.out}）`);
    if (!existsSync(resolve(ROOT, s.source))) problems.push(`${s.id}：源文件不存在 ${s.source}`);
    if (!s.viewport?.width || !s.viewport?.height) problems.push(`${s.id}：缺视口`);
    if (s.kind === 'gif' && (!s.encode?.width || !s.encode?.fps)) problems.push(`${s.id}：缺编码参数`);
    if (s.kind === 'gif' && !Array.isArray(s.duration)) problems.push(`${s.id}：缺时长区间`);
  }
  return problems;
}

/* ---------- 产物：可解码、尺寸、帧数、时长、首中尾差异、体积 ---------- */
async function checkArtifact(scene, tmp) {
  const file = resolve(ROOT, scene.out);
  if (!existsSync(file)) return { problems: [`漏图：${scene.out}`], info: null };
  let info;
  try {
    info = await probe(file);
  } catch (e) {
    return { problems: [`无法解码：${String(e.message || e).split('\n')[0]}`], info: null };
  }
  const problems = [];
  if (!info.width || !info.height) problems.push(`尺寸异常 ${info.width}×${info.height}`);
  if (scene.kind === 'gif') {
    if (info.frames < 8) problems.push(`帧数过少：${info.frames}`);
    if (Array.isArray(scene.duration)) {
      const [lo, hi] = scene.duration;
      if (info.duration < lo - 0.05 || info.duration > hi + 0.05) {
        problems.push(`时长 ${info.duration.toFixed(2)}s 不在 ${lo}–${hi}s 内`);
      }
    }
    try {
      const { differs } = await frameSamples(file, join(tmp, scene.id));
      if (!differs) problems.push('首、中、尾帧完全相同，画面没有变化');
    } catch (e) {
      problems.push(`抽帧失败：${String(e.message || e).split('\n')[0]}`);
    }
  }
  if (scene.budget && info.size > scene.budget) {
    problems.push(`体积 ${fmtBytes(info.size)} 超过上限 ${fmtBytes(scene.budget)}`);
  }
  return { problems, info };
}

/* ---------- 页面独立复跑：重放操作并等待断言成立，同时收控制台与外部请求 ---------- */
async function checkPage(browser, scene) {
  const { context, page, issues } = await openPage(browser, scene);
  try {
    await runActions(page, scene.actions || []);
    if (scene.success) await page.waitForFunction(scene.success, null, { timeout: 10000, polling: 50 });
  } finally {
    await context.close();
  }
  const problems = [];
  if (issues.console.length) problems.push(`控制台错误 ${issues.console.length} 条：${issues.console[0]}`);
  if (issues.pageErrors.length) problems.push(`页面异常：${issues.pageErrors[0]}`);
  if (issues.external.length) problems.push(`外部请求：${issues.external[0]}`);
  return problems;
}

/* ---------- 引用：本地路径必须存在，且大小写与磁盘一致；锚点必须在目标文件里 ---------- */
function slug(heading) {
  return heading.toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
}

function anchorsOf(text) {
  const set = new Set();
  for (const m of text.matchAll(/^#{1,6}\s+(.+?)\s*$/gm)) set.add(slug(m[1]));
  for (const m of text.matchAll(/\b(?:id|name)\s*=\s*"([^"]+)"/g)) set.add(m[1]);
  return set;
}

function caseExactPath(abs) {
  const rel = relative(ROOT, abs);
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) return false;
  let cur = ROOT;
  for (const seg of rel.split(/[\\/]/)) {
    if (!seg || seg === '.') continue;
    if (!readdirSync(cur).includes(seg)) return false;
    cur = join(cur, seg);
  }
  return true;
}

function collectRefs(text) {
  const refs = [];
  for (const m of text.matchAll(/(!?)\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) {
    refs.push({ path: m[2], media: m[1] === '!' });
  }
  for (const m of text.matchAll(/<img\b[^>]*\bsrc\s*=\s*"([^"]+)"/gi)) refs.push({ path: m[1], media: true });
  for (const m of text.matchAll(/<a\b[^>]*\bhref\s*=\s*"([^"]+)"/gi)) refs.push({ path: m[1], media: false });
  return refs;
}

function checkReferences(mdFiles) {
  const problems = [];
  const readmeMedia = new Map();
  const anchorCache = new Map();

  for (const md of mdFiles) {
    const file = resolve(ROOT, md);
    if (!existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    for (const ref of collectRefs(text)) {
      if (/^(https?:|mailto:|tel:|data:)/.test(ref.path)) continue;
      const [pathPart, frag] = ref.path.split('#');
      if (!pathPart) continue;
      const abs = resolve(dirname(file), pathPart);
      if (!existsSync(abs)) {
        problems.push(`${md}：引用不存在 ${ref.path}`);
        continue;
      }
      if (!caseExactPath(abs)) problems.push(`${md}：路径大小写与磁盘不一致 ${ref.path}`);
      if (frag && extname(abs).toLowerCase() === '.md') {
        if (!anchorCache.has(abs)) anchorCache.set(abs, anchorsOf(readFileSync(abs, 'utf8')));
        if (!anchorCache.get(abs).has(frag)) problems.push(`${md}：锚点 #${frag} 在 ${pathPart} 里找不到`);
      }
      if (ref.media && md === 'README.md') {
        readmeMedia.set(abs, ref.path);
        const rel = relative(ROOT, abs).split(/[\\/]/).join('/');
        if (!rel.startsWith('examples/')) problems.push(`README.md：内嵌媒体不在 examples/ 下 ${ref.path}`);
      }
    }
  }

  const sum = { jpg: 0, gif: 0, other: 0 };
  for (const abs of readmeMedia.keys()) {
    const ext = extname(abs).toLowerCase();
    const size = statSync(abs).size;
    if (ext === '.jpg' || ext === '.jpeg') sum.jpg += size;
    else if (ext === '.gif') sum.gif += size;
    else sum.other += size;
  }
  const total = sum.jpg + sum.gif + sum.other;
  if (sum.jpg > BUDGET.readme.jpg) problems.push(`README 内嵌 JPG ${fmtBytes(sum.jpg)} 超过 ${fmtBytes(BUDGET.readme.jpg)}`);
  if (sum.gif > BUDGET.readme.gif) problems.push(`README 内嵌 GIF ${fmtBytes(sum.gif)} 超过 ${fmtBytes(BUDGET.readme.gif)}`);
  if (total > BUDGET.readme.total) problems.push(`README 内嵌媒体 ${fmtBytes(total)} 超过 ${fmtBytes(BUDGET.readme.total)}`);

  return { problems, readme: { count: readmeMedia.size, ...sum, total } };
}

/* ---------- 汇总预算：按文件类型与目录统计 examples/ ---------- */
function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    if (statSync(abs).isDirectory()) walk(abs, out);
    else out.push(abs);
  }
  return out;
}

function checkTotals() {
  const problems = [];
  const files = walk(resolve(ROOT, 'examples'));
  const rel = (f) => relative(ROOT, f).split(/[\\/]/).join('/');
  const sizeOf = (list) => list.reduce((n, f) => n + statSync(f).size, 0);
  const jpgs = files.filter((f) => extname(f).toLowerCase() === '.jpg');
  const flow = files.filter((f) => /^examples\/motion\/[^/]+\.gif$/.test(rel(f)));
  const each = files.filter((f) => /^examples\/motion\/each\/[^/]+\.gif$/.test(rel(f)));
  const stray = files.filter((f) => !/\.(jpg|gif)$/.test(f));

  const totals = {
    jpg: { count: jpgs.length, size: sizeOf(jpgs), cap: BUDGET.jpg },
    flow: { count: flow.length, size: sizeOf(flow), cap: BUDGET.flow },
    each: { count: each.length, size: sizeOf(each), cap: BUDGET.each },
    examples: { count: files.length, size: sizeOf(files), cap: BUDGET.examples },
  };
  if (totals.jpg.size > BUDGET.jpg) problems.push(`全部 JPG ${fmtBytes(totals.jpg.size)} 超过 ${fmtBytes(BUDGET.jpg)}`);
  if (totals.flow.size > BUDGET.flow) problems.push(`流程 GIF ${fmtBytes(totals.flow.size)} 超过 ${fmtBytes(BUDGET.flow)}`);
  if (totals.each.size > BUDGET.each) problems.push(`局部 GIF ${fmtBytes(totals.each.size)} 超过 ${fmtBytes(BUDGET.each)}`);
  if (totals.examples.size > BUDGET.examples) problems.push(`examples/ 总量 ${fmtBytes(totals.examples.size)} 超过 ${fmtBytes(BUDGET.examples)}`);
  if (stray.length) problems.push(`examples/ 里有非 JPG/GIF 文件：${stray.map(rel).join(', ')}`);
  return { problems, totals };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.ids.length && !opts.batch && !opts.all)) { usage(); process.exit(opts.help ? 0 : 1); }
  const list = pickScenes(opts);
  if (!list.length) { console.log('没有匹配的场景。'); usage(); process.exit(1); }

  const failed = [];
  const note = (scope, problems) => problems.forEach((p) => failed.push(`${scope}：${p}`));

  note('清单', checkManifest());

  let browser = null;
  if (opts.pages) browser = await launch();
  const rows = [];
  for (const scene of list) {
    const problems = [];
    const { problems: artProblems, info } = await checkArtifact(scene, join(opts.tmp, 'check'));
    problems.push(...artProblems);
    if (opts.pages) {
      try {
        problems.push(...await checkPage(browser, scene));
      } catch (e) {
        problems.push(`复跑失败：${String(e.message || e).split('\n').slice(0, 3).join(' / ')}`);
      }
    }
    rows.push({ scene, info, problems });
    note(scene.id, problems);
  }
  if (browser) await browser.close();

  let readme = null;
  if (opts.refs) {
    const r = checkReferences(opts.md);
    readme = r.readme;
    note('引用', r.problems);
  }

  const { problems: totalProblems, totals } = checkTotals();
  if (opts.all) note('汇总', totalProblems);

  console.log('结果：');
  for (const { scene, info, problems } of rows) {
    const dims = info ? `${info.width}×${info.height}` : '—';
    const extra = info && scene.kind === 'gif' ? `${info.frames} 帧 · ${info.duration.toFixed(2)}s` : '';
    const size = info ? fmtBytes(info.size) : '—';
    console.log(`  ${problems.length ? '✗' : '✓'} ${scene.id.padEnd(16)} ${dims.padEnd(11)} ${size.padEnd(9)} ${extra}`);
    problems.forEach((p) => console.log(`      ! ${p}`));
  }

  if (readme) {
    console.log(`\nREADME 内嵌媒体 ${readme.count} 个：JPG ${fmtBytes(readme.jpg)} / GIF ${fmtBytes(readme.gif)} / 合计 ${fmtBytes(readme.total)}`);
  }
  const line = (label, t) => `${label} ${String(t.count).padStart(2)} 个 ${fmtBytes(t.size).padStart(9)} / 上限 ${fmtBytes(t.cap)}`;
  console.log(`examples 汇总${opts.all ? '' : '（未满额，仅提示）'}：`);
  console.log(`  ${line('全部 JPG', totals.jpg)}`);
  console.log(`  ${line('流程 GIF', totals.flow)}`);
  console.log(`  ${line('局部 GIF', totals.each)}`);
  console.log(`  ${line('examples', totals.examples)}`);
  totalProblems.forEach((p) => console.log(`      ! ${p}`));

  if (failed.length) {
    console.log(`\n未通过 ${failed.length} 项：`);
    failed.forEach((p) => console.log(`  - ${p}`));
    process.exit(1);
  }
  console.log('\n全部通过。');
}

main().catch((e) => { console.error(e); process.exit(1); });
