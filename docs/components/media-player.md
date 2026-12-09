# 视频播放卡片与全屏灯箱

- 编号`media-player`；导出`MediaPlayerCard`、`VideoLightbox`、`MEDIA_PLAYBACK_SPEEDS`、`formatMediaTime`、`claimMediaPlayback`、`subscribeMediaPlayback`；当前为`0.3.0-dev.0`本机开发版本，状态`experimental`。
- 落地范式：[画布拖拽与视频灯箱](../patterns/canvas-and-media.md)。

## 结构与行为

- **居中磨砂起播且拖动不冲突**：静止封面居中显示半透明磨砂圆形播放按钮（缓冲态为轻量旋转图标）；按住按钮移动超过 5px 触发拖拽回调而不误播，轻点直接起播并淡出居中按钮。
- **底栏与悬停竖向音量胶囊**：柔和暗幕 + 4px 细进度条（悬停显示时间气泡与柔光圆点）+ 独立「原片 / 预览」胶囊 + 悬停向上弹出竖向磨砂音量条（顶部等宽数字百分比，点击图标一键静音）。
- **单视频互斥播放**：任意`MediaPlayerCard`起播或打开`VideoLightbox`时，通过全局轻量事件总线自动暂停其他正在播放的卡片。
- **双击无缝全屏灯箱**：双击视频或点右下角放大图标打开基于`@radix-ui/react-dialog`的深色磨砂灯箱，自动暂停卡片并无缝接续当前播放进度，关闭后进度同步回卡片；内置`Space`、`←`/`→`（±5秒）、`M`静音、`F`全屏、`0.5x`–`2x`倍速、循环开关、下载以及播放静止自动隐藏控件。
- 展示馆使用 100% 纯前端合成的轻量几何 WebM 片段（9:16 29KB / 16:9 19KB），不包含任何业务视频素材。
