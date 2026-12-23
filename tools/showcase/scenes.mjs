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

// Short scene sequences use selectors for clicks and numbers for holds.
function record(batch, source, id, steps, success, name, clip, query='', duration=[2,8]){
 const kind=name?'gif':'jpg'
 const local=id.startsWith('M')
 const viewport=VP[source]||({mobile:{width:390,height:844},companion:{width:360,height:480}})[source]||{width:1440,height:840}
 const actions=steps.map(step=>typeof step==='number'?{wait:step}:typeof step==='string'?{click:step}:step)
 scenes.push({batch,source:'templates/'+source+'.html',id,kind,actions,success,viewport,query,note:name||id,
   clip:clip?{selectors:[clip],margin:12}:undefined,
   out:name?'examples/motion/'+(local?'each/':'')+name+'.gif':'examples/'+(source==='mobile'?'mobile/':'web/')+id+'.jpg',
   encode:{width:local?480:source==='mobile'?360:800,fps:local?16:18},duration,
   home:id==='F06',budget:id==='F06'?1400000:local?1000000:2300000})
}
const clickRow='.stack .pick:first-child'
const details=['#n1',650,'#day',650]
const openSheet=[clickRow,550]
const confirmSync=[...openSheet,'#sync',600]
const finish=[...confirmSync,'#yes',650]
const filtered=['.tools button:nth-child(2)',550,'input',{key:'Backspace'},{insert:'海'},550,'#grid button',500]
const checkDetail=()=>document.querySelector('#detail').textContent.includes('深海晶体')
const checkSync=()=>document.querySelector('#status').textContent.includes('已同步')
const checkGraph=()=>document.querySelector('#summary').textContent.includes('24 小时')&&document.querySelector('#n1').ariaPressed==='true'
for(const source of ['inventory','mobile','dashboard'])record('B',source,source,[300],()=>!!document.querySelector('.pick,#grid button'))
record('B','inventory','inventory-filtered',filtered,checkDetail)
record('B','inventory','inventory-empty',['input',{key:'x'},350],()=>!!document.querySelector('#clear'))
record('B','mobile','mobile-sheet',openSheet,()=>document.querySelector('#sheet').open)
record('B','mobile','mobile-confirm',confirmSync,()=>document.querySelector('#verify').open)
record('B','mobile','mobile-done',finish,checkSync)
record('B','dashboard','dashboard-detail',details,checkGraph)
record('B','inventory','F05',filtered,checkDetail,'inventory')
record('B','mobile','F06',finish,checkSync,'mobile')
record('B','dashboard','F07',details,checkGraph,'dashboard')
record('B','mobile','M12',[...openSheet,600,'#back',400],()=>!document.querySelector('#sheet').open,'sheet')
record('B','dashboard','M13',['#n1',800,'#n2',500],()=>document.querySelector('#n2').ariaPressed==='true','readout','#meter')

const equipment=['[data-id="1"]',550,'#equip',700]
const synced=()=>document.querySelector('.readout').textContent==='已同步'
const startFailed='?state=failed'
for(const source of ['character','terminal','companion'])record('C',source,source,[400],()=>!!document.querySelector('.readout').textContent)
record('C','character','character-compare',equipment,()=>!document.querySelector('#undo').disabled)
record('C','terminal','terminal-failed',[400],()=>!document.querySelector('#retry').disabled,null,null,startFailed)
record('C','terminal','terminal-synced',[400],synced,null,null,'?state=synced')
record('C','companion','companion-expanded',['#toggle',350],()=>!document.querySelector('#controls').hidden)
record('C','character','F08',[...equipment,'#undo',550],()=>document.querySelector('#undo').disabled&&document.querySelector('#name').textContent==='霁川','character')
record('C','terminal','F09',['#retry',2500],synced,'terminal',null,startFailed)
record('C','companion','F10',['#toggle',400,{dragToValue:{selector:'input',value:82}},450,'#toggle',350],()=>document.querySelector('output').textContent==='82 dB'&&document.querySelector('#controls').hidden,'companion')
record('C','terminal','M14',['.tools button:nth-child(2)',900],()=>!document.querySelector('#retry').disabled,'panel','.card')

record('D','settings','M04',['#qualitySeg [data-v="60"]',650,'#qualitySeg [data-v="144"]',600],()=>document.querySelector('#qualityHint').textContent.includes('144'),'segment','section:has(> #qualitySeg)')
record('D','settings','M05',['[data-switch]',600,'[data-switch]',500],()=>document.querySelector('[data-switch]').ariaChecked==='true','switch','[data-switch]')
scenes.at(-1).clip.margin=42
record('D','launcher','M06',['#dlBtn',650,'#dlBtn',650,'#dlBtn',650],()=>document.querySelector('#dlBtn').textContent==='暂停','download','.l-main > section:nth-child(2)')
record('D','hud','M07',[2900],()=>!!document.querySelector('.sweep'),'sweep','.minimap')
const clean='?state=clean'
record('D','overlay','M08',['[data-dialog-open]',2200,{key:'Escape'},350],()=>document.querySelector('.scrim').hidden,'dialog',null,clean)
scenes.at(-1).clip={rect:{x:470,y:220,width:500,height:280}}
record('D','overlay','M09',[{move:{x:680,y:300}},{right:{x:680,y:300}},900,{move:{x:620,y:300}},{point:{x:620,y:300}},500],()=>document.querySelector('.menu').hidden,'menu',null,clean)
scenes.at(-1).clip={rect:{x:585,y:260,width:340,height:220}}
record('D','overlay','M10',['#toastBtn',3600],()=>!document.querySelector('.toast'),'toast',null,clean)
scenes.at(-1).clip={rect:{x:1000,y:0,width:380,height:130}}
record('D','overlay','M11',['.item[data-id=b]',550,'.item[data-id=c]',550],()=>document.querySelector('.item.active').dataset.id==='c','picker','.picker',clean)
record('D','motion','motion',[1600],()=>document.querySelectorAll('.replay').length===14)
record('D','antipatterns','antipatterns',[350],()=>document.querySelectorAll('[data-bad-example]').length===8)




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
