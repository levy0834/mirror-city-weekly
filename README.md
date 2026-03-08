# 镜城周议程（H5）

一款围绕 AGI 时代社会变化的 H5 决策模拟游戏。

- 每周随机事件，3 选 1 决策
- 16 周单局，约 10 分钟
- 多结局 + 本地结局收集
- 支持挑战种子分享，适合拉朋友复玩
- 无真实公司/人物，全部为虚构设定

## 本地运行

这是纯静态站点，直接双击 `index.html` 就能打开。  
建议使用本地静态服务测试：

```bash
npx serve .
```

## GitHub Pages 部署（自动）

项目已内置工作流：`.github/workflows/deploy-pages.yml`。

1. 新建 GitHub 仓库并推送到 `main` 分支。
2. 在 GitHub 仓库中打开 `Settings -> Pages`。
3. 在 `Build and deployment` 中选择 `Source: GitHub Actions`。
4. 推送后等待 Actions 完成部署。

部署成功后，可玩 URL 通常是：

- 用户主页仓库：`https://<github-username>.github.io/`
- 项目仓库：`https://<github-username>.github.io/<repo-name>/`

示例（如果用户名是 `levy`，仓库名是 `test`）：

- `https://levy.github.io/test/`

## 微信访问体验建议

- 使用 HTTPS 链接（GitHub Pages 默认满足）。
- 采用移动端优先布局，按钮触控区域 >= 44px。
- 分享时使用挑战链接：`?seed=数字&mode=challenge`，点击即可直接开局。

## 文件结构

```text
.
├── index.html
├── styles.css
├── game.js
├── docs/
│   └── h5-game-dev-2026-guidelines.md
└── .github/workflows/deploy-pages.yml
```
