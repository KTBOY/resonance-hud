# Resonance HUD

一套深色金调的游戏 HUD 设计语言，打包为 Agent Skill。

> A dark-gold game HUD design language for web interfaces, packaged as an Agent Skill.

近黑基底、单一品牌金强调色、发丝级描边、纯直角、L 形四角角标、中英双语区块标题、菱形节点。所有装饰均由 CSS 或内联 SVG 绘制——零图片素材、零 Web 字体，任意 DPI 下都锐利。

> Near-black base, a single brand-gold accent, hairline borders, pure right angles, L-shaped corner brackets, bilingual CJK/Latin section labels, diamond nodes. Every ornament is drawn with CSS or inline SVG — no image assets, no web fonts, crisp at any DPI.

<a href="examples/web/launcher.jpg"><img src="examples/web/launcher.jpg" width="880" alt="启动器 / Launcher"></a>

## 真实操作录屏 Recording

共鸣接入按钮：悬停时四周刻度放射、角标括住，点击后翻到「已同步」。

> The resonance link button: hover to engage (ticks radiate, brackets close in), click to flip to "已同步 / synced".

<a href="examples/motion/each/link.gif"><img src="examples/motion/each/link.gif" width="358" alt="共鸣接入按钮 / Resonance link button"></a>

[启动器源码](templates/launcher.html) · [按钮配方](reference.md#共鸣接入按钮-resonance-link-button)

## 安装 Install

```bash
npx skills add https://github.com/KTBOY/resonance-hud --skill resonance-hud
```

或者把目录复制到项目的 `.qoder/skills/`（Qoder）/ `.claude/skills/`（Claude Code）。下载后保留相对目录，双击 [templates/launcher.html](templates/launcher.html) 就是上图这个启动器。

> Or copy the directory into your project's `.qoder/skills/` (Qoder) / `.claude/skills/` (Claude Code). Keep the relative folders after downloading, then double-click [templates/launcher.html](templates/launcher.html) for the launcher above.

## 预览 Preview

不用起服务器：双击 [demo.html](demo.html) 看组件画廊，双击 [templates/](templates/) 里任意一个场景直接开工。下面的截图和录屏都是从模板实际跑出来的；GIF 帧率低、颜色也压缩过，动画手感以浏览器里跑的为准。

> No server needed: double-click [demo.html](demo.html) for the component gallery, or any scene in [templates/](templates/) to start building. The screenshots and recordings below are captured from the templates themselves; the GIFs are low-fps and colour-compressed, so judge the motion in a browser.

### 单项动效 Motion details

每段 GIF 只给一个看点，裁到动作本身；点图看原尺寸。全部录屏的索引在 [docs/gallery.md](docs/gallery.md)。

> Each GIF shows one detail, cropped to the action itself; click for full size. The index of every recording lives in [docs/gallery.md](docs/gallery.md).

| 显形尺度 · Scale |
|---|
| <a href="examples/motion/each/scale.gif"><img src="examples/motion/each/scale.gif" width="420" alt="显形尺度：拖到 117% 时指示器隐藏，点「大」回到 130%"></a> |
| 拖到 117% 时预设取消选中，点「大」后读数回到 130%。 |
| [设置源码](templates/settings.html) · [共享交互](assets/resonance.js) |

| 技能冷却 · Cooldown |
|---|
| <a href="examples/motion/each/cooldown.gif"><img src="examples/motion/each/cooldown.gif" width="420" alt="技能冷却：第三槽 6 到 1 每秒倒数，结束后恢复亮边"></a> |
| 点第三槽后 6 到 1 每秒倒数，数字消失后恢复亮边。 |
| [HUD 源码](templates/hud.html) |

### 手机同步 Mobile sync

<a href="examples/motion/mobile.gif"><img src="examples/motion/mobile.gif" width="245" alt="从列表打开抽屉，确认同步，再回到列表"></a>

[四个静态状态](docs/gallery.md#手机终端-mobile) · [14 段局部动效](docs/motion.md) · [可重放样张](templates/motion.html)

### 按需求选案例 Pick a case

按用途分组。左边是默认状态的可放大截图，右边是文件、一行提示词、一个可以试的动作，以及同一页面的其他状态。

> Grouped by use. On the left a zoomable screenshot of the default state; on the right the file, a one-line prompt, one action to try, and the other states of the same page.

| 截图 Screenshot | 场景 Scene |
|---|---|
| <a href="examples/real/pal7-mod-archive.jpg"><img src="examples/real/pal7-mod-archive.jpg" width="420" alt="仙剑奇侠传七 · MOD 阁 / PAL7 MOD ARCHIVE"></a> | **真实项目 · Real project**<br>仙剑奇侠传七 · MOD 阁（MOD 管理器）：左栏游戏条目与库统计，右栏当前生效卡片与 MOD 库<br><br>用这套令牌与组件搭出来的真实项目，源码不在本仓库 |
| **游戏界面 · In-game** | |
| <a href="examples/web/hud.jpg"><img src="examples/web/hud.jpg" width="420" alt="战斗 HUD / Combat HUD"></a> | **[templates/hud.html](templates/hud.html)**<br>战斗 HUD：等级与生命 / 能量条、罗盘、任务目标、小地图、技能栏<br><br>提示词：「做一个战斗 HUD：等级、生命能量条、罗盘、任务目标、小地图、技能栏」<br><br>试试这个动作：点第三个技能槽，看扇形遮罩和每秒倒数<br>更多状态：[技能栏特写](examples/web/hud-slots.jpg) |
| <a href="examples/web/overlay.jpg"><img src="examples/web/overlay.jpg" width="420" alt="悬浮层 / Overlays"></a> | **[templates/overlay.html](templates/overlay.html)**<br>悬浮层：确认对话框、右键菜单、Toast、局部加载遮罩<br><br>提示词：「给这个页面加游戏风格的对话框、右键菜单、Toast 和局部加载遮罩」<br><br>试试这个动作：点「操作菜单」，再点「解除」开确认框，按 Esc 关闭<br>更多状态：[操作菜单](examples/web/overlay-menu.jpg) · [确认对话框](examples/web/overlay-confirm.jpg) |
| **工具面板 · Tool panels** | |
| <a href="examples/web/settings.jpg"><img src="examples/web/settings.jpg" width="420" alt="设置面板 / Settings panel"></a> | **[templates/settings.html](templates/settings.html)**<br>设置面板：左栏分类 + 右栏设置区 + 底部操作条<br><br>提示词：「做一个游戏风格的设置面板，左栏分类、右栏设置区、底部操作条」<br><br>试试这个动作：把显形尺度拖到 117%，看菱形指示器消失，再点「大」回到 130%<br>更多状态：[音频分类](examples/web/settings-audio.jpg) · [117% 自定义](examples/web/settings-custom.jpg) |
| 页首大图 [launcher.jpg](examples/web/launcher.jpg) | **[templates/launcher.html](templates/launcher.html)**<br>启动器：公告时间线 + 资源下载进度 + 共鸣接入按钮<br><br>提示词：「做一个游戏启动器：公告时间线、资源下载进度、接入按钮」<br><br>试试这个动作：点「继续下载」，看进度跑到 100% 并弹出通知<br>更多状态：[下载完成](examples/web/launcher-ready.jpg) |
| **游戏界面 · In-game** | |
| <a href="examples/web/inventory.jpg"><img src="examples/web/inventory.jpg" width="390" alt="共鸣仓库"></a> | **[共鸣仓库 · Inventory](templates/inventory.html)**<br>「做一个支持搜索、筛选、排序的物品仓库」<br><br>选择晶体，搜索「海」，再清空筛选。<br>[操作录屏](examples/motion/inventory.gif) · [画廊](docs/gallery.md#共鸣仓库-inventory) |
| <a href="examples/web/character.jpg"><img src="examples/web/character.jpg" width="390" alt="共鸣者档案"></a> | **[共鸣者档案 · Character](templates/character.html)**<br>「做一个能对比装备属性的角色档案」<br><br>切到霁川，预览同频增幅器后取消。<br>[操作录屏](examples/motion/character.gif) · [画廊](docs/gallery.md#共鸣者档案-character) |
| **工具面板 · Tools** | |
| <a href="examples/web/dashboard.jpg"><img src="examples/web/dashboard.jpg" width="390" alt="共鸣监测"></a> | **[共鸣监测 · Dashboard](templates/dashboard.html)**<br>「做一个能切换节点的监测看板」<br><br>选寒潮断面，切换到近 24 小时。<br>[操作录屏](examples/motion/dashboard.gif) · [画廊](docs/gallery.md#共鸣监测-dashboard) |
| <a href="examples/web/terminal.jpg"><img src="examples/web/terminal.jpg" width="390" alt="连接终端"></a> | **[连接终端 · Terminal](templates/terminal.html)**<br>「做一个支持失败重试的连接页」<br><br>选授权失败，再重新连接。<br>[操作录屏](examples/motion/terminal.gif) · [画廊](docs/gallery.md#连接终端-terminal) |
| **小屏 · Compact** | |
| <a href="examples/mobile/mobile.jpg"><img src="examples/mobile/mobile.jpg" width="180" alt="手机终端"></a> | **[手机终端 · Mobile](templates/mobile.html)**<br>「做一个带底部抽屉的手机记录列表」<br><br>点北岸风塔，确认同步后返回列表。<br>[操作录屏](examples/motion/mobile.gif) · [画廊](docs/gallery.md#手机终端-mobile) |
| <a href="examples/web/companion.jpg"><img src="examples/web/companion.jpg" width="390" alt="桌面伴侣"></a> | **[桌面伴侣 · Companion](templates/companion.html)**<br>「做一个能收起快捷设置的桌面小窗」<br><br>展开调整声压，收起后核对读数。<br>[操作录屏](examples/motion/companion.gif) · [画廊](docs/gallery.md#桌面伴侣-companion) |
| **教学 · Guides** | |
| [动效样张整页图](examples/web/motion.jpg) | **[动效样张 · Motion](templates/motion.html)**<br>「做一页可重放的 HUD 动效样张」<br><br>重放一组动效，再聚焦接入按钮。<br>[动效索引](docs/motion.md) · [画廊](docs/gallery.md#动效样张-motion) |
| [设计对照整页图](examples/web/antipatterns.jpg) | **[设计对照 · Design review](templates/antipatterns.html)**<br>「并排展示常见 HUD 错误和修法」<br><br>对比滑块、切角和文字对比度。<br>[动效索引](docs/motion.md) · [画廊](docs/gallery.md#设计对照-design-review) |

### 组件画廊 Component gallery

[demo.html](demo.html) 的整页截图，三段：完整面板、孤立组件、共鸣接入按钮。

> Full-page capture of [demo.html](demo.html), in three parts: the full panel, isolated pieces, and the resonance link button.

<a href="demo.html"><img src="examples/web/gallery.jpg" width="300" alt="组件画廊 / Component gallery"></a>

### 完整画廊 Full gallery

[docs/gallery.md](docs/gallery.md) 按场景串起全部截图与录屏，每条给静态预览、时长、体积和原图链接；只想看静态图的话，从那里直接跳到对应截图。

> [docs/gallery.md](docs/gallery.md) threads every screenshot and recording by scene, each with a static preview, duration, size and a link to the original; jump straight to the stills if you only want static images.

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
| [templates/inventory.html](templates/inventory.html) | 选择晶体，搜索「海」，再清空筛选 |
| [templates/character.html](templates/character.html) | 切到霁川，预览同频增幅器后取消 |
| [templates/dashboard.html](templates/dashboard.html) | 选寒潮断面，切换到近 24 小时 |
| [templates/terminal.html](templates/terminal.html) | 选授权失败，再重新连接 |
| [templates/mobile.html](templates/mobile.html) | 点北岸风塔，确认同步后返回列表 |
| [templates/companion.html](templates/companion.html) | 展开调整声压，收起后核对读数 |
| [templates/motion.html](templates/motion.html) | 重放一组动效，再聚焦接入按钮 |
| [templates/antipatterns.html](templates/antipatterns.html) | 对比滑块、切角和文字对比度 |
| [demo.html](demo.html) | 组件画廊：完整面板、孤立组件、共鸣接入按钮 |

## 内容清单 What's inside

| 文件 File | 用途 Purpose |
|---|---|
| `SKILL.md` | 设计令牌、六个签名元素、硬性规则、反模式、验收清单 / Design tokens, six signature elements, hard rules, anti-patterns, checklist |
| `reference.md` | 可复制粘贴的配方：标题栏、项选择器、开关、分段控件、共鸣接入按钮、页脚、切角 / Copy-paste recipes: title bar, item picker, switch, segmented control, resonance link button, footer, chamfers |
| `demo.html` | 可运行的组件画廊——用浏览器打开 / Runnable component gallery — open it in a browser |
| `templates/` | 场景案例，每个文件一个完整页面，双击即可打开 / Scene cases, one complete page per file, open by double-clicking |
| `assets/` | 共享样式与脚本：`resonance.css`（令牌与组件）、`resonance-link.css`（共鸣接入按钮）、`resonance.js`（开关 / 滑杆 / 分段 / 选择器 / 对话框 / 菜单 / Toast） / Shared styles and script |
| `examples/web/` | 每个案例的整页截图与状态截图，外加组件画廊一张 / Full-page and state screenshots per case, plus one for the gallery |
| `examples/motion/` | 完整操作录屏与单项动效 GIF / Full-flow recordings and single-detail GIFs |
| `examples/real/` | 用这套设计语言做出来的真实项目截图 / Screenshots of real projects built with this design language |
| `docs/` | 案例扩展计划、完整画廊与进度 / Case expansion plan, full gallery and progress |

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
