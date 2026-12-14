/* ==========================================================================
   场景清单：每条记录 ID、源文件、视口、起始状态、操作、成功条件、裁区、
   时长、输出路径、体积上限与首页标记。采集与检查都只读这份清单。

   ID 规则：GIF 用计划里的 F01–F10 / M01–M14；静态图直接用文件主名。
   状态入口走白名单查询参数（如 ?state=clean），默认无参数时页面体验不变。
   ========================================================================== */

const VP = {
  settings: { width: 1440, height: 890 },
  launcher: { width: 1440, height: 780 },
  hud: { width: 1440, height: 720 },
  overlay: { width: 1440, height: 720 },
};

/* 断言写成表达式字符串：waitForFunction 在页面里求值，引用不到模块作用域 */
const LAUNCHER_DONE = `(() => {
  const btn = document.querySelector('#dlBtn');
  const pct = document.querySelector('#dlPct');
  return !!btn && btn.disabled
    && pct.textContent.trim().startsWith('100')
    && !!document.querySelector('.toast:not([data-out])');
})()`;

const SLOT3_COOLING = `(() => {
  const s = document.querySelectorAll('.slots .slot')[2];
  const cd = s && s.querySelector('.cd');
  return !!s && !s.classList.contains('ready') && !!cd && !cd.hidden;
})()`;

const SLOT3_READY = `(() => {
  const s = document.querySelectorAll('.slots .slot')[2];
  return !!s && s.classList.contains('ready');
})()`;

export const scenes = [
  /* ---------------- A 批 · 静态截图 ---------------- */
  {
    id: 'settings-audio',
    batch: 'A',
    kind: 'jpg',
    out: 'examples/web/settings-audio.jpg',
    source: 'templates/settings.html',
    viewport: VP.settings,
    note: '音频分类：同一框架承载另一组内容（声压滑杆、输出设备、静音保留提示音）',
    actions: [
      { click: '.rail-item[data-target="audio"]' },
      { wait: 400 },
    ],
    success: () => !document.querySelector('.cat[data-cat="audio"]').hidden,
  },
  {
    id: 'settings-custom',
    batch: 'A',
    kind: 'jpg',
    out: 'examples/web/settings-custom.jpg',
    source: 'templates/settings.html',
    viewport: VP.settings,
    note: '显形尺度拖到 117%：读数、填充、菱形同步，分段没有匹配值时指示器隐藏',
    actions: [
      { dragToValue: { selector: '#scale', value: 117, duration: 600 } },
      { wait: 400 },
    ],
    success: () => document.querySelector('#scale').value === '117'
      && !document.querySelector('#scaleSeg button.active'),
  },
  {
    id: 'launcher-ready',
    batch: 'A',
    kind: 'jpg',
    out: 'examples/web/launcher-ready.jpg',
    source: 'templates/launcher.html',
    viewport: VP.launcher,
    note: '下载跑到 100%：按钮禁用、读数落定、右上出「资源就绪」通知',
    actions: [
      { click: '#dlBtn' },
      { waitFor: LAUNCHER_DONE, timeout: 9000 },
      { wait: 500 },
    ],
    success: LAUNCHER_DONE,
  },
  {
    id: 'hud-slots',
    batch: 'A',
    kind: 'jpg',
    out: 'examples/web/hud-slots.jpg',
    source: 'templates/hud.html',
    viewport: VP.hud,
    clip: { selectors: ['.slots'], margin: 16 },
    note: '技能栏整排特写：第三槽进入冷却，数字与扇形遮罩可见',
    actions: [
      { click: '.slots .slot:nth-child(3)' },
      { wait: 300 },
    ],
    success: SLOT3_COOLING,
  },
  {
    id: 'overlay-menu',
    batch: 'A',
    kind: 'jpg',
    out: 'examples/web/overlay-menu.jpg',
    source: 'templates/overlay.html',
    query: '?state=clean',
    viewport: VP.overlay,
    note: '干净场景下只开操作菜单：菜单贴边不出界，禁用项不可选',
    actions: [
      { click: '[data-menu-open]' },
      { wait: 400 },
    ],
    success: () => {
      const menu = document.querySelector('[data-menu]');
      const scrim = document.querySelector('[data-dialog="confirm"]');
      return !menu.hidden && scrim.hidden && !document.querySelector('.toast');
    },
  },
  {
    id: 'overlay-confirm',
    batch: 'A',
    kind: 'jpg',
    out: 'examples/web/overlay-confirm.jpg',
    source: 'templates/overlay.html',
    query: '?state=clean',
    viewport: VP.overlay,
    note: '干净场景下只开确认对话框：遮罩压暗场景，焦点落在「取消」',
    actions: [
      { click: '[data-dialog-open="confirm"]' },
      { wait: 400 },
    ],
    success: () => {
      const menu = document.querySelector('[data-menu]');
      const scrim = document.querySelector('[data-dialog="confirm"]');
      return menu.hidden && !scrim.hidden && document.activeElement.id === 'cancelBtn';
    },
  },

  /* ---------------- A 批 · 流程 GIF ---------------- */
  {
    id: 'F01',
    batch: 'A',
    kind: 'gif',
    out: 'examples/motion/launcher.gif',
    source: 'templates/launcher.html',
    viewport: VP.launcher,
    clip: { selectors: ['.l-main > section:nth-child(2)', '#toasts'], margin: 28 },
    head: 150,
    tail: 250,
    encode: { width: 640, fps: 18 },
    duration: [5, 6],
    budget: 2000000,
    note: '启动器下载：68% → 点继续下载 → 100%、按钮禁用、「资源就绪」同框',
    actions: [
      { move: '#dlBtn', duration: 250 },
      { click: '#dlBtn' },
      { waitFor: LAUNCHER_DONE, timeout: 9000 },
      { wait: 300 },
    ],
    success: LAUNCHER_DONE,
  },
  {
    id: 'F02',
    batch: 'A',
    kind: 'gif',
    out: 'examples/motion/settings.gif',
    source: 'templates/settings.html',
    viewport: VP.settings,
    clip: { selectors: ['.cat[data-cat="display"] > section:nth-child(1)', '.actions', '#toasts'], margin: 24 },
    head: 300,
    tail: 350,
    encode: { width: 640, fps: 18 },
    duration: [4, 5],
    budget: 2000000,
    note: '设置面板联动：100% → 拖到 117% → 选「大」130% → 应用，右上出「参数已同步」',
    actions: [
      { move: '#scale', duration: 350 },
      { dragToValue: { selector: '#scale', value: 117, duration: 700 } },
      { wait: 250 },
      { click: '#scaleSeg button[data-v="130"]', duration: 350 },
      { wait: 250 },
      { click: '#applyBtn', duration: 400 },
      { wait: 550 },
    ],
    success: () => document.querySelector('#scale').value === '130'
      && !!document.querySelector('.toast:not([data-out])'),
  },
  {
    id: 'F03',
    batch: 'A',
    kind: 'gif',
    out: 'examples/motion/hud.gif',
    source: 'templates/hud.html',
    viewport: VP.hud,
    clip: { selectors: ['.stage'], margin: 0 },
    head: 250,
    tail: 300,
    encode: { width: 800, fps: 18 },
    duration: [7, 8],
    budget: 2500000,
    note: '战斗 HUD：点第三槽进入冷却，倒数期间小地图持续扫描，结束后槽位重新亮起',
    actions: [
      { move: '.slots .slot:nth-child(3)', duration: 250 },
      { click: '.slots .slot:nth-child(3)' },
      { waitFor: SLOT3_READY, timeout: 9000 },
      { wait: 250 },
    ],
    success: SLOT3_READY,
  },
  {
    id: 'F04',
    batch: 'A',
    kind: 'gif',
    out: 'examples/motion/overlay.gif',
    source: 'templates/overlay.html',
    query: '?state=clean',
    viewport: VP.overlay,
    clip: { selectors: ['.stage'], margin: 0 },
    head: 400,
    tail: 450,
    encode: { width: 800, fps: 18 },
    duration: [5, 6],
    budget: 2000000,
    note: '悬浮层流程：开菜单 → 选同步参数出通知 → 点解除开确认框 → 取消并回到原按钮',
    actions: [
      { click: '[data-menu-open]', duration: 400 },
      { wait: 500 },
      { click: '[data-menu] button[data-v="sync"]', duration: 300 },
      { wait: 700 },
      { click: '[data-dialog-open="confirm"]', duration: 400 },
      { wait: 700 },
      { click: '#cancelBtn', duration: 300 },
      { wait: 650 },
    ],
    success: () => {
      const menu = document.querySelector('[data-menu]');
      const scrim = document.querySelector('[data-dialog="confirm"]');
      const opener = document.querySelector('[data-dialog-open="confirm"]');
      return menu.hidden && scrim.hidden && document.activeElement === opener;
    },
  },

  /* ---------------- A 批 · 局部 GIF ---------------- */
  {
    id: 'M01',
    batch: 'A',
    kind: 'gif',
    out: 'examples/motion/each/link.gif',
    source: 'templates/launcher.html',
    viewport: VP.launcher,
    head: 250,
    tail: 350,
    /* 溅开 SVG 比按钮大得多（342×208，整体外移 17%/31%），裁区必须把它一起框进去 */
    clip: { selectors: ['.rlink', '.rlink-splash'], margin: 8 },
    encode: { width: 480, fps: 16 },
    duration: [4, 7],
    budget: 800000,
    home: true,
    note: '共鸣接入按钮：悬停刻度放射、按下溅开、聚焦后字样翻到「已同步」，移出并失焦后复位',
    actions: [
      { move: '.rlink', duration: 300 },
      { wait: 600 },
      { down: '.rlink' },
      { wait: 900 },
      { up: '.rlink' },
      { wait: 900 },
      { move: { x: 1180, y: 620 }, duration: 300 },
      { wait: 200 },
      { key: 'Tab' },
      { wait: 700 },
    ],
    success: () => document.activeElement !== document.querySelector('.rlink'),
  },
  {
    id: 'M02',
    batch: 'A',
    kind: 'gif',
    out: 'examples/motion/each/scale.gif',
    source: 'templates/settings.html',
    viewport: VP.settings,
    clip: { selectors: ['.cat[data-cat="display"] > section:nth-child(1)'], margin: 24 },
    head: 250,
    tail: 350,
    encode: { width: 480, fps: 16 },
    duration: [3, 5],
    budget: 700000,
    home: true,
    note: '显形尺度：拖到 117% 时指示器隐藏，点「大」回到 130% 并重新高亮',
    actions: [
      { move: '#scale', duration: 350 },
      { dragToValue: { selector: '#scale', value: 117, duration: 800 } },
      { wait: 450 },
      { click: '#scaleSeg button[data-v="130"]', duration: 350 },
      { wait: 500 },
    ],
    success: () => document.querySelector('#scale').value === '130'
      && document.querySelector('#scaleSeg button.active')?.dataset.v === '130',
  },
  {
    id: 'M03',
    batch: 'A',
    kind: 'gif',
    out: 'examples/motion/each/cooldown.gif',
    source: 'templates/hud.html',
    viewport: VP.hud,
    head: 250,
    tail: 400,
    clip: { selectors: ['.slots'], margin: 16 },
    encode: { width: 480, fps: 16 },
    duration: [6.5, 9],
    budget: 600000,
    home: true,
    note: '技能冷却：点第三槽后 6 到 1 每秒更新，数字消失后恢复亮边（不加速）',
    actions: [
      { move: '.slots .slot:nth-child(3)', duration: 300 },
      { click: '.slots .slot:nth-child(3)' },
      { waitFor: SLOT3_READY, timeout: 9000 },
      { wait: 500 },
    ],
    success: SLOT3_READY,
  },
];

export const batches = ['A', 'B', 'C', 'D'];

export function pickScenes({ ids = [], batch = null, all = false, only = null } = {}) {
  let list = all ? scenes : scenes.filter((s) => (batch ? s.batch === batch : false));
  if (ids.length) {
    const wanted = new Set(ids);
    const missing = ids.filter((id) => !scenes.some((s) => s.id === id));
    if (missing.length) throw new Error(`清单里没有这些 ID：${missing.join(', ')}`);
    list = scenes.filter((s) => wanted.has(s.id));
  }
  if (only) list = list.filter((s) => s.kind === only);
  return list;
}
