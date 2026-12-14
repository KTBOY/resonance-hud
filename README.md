# Resonance HUD

一套深色金调的游戏 HUD 设计语言，打包为 Agent Skill。

> A dark-gold game HUD design language for web interfaces, packaged as an Agent Skill.

近黑基底、单一品牌金强调色、发丝级描边、纯直角、L 形四角角标、中英双语区块标题、菱形节点。所有装饰均由 CSS 或内联 SVG 绘制——零图片素材、零 Web 字体，任意 DPI 下都锐利。

> Near-black base, a single brand-gold accent, hairline borders, pure right angles, L-shaped corner brackets, bilingual CJK/Latin section labels, diamond nodes. Every ornament is drawn with CSS or inline SVG — no image assets, no web fonts, crisp at any DPI.

## 预览 Preview

不用起服务器：双击 [demo.html](demo.html) 看组件画廊，双击 [templates/](templates/) 里任意一个场景直接开工。下面的截图和录屏都是从模板实际跑出来的；GIF 帧率低、颜色也压缩过，动画手感以浏览器里跑的为准。

> No server needed: double-click [demo.html](demo.html) for the component gallery, or any scene in [templates/](templates/) to start building. The screenshots and the recording below are captured from the templates themselves; the GIF is low-fps and colour-compressed, so judge the motion in a browser.

### 用起来什么样 What it looks like

四个场景模板各一张整页截图（`examples/web/`），点图看大图；右边是文件、构图，和一行就能让 agent 做出来的提示词。

> One full-page screenshot per scene template (`examples/web/`) — click to enlarge. On the right: the file, the composition, and a one-line prompt that gets an agent there.

| 截图 Screenshot | 场景 Scene |
|---|---|
| <a href="examples/web/settings.jpg"><img src="examples/web/settings.jpg" width="420" alt="设置面板 / Settings panel"></a> | **[templates/settings.html](templates/settings.html)**<br>设置面板：左栏分类 + 右栏设置区 + 底部操作条<br><br>提示词：「做一个游戏风格的设置面板，左栏分类、右栏设置区、底部操作条」 |
| <a href="examples/web/launcher.jpg"><img src="examples/web/launcher.jpg" width="420" alt="启动器 / Launcher"></a> | **[templates/launcher.html](templates/launcher.html)**<br>启动器：公告时间线 + 资源下载进度 + 共鸣接入按钮<br><br>提示词：「做一个游戏启动器：公告时间线、资源下载进度、接入按钮」 |
| <a href="examples/web/hud.jpg"><img src="examples/web/hud.jpg" width="420" alt="战斗 HUD / Combat HUD"></a> | **[templates/hud.html](templates/hud.html)**<br>战斗 HUD：等级与生命 / 能量条、罗盘、任务目标、小地图、技能栏<br><br>提示词：「做一个战斗 HUD：等级、生命能量条、罗盘、任务目标、小地图、技能栏」 |
| <a href="examples/web/overlay.jpg"><img src="examples/web/overlay.jpg" width="420" alt="悬浮层 / Overlays"></a> | **[templates/overlay.html](templates/overlay.html)**<br>悬浮层：确认对话框、右键菜单、Toast、局部加载遮罩<br><br>提示词：「给这个页面加游戏风格的对话框、右键菜单、Toast 和局部加载遮罩」 |

### 组件画廊 Component gallery

[demo.html](demo.html) 的整页截图，三段：完整面板、孤立组件、共鸣接入按钮。

> Full-page capture of [demo.html](demo.html), in three parts: the full panel, isolated pieces, and the resonance link button.

<a href="demo.html"><img src="examples/web/gallery.jpg" width="300" alt="组件画廊 / Component gallery"></a>

### 真实操作录屏 Recording

共鸣接入按钮：悬停时四周刻度放射、角标括住，点击后翻到「已同步」。

> The resonance link button: hover to engage (ticks radiate, brackets close in), click to flip to "已同步 / synced".

[![共鸣接入按钮 / Resonance link button](pubilc/录屏_20260804_235337.gif)](pubilc/录屏_20260804_235337.gif)

## 安装 Install

```bash
npx skills add https://github.com/KTBOY/resonance-hud --skill resonance-hud
```

或者把目录复制到项目的 `.qoder/skills/`（Qoder）/ `.claude/skills/`（Claude Code）。

> Or copy the directory into your project's `.qoder/skills/` (Qoder) / `.claude/skills/` (Claude Code).

## 使用 Use

安装后，直接向 agent 提出游戏风格 / HUD 风格的需求：

> Once installed, ask your agent for a game-style or HUD interface:

- 「用鸣潮那种风格做一个设置面板」
- 「把这个 dashboard 改成游戏 HUD 风格」
- 「深色金调的科技感界面」

Skill 会在这些请求时激活，并套用令牌体系与组件配方。

> The skill activates on those requests and applies the token system and component recipes.

## 在浏览器里跑模板 Run the templates

不用起服务器：模板只引用 [assets/](assets/) 里的共享样式与脚本，没有 ES module，双击就能在 `file://` 下跑，演示数据内联在文件里。

> No server: the templates only pull the shared styles and script from [assets/](assets/), use no ES modules, and run straight from `file://` — demo data is inlined in each file.

| 文件 File | 看什么 What to look at |
|---|---|
| [templates/settings.html](templates/settings.html) | 左栏四个分类切换；滑杆与分段联动（显形尺度）；开关、下拉、快捷键行；底部「恢复默认 / 应用」推 Toast |
| [templates/launcher.html](templates/launcher.html) | 公告时间线；资源下载进度（点「继续下载」跑到 100% 并推 Toast）；共鸣接入按钮 |
| [templates/hud.html](templates/hud.html) | 等级与生命 / 能量条、罗盘、任务目标、小地图；点技能槽重新进入冷却，数字每秒倒数 |
| [templates/overlay.html](templates/overlay.html) | 确认对话框（Esc 关闭）；场景内右键或点「操作菜单」开菜单；Toast；局部加载遮罩 |
| [demo.html](demo.html) | 组件画廊：完整面板、孤立组件、共鸣接入按钮 |

## 内容清单 What's inside

| 文件 File | 用途 Purpose |
|---|---|
| `SKILL.md` | 设计令牌、六个签名元素、硬性规则、反模式、验收清单 / Design tokens, six signature elements, hard rules, anti-patterns, checklist |
| `reference.md` | 可复制粘贴的配方：标题栏、项选择器、开关、分段控件、共鸣接入按钮、页脚、切角 / Copy-paste recipes: title bar, item picker, switch, segmented control, resonance link button, footer, chamfers |
| `demo.html` | 可运行的组件画廊——用浏览器打开 / Runnable component gallery — open it in a browser |
| `templates/` | 场景案例，每个文件一个完整页面，双击即可打开 / Scene cases, one complete page per file, open by double-clicking |
| `assets/` | 共享样式与脚本：`resonance.css`（令牌与组件）、`resonance-link.css`（共鸣接入按钮）、`resonance.js`（开关 / 滑杆 / 分段 / 选择器 / 对话框 / 菜单 / Toast） / Shared styles and script |
| `examples/web/` | 每个案例一张整页截图，外加组件画廊一张 / One full-page screenshot per case, plus one for the gallery |
| `docs/` | 案例扩展计划与进度 / Case expansion plan and progress |

## 为什么做这个 Why this exists

向 AI 要一个「漂亮的界面」，得到的一定是同一种东西：浅灰背景、白色圆角卡片、一个蓝色强调色、处处 16px 圆角。不是错，只是毫无辨识度。

> Asking an AI for "a beautiful interface" reliably produces the same thing: light grey background, white rounded cards, one blue accent, 16px radius everywhere. Not wrong, just anonymous.

给它一个具体的参照系，比要求它有品味更有效。这个 skill 就是这样一个参照系——从已上线的游戏 UI 逆向推导而来：精确的十六进制色值、尺寸比例、装饰几何，以及那些在代码评审里看着没问题、上了屏幕才露馅的错误。

> Giving it a concrete reference system works better than asking for taste. This skill is one such system, reverse-engineered from a shipped game UI: the exact hex values, the size ratios, the ornament geometry, and the mistakes that look fine in code review but wrong on screen.

## 设计令牌 Design tokens

```css
--gold:        #c9ac67;   /* 品牌强调色——永不换肤 / brand accent — never themed */
--gold-bright: #e6cf95;
--cream:       #fafae9;
--bg-0:        #14161a;
--bg-1:        #1b1e23;
--hair:        rgba(201, 172, 103, .2);
```

完整令牌集与使用规则见 [SKILL.md](SKILL.md)。

> Full set and usage rules in [SKILL.md](SKILL.md).

## 适用范围 Scope

原生 CSS 自定义属性 + HTML。无框架、无构建步骤、无依赖。任何能加载样式表的项目都能用——React、Vue、Electron、纯 HTML。

> Vanilla CSS custom properties and HTML. No framework, no build step, no dependencies. Works in any project that can load a stylesheet — React, Vue, Electron, plain HTML.

适合：设置面板、悬浮层、启动器、HUD 仪表盘、角色/道具选择器、桌面伴侣应用。

> Fits: settings panels, overlays, launchers, HUD dashboards, character/inventory pickers, desktop companion apps.

不适合：以阅读为主的内容型界面、浅色主题、需要亲切柔和调性的产品。

> Does not fit: content-heavy reading interfaces, light themes, products needing a soft or friendly tone.

## 署名与法务 Credits and legal

配色与几何是对一种视觉风格的独立逆向分析，样本取自公开可访问的网页，仅用于研究。本项目不包含任何游戏素材、字体、Logo 或美术作品。

> The palette and geometry are an independent reverse-engineering of a visual style, sampled from publicly accessible web pages for study purposes. This project ships no game assets, no fonts, no logos, and no artwork.

与任何游戏开发商或发行商无关联、未获其背书或赞助。文中出现的游戏名称仅用于描述性地指明美学参照。

> Not affiliated with, endorsed by, or sponsored by any game developer or publisher. Game names appearing in the documentation are used descriptively to identify the aesthetic reference.

## 许可证 License

MIT
