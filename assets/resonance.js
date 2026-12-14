/* ==========================================================================
   Resonance HUD — 可选交互
   无本脚本时页面仍可读（渐进增强）。零依赖、零构建、零图片。

   data 属性
   [data-switch]                 开关，点击翻转 aria-checked
   input[data-slider]            滑杆，写入 --pct；data-readout / data-unit / data-seg 可选
   [data-seg]                    分段控件；data-target 指向要联动的滑杆
   [data-picker]                 选择器，点击 .item 切换激活态
   [data-dialog="id"]            遮罩层（默认 hidden）；[data-dialog-open="id"] 打开
   [data-menu-scope]             右键菜单作用域，内含 [data-menu]；[data-menu-open] 按钮打开
   window.Resonance.toast({...}) 推入一条 Toast 到 .toasts
   ========================================================================== */
(function (root) {
  'use strict';

  var doc = root.document;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  function emit(el, type, detail) {
    el.dispatchEvent(new CustomEvent(type, { detail: detail || {}, bubbles: true }));
  }

  function once(el, fn) {
    if (el.dataset.rhBound) return;
    el.dataset.rhBound = '1';
    fn(el);
  }

  /* ---------- 开关 ---------- */
  function bindSwitch(el) {
    once(el, function () {
      el.addEventListener('click', function () {
        var on = el.getAttribute('aria-checked') === 'true';
        el.setAttribute('aria-checked', String(!on));
        emit(el, 'change', { checked: !on });
      });
    });
  }

  /* ---------- 滑杆 ---------- */
  function setReadout(el, value, unit) {
    el.textContent = String(value);
    if (unit) {
      var s = doc.createElement('small');
      s.textContent = unit;
      el.appendChild(s);
    }
  }

  function bindSlider(el) {
    once(el, function () {
      var readout = el.dataset.readout ? $(el.dataset.readout) : null;
      var seg = el.dataset.seg ? $(el.dataset.seg) : null;
      function render() {
        var min = Number(el.min || 0), max = Number(el.max || 100), v = Number(el.value);
        var ratio = max > min ? (v - min) / (max - min) : 0;
        el.style.setProperty('--pct', (ratio * 100).toFixed(2) + '%');
        if (readout) setReadout(readout, v, el.dataset.unit || '');
        if (seg) setSeg(seg, v, false);
        emit(el, 'change', { value: v });
      }
      el.addEventListener('input', render);
      render();
    });
  }

  /* ---------- 分段控件 ---------- */
  function setSeg(seg, value, notify) {
    var btns = $$('button', seg);
    var pill = $('.pill', seg);
    var i = btns.findIndex(function (b) { return Number(b.dataset.v) === Number(value); });
    btns.forEach(function (b, n) { b.classList.toggle('active', n === i); });
    if (pill) {
      pill.style.opacity = i < 0 ? '0' : '1';
      if (i >= 0) pill.style.setProperty('--i', i);
    }
    if (notify) emit(seg, 'change', { value: Number(value) });
  }

  function bindSeg(seg) {
    once(seg, function () {
      var target = seg.dataset.target ? $(seg.dataset.target) : null;
      $$('button', seg).forEach(function (b) {
        b.addEventListener('click', function () {
          if (target) {
            target.value = b.dataset.v;
            target.dispatchEvent(new Event('input'));
          } else {
            setSeg(seg, b.dataset.v, true);
          }
        });
      });
      if (!target) {
        var active = $('button.active', seg) || $('button', seg);
        if (active) setSeg(seg, active.dataset.v, false);
      }
    });
  }

  /* ---------- 选择器 ---------- */
  function bindPicker(picker) {
    once(picker, function () {
      picker.addEventListener('click', function (e) {
        var item = e.target.closest('.item');
        if (!item || !picker.contains(item)) return;
        $$('.item', picker).forEach(function (n) { n.classList.toggle('active', n === item); });
        emit(picker, 'change', { id: item.dataset.id, item: item });
      });
    });
  }

  /* ---------- 对话框 ---------- */
  function openDialog(scrim, opener) {
    if (!scrim || !scrim.hidden) return;
    scrim.hidden = false;
    scrim._opener = opener || doc.activeElement;
    var first = scrim.querySelector('[data-dialog-close], .btn, button');
    if (first) first.focus();
    emit(scrim, 'open', {});
  }

  function closeDialog(scrim) {
    if (!scrim || scrim.hidden) return;
    scrim.hidden = true;
    if (scrim._opener && scrim._opener.focus) scrim._opener.focus();
    emit(scrim, 'close', {});
  }

  function bindDialog(scrim) {
    once(scrim, function () {
      var id = scrim.dataset.dialog;
      $$('[data-dialog-open="' + id + '"]').forEach(function (btn) {
        btn.addEventListener('click', function () { openDialog(scrim, btn); });
      });
      scrim.addEventListener('click', function (e) {
        if (e.target === scrim || e.target.closest('[data-dialog-close]')) closeDialog(scrim);
      });
    });
  }

  /* ---------- 右键菜单 ---------- */
  function openMenu(menu, x, y) {
    menu.hidden = false;
    var box = menu.offsetParent.getBoundingClientRect();
    var left = Math.min(Math.max(6, x - box.left), box.width - menu.offsetWidth - 6);
    var top = Math.min(Math.max(6, y - box.top), box.height - menu.offsetHeight - 6);
    menu.style.left = left + 'px';
    menu.style.top = top + 'px';
  }

  function closeMenu(menu) {
    if (menu && !menu.hidden) menu.hidden = true;
  }

  function bindMenuScope(scope) {
    once(scope, function () {
      var menu = $('[data-menu]', scope);
      if (!menu) return;
      scope.addEventListener('contextmenu', function (e) {
        if (e.target.closest('[data-menu]')) return;
        e.preventDefault();
        openMenu(menu, e.clientX, e.clientY);
      });
      $$('[data-menu-open]', scope).forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var r = btn.getBoundingClientRect();
          openMenu(menu, r.left, r.bottom + 4);
        });
      });
      scope.addEventListener('click', function (e) {
        if (menu.hidden) return;
        var item = e.target.closest('[data-menu] button');
        if (item && !item.disabled) emit(menu, 'pick', { value: item.dataset.v });
        closeMenu(menu);
      });
      doc.addEventListener('click', function (e) {
        if (!scope.contains(e.target)) closeMenu(menu);
      });
    });
  }

  /* ---------- Toast ---------- */
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var ICONS = {
    ok: [['path', { d: 'M5 12.5l4.5 4.5L19 7.5' }]],
    info: [['circle', { cx: '12', cy: '12', r: '9' }], ['path', { d: 'M12 11v5M12 8h.01' }]],
    warn: [['path', { d: 'M12 4l9 16H3z' }], ['path', { d: 'M12 10v4M12 17h.01' }]]
  };

  function icon(tone) {
    var svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('width', '15');
    svg.setAttribute('height', '15');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.8');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    (ICONS[tone] || ICONS.info).forEach(function (shape) {
      var node = doc.createElementNS(SVG_NS, shape[0]);
      Object.keys(shape[1]).forEach(function (k) { node.setAttribute(k, shape[1][k]); });
      svg.appendChild(node);
    });
    return svg;
  }

  function dismiss(el) {
    if (!el || el.dataset.out) return;
    el.dataset.out = '1';
    el.classList.add('is-out');
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 160);
  }

  function toast(opts) {
    opts = opts || {};
    var host = typeof opts.host === 'string' ? $(opts.host) : (opts.host || $('.toasts'));
    if (!host) return null;

    var el = doc.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');

    var frame = doc.createElement('span');
    frame.className = 'icoframe icoframe--sm';
    frame.appendChild(icon(opts.tone));

    var txt = doc.createElement('span');
    txt.className = 'txt grow';

    var zh = doc.createElement('b');
    zh.className = 'zh';
    zh.textContent = opts.title || '';
    txt.appendChild(zh);

    if (opts.latin) {
      var en = doc.createElement('i');
      en.className = 'en';
      en.textContent = opts.latin;
      txt.appendChild(en);
    }

    var text = doc.createElement('span');
    text.className = 'text';
    text.textContent = opts.text || '';
    txt.appendChild(text);

    el.appendChild(frame);
    el.appendChild(txt);
    host.appendChild(el);

    /* dismiss 是异步移除的（160ms 后才摘节点），所以按「未退场」计数才不会死循环 */
    var live = $$('.toast:not([data-out])', host);
    while (live.length > (opts.max || 3)) dismiss(live.shift());

    var timer = setTimeout(function () { dismiss(el); }, opts.duration || 3200);
    el.addEventListener('click', function () { clearTimeout(timer); dismiss(el); });
    return el;
  }

  /* ---------- 初始化 ---------- */
  function init(ctx) {
    ctx = ctx || doc;
    $$('[data-switch]', ctx).forEach(bindSwitch);
    $$('input[type=range][data-slider]', ctx).forEach(bindSlider);
    $$('[data-seg]', ctx).forEach(bindSeg);
    $$('[data-picker]', ctx).forEach(bindPicker);
    $$('[data-dialog]', ctx).forEach(bindDialog);
    $$('[data-menu-scope]', ctx).forEach(bindMenuScope);
  }

  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    $$('[data-dialog]:not([hidden])').forEach(closeDialog);
    $$('[data-menu]:not([hidden])').forEach(closeMenu);
  });

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { init(); });
  else init();

  root.Resonance = {
    init: init,
    toast: toast,
    openDialog: openDialog,
    closeDialog: closeDialog,
    closeMenu: closeMenu
  };
})(window);
