# 交互眼睛

直接打开 [index.html](index.html)。默认显示三勾玉。移动鼠标或在屏幕上滑动，视线会跟随指针。打开图鉴，可以从 4 组共 23 种眼睛中选择一种。

| 按键 | 功能 |
| --- | --- |
| `A`、`Esc` | 展开或切换图鉴、收起图鉴 |
| `←` / `→` 或 `Q` / `E` | 上一种、下一种。鼠标右键也会切到下一种 |
| 鼠标左键、空格 | 点击触发眨眼与脉冲，空格只眨眼 |
| `M`、`R`、`S` | 切换血泪、旋转、柔和显示 |
| `G` | 触发一次干扰效果 |
| `H` | 隐藏或显示工具栏，并收起图鉴 |
| `L` | 标记当前瞳纹为定稿，再按取消 |

定稿状态保存在当前浏览器的本地存储中。浏览器限制存储时，关闭页面后标记可能消失。图鉴的「复制清单」按钮把选中状态写入剪贴板。

## 修改瞳纹

在 `index.html` 内搜索 `SECTIONS` 查看分组、名称、配色和转速，搜索 `drawEyeVector` 查看图案绘制逻辑。短片使用 [video/assets/eye.js](../video/assets/eye.js) 中独立的逐帧版本。修改图案后，如需两处同步，请一并更新短片里的对应图案。

## 原版单眼

[classic](classic/) 是上游的单眼项目，包含原始网页、Wallpaper Engine 配置及 Python 程序。Python 版在仓库根目录运行以下命令。

```sh
python -m pip install -r eye/classic/requirements.txt
python eye/classic/crimson_eye.py
```

[上游说明](classic/README.md) · [原始 MIT 许可证](classic/LICENSE)
