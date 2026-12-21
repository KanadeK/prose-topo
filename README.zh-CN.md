# ProseTopo

[![CI](https://github.com/KanadeK/prose-topo/actions/workflows/ci.yml/badge.svg)](https://github.com/KanadeK/prose-topo/actions/workflows/ci.yml)
[![Pages](https://github.com/KanadeK/prose-topo/actions/workflows/pages.yml/badge.svg)](https://kanadek.github.io/prose-topo/)
[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

**把文章变成确定、可追溯、可编辑的地形 SVG。** 每个词都是山峰，重复词会抬高山脉，句子形成路径，段落形成岛屿。

[在线体验](https://kanadek.github.io/prose-topo/) · [English](README.md) · [样例 SVG](examples/generated/prose-topo-sample.svg) · [追溯 JSON](examples/generated/prose-topo-sample.json)

![ProseTopo 真实运行页面：双语文章与生成的等高线地图](docs/images/prose-topo-demo.png)

## 它不是空壳

ProseTopo 不只是给噪声图套一个文本框，也不是词云换皮。核心会把 Unicode 词元变成有界标量场，再用 marching squares 提取真实等高线。每个峰都能在 JSON 中追溯到原词、词频、段落、句子、坐标、振幅和扩散半径。

- 同一份规范化文本与选项会产生字节一致的 SVG 和 JSON。
- CLI 与网页共享同一套零运行时依赖核心。
- 浏览器演示不上传文本，也没有遥测、账户或云端服务。
- 输出是独立 SVG，可在矢量工具中继续编辑。
- 使用 `Intl.Segmenter`，支持中文、英文和混排文章，不依赖空格切词。

项目与相邻方案的差异见 [调研记录](docs/RESEARCH.md)。它是一件透明的生成艺术工具，不宣称地形能揭示文学“真义”。

## 快速使用

直接打开[在线体验](https://kanadek.github.io/prose-topo/)，所有计算都在当前标签页完成。

从源码运行：

```bash
git clone https://github.com/KanadeK/prose-topo.git
cd prose-topo
npm ci --ignore-scripts
npm run build
node dist/cli.js sample examples/generated
```

生成自己的地图：

```bash
node dist/cli.js render passage.txt \
  --output map.svg \
  --legend map.json \
  --theme atlas \
  --levels 9 \
  --title "我的文章"
```

每个 GitHub Release 都附带可全局安装的包；当前不把它描述为已发布到 npm registry。

```bash
npm install --global https://github.com/KanadeK/prose-topo/releases/download/v0.1.0/prose-topo-0.1.0.tgz
prose-topo --help
```

## 核心接口

```js
import { generateProseTopo } from "prose-topo";

const { svg, legend } = generateProseTopo(
  "River river meets the mountain. 山回应河流。",
  { theme: "ink", levels: 7, title: "汇流" },
);
```

公开接口详见 [docs/API.md](docs/API.md)。输入上限为 100,000 个 Unicode 码点；宽 480–2400，高 360–1800，等高线 3–18 层，主题为 `atlas`、`ink` 或 `night`。

## 验收命令

需要 Node.js 22 或 24，以及 Playwright Chromium：

```bash
npm ci --ignore-scripts
npx playwright install chromium
npm run verify
```

完整门槛会检查格式与语法、运行 12 个 Node 测试和 5 个真实浏览器测试、重新构建网页、重生成双语样例、检查 npm 打包内容并审计高危生产依赖。

窄跑命令：

```bash
npm run lint
npm test
npm run test:e2e
npm run sample
npm run package:check
npm run audit:prod
```

失败时不要跳过测试或放宽断言，按 [故障修复流程](docs/TROUBLESHOOTING.md) 先窄修，再完整运行一次 `npm run verify`。

## 明确边界

v0.1 不包含语义嵌入、情感分析、3D、位图导出、云存储、账户、遥测或拖拽编辑器。这些不是尚未实现的占位入口。

架构、威胁边界与贡献方式分别见 [架构](docs/ARCHITECTURE.md)、[威胁模型](docs/THREAT_MODEL.md)、[贡献指南](CONTRIBUTING.md) 和 [安全策略](SECURITY.md)。项目采用 [MITNC-1.0](LICENSE)。
