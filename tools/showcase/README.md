# showcase 采集工具

开发专用：用本机 Edge 复拍模板的截图与 GIF，并检查产物。模板页面不引用本目录的任何文件，装它也不会给页面增加运行依赖。

## 依赖

- Node ≥ 20
- 本机 Microsoft Edge（Playwright 走 `channel: 'msedge'`，不下载浏览器）
- FFmpeg 与 ffprobe

```bash
npm ci --prefix tools/showcase
```

FFmpeg 不在 PATH 时用环境变量指路：

```bash
FFMPEG="D:\工具2\ffmpeg\ffmpeg.exe" FFPROBE="D:\工具2\ffmpeg\ffprobe.exe" \
  node tools/showcase/capture.mjs --id M01
```

## 命令

| 命令 | 作用 |
|---|---|
| `node tools/showcase/capture.mjs --id M01` | 复拍指定场景，可逗号分隔多个 ID |
| `node tools/showcase/capture.mjs --batch A` | 复拍整批 |
| `node tools/showcase/capture.mjs --all [--only gif\|jpg]` | 复拍清单里的全部 |
| `node tools/showcase/capture.mjs --dry-run --all` | 只列出要拍什么，不启动浏览器 |
| `node tools/showcase/check.mjs --batch A` | 检查产物、复跑页面、核对引用与预算 |
| `node tools/showcase/check.mjs --all` | 同上，并对汇总预算判定 |

`capture.mjs` 可选参数：`--frames screencast|loop`（默认 screencast，loop 是定时截图兜底）、`--keep-frames`（保留原始帧）、`--no-cursor`（GIF 不画指针）、`--tmp <目录>`（中间产物位置，默认系统临时目录下的 `resonance-showcase`）。

`check.mjs` 可选参数：`--no-pages`（跳过页面复跑）、`--no-refs`（跳过引用检查）、`--md 文件,文件`（要扫描的 Markdown，默认 `README.md`、`docs/gallery.md`、`docs/motion.md`）。

任何一项不通过（漏图、无法解码、帧数过少、时长越界、首中尾帧无差异、体积超限、控制台报错、页面异常、外部请求、状态断言失败、引用大小写或锚点错误）都以非零退出。

## 场景清单

`scenes.mjs` 是唯一事实来源：每条记录 ID、批次、源文件、视口、起始状态（白名单查询参数）、操作序列、成功断言、裁区、时长区间、输出路径、体积上限和首页标记。采集与检查都只读这份清单，新增案例先在这里登记。

操作只用真实点击、拖动、按键；断言写成能在页面里求值的表达式字符串，不引用模块作用域。裁区按元素外接矩形并集外扩，刻度、光晕这类溢出元素要一并列进 `clip.selectors`。

## 编码参数

- 帧采集：CDP `Page.startScreencast`，JPEG 质量 92，`everyNthFrame: 1`；按 `metadata.timestamp` 排序，丢弃间隔小于 8ms 的重复帧；起手补一张快照，避免静止段没有帧。
- 指针：只在 GIF 会话里注入 16px 固定定位箭头，跟随 `mousemove`，`pointer-events: none`，不写入仓库页面。
- 编码：concat 列表逐帧写 `duration`（末帧取尾部停留），滤镜链 `crop → scale(仅缩小，lanczos) → fps → split / palettegen(max_colors=256, stats_mode=diff) / paletteuse(dither=bayer, bayer_scale=5, diff_mode=rectangle)`，输出 `-loop 0`。先裁再缩，不放大。
- 尺寸与帧率：流程 GIF 宽 640–800、18 fps；局部 GIF 宽 480、16 fps；手机宽 320–390。
- 停留：默认 head 500ms、tail 600ms，逐条可在清单里覆盖（A 批多为 head 250、tail 350–400）。
- 原始帧、报告和抽帧样本都写临时目录，不进仓库。

## 本次环境记录

| 项 | 值 |
|---|---|
| 系统 | Windows 10.0.26300 x64 |
| Node / npm | v24.14.0 / 11.9.0 |
| playwright-core | 1.66.0 |
| Edge | 154.0.4258.37（headless，`--force-device-scale-factor=1 --hide-scrollbars --disable-lcd-text`） |
| FFmpeg | 7.1.1-full_build |
| 视口 | 桌面 1440×890 / 1440×780 / 1440×720，DPR 1，locale zh-CN，`prefers-reduced-motion: no-preference` |
| 字体 | 拉丁走 `--latin`（Bahnschrift → DIN Alternate → Segoe UI），中文走系统默认无衬线 |

换机器或换 Edge 版本后，同一场景的体积会有几个百分点的浮动；M01 贴着 800 KB 上限，重拍后先看报告里的字节数。
