# 黑炎 · 36 秒视频工程

## 播放

双击 [index.html](index.html)，单击画面或按空格播放。拖动滑块定位，使用左右方向键逐帧查看，`F` 切换全屏。浏览器实时播放可能跳帧。离线渲染会逐一绘制每帧。

| 时间 | 镜头 |
| --- | --- |
| 0.00、4.29、6.43 秒 | 单勾玉、双勾玉、三勾玉 |
| 8.57、19.29 秒 | 万花筒、永恒万花筒 |
| 24.63 秒 | 第 739 帧，天照字幕、黑炎起势和血泪 |
| 27.86 秒 | 六勾玉轮回眼段落 |
| 32.14 秒 | 六种形态回闪 |
| 34.30 至 36.00 秒 | 左红右紫的双眼同框，视线移动后合眼淡出 |

## 导出

在仓库根目录运行。需要 Python 3.10+、FFmpeg（包含 libx264）和 ffprobe。用 `ffmpeg -version` 和 `ffprobe -version` 确认可从终端调用。

```sh
python -m pip install -r video/requirements.txt
python -m playwright install chromium
python tests/check.py
python video/render.py --smoke
python video/render.py --jobs 2
```

- `tests/check.py` 在无外部素材的模式下检查两个网页入口、图鉴、镜头和播放控件。
- `--smoke` 抽取三个片段，共 12 帧，生成 `.cache/render/smoke.mp4`。该文件始终无声。
- 默认启动一个 Chromium 进程，`--jobs 2` 并发处理两段。机器内存较小时建议省略此参数。
- 完整输出为 `outputs/ascii-eye.mp4`，1920 × 1080、30 fps、1080 帧。缓存位于仓库根目录的 `.cache/`。更改代码或帧素材会重新渲染，只替换混音可复用画面。清理缓存时先退出渲染程序。
- 字幕随画面导出。优先使用本机的思源宋体 SC 半粗或 Noto Serif SC，需要系统支持中文。字形和 ASCII 纹理可能随系统字体略有变化。`zh-CN.srt` 为另附的时间码参考。

## 使用自己的视频和配乐

默认版无声，12 处插入镜头都由眼球渲染器生成。以下两种输入可以单独使用。

**音轨**　将混音放在 `video/local/mix.wav`。从第 0 秒起对齐。导出时会转为 48 kHz 双声道 AAC，过长截断，过短补静音。可把第一个重拍放在起点，按 112 BPM 对齐第 46 拍的爆发。

**画面**　先安装仅采样时需要的 OpenCV。以下命令用两个示例文件替换指定的镜头，文件由你自行提供。

```sh
python -m pip install opencv-python
python video/prepare.py --shot close=portrait.mp4 --shot pair=eyes.mp4
python video/render.py
```

可选镜头按时间排序为 `shore`、`hand`、`sweep`、`seal`、`close`、`ms`、`fist`、`spirit`、`aura`、`amaterasu`、`left`、`pair`。每个片段按中心裁切，均匀抽帧后映射到指定镜头。每次运行会重建整份 `video/local/plates.js`，请一次传入全部要用的片段。没指定的镜头仍使用程序动画。

若要沿用双素材带的取帧方案，编辑 [prepare.py](prepare.py) 中的 `SHOTS`。两个素材带均按 1920 × 1080、30 fps 设计，帧号从 0 开始，起止帧都包含。使用 `python video/prepare.py --reel-a first.mp4 --reel-b second.mp4`。预设会裁掉原片底部的硬字幕区域，需要时可用 `--shot` 覆盖单个镜头。

| 浏览器地址后缀 | 预览内容 |
| --- | --- |
| `video/index.html` | 内置动画 |
| `video/index.html?media=1` | 加载本地帧 |
| `video/index.html?audio=1` | 加载本地混音 |
| `video/index.html?media=1&audio=1` | 同时加载两者 |

渲染脚本自动检查两个输入文件，无需输入 URL。将相应文件移出 `video/local/` 即可恢复默认导出。`plates.js` 包含可还原的图像数据，请只使用本地采样脚本生成的文件。`video/local/`、缓存和导出目录已加入 Git 忽略列表。

## 修改工程

| 文件 | 作用 |
| --- | --- |
| [film.js](assets/film.js) | 时间线、摄影机、片尾和字幕排版 |
| [eye.js](assets/eye.js) | 虹膜蒙版、球面采样和字符图集 |
| [inserts.js](assets/inserts.js) | 缺少本地素材时使用的镜头 |
| [type.js](assets/type.js) | 本地画面采样与 320 × 120 字符网格 |
| [black-fire.js](assets/black-fire.js) | 上升的火舌、灰烬和血泪 |
| [dialogue.js](assets/dialogue.js) | 字幕的起始帧、结束帧和文字。结束帧不显示该条字幕 |

页面初始化完成后，可在自己的渲染脚本中调用 `await window.readyFilm`，再调用 `window.renderFilm(739 / 30)` 绘制第 739 帧。画面位于 `canvas#film`，播放器控件不会进入导出文件。
