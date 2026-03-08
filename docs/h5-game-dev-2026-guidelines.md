# 2026 H5 游戏开发最佳实践与开发规范（项目基线）

> 更新时间：2026-03-08（UTC+8）  
> 目标：为后续在本项目中开发 H5 小游戏提供可执行的工程规范和决策标准。

## 1. 适用范围

- 适用于浏览器 H5 游戏（移动端 + 桌面端），包含纯 HTML5、Canvas/WebGL/WebGPU 渲染，以及 Phaser/Pixi/Cocos 等引擎方案。
- 文档以“可上线、可维护、可扩展”为原则，优先约束性能、兼容性、可观测性和发布质量。

## 2. 核心原则（必须遵守）

1. 先可玩，再精美：首屏进入可交互状态优先于复杂特效。
2. 先稳定，再高配：默认面向中低端设备，逐步开启高质量渲染。
3. 渐进增强：高级特性（如 WebGPU、多线程）必须有降级路径。
4. 单一真相源：游戏状态与渲染分离，避免 UI/逻辑状态分叉。
5. 全链路可观测：性能、错误、关键埋点必须可追踪。

## 3. 技术选型原则（2026）

### 3.1 引擎层

- 2D 游戏优先考虑：
  - `Phaser`（成熟生态，v3.90 为 v3 末期版本节点）
  - `PixiJS 8.x`（渲染性能和可控性强）
  - `Cocos Creator 3.8 LTS`（多平台发布，含国内小游戏生态）
- 约束：
  - 立项后锁定主版本，季度升级，不做“随发版漂移”。
  - 任何升级必须通过基准场景回归（FPS、内存、启动时间）。

### 3.2 渲染后端策略

- 默认主通路：`WebGL`
- 增强通路：`WebGPU`（仅作为能力增强，不得作为唯一路径）
- 必须做特性检测与 fallback（例如：WebGPU -> WebGL -> Canvas）。

## 4. 性能预算（硬性指标）

### 4.1 加载与包体

- 内部目标（推荐）：首包 `<= 8MB`（对齐高流量平台实践）。
- 对外分发兼容目标（参考平台要求）：
  - 初始下载 `<= 20MB`（移动端更友好）
  - 初始下载上限 `<= 50MB`
  - 总包体 `<= 250MB`
  - 文件数量 `<= 1500`
- 资源必须按需加载：首局仅加载首局必需资源，其余分包/懒加载。

### 4.2 运行性能

- 帧率目标：
  - 普通设备：稳定 `60 FPS`（16.7ms 帧预算）
  - 低端设备：允许降至 `30 FPS`（33.3ms 帧预算）
- Core Web Vitals（P75）目标：
  - `INP <= 200ms`
  - `LCP <= 2.5s`
- 要求：
  - 不允许长时间阻塞主线程（避免长任务堆积）。
  - 必须在真实设备上做移动端测量，不只依赖桌面模拟。

## 5. 渲染与主线程规范

1. 渲染循环统一用 `requestAnimationFrame`，禁止多套并行游戏循环。
2. 固定步长更新（fixed timestep）+ 可变渲染（interpolation）：
   - 避免高刷屏导致逻辑加速。
3. 可迁移到 Worker 的任务（寻路、地图构建、碰撞预计算）优先迁移：
   - 使用 `OffscreenCanvas` + Worker 分担主线程压力。
4. WebGL 规范：
   - 按 MDN WebGL best practices 实施纹理/缓冲/错误管理。
   - 明确处理 `CONTEXT_LOST` 恢复流程。
5. 贴图与渲染批次：
   - 统一贴图图集，减少纹理切换。
   - Pixi 项目中遵循官方性能建议（spritesheet、batch、低分辨率资源）。

## 6. 输入、音频、生命周期规范

1. 输入统一层：
   - 首选 `Pointer Events` 统一鼠标/触屏/手写笔输入。
   - 键盘与手柄作为增强输入，不与触控路径耦合。
2. 页面生命周期：
   - 监听 `visibilitychange`，页面隐藏时自动降频/暂停逻辑与音频。
3. 音频策略：
   - 不假设自动播放可用。
   - 首次用户交互时解锁音频上下文，必要时用 `getAutoplayPolicy` 检测策略。
4. 全屏策略：
   - 全屏请求必须绑定用户手势触发。

## 7. 存储、离线与状态恢复

1. 进度存储优先 `IndexedDB`，`localStorage` 仅放轻量配置。
2. 每次大存储前检查 `navigator.storage.estimate()`，避免触发配额异常。
3. 设计“可恢复保存”：
   - 保存失败可回退；
   - 版本变更支持迁移脚本；
   - 提供本地存档导入导出（可选）。
4. 如采用 PWA：
   - 明确离线资源边界（壳资源缓存 + 数据同步策略）；
   - 服务工作线程更新要有版本提示与灰度策略。

## 8. 安全与发布环境规范

1. 若启用 `SharedArrayBuffer`/Wasm 线程，必须配置跨源隔离：
   - `COOP: same-origin`
   - `COEP: require-corp`（或 credentialless）
   - 运行时校验 `window.crossOriginIsolated`
2. 跨域资源策略最小化：
   - 核心资产尽量同域托管，减少第三方依赖失效风险。
3. 若发布到聚合游戏平台（如 Poki/CrazyGames）：
   - 严格遵循平台 SDK 事件规范、广告规范、隐私声明规范。

## 9. 工程与代码规范（项目内）

### 9.1 代码规范

- 使用 TypeScript（`strict: true`）。
- ESLint + Prettier + pre-commit 检查（lint 必过）。
- 禁止在渲染热路径中频繁创建临时对象（减少 GC 抖动）。
- 用对象池管理高频对象（子弹、粒子、伤害数字等）。

### 9.2 目录建议

```text
src/
  core/          # 游戏循环、状态机、事件总线、时间系统
  gameplay/      # 关卡、实体、规则
  rendering/     # 渲染适配层、特效
  input/         # 输入抽象（pointer/keyboard/gamepad）
  audio/         # 音频管理
  ui/            # HUD 与菜单
  infra/         # 存储、网络、配置、埋点
  assets/        # 资源与清单
tests/
  perf/          # 性能回归
  smoke/         # 冒烟测试
```

### 9.3 测试与验收

- 每次发布前至少执行：
  - 关键路径冒烟（启动、开始游戏、暂停、结算、重开）
  - 性能回归（低端机/弱网）
  - 存档回归（读写、升级迁移）
  - 跨浏览器回归（Chrome、Safari、Edge，必要时 Firefox）

## 10. 发布检查清单（可直接执行）

- [ ] 首包、总包、文件数达标
- [ ] 首次可玩时间达标（进入 gameplay）
- [ ] `INP/LCP` 采样接入并可看报表
- [ ] 页面隐藏/恢复逻辑正确（音频、计时器、动画）
- [ ] 弱网、离线、断网恢复策略验证通过
- [ ] 存档写入失败有兜底处理
- [ ] 错误上报（JS error + 资源加载失败 + 上下文丢失）
- [ ] 平台规则（广告、隐私、外链、键位限制）符合目标渠道

## 11. 给后续“开发一款 H5 小游戏”的落地建议

当你下一步让我直接开做游戏时，我会按这份规范落地：

1. 先搭建最小可玩原型（MVP）和性能基线。
2. 再做资源与关卡扩展，不破坏首包预算。
3. 最后接入平台 SDK、埋点和发布流程。

---

## 参考资料（官方/一手文档）

- MDN OffscreenCanvas  
  https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas
- MDN WebGL Best Practices  
  https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices
- MDN Page Visibility API  
  https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API
- MDN Autoplay Guide  
  https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay
- MDN requestAnimationFrame  
  https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
- MDN Storage quotas & eviction  
  https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- MDN SharedArrayBuffer  
  https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer
- MDN crossOriginIsolated  
  https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated
- MDN WebGPU API  
  https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API
- MDN PWA Best Practices  
  https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Best_practices
- web.dev INP（2025-09-02 更新）  
  https://web.dev/articles/inp
- web.dev LCP  
  https://web.dev/articles/lcp
- web.dev COOP/COEP  
  https://web.dev/articles/coop-coep
- Chrome DevTools Performance  
  https://developer.chrome.com/docs/devtools/performance
- Phaser v3.90 release note（2025-05-23）  
  https://phaser.io/news/2025/05/phaser-v390-released
- PixiJS 8 Performance Tips  
  https://pixijs.com/8.x/guides/concepts/performance-tips
- Cocos Creator 3.8 文档  
  https://docs.cocos.com/creator/3.8/manual/en/getting-started/introduction/
- Poki Requirements  
  https://sdk.poki.com/new-requirements.html
- CrazyGames Technical Requirements  
  https://docs.crazygames.com/requirements/technical/
- CrazyGames Requirements Introduction  
  https://docs.crazygames.com/requirements/intro/
