# 吸管生日快乐 · 使用说明

一个纯静态的生日祝福站，两个页面、零依赖、不用构建，上传到 GitHub Pages 就能用。

- **第一页 `index.html`**：大标题、生日日期倒计时、生日歌、彩旗 / 气球 / 蛋糕 / 彩纸特效
- **第二页 `gallery.html`**：照片墙（可放大）+ 祝福留言墙

风格：粉→橙 糖果渐变 + 粉色格纹 + 白色蕾丝边。主色取自 `#F2A3B3`，暖色取自 `#E8823F`。

## 目录结构

```
birthday-site/
├── index.html          唯一的页面（内含「首页」和「照片和祝福」两个视图）
├── gallery.html        旧链接的跳转页（自动跳到 index.html#gallery）
├── styles.css          样式（换配色改最上面的 :root 变量）
├── script.js           交互逻辑（一般不用动）
├── config.js           ★ 文案、日期、照片、音乐都在这里改
├── font/               标题用的可爱字体
│   ├── zcool-kuaile.woff2  站酷快乐体（已裁剪，约 58KB）
│   └── OFL.txt             开源字体许可（SIL Open Font License）
├── photos/             照片文件夹
│   ├── 1.jpg ... 5.jpg 现在放的是占位图
│   └── README.txt
├── music/              想把生日歌换成自己的 mp3，放这里
├── .nojekyll           让 GitHub Pages 不做 Jekyll 处理
└── README.md           本文件
```

## 一、改内容

全部在 `config.js` 里，用记事本或 VS Code 打开即可。

| 字段 | 作用 |
| --- | --- |
| `title` | 第一页的大标题 |
| `name` | 名字，第二页「留一句话给 X」用它 |
| `date` | 生日日期，`YYYY-MM-DD`，自动算「还有 N 天 / 就是今天」 |
| `galleryTitle` | 第二页照片区的大标题 |
| `galleryIntro` | 标题下面第一行小字 |
| `galleryNote` | 标题下面第二行小字 |
| `autoSpeed` | 胶卷自动滚动速度（像素/秒），默认 60；设成 0 就停住 |
| `photos` | 照片列表，`src` 文件名，`caption` 说明 |
| `music.custom` | 留空用内置音乐盒版生日歌；填 `music/xxx.mp3` 用你自己的歌 |
| `music.autoplay` | 是否进页面就尝试播放（默认 `true`） |
| `letter` | 第二页那封信：`title` 标题、`to` 抬头、`body` 正文（一段一条）、`sign` 落款 |
| `github` | 页脚 GitHub 链接 |

> 每段文字都要用英文双引号包住，条目之间用逗号分隔。

### 关于标题字体

标题用的是 **站酷快乐体**（SIL OFL 开源许可，可免费商用），已经把字体文件裁剪到只包含站内出现过的汉字，所以只有 58KB。

如果你把 `title` 改成完全不同的字，个别字可能显示成系统默认字体 —— 因为那些字不在裁剪后的字体里。想彻底解决就换回系统字体：把 `styles.css` 里的 `--font-cute` 改成 `"YouYuan","幼圆","PingFang SC",sans-serif` 即可。

## 二、换照片

1. 把照片重命名成 `1.jpg`、`2.jpg`……放进 `photos/` 文件夹（覆盖占位图）。
2. 建议正方形，短边不小于 1000 像素；第一张会显示成最大的那张。
3. 想放 4 张、6 张也行，改 `config.js` 里 `photos` 的条目数即可（默认 5 张排布最整齐）。

## 三、换生日歌

内置的生日歌是用 Web Audio 实时合成的音乐盒音色，不占体积、不涉及版权。

想换成自己的歌：

1. 把 mp3 放进 `music/` 文件夹；
2. `config.js` 里改成 `music: { custom: "music/某首歌.mp3", autoplay: true }`。

### 关于「自动播放」

页面一进来会**立刻尝试自动播放**，同时监听页面上的一切操作（点一下、按个键、滚轮、鼠标移入、切回标签页），浏览器一给机会就出声。

如果被拦截，右下角的圆形 ♪ 按钮会呼吸闪烁提示 —— 点它就响。

这是 Chrome / Edge / Safari 的硬性策略，网页没有合法办法绕过。**同一浏览器第二次访问通常就能自动播放**，因为浏览器会记住你和这个站点的交互历史。

右下角这个圆按钮同时是播放 / 暂停开关：播放中变成 ❚❚ 并换成深红底。页面上的所有声音都只由它控制。

同一个站同时开多个标签页时，只会有一个在唱（靠 BroadcastChannel 协调）；切到别的标签页会自动安静，切回来继续。所以如果听到两声，先关掉多余的那个标签页。

## 四、本地预览

直接双击 `index.html` 就能看。想用本地服务器：

```bash
python -m http.server 8000
# 打开 http://localhost:8000
```

## 五、发布到 GitHub Pages

1. 仓库 **Settings** → 左侧 **Pages**
2. **Source** 选 `Deploy from a branch`
3. **Branch** 选 `main` + `/ (root)` → **Save**
4. 等 1–2 分钟，网址是 `https://cakitinue.github.io/birthday/`

要更新内容：在 GitHub 网页上把改过的文件重新上传一次即可，同名文件会覆盖。
注意 `font/` 是文件夹，要单独上传进去（进 `font` 文件夹上传这两个文件，或直接拖整个 `font` 文件夹到仓库根目录）。

## 六、关于祝福留言

纯静态站点没有服务器，所以：

- 访客写的祝福保存在**他自己浏览器的 localStorage 里**；
- 点某条祝福的「分享」会复制一条带内容的链接，对方打开后这条祝福会出现在他的页面上；
- 想让所有人的祝福汇总到一起，需要后端或第三方服务（Supabase、Firebase 等），那是另一套方案。

## 七、换配色

`styles.css` 顶部：

```css
:root{
  --pink:#F2A3B3;   /* 主色（第一张图） */
  --amber:#E8823F;  /* 暖色（第二张图的橙） */
  --rasp:#C0335F;   /* 标题描边 / 强调 */
  --berry:#4A1223;  /* 深色文字 */
  --cream:#FFF6EE;  /* 标题字色 */
  --gold:#F6C445;   /* 点缀 */
}
```

背景在 `body` 的 `background-image` 里：最后的 `linear-gradient(168deg,#F295AC ... #E57C45)` 控制粉→橙过渡，`38px` 是格子大小，`rgba(255,255,255,.16)` 是格子强度。
