# ASCII 写轮眼 · ASCII Sharingan

一个能跟随视线的 **23 种瞳纹交互图鉴**，一部可以逐帧重绘的 **36 秒 ASCII 短片**。眼球的转动、眼睑的开合、向上燃烧的黑炎和落下的血泪，都由浏览器绘制。

![双眼同框，左侧永恒万花筒，右侧六勾玉轮回眼](docs/duet.jpg)

## 先看效果

[下载源码 ZIP](https://github.com/seiner69/ascii-sharingan/archive/refs/heads/main.zip) 后解压。用桌面浏览器打开下面任一入口，不需要安装依赖或启动服务器。

| 入口 | 能做什么 |
| --- | --- |
| [eye/index.html](eye/index.html) | 移动鼠标控制视线，按 `A` 打开图鉴，按 `←` `→` 切换瞳纹 |
| [video/index.html](video/index.html) | 单击画面播放，拖动进度条，按方向键逐帧检查 |
| [eye/classic/](eye/classic/) | 体验上游单眼网页、Wallpaper Engine 工程和 Python 桌面版 |

[图鉴操作说明](eye/README.md) · [导出视频与接入本地素材](video/README.md)

## 从交互到短片

图鉴通过鼠标位置控制眼球朝向。短片把同一类运动写到时间线上，用秒数和拍位控制瞳纹、视线、眨眼和运镜。以 112 BPM 为基准，第 46 拍落在从零开始的第 739 帧。字幕「天照！」在这一帧出现，黑炎开始上升。

![天照，黑炎与血泪的字符细节](docs/fire.jpg)

公开版保留 36 秒的剪辑结构、7 条中文字幕和画面左红右紫的片尾。原剪辑中 12 处外部视频镜头由程序生成的眼睛镜头接替。**默认无声**，没有打包原动画、音乐、配音、字体文件或本地成片。可以用自己的视频和音轨替换这些位置。

## 导出 MP4

使用 Python 3.10 或更高版本，并将带有 libx264 的 FFmpeg 和 ffprobe 加入 PATH。在仓库根目录运行以下命令。

```sh
python -m pip install -r video/requirements.txt
python -m playwright install chromium
python video/render.py --smoke
python video/render.py
```

成片写到 `outputs/ascii-eye.mp4`，分辨率 1920 × 1080，每秒 30 帧。浏览器预览不需要以上工具。画面含快速切换和强光闪动。

## 源码与致谢

- [交互图鉴](eye/index.html) 和 [短片眼球渲染器](video/assets/eye.js) 源于 larp.archive 的 [Crimson ASCII Eye](https://github.com/Deathmetal-1/crimson-ascii-eye/tree/6e510dea972f8f6d083e1481f924acd758e8d799)。[classic](eye/classic/) 保留该版本的原始文件和 [MIT 声明](eye/classic/LICENSE)。
- 图鉴增加 23 种瞳纹、分组浏览、旋转和血泪等功能。视频工程增加按时间采样的摄影机运动、字符火焰、字幕、素材采样和导出工具。
- 源码采用 [MIT 许可证](LICENSE)。这是非官方爱好者项目，作品名称、角色及第三方素材不包含在代码授权内。

**English** · A standalone 23-eye ASCII atlas and a frame-seekable 36-second Canvas film. Open `eye/index.html` or `video/index.html` locally. The public cut runs offline with procedural inserts and no soundtrack. Run `python video/render.py` after the setup above to export MP4.
