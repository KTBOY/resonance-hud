/* ==========================================================================
   采集工具共享部分：环境探测、浏览器、页面打开、指针、帧采集、GIF 编码、探测。
   仅开发时使用；模板页面不引用本目录的任何文件。
   ========================================================================== */
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import os from 'node:os';

export const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = resolve(HERE, '..', '..');

/* ffmpeg / ffprobe 可用环境变量指定，否则走 PATH */
export const FFMPEG = process.env.FFMPEG || 'ffmpeg';
export const FFPROBE = process.env.FFPROBE || 'ffprobe';

/* 原始帧、报告等中间产物放临时目录，不进仓库 */
export const TMP_ROOT = process.env.SHOWCASE_TMP || join(os.tmpdir(), 'resonance-showcase');

export const DEFAULT_HEAD = 500;
export const DEFAULT_TAIL = 600;

export function run(cmd, args, { cwd } = {}) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, args, { cwd, windowsHide: true });
    let out = '';
    let err = '';
    p.stdout.on('data', (d) => { out += d; });
    p.stderr.on('data', (d) => { err += d; });
    p.on('error', rej);
    p.on('close', (code) => {
      if (code === 0) res({ out, err });
      else rej(new Error(`${cmd} 退出码 ${code}\n${err.slice(-2000)}`));
    });
  });
}

export async function preflight() {
  const problems = [];
  let ffmpegVersion = '';
  let edgeVersion = '';
  try {
    const { out } = await run(FFMPEG, ['-hide_banner', '-version']);
    ffmpegVersion = out.split('\n')[0].trim();
  } catch {
    problems.push(`找不到 ffmpeg（FFMPEG=${FFMPEG}）。用环境变量 FFMPEG 指向可执行文件。`);
  }
  try {
    await run(FFPROBE, ['-hide_banner', '-version']);
  } catch {
    problems.push(`找不到 ffprobe（FFPROBE=${FFPROBE}）。`);
  }
  try {
    const browser = await launch();
    edgeVersion = browser.version();
    await browser.close();
  } catch (e) {
    problems.push(`无法启动本机 Edge：${String(e).split('\n')[0]}`);
  }
  return { problems, ffmpegVersion, edgeVersion };
}

export function launch() {
  return chromium.launch({
    channel: 'msedge',
    headless: true,
    args: ['--force-device-scale-factor=1', '--hide-scrollbars', '--disable-lcd-text'],
  });
}

/* 每条场景用独立页面重新打开；顺手收集控制台错误、页面异常与外部请求 */
export async function openPage(browser, scene) {
  const context = await browser.newContext({
    viewport: scene.viewport,
    deviceScaleFactor: 1,
    reducedMotion: 'no-preference',
    locale: 'zh-CN',
  });
  const page = await context.newPage();
  const issues = { console: [], pageErrors: [], external: [] };
  page.on('console', (m) => { if (m.type() === 'error') issues.console.push(m.text()); });
  page.on('pageerror', (e) => issues.pageErrors.push(String(e)));
  page.on('request', (r) => {
    if (!/^(file|data|blob|about):/.test(r.url())) issues.external.push(r.url());
  });
  const url = pathToFileURL(join(ROOT, scene.source)).href + (scene.query || '');
  await page.goto(url, { waitUntil: 'load' });
  await settle(page);
  return { context, page, issues, url };
}

export async function settle(page, ms = 300) {
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForTimeout(ms);
}

/* 采集专用指针：只在 GIF 会话里注入，不写入仓库页面；固定定位 + pointer-events:none，不影响布局 */
export async function injectCursor(page) {
  await page.evaluate(() => {
    const el = document.createElement('div');
    el.id = '__showcase_cursor';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:fixed;left:0;top:0;width:16px;height:16px;margin:-2px 0 0 -2px;'
      + 'z-index:2147483647;pointer-events:none;opacity:0;';
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 16 16');
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', 'M2 1.5v11.2l3-2.6 2 4.4 2.1-1-2-4.3 4-.1z');
    path.setAttribute('fill', '#fff');
    path.setAttribute('stroke', '#111');
    path.setAttribute('stroke-width', '1.1');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);
    el.appendChild(svg);
    document.documentElement.appendChild(el);
    window.addEventListener('mousemove', (e) => {
      el.style.opacity = '1';
      el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    }, { passive: true });
  });
}

export async function centerOf(page, selector) {
  const box = await page.locator(selector).first().boundingBox();
  if (!box) throw new Error(`找不到元素：${selector}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/* 按墙钟排程：每步的等待扣掉 CDP 往返耗时，declared duration 才是真实时长。
   步长 32ms 仍细于采集帧间隔（16–18 fps 约 55ms），指针在 GIF 里不会跳。 */
export async function glide(page, from, to, duration = 400) {
  const steps = Math.max(2, Math.round(duration / 32));
  const t0 = Date.now();
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    await page.mouse.move(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t);
    const left = t0 + (duration * i) / steps - Date.now();
    if (left > 0) await page.waitForTimeout(left);
  }
}

/* 拖动原生滑杆到指定值：真实拖动 + 键盘补齐步进，全程不写 DOM 状态 */
export async function dragRangeToValue(page, selector, value, duration = 800) {
  const info = await page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) throw new Error(`找不到滑杆：${sel}`);
    const r = el.getBoundingClientRect();
    return {
      x: r.left, y: r.top, w: r.width, h: r.height,
      min: Number(el.min || 0), max: Number(el.max || 100), value: Number(el.value),
    };
  }, selector);
  const y = info.y + info.h / 2;
  const xOf = (v) => info.x + ((v - info.min) / (info.max - info.min)) * info.w;
  const from = { x: xOf(info.value), y };
  const to = { x: xOf(value), y };
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await glide(page, from, to, duration);
  await page.mouse.up();

  const read = () => page.evaluate((sel) => Number(document.querySelector(sel).value), selector);
  let current = await read();
  let guard = 0;
  while (current !== value && guard < 60) {
    await page.keyboard.press(current < value ? 'ArrowRight' : 'ArrowLeft');
    current = await read();
    guard += 1;
  }
  if (current !== value) throw new Error(`滑杆 ${selector} 拖动后为 ${current}，目标 ${value}`);
  return current;
}

/* 动作序列：真实点击 / 拖动 / 按键；evaluate 只允许滚动、聚焦这类非状态伪造操作 */
export async function runActions(page, actions, log = () => {}) {
  let last = { x: 0, y: 0 };
  const near = (p) => Math.abs(p.x - last.x) < 4 && Math.abs(p.y - last.y) < 4;

  for (const [i, a] of actions.entries()) {
    const label = a.label || Object.keys(a).find((k) => k !== 'label' && k !== 'duration' && k !== 'timeout' && k !== 'press');
    if (a.wait != null) {
      await page.waitForTimeout(a.wait);
    } else if (a.waitFor) {
      await page.waitForFunction(a.waitFor, null, { timeout: a.timeout || 10000, polling: 50 });
    } else if (a.move) {
      const to = typeof a.move === 'string' ? await centerOf(page, a.move) : a.move;
      await glide(page, last, to, a.duration || 400);
      last = to;
    } else if (a.click || a.down || a.up) {
      const sel = a.click || a.down || a.up;
      const to = await centerOf(page, sel);
      if (!near(to)) { await glide(page, last, to, a.duration || 350); last = to; }
      if (a.down) { await page.mouse.down(); log(`    · down`); continue; }
      if (a.up) { await page.mouse.up(); log(`    · up`); continue; }
      await page.mouse.down();
      await page.waitForTimeout(a.press || 70);
      await page.mouse.up();
    } else if (a.dragToValue) {
      const { selector, value, duration } = a.dragToValue;
      await dragRangeToValue(page, selector, value, duration || 800);
      last = await centerOf(page, selector);
    } else if (a.point) {
      await page.mouse.click(a.point.x, a.point.y);
    } else if (a.right) {
      await page.mouse.click(a.right.x, a.right.y, {button:'right'});
    } else if (a.insert) {
      await page.keyboard.insertText(a.insert);
    } else if (a.key) {
      await page.keyboard.press(a.key);
    } else if (a.evaluate) {
      await page.evaluate(a.evaluate);
    } else {
      throw new Error(`第 ${i + 1} 个动作无法识别：${JSON.stringify(a)}`);
    }
    log(`    · ${label}`);
  }
}

/* 帧采集：screencast 取合成器真实帧（带时间戳），loop 为定时截图兜底 */
export async function startRecorder(page, { mode = 'screencast', quality = 92, interval = 45 } = {}) {
  const frames = [];
  if (mode === 'screencast') {
    const client = await page.context().newCDPSession(page);
    client.on('Page.screencastFrame', (f) => {
      frames.push({ ts: f.metadata.timestamp, data: Buffer.from(f.data, 'base64') });
      client.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
    });
    await client.send('Page.startScreencast', { format: 'jpeg', quality, everyNthFrame: 1 });
    return {
      mode,
      frames,
      async stop() {
        await client.send('Page.stopScreencast').catch(() => {});
        await client.detach().catch(() => {});
        return frames;
      },
    };
  }

  let alive = true;
  (async () => {
    while (alive) {
      const ts = Date.now() / 1000;
      const buf = await page.screenshot({ type: 'jpeg', quality });
      frames.push({ ts, data: buf });
      await page.waitForTimeout(interval);
    }
  })();
  return {
    mode,
    frames,
    async stop() {
      alive = false;
      await page.waitForTimeout(interval + 80);
      return frames;
    },
  };
}

/* 静止段不会产生 screencast 帧，起手补一张保证 GIF 有前置停留 */
export async function pushSnapshot(page, frames, quality = 92) {
  const ts = Date.now() / 1000;
  const data = await page.screenshot({ type: 'jpeg', quality });
  frames.push({ ts, data });
}

export async function resolveClip(page, clip) {
  if (!clip) return null;
  if (clip.rect) return clip.rect;
  const boxes = await page.evaluate((sels) => sels.map((s) => {
    const el = document.querySelector(s);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }), clip.selectors);
  const found = boxes.filter(Boolean);
  if (!found.length) throw new Error(`裁区元素都不存在：${clip.selectors.join(', ')}`);
  const m = clip.margin ?? 16;
  const vp = page.viewportSize();
  const x1 = Math.max(0, Math.floor(Math.min(...found.map((b) => b.x)) - m));
  const y1 = Math.max(0, Math.floor(Math.min(...found.map((b) => b.y)) - m));
  const x2 = Math.min(vp.width, Math.ceil(Math.max(...found.map((b) => b.x + b.w)) + m));
  const y2 = Math.min(vp.height, Math.ceil(Math.max(...found.map((b) => b.y + b.h)) + m));
  return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
}

export function normalizeFrames(frames) {
  return [...frames]
    .sort((a, b) => a.ts - b.ts)
    .filter((f, i, arr) => i === 0 || f.ts - arr[i - 1].ts > 0.008);
}

/* 先裁再缩，不放大；palettegen + paletteuse 两遍调色合成一条滤镜链 */
export async function encodeGif({ frames, clip, srcWidth, width, fps, out, tmp, endTs }) {
  const dir = join(tmp, 'frames');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const list = normalizeFrames(frames);
  if (list.length < 2) throw new Error(`帧数过少（${list.length}），无法编码`);

  /* 末帧只补到录制停止那一刻；尾部停留已经录在帧间隔里，不再叠加一遍 */
  const last = list[list.length - 1];
  const hold = endTs ? Math.max(0.2, endTs - last.ts) : 0.2;

  const lines = [];
  let lastName = '';
  list.forEach((f, i) => {
    lastName = `f${String(i + 1).padStart(6, '0')}.jpg`;
    writeFileSync(join(dir, lastName), f.data);
    const dur = i < list.length - 1 ? list[i + 1].ts - f.ts : hold;
    lines.push(`file 'frames/${lastName}'`, `duration ${dur.toFixed(4)}`);
  });
  lines.push(`file 'frames/${lastName}'`); /* concat 需要重复最后一帧才采用它的 duration */
  writeFileSync(join(tmp, 'list.txt'), `${lines.join('\n')}\n`);

  const filters = [];
  if (clip) filters.push(`crop=${clip.width}:${clip.height}:${clip.x}:${clip.y}`);
  const baseWidth = clip ? clip.width : srcWidth;
  if (width && baseWidth && width < baseWidth) filters.push(`scale=${width}:-1:flags=lanczos`);
  filters.push(`fps=${fps}`);
  filters.push('split[a][b];[a]palettegen=max_colors=256:stats_mode=diff[p];'
    + '[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle');

  await run(FFMPEG, [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-f', 'concat', '-safe', '0', '-i', 'list.txt',
    '-vf', filters.join(','),
    '-loop', '0',
    out,
  ], { cwd: tmp });

  return { frames: list.length, span: list[list.length - 1].ts - list[0].ts };
}

export async function probe(file) {
  const { out } = await run(FFPROBE, [
    '-v', 'error', '-select_streams', 'v:0', '-count_frames',
    '-show_entries', 'stream=width,height,nb_read_frames:format=duration,size',
    '-of', 'json', file,
  ]);
  const j = JSON.parse(out);
  const s = j.streams[0] || {};
  return {
    width: Number(s.width || 0),
    height: Number(s.height || 0),
    frames: Number(s.nb_read_frames || 0),
    duration: Number(j.format?.duration || 0),
    size: Number(j.format?.size || 0),
  };
}

/* 解码首、中、尾三帧，字节不同即视为画面有变化 */
export async function frameSamples(file, tmp) {
  const info = await probe(file);
  const idx = [0, Math.floor(info.frames / 2), Math.max(0, info.frames - 1)];
  const bytes = [];
  mkdirSync(tmp, { recursive: true });
  for (const i of idx) {
    const name = join(tmp, `sample-${i}.png`);
    await run(FFMPEG, [
      '-y', '-hide_banner', '-loglevel', 'error', '-i', file,
      '-vf', `select=eq(n\\,${i})`, '-vframes', '1', name,
    ]);
    bytes.push(readFileSync(name));
  }
  return { indexes: idx, differs: !(bytes[0].equals(bytes[1]) && bytes[1].equals(bytes[2])) };
}

export function fmtBytes(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)} MB`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)} KB`;
  return `${n} B`;
}
