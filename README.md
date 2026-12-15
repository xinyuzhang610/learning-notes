# 学习笔记 · 项目复盘（手写风）

> 从每个项目里「**学到了什么 / 踩了什么坑 / 下一步**」——写给自己，随时翻。
> 纯静态、手写风、离线可用；公开仓库不含个人信息。

![预览](docs/preview.png)

## 页面

- `index.html`：手写风项目笔记（掌握了什么/踩了什么坑/下一步）
- `plan.html`：**跨保计划**（教育技术学 → 计算机/AI）：规则速查、差距分析、5 个阶段 24 项任务、每周节奏、AI 侧迭代节奏
- `checkin.html`：**手账打卡**（借鉴 Loop Habit Tracker / Habitica）：刷题数、学习时长、英语口语、项目推进、近 14 天热力格、连续天数
- 笔记页内置**间隔复习**（借鉴 Anki）：待复习数量、记得/忘了、自动排下次（1/3/7/15/30/60 天）

![计划页](docs/preview-plan.png)

## 这是什么

做完一个项目，隔几天就忘。这个站点把每个项目沉淀成几条**手写风**笔记：

- **学到了什么**（蓝笔）
- **踩了什么坑**（红笔）—— 最值钱，下次还会踩
- **下一步**（绿笔）—— 没有下一步的笔记只是纪念品

每条笔记可标记掌握度（未学 / 在学 / 已掌握，存在浏览器本地），支持**随机复习**、搜索、按项目筛选。

## 当前收录

| 项目 | 条数 | 主题 |
| --- | --- | --- |
| 保研工作台 | 5 | 数据即 JS、爬虫渠道、Windows 工具链坑、每日自动化、本地存储备份 |
| 数模 MathorCup 2026 | 3 | 可复现、顶刊图表（SciencePlots+NPG）、Graphical Abstract |
| GitHub 高星项目学习 | 3 | README 结构、开源笔记/手绘地图、善用轮子 |
| 学习方法 | 2 | 三栏笔记、间隔复习 |

## 怎么加新笔记

编辑 `data/notes.js`，在 `notes` 数组里加一条（`id` 唯一）：

```js
{
  id: 'by-6', project: 'baoyan', date: '2026-12-16', title: '标题（一句话说清学到了什么）',
  learned: ['第一条', '第二条', '第三条'],
  pitfall: ['踩过的坑 / 下次注意'],
  next: ['马上能做的一步'],
}
```

## 开源参考（星数为 2026-12-15 实测）

| 项目 | ⭐ | 参考点 |
| --- | --- | --- |
| [Excalidraw](https://github.com/excalidraw/excalidraw) | 137k | 手绘风白板 |
| [tldraw](https://github.com/tldraw/tldraw) | 52k | 无限画布 SDK |
| [rough.js](https://github.com/rough-stuff/rough) | 21.6k | 手绘线条/形状（本项目用了它画标题下划线） |
| [rough-notation](https://github.com/rough-stuff/rough-notation) | 9.8k | 网页手绘标注（圈、下划线） |
| [wired-elements](https://github.com/rough-stuff/wired-elements) | 10.9k | 手绘风 Web 组件 |
| [AFFiNE](https://github.com/toeverything/AFFiNE) | 83k | 笔记 + 白板一体化 |
| [AppFlowy](https://github.com/AppFlowy-IO/AppFlowy) | 80k | 开源知识库 |
| [Logseq](https://github.com/logseq/logseq) | 46k | 隐私优先的知识管理 / 大纲笔记 |
| [markmap](https://github.com/markmap/markmap) | 13k | 纯文本转思维导图 |
| [mermaid](https://github.com/mermaid-js/mermaid) | 91k | 文本画流程图 |
| [draw.io](https://github.com/jgraph/drawio-desktop) | 64k | 图表/流程图 |

> 为什么不用这些成熟产品？个人学习笔记不需要那么重——**静态页 + 手写字体 + rough.js 手绘**就够了，还能随手改、随手部署。

## 技术

- 纯 HTML / CSS / JS，零构建；数据在 `data/notes.js`（`window.NOTES`）
- 手写感：楷体字体栈（Windows 自带 `KaiTi`，离线可用）+ 笔记本横线纸背景 + 不规则圆角手绘边框 + 胶带
- [rough.js](https://rough.stuff/rough)（本地 `assets/lib/rough.js`，不依赖 CDN）画标题下划线
- 掌握度 / 复习记录存 `localStorage`

## 本地打开

直接双击 `index.html` 即可；或 `python -m http.server` 后访问。

## License

MIT