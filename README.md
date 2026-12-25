# PoE2 助手（poe2-assistant-neo）

流放之路 2（Path of Exile 2）非官方辅助工具站，收录各种实用小功能。技术栈：**Node.js + TypeScript + Vite + React**，部署在 **Vercel**。

## 功能

- **每日通货汇率**（已上线）
  - 全部通货（38+ 种）以崇高石（Exalted Orb）为基准的当日汇率
  - 一键切换崇高石 / 神圣石计价
  - 7 日价格走势迷你图、日涨跌、成交量
  - 联赛切换（当前赛季 / 永久地区 / 历史赛季）、搜索、按列排序
  - 中文界面 + 通货中文名参考译名

## 数据来源与更新机制

- 数据来自 [POE2 Scout](https://poe2scout.com) 开放 API（免费、无需鉴权），价格为其聚合的交易行情每日快照（每天 UTC 00:00，即北京时间早上 8 点生成）。
- [GitHub Action](.github/workflows/update-rates.yml) 每天运行两次：
  - **北京时间 00:05**（UTC 16:05，凌晨更新，取当前最新可得数据）
  - **北京时间 08:05**（UTC 00:05，紧跟当天快照）
- Action 把最新数据写入 `public/data/` 并自动提交推送；Vercel 监听到 push 后自动重新部署。
- 使用 Actions 内置 `GITHUB_TOKEN`（`permissions: contents: write`），**无需配置任何个人 Token / Secret**。
- 网站运行时只读同源静态 JSON，不直接请求第三方 API，稳定且不受对方接口变动影响。

## 目录结构

```
├── .github/workflows/update-rates.yml   # 每日数据更新 Action
├── scripts/fetch-rates.ts               # 抓取脚本（tsx 运行）
├── public/data/                         # 每日提交的汇率数据
│   ├── meta.json                        # 联赛列表、默认联赛、生成时间
│   └── rates/{leagueShort}.json         # 各联赛通货汇率 + 7 日历史
├── src/
│   ├── pages/RatesPage.tsx              # 汇率页
│   ├── components/                      # 表格、迷你走势图
│   └── lib/                             # 类型、数据加载、格式化、中文译名
└── index.html
```

数据文件结构见 `src/lib/types.ts`。

## 本地开发

```bash
npm install
npm run fetch-data   # 抓取最新汇率到 public/data（需要联网）
npm run dev          # 启动开发服务器
npm run build        # 类型检查 + 构建到 dist/
npm run preview      # 预览构建产物
```

Node 版本要求 ≥ 20.11（本地开发建议 22+）。

## 部署到 Vercel

1. 在 [Vercel](https://vercel.com) 上 Import 该 GitHub 仓库；
2. Framework Preset 会自动识别为 **Vite**，构建命令 `npm run build`、输出目录 `dist`，保持默认即可；
3. 部署完成后，每天 Action 推送数据时会自动触发重新部署。

## 免责声明

本站为非官方粉丝工具，与 Grinding Gear Games 无关；行情数据仅供参考，交易请以游戏内实际为准。
