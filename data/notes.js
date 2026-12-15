// 学习笔记内容：从每个项目里「学到了什么 / 踩了什么坑 / 下一步」
// 新增笔记：在 notes 数组里加一条即可（id 唯一）。掌握度存在浏览器 localStorage，不进文件。
window.NOTES = {
  updated: '2026-12-15',
  projects: [
    {
      id: 'baoyan', name: '保研工作台', color: '#2f6f8f', tag: 'Web · 自动化',
      intro: '一个纯静态的保研信息站：通知抓取、材料清单、时间线、手机版、自动推送。',
    },
    {
      id: 'mathorcup', name: '数模 MathorCup 2026', color: '#3C5488', tag: '数据 · 图表',
      intro: '啤酒风味建模参赛项目：初赛三问 + 复赛低醇预测，图表全部可复现。',
    },
    {
      id: 'github', name: 'GitHub 高星项目学习', color: '#6b5b95', tag: '开源 · 借鉴',
      intro: '看别人怎么写 README、做什么产品、用什么库。',
    },
    {
      id: 'method', name: '学习方法', color: '#3f7d5a', tag: '笔记 · 复习',
      intro: '怎么记、怎么复习、怎么用起来。',
    },
  ],
  notes: [
    {
      id: 'by-1', project: 'baoyan', date: '2026-12-13', title: '数据即 JS：静态站也能很能打',
      learned: [
        '数据写成 window.XXX = {...} 的 .js 文件，file:// 直接能跑，不用 fetch、不用后端',
        '纯 HTML/CSS/JS 零构建，部署 GitHub Pages 零成本，还能加 PWA',
        '个人工具的形态可以很轻：一个文件夹就是网站',
      ],
      pitfall: ['一旦引入 fetch 本地 json，file:// 下会被 CORS 拦；数据即 JS 最省心'],
      next: ['学习笔记也采用「数据即 JS + 静态页」'],
    },
    {
      id: 'by-2', project: 'baoyan', date: '2026-12-14', title: '爬虫前先看渠道：通知到底发在哪',
      learned: [
        '校级研究生院栏目只有「推免办法」；真正的夏令营/冬令营在学院官网、研招系统、论坛里',
        '抓取要三件事：阶段分类（正则）、年份归一（通知年度 vs 发布年度）、附件类型校验（文件头）',
        '抓不到 ≠ 没发：先确认发布渠道，再谈代码',
      ],
      pitfall: ['只扫 31 个校级栏目 → 冬令营 0 命中；扩源比写爬虫更重要'],
      next: ['把学院级栏目 / 国科大系统 / 冬令营做进数据源'],
    },
    {
      id: 'by-3', project: 'baoyan', date: '2026-12-14', title: 'Windows 本地工具链的坑',
      learned: [
        '隐藏文件在 Python 里可能写不进去 → 先取消隐藏，写完再隐藏',
        'PowerShell 5.1 写脚本要 UTF-8 BOM；cmd 的 bat 中文要 GBK 或改用 python 菜单',
        '任务计划的电池条件（DisallowStartIfOnBatteries）会让任务"静默失败"',
        'pythonw 无窗口 + 自己写日志，比让任务计划跑 .bat 稳定',
      ],
      pitfall: ['排查先看「文件时间 + 日志 + 返回码」，不要猜'],
      next: ['自动任务加记录：auto_log + 返回码'],
    },
    {
      id: 'by-4', project: 'baoyan', date: '2026-12-15', title: '每日自动化不能只靠一个 cron',
      learned: [
        'GitHub Actions 的 schedule 是 best-effort：今天 08:30 那次就没触发',
        '改成每 2 小时一次 + 当天首次成功才提交（心跳写日期，后面跳过）',
        'push 前先 pull --rebase，失败重试；并发推送会被 fetch first 拒绝',
      ],
      pitfall: ['以为设了 cron 就万事大吉；实测贡献图 / Actions 记录才发现没跑'],
      next: ['贡献图每日点亮：12-13 22、12-14 4、12-15 8 → 靠冗余调度兜底'],
    },
    {
      id: 'by-5', project: 'baoyan', date: '2026-12-15', title: '浏览器本地存储要留后路',
      learned: [
        '勾选进度、备注、信息卡都存 localStorage，换设备 / 清缓存会丢',
        '加导出/导入 JSON 备份是必需功能，不是锦上添花',
        '填报信息卡：字段存本地 + 一键复制，报名系统里直接粘贴',
      ],
      pitfall: ['一开始只想着加功能，没想过数据丢失'],
      next: ['备份提醒：每月导出一次'],
    },
    {
      id: 'mc-1', project: 'mathorcup', date: '2026-12-13', title: '先让结果可复现，再谈模型好看',
      learned: [
        '数据/模型 SHA-256 校验、冻结折划分、脚本化复算',
        '图表从 CSV 自动生成：图和数据永远一致',
        '论文 335 页里 0 处姓名/学校/邮箱——上线前做过隐私扫描',
      ],
      pitfall: ['赛题、原始数据有版权不放进仓库；.venv / 大文件 / 重复副本要筛掉'],
      next: ['后续项目都带个「复现入口」'],
    },
    {
      id: 'mc-2', project: 'mathorcup', date: '2026-12-15', title: '顶刊图的样子：SciencePlots + NPG',
      learned: [
        'style 用 science + nature + no-latex 三件套；配色用 NPG 九色板',
        '无网格、刻度朝内、细线 0.5pt、直接标注替代图例、面板编号 a/b/c',
        '不同量纲不要用柱图硬比 → 点线图 + 双面板；色盲友好用 cividis',
        '导出 PDF/SVG 矢量 + 300 dpi PNG，各用各的场合',
      ],
      pitfall: ['pip 装不上 scienceplots → 直接下载官方 .mplstyle 文件加载，零依赖'],
      next: ['Graphical Abstract：一张图讲完整个项目'],
    },
    {
      id: 'mc-3', project: 'mathorcup', date: '2026-12-15', title: '一张图讲完整个项目',
      learned: [
        '总览图 = 两排流程框 + 箭头 + 关键数字；文字要短、不能溢出',
        '初版溢出 / 压字很丑 → 重排：统一框高、行距、分区标题位置',
        '页面配色跟着换成期刊风：白底 + 深蓝 #3C5488 + 朱红 #E64B35 + 衬线标题',
      ],
      pitfall: ['先排版后看渲染，不要凭感觉'],
      next: ['每个项目都可以有一张「总览图」'],
    },
    {
      id: 'gh-1', project: 'github', date: '2026-12-15', title: '高星项目的 README 长什么样',
      learned: [
        '结构：一句话定位 + 截图/在线 Demo + 功能表 + 目录 + 技术栈 + License + 持续更新',
        'King-of-Pigeon（★2.3k）：计算机保研简历/文书模板，定位极准',
        'Hello 算法（★133k）：动画图解 + 多语言代码 + 可运行，内容即产品',
      ],
      pitfall: ['README 没截图 = 别人不知道你做成了什么'],
      next: ['学习笔记开源项目也按这个结构写'],
    },
    {
      id: 'gh-2', project: 'github', date: '2026-12-15', title: '开源笔记 & 手绘风格地图',
      learned: [
        '手绘风：rough.js ★21.6k、rough-notation ★9.8k、wired-elements ★10.9k',
        '手绘白板：Excalidraw ★137k、tldraw ★52k、draw.io ★64k',
        '笔记/知识库：AFFiNE ★83k、AppFlowy ★80k、Logseq ★46k、Obsidian 生态 ★24k',
        '大纲导图：markmap ★13k；图：mermaid ★91k',
      ],
      pitfall: ['这类产品很重；个人学习笔记用「静态页 + rough.js」就够'],
      next: ['本项目：纸上笔记 + 手绘框 + 复习状态'],
    },
    {
      id: 'gh-3', project: 'github', date: '2026-12-15', title: '善用别人的轮子，但要知道为什么',
      learned: [
        'SciencePlots（★9.5k）：期刊风格，直接加载 .mplstyle 即可',
        'rough.js（★21.6k）：手绘线条/矩形/椭圆，canvas 或 svg',
        'CS-Notes（★187k）、hello-algo（★133k）、labuladong（★136k）：机试三件套',
      ],
      pitfall: ['收藏 ≠ 学会；要「用一次」才算学到'],
      next: ['每个收藏的库都在项目里实际用一次'],
    },
    {
      id: 'mt-1', project: 'method', date: '2026-12-15', title: '三栏笔记：学到什么 / 踩什么坑 / 下一步',
      learned: [
        '只记「我学到了什么」不够——踩坑最值钱，因为下次还会踩',
        '每条笔记要有「下一步」，否则笔记只是纪念品',
        '笔记用第一人称写，像跟未来的自己说话',
      ],
      pitfall: ['成篇大论记不住；每条只写 3—5 条'],
      next: ['每条笔记写完过一遍费曼：能不能用一句话讲给别人听'],
    },
    {
      id: 'mt-2', project: 'method', date: '2026-12-15', title: '间隔复习：随机抽一条',
      learned: [
        '掌握度分三档：未学 / 在学 / 已掌握（存 localStorage）',
        '随机抽一条复习，比从头翻一遍有效率',
        '复习后还讲不清的，退回「在学」',
      ],
      pitfall: ['只记不看 = 白记'],
      next: ['每天抽 1 条，30 秒讲给自己听'],
    },
    {
      id: 'mt-3', project: 'method', date: '2026-12-15', title: '每日维护：清理也是功能',
      learned: [
        '每天自动清理 __pycache__ / 临时目录 / 日志瘦身，产物过期才重建',
        'Actions 从每 2 小时改成每 3 小时，抓取只在 UTC 00/12 点跑——省资源',
        '每日定时任务里顺带跑维护：清理 → 刷新 → 状态汇报（auto/build 日志）',
      ],
      pitfall: ['只加功能不留维护：_curate 3.2MB、__pycache__、10MB 预览图越积越多', 'cron 太密 = 资源浪费 + 抓取压力'],
      next: ['每周看一眼 maintenance_log，按提示处理 ⚠️ 项'],
    },
    {
      id: 'gh-4', project: 'github', date: '2026-12-15', title: '借鉴：手写风 × 间隔复习 × 打卡',
      learned: [
        'Anki（★33.5k）/ ts-fsrs：间隔重复对抗遗忘 → 笔记加「记得 / 忘了」自动排下次复习',
        'Loop Habit Tracker（★10.5k）/ Habitica（★14.4k）：打卡 → 手账页（刷题数 / 时长 / 连续天数）',
        'bullet journal（★223）+ handwritten.js（★1.9k）+ rnote（★12k）：手写笔记有市场，手账格式可抄',
        '算法可视化（★49.7k）/ 代码随想录（★62.9k）→ 收进 CSP 备考资料',
      ],
      pitfall: ['别把功能堆满：一次只借一个核心机制，先跑起来'],
      next: ['每天把到期的笔记复习掉；刷题当天打卡'],
    },
  ],
  template: {
    title: '标题（一句话说清学到了什么）',
    learned: ['第一条', '第二条', '第三条'],
    pitfall: ['踩过的坑 / 下次注意'],
    next: ['马上能做的一步'],
  },
};
