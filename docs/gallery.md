# 完整画廊 Full gallery

本页按场景串起全部截图与录屏：每条给静态预览、尺寸、体积和原图链接，GIF 另给时长。只想看静态图的话，点预览就是原图，不必经过 GIF。

> Every screenshot and recording, threaded by scene: a static preview, dimensions, size and a link to the original; GIFs also list their duration. Click a preview for the original still if you only want static images.

数字来自最近一次采集（2026-12-14 · Edge 154.0.4258.37 · 1440 宽 · DPR 1）。复拍后以 `tools/showcase` 写出的报告为准。

复拍与检查：

```bash
node tools/showcase/capture.mjs --batch A
node tools/showcase/check.mjs --batch A
```

## 设置面板 Settings

模板 [templates/settings.html](../templates/settings.html) · 视口 1440×890

| 预览 | 状态 | 尺寸 | 体积 |
|---|---|---|---|
| <a href="../examples/web/settings.jpg"><img src="../examples/web/settings.jpg" width="320" alt="设置面板默认状态：显像分类"></a> | 默认状态 | 1440×890 | 88.7 KB |
| <a href="../examples/web/settings-audio.jpg"><img src="../examples/web/settings-audio.jpg" width="320" alt="设置面板切到音频分类：声压滑杆、输出设备、静音保留提示音"></a> | 音频分类 | 1440×890 | 80.5 KB |
| <a href="../examples/web/settings-custom.jpg"><img src="../examples/web/settings-custom.jpg" width="320" alt="显形尺度拖到 117%：读数、填充、菱形同步，分段无匹配值时指示器隐藏"></a> | 显形尺度 117% | 1440×890 | 93.1 KB |

| 录屏 | 看点 | 尺寸 | 时长 | 体积 |
|---|---|---|---|---|
| <a href="../examples/motion/settings.gif"><img src="../examples/motion/settings.gif" width="320" alt="设置面板联动：100% 拖到 117%，选大回到 130%，应用后右上出参数已同步"></a> | F02 · 拖动、选段、应用 | 640×461 | 4.56s | 310.8 KB |
| <a href="../examples/motion/each/scale.gif"><img src="../examples/motion/each/scale.gif" width="320" alt="显形尺度局部：拖到 117% 指示器隐藏，点大回到 130% 重新高亮"></a> | M02 · 尺度联动 | 480×98 | 3.87s | 73.8 KB |

## 启动器 Launcher

模板 [templates/launcher.html](../templates/launcher.html) · 视口 1440×780

| 预览 | 状态 | 尺寸 | 体积 |
|---|---|---|---|
| <a href="../examples/web/launcher.jpg"><img src="../examples/web/launcher.jpg" width="320" alt="启动器默认状态：公告时间线、资源下载 68%、共鸣接入按钮"></a> | 默认状态 | 1440×780 | 79.2 KB |
| <a href="../examples/web/launcher-ready.jpg"><img src="../examples/web/launcher-ready.jpg" width="320" alt="下载跑到 100%：按钮禁用、读数落定、右上出资源就绪通知"></a> | 下载完成 | 1440×780 | 85.3 KB |

| 录屏 | 看点 | 尺寸 | 时长 | 体积 |
|---|---|---|---|---|
| <a href="../examples/motion/launcher.gif"><img src="../examples/motion/launcher.gif" width="320" alt="启动器下载：68% 点继续下载，跑到 100%、按钮禁用并出通知"></a> | F01 · 下载到就绪 | 438×544 | 5.50s | 532.7 KB |
| <a href="../examples/motion/each/link.gif"><img src="../examples/motion/each/link.gif" width="320" alt="共鸣接入按钮：悬停刻度放射、按下溅开、聚焦后翻到已同步、移出失焦复位"></a> | M01 · 接入按钮 | 358×224 | 5.06s | 698.9 KB |

## 战斗 HUD Combat HUD

模板 [templates/hud.html](../templates/hud.html) · 视口 1440×720

| 预览 | 状态 | 尺寸 | 体积 |
|---|---|---|---|
| <a href="../examples/web/hud.jpg"><img src="../examples/web/hud.jpg" width="320" alt="战斗 HUD 默认状态：等级与生命能量条、罗盘、任务目标、小地图、技能栏"></a> | 默认状态 | 1440×720 | 58.3 KB |
| <a href="../examples/web/hud-slots.jpg"><img src="../examples/web/hud-slots.jpg" width="320" alt="技能栏整排特写：第三槽进入冷却，数字与扇形遮罩可见"></a> | 技能栏特写 | 420×90 | 6.0 KB |

| 录屏 | 看点 | 尺寸 | 时长 | 体积 |
|---|---|---|---|---|
| <a href="../examples/motion/hud.gif"><img src="../examples/motion/hud.gif" width="320" alt="战斗 HUD：点第三槽进入冷却，倒数期间小地图持续扫描，结束后槽位重新亮起"></a> | F03 · 冷却全程 | 800×450 | 7.62s | 624.9 KB |
| <a href="../examples/motion/each/cooldown.gif"><img src="../examples/motion/each/cooldown.gif" width="320" alt="技能冷却局部：第三槽 6 到 1 每秒更新，数字消失后恢复亮边"></a> | M03 · 冷却倒数 | 420×90 | 7.94s | 82.5 KB |

## 悬浮层 Overlays

模板 [templates/overlay.html](../templates/overlay.html) · 视口 1440×720

| 预览 | 状态 | 尺寸 | 体积 |
|---|---|---|---|
| <a href="../examples/web/overlay.jpg"><img src="../examples/web/overlay.jpg" width="320" alt="悬浮层默认状态：确认对话框、右键菜单、三条通知与局部加载遮罩同时展开"></a> | 默认状态 | 1440×720 | 44.7 KB |
| <a href="../examples/web/overlay-menu.jpg"><img src="../examples/web/overlay-menu.jpg" width="320" alt="干净场景下只开操作菜单：菜单贴边不出界，禁用项不可选"></a> | 操作菜单 | 1440×720 | 36.7 KB |
| <a href="../examples/web/overlay-confirm.jpg"><img src="../examples/web/overlay-confirm.jpg" width="320" alt="干净场景下只开确认对话框：遮罩压暗场景，焦点落在取消"></a> | 确认对话框 | 1440×720 | 31.4 KB |

| 录屏 | 看点 | 尺寸 | 时长 | 体积 |
|---|---|---|---|---|
| <a href="../examples/motion/overlay.gif"><img src="../examples/motion/overlay.gif" width="320" alt="悬浮层流程：开菜单、选同步参数出通知、点解除开确认框、取消并回到原按钮"></a> | F04 · 菜单到对话框 | 800×450 | 5.73s | 603.7 KB |

## 组件画廊 Component gallery

[demo.html](../demo.html) 的整页截图，三段：完整面板、孤立组件、共鸣接入按钮。

| 预览 | 状态 | 尺寸 | 体积 |
|---|---|---|---|
| <a href="../examples/web/gallery.jpg"><img src="../examples/web/gallery.jpg" width="180" alt="组件画廊整页：完整面板、孤立组件、共鸣接入按钮三段"></a> | 整页 | 460×1286 | 60.5 KB |
