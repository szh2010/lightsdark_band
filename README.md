# 暗夜星空乐队 Lightsdark Band

2026 双面现场专题。A 面是国际文化节《Don't Look Back in Anger》，B 面是新年音乐会《Reach Out》。每次打开或刷新官网都会播放一次开场动画，点击或按键可跳过。站内切换页面时不会重播，系统开启“减少动态效果”时自动跳过。右上角可切换主题，浏览器会记住上一次选择。在演出详情页切换主题时，曲目、网址和标题会一起切换。

## 给演出补素材

只需要改 [public/content/media.json](public/content/media.json)。默认可以留空，缺少某类素材时，网页会隐藏对应内容。两场的配置互相独立。

1. 国际文化节的素材放进 `public/media/autumn/`，新年音乐会的放进 `public/media/ocean/`。没有对应目录时直接创建。
2. 在 `media.json` 中找到对应的场次。只填写已有素材的字段，其余保持空白。路径用正斜杠，开头省去 `public/`。
3. 在本地开发模式下刷新页面检查效果。将新增素材和 `public/content/media.json` 一起提交到 GitHub，由 Vercel 重新构建。大文件可以使用已获准公开访问的音视频直链。

下面的例子给新年音乐会加了一张照片和一段录像。示例文件名需要换成你的实际文件名。

```json
{
  "autumn": {},
  "ocean": {
    "photos": [
      { "url": "media/ocean/group.jpg", "caption": "谢幕合影" }
    ],
    "video": "media/ocean/live.mp4",
    "audio": "",
    "watchUrl": "",
    "story": ""
  }
}
```

| 字段 | 适合填写的内容 | 出现位置 |
| --- | --- | --- |
| photos | 照片数组。可按示例写说明，只有图片地址时可写成 `["media/ocean/1.jpg","media/ocean/2.jpg"]` | 演出专题和影像页 |
| video | 浏览器可播放的视频文件路径或直链，推荐 MP4（H.264 + AAC） | 专题和音乐与视频页 |
| audio | 音频文件路径或直链，例如 `media/ocean/live.mp3` | 专题和音乐与视频页 |
| watchUrl | 视频平台、网盘等外部网页的完整 HTTPS 链接 | 两页的「观看演出」按钮 |
| story | 一段演出手记，换行可写成 `\n` | 专题页 |

JSON 使用英文双引号，末项后面不加逗号，不要加注释。配置文件读取失败时，演出信息、票根和舞台重现仍可使用。失效的照片、音视频文件在加载失败后隐藏。外部播放页由平台管理，填写 watchUrl 后请点开检查访问权限。

## 首页歌词

首页按两场侧屏的顺序逐句显示歌词。国际文化节收录 44 句，新年音乐会收录 56 句。每句默认停留 6.8 秒。

- 点歌词读下一句，点圆环暂停或继续，点切歌图标浏览乐队往期的五首歌。
- 打开菜单、回放或切到其他标签页时，首页保留进度。系统开启「减少动态效果」时默认手动翻句，可以自行开启轮播。
- 星海主题的晴昼、虹彩和星夜使用三张演出原图。在首页切换到秋日再切回星海，会保留刚选的场景。

## 舞台回放

[国际文化节](public/stages/autumn/index.html) 保留 59 页，[新年音乐会](public/stages/ocean/index.html) 保留 70 页。回放无声，未与现场音视频逐句同步。没有指定时长的页面按文字和动画估算播放时间。同一页面的现场音频和视频会互相暂停。

- 左右键、轻触两侧或横滑可翻页，空格或点画面中间可暂停和继续。
- 拖动进度条可逐页定位，点页码可选暖场、歌词、副歌、演职人员等章节。暂停时翻页会直接显示整页文字。最后一页可重播。顶部可全屏或退出，Esc 也可退出。
- 两场专题都可保存 1800 × 810 像素的 PNG 纪念票根。
- 《Reach Out》第 59 页起沿用原侧屏自动放映版的片尾节奏。末句入场后停留 400 毫秒，再用 3.4 秒淡出。第 60–69 页在各页文字入场完成后再停留 400 毫秒，第 70 页停留到手动操作。
- 第 69 页是特别感谢。第 70 页展示新年祝福和陆暄妍（uc海）的原创单曲《December Fantasy》。点击封面或曲名可打开网易云音乐，点击二维码或按 Q 可放大和还原。单曲封面和二维码取自原版网页，保存在 `public/stages/ocean/`。

## 舞台字体和画面

首页的英文歌名与回放共用 [public/fonts/stage.css](public/fonts/stage.css)。文化节使用 Playfair Display 正体和斜体。新年音乐会的正式片头用 Waterfall，暖场使用 Anton。原版侧屏内嵌的 Waterfall 和 Kalam 保留在 public/art，其余字体及许可文件在 public/fonts。

Noto Sans SC 和 Noto Serif SC 本地包收录了目前网页与回放所用的中文字。后续加的文字如果包含新字，会使用访问者设备上的中文后备字体。静态部署时请完整保留 fonts 与 art 目录。

《Reach Out》沿用 1.jpg、2.jpeg、3.jpeg 三张背景。原侧屏中名为 sunset-beach 的段落继续使用与白天相同的 1.jpg。

## 其他内容

| 文件 | 用途 |
| --- | --- |
| [src/data/shows.ts](src/data/shows.ts) | 演出标题、介绍、演职人员及特别鸣谢 |
| [public/content/band-info.md](public/content/band-info.md) | 乐队介绍和过往成员资料 |
| [src/data/photos.ts](src/data/photos.ts) | 原官网相册 |
| [src/data/stageLyrics.ts](src/data/stageLyrics.ts) | 由两场侧屏提取的首页歌词，调整原侧屏后请同步更新 |
| [src/data/songs.ts](src/data/songs.ts) | 过往曲目与歌词 |
| [src/data/videos.ts](src/data/videos.ts) | 平台二维码和历史网盘链接 |
| [public/art/](public/art/) | 演出背景与字体 |
| [public/archive/](public/archive/) | 原官网照片和二维码的本地副本 |

新年音乐会专题的鸣谢名单和顺序以《Reach Out》原版侧屏网页的「特别感谢」为准，与舞台回放片尾一致。

音乐与视频页可点开放大并保存平台二维码。原官网的四个 123 网盘下载入口共用同一地址，现按链接分组，列出四条曲目后显示一个按钮。日后在 videos.ts 填写独立链接，页面会按地址自动分开显示。

## 本地运行和发布

项目使用 React、TypeScript、Vite、React Router 和 Zustand。新环境先运行 `npm ci`，再运行 `npm run dev`。

- `npm run check` 检查类型，`npm run lint` 检查代码。
- `npm run build` 生成 dist，`npm run preview` 预览构建结果。源码调整后需重新构建。
- 生产站点为 [band.lightsdark.com](https://band.lightsdark.com/)。向 [szh2010/lightsdark_band](https://github.com/szh2010/lightsdark_band) 的 `main` 分支推送源码，由 Vercel 自动部署。详见 [Vercel 发布说明](VERCEL.md)。
- 发布完成后运行 `npm run verify:live`，核对生产域名与 Vercel 默认域名的版本、页面和回放资源。
- 部署前请核对专题和舞台片尾的实名署名、致谢名单、照片及音视频是否适合公开。
