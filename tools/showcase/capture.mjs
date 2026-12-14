#!/usr/bin/env node
/* ==========================================================================
   采集：按 scenes.mjs 复拍静态图与 GIF。
   node capture.mjs --id M01 | --batch A | --all [--only gif|jpg]
                     [--frames screencast|loop] [--tmp <目录>] [--keep-frames]
                     [--no-cursor] [--dry-run]
   ========================================================================== */
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import {
  DEFAULT_HEAD, DEFAULT_TAIL, ROOT, TMP_ROOT, encodeGif, fmtBytes, injectCursor, launch,
  openPage, preflight, probe, pushSnapshot, resolveClip, runActions, startRecorder,
} from './lib.mjs';
import { pickScenes, scenes } from './scenes.mjs';

function parseArgs(argv) {
  const opts = { ids: [], batch: null, all: false, only: null, frames: 'screencast', tmp: TMP_ROOT, keepFrames: false, cursor: true, dryRun: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--id') opts.ids.push(...argv[++i].split(',').filter(Boolean));
    else if (a === '--batch') opts.batch = argv[++i];
    else if (a === '--all') opts.all = true;
    else if (a === '--only') opts.only = argv[++i];
    else if (a === '--frames') opts.frames = argv[++i];
    else if (a === '--tmp') opts.tmp = resolve(argv[++i]);
    else if (a === '--keep-frames') opts.keepFrames = true;
    else if (a === '--no-cursor') opts.cursor = false;
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--help' || a === '-h') opts.help = true;
    else throw new Error(`未知参数：${a}`);
  }
  return opts;
}

function usage() {
  const ids = scenes.map((s) => `${s.id}(${s.batch})`).join(' ');
  console.log('用法：node capture.mjs --id M01 | --batch A | --all [--only gif|jpg] [--frames screencast|loop] [--tmp 目录] [--keep-frames] [--no-cursor] [--dry-run]');
  console.log(`可用 ID：${ids}`);
}

async function captureJpg(browser, scene, opts, log) {
  const { context, page, issues } = await openPage(browser, scene);
  try {
    await runActions(page, scene.actions || [], log);
    if (scene.success) await page.waitForFunction(scene.success, null, { timeout: 10000, polling: 50 });
    const clip = await resolveClip(page, scene.clip);
    const out = resolve(ROOT, scene.out);
    mkdirSync(dirname(out), { recursive: true });
    const shot = { path: out, type: 'jpeg', quality: 80 };
    if (clip) shot.clip = clip; else shot.fullPage = true;
    await page.screenshot(shot);
    return { out, clip, issues };
  } finally {
    await context.close();
  }
}

async function captureGif(browser, scene, opts, log) {
  const { context, page, issues } = await openPage(browser, scene);
  const tmp = join(opts.tmp, scene.id);
  try {
    if (opts.cursor) await injectCursor(page);
    const rec = await startRecorder(page, { mode: opts.frames });
    await pushSnapshot(page, rec.frames);
    await page.waitForTimeout(scene.head ?? DEFAULT_HEAD);
    await runActions(page, scene.actions || [], log);
    if (scene.success) await page.waitForFunction(scene.success, null, { timeout: 10000, polling: 50 });
    const clip = await resolveClip(page, scene.clip);
    await page.waitForTimeout(scene.tail ?? DEFAULT_TAIL);
    const frames = await rec.stop();
    const endTs = Date.now() / 1000;

    const out = resolve(ROOT, scene.out);
    mkdirSync(dirname(out), { recursive: true });
    mkdirSync(tmp, { recursive: true });
    const enc = await encodeGif({
      frames,
      clip,
      srcWidth: scene.viewport.width,
      width: scene.encode.width,
      fps: scene.encode.fps,
      out,
      tmp,
      endTs,
    });
    if (!opts.keepFrames) rmSync(join(tmp, 'frames'), { recursive: true, force: true });
    return { out, clip, issues, captured: enc.frames, span: enc.span, mode: rec.mode };
  } finally {
    await context.close();
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.ids.length && !opts.batch && !opts.all)) { usage(); process.exit(opts.help ? 0 : 1); }

  const list = pickScenes(opts);
  if (!list.length) { console.log('没有匹配的场景。'); usage(); process.exit(1); }

  if (opts.dryRun) {
    for (const s of list) console.log(`${s.id.padEnd(16)} ${s.kind.padEnd(4)} ${s.out}  ← ${s.source}${s.query || ''}`);
    return;
  }

  const env = await preflight();
  if (env.problems.length) {
    console.log('预检未通过：');
    env.problems.forEach((p) => console.log(`  - ${p}`));
    process.exit(2);
  }
  console.log(`ffmpeg：${env.ffmpegVersion}`);
  console.log(`Edge：${env.edgeVersion}`);
  console.log(`临时目录：${opts.tmp}\n`);

  const browser = await launch();
  const results = [];
  for (const scene of list) {
    console.log(`▶ ${scene.id} · ${scene.note}`);
    const log = (m) => console.log(m);
    const t0 = Date.now();
    try {
      const r = scene.kind === 'gif' ? await captureGif(browser, scene, opts, log) : await captureJpg(browser, scene, opts, log);
      const info = await probe(r.out);
      const problems = [];
      if (r.issues.console.length) problems.push(`控制台错误 ${r.issues.console.length} 条：${r.issues.console[0]}`);
      if (r.issues.pageErrors.length) problems.push(`页面异常：${r.issues.pageErrors[0]}`);
      if (r.issues.external.length) problems.push(`外部请求：${r.issues.external[0]}`);
      if (scene.budget && info.size > scene.budget) problems.push(`体积 ${fmtBytes(info.size)} 超过上限 ${fmtBytes(scene.budget)}`);
      if (scene.kind === 'gif' && info.frames < 8) problems.push(`帧数过少：${info.frames}`);
      results.push({
        id: scene.id, kind: scene.kind, out: scene.out, ok: problems.length === 0, problems,
        width: info.width, height: info.height, frames: info.frames, duration: info.duration,
        size: info.size, budget: scene.budget || null, captured: r.captured || null,
        clip: r.clip || null, seconds: (Date.now() - t0) / 1000,
      });
    } catch (e) {
      results.push({ id: scene.id, kind: scene.kind, out: scene.out, ok: false, problems: [String(e.message || e).split('\n').slice(0, 4).join(' / ')] });
    }
  }
  await browser.close();

  console.log('\n结果：');
  for (const r of results) {
    const dims = r.width ? `${r.width}×${r.height}` : '—';
    const extra = r.kind === 'gif' && r.frames ? `${r.frames} 帧 · ${r.duration.toFixed(2)}s` : '';
    const size = r.size ? fmtBytes(r.size) : '—';
    console.log(`  ${r.ok ? '✓' : '✗'} ${r.id.padEnd(16)} ${dims.padEnd(11)} ${size.padEnd(9)} ${extra.padEnd(22)} ${r.out}`);
    r.problems.forEach((p) => console.log(`      ! ${p}`));
  }

  mkdirSync(opts.tmp, { recursive: true });
  const report = join(opts.tmp, `report-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  writeFileSync(report, `${JSON.stringify({ when: new Date().toISOString(), edge: env.edgeVersion, ffmpeg: env.ffmpegVersion, results }, null, 2)}\n`);
  console.log(`\n报告：${report}`);

  const failed = results.filter((r) => !r.ok);
  if (failed.length) { console.log(`未通过 ${failed.length} 条。`); process.exit(1); }
}

main().catch((e) => { console.error(e); process.exit(1); });
