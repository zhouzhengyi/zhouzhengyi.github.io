# Zhengyi Zhou 个人主页

这是[原 Google Sites 主页](https://sites.google.com/view/zhengyizhou/) 的 GitHub Pages 静态版本，包括学术主页、讲义与录像、研讨活动、教学及两届课程详情。页面使用相对路径，同一套文件可用于个人主页仓库和普通项目仓库。

## 部署到 GitHub Pages

1. 在 GitHub 新建公开仓库。如果希望使用 `https://用户名.github.io/`，把仓库命名为 `用户名.github.io`。使用其他仓库名时，网址为 `https://用户名.github.io/仓库名/`。
2. 解压部署包，将里面的文件和 `assets/` 目录提交到仓库的 `main` 分支。打开仓库首页时应直接看到 `index.html`、`style.css` 和 `.nojekyll`。若升级上一版，同时从仓库中删除旧的 `research.html`、`search.html` 和 `search.js`。
3. 打开仓库的 **Settings → Pages**，在 **Build and deployment** 下选择 **Deploy from a branch**，选择 **main** 和 **/(root)**，然后点击 **Save**。
4. 等待部署完成后，从 **Settings → Pages → Visit site** 打开网站。此后提交到该分支的修改会自动发布。

更详细的设置见 [GitHub Pages 官方部署说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 预览与维护

- 在本机双击 `index.html` 即可浏览。点击论文标题可以展开或收起摘要，用键盘聚焦标题后按 Enter 或空格也可以操作。
- `index.html` 保存简介、联系方式、论文及其摘要和中文科普。新增论文时，可在相应的有序列表中复制一个 `<li>`，替换其中的标题、摘要、作者及出版链接，并为新条目设置唯一的 `id`。
- 每篇论文的 `.ai-tag` 标出该论文的 AI 参与方式。新增论文时，按实际情况选择首页图例中的标签文字和对应的 CSS 类。期刊名用 `<strong>` 包裹。图例中的门店照片由报道网站提供，联网时加载，图注附有老乡鸡官方原帖。
- `notes-and-videos.html`、`seminars-and-events.html` 和 `teaching.html` 分别保存讲义与录像、研讨活动和课程目录。`sg2024.html` 和 `sg2025.html` 保存对应学期的课程资料。
- `assets/` 包含原站照片和 13 份 PDF，涵盖简历、论文勘误、6 份笔记与幻灯、1 份课程讲义及 4 份作业。两届课程共用同一份讲义，并保留原站的持续更新链接。其他本地 PDF 是迁移时的副本，日后可直接用新版文件替换。
- 公式采用浏览器原生 MathML 排版，使用随站分发的 STIX Two Math 字体。字体许可见 [OFL.txt](assets/fonts/OFL.txt)。全站版式在 `style.css` 中，编辑后可直接刷新浏览器查看。

## 原站资料的两点说明

- 2024 年课程的 HW3 原链接指向的 PDF 首页印为 “HOMEWORK 2, DUE ON 4-11”。课页保留原来的 HW3 标签、4 月 11 日截止日期及对应文件。
- 讲座录像保留原平台链接。2018 年报告 *M-polyfolds, polyfolds, bundles, sections via groupoids and functors, multi-section functors and perturbed zero sets* 的 Livestream 链接在迁移时已转到 Vimeo 产品页。
