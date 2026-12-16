> 2026-12-16 更新 **秒秒记账 (`Swiftally`)** 11 语言使用条款（`assets/locales/miaomiaojizhang.js` 与 `apps/miaomiaojizhang/*.html`，`policyUpdated: '2026-12-16'`）：将 AI Pro 首次免费试用更新为 3 天，同步当前季订/年订自动续订、14 天非续订旅行卡、家庭共享权益包、新设备 3 次免费 AI 体验、每日 30 次合理使用额度及 `reportaproblem.apple.com` 官方退款与权益收回规则。其余应用与模板保持不变。

> 2026-12-07 按用户发布准备指令，新增 **AlignerDiary（齿间时光）** 11 语言 **更新履历** 条目（`assets/releases/alignerdiary.js` 与 `apps/alignerdiary/changelog*.html`，新增 `2026.1.3.1` / `2026-12-07`，与 App Store Connect 12 国「此版本的新增内容」一致）。其余应用与法律正文保持不变。

> 2026-12-04 更新 **AlignerDiary（齿间时光）** 全套 11 语言隐私／条款／支持正文（`assets/locales/alignerdiary.js`，`policyUpdated: '2026-12-04'`，如实补充 1.3.0 锁屏与灵动岛实时活动：本地 App Group 仅限摘戴计时、副数、当日目标进度与下次戴回提醒时间，无远端推送服务器或令牌上传，支持应用内及 iOS 系统开关控制，且试用到期后需有效权限）以及 11 语言 **更新履历**（`assets/releases/alignerdiary.js` 与 `apps/alignerdiary/changelog*.html`，新增 `2026.1.3.0` / `2026-12-04`，与 App Store Connect 12 国「此版本的新增内容」一致）。其余应用与模板保持不变。

> 2026-12-04 新增 **AlignerDiary（齿间时光）** 11 语言 **更新履历** 页面（`apps/alignerdiary/changelog*.html`，11 页），唯一数据源位于 `assets/releases/alignerdiary.js`，同步接入首页与 AlignerDiary 文档顶栏导航；站点总计 130 页（首页 11 + AlignerDiary 44 + 亲安记 33 + 秒秒记账 33 + 模板 9）。规范：仅在版本正式上架 App Store 时同步更新，测试中应用（亲安记、秒秒记账）及 TestFlight 内部构建不生成公开更新履历；后续发版使用 `node scripts/add-release.cjs --app <id> --version <ver> --date <YYYY-MM-DD> --notes <appstore-whatsnew.json>` 直接导入 App Store Connect「本次更新」文案以保持完全一致。

> 2026-11-28 新增 **亲安记 (`Sanote`)**（`apps/kinsanote/`，`bundleId: 'com.dzy.wellog'`，`storeId: '6840276413'`，测试中状态）11 语言隐私／条款／支持文档与首页卡片图标 `assets/kinsanote-icon.webp`（简体中文展示「亲安记」，英文及其他国际语种展示「Sanote」，统一由 `assets/locales/kinsanote.js` 维护，日期 `2026-11-28`，33 页）；站点总计 119 页（首页 11 + AlignerDiary 33 + 亲安记 33 + 秒秒记账 33 + 模板 9）。

> 2026-11-28 秒秒记账（英文名 `Swiftally`）公开文档目录由 `apps/keepaccounts/` 迁移至 `apps/miaomiaojizhang/`（保留 `bundleId: 'com.dzy.keepaccounts'` 不变），并升级至与 AlignerDiary 完全一致的 11 语言 `.aligner-doc` 页面框架（简体中文展示「秒秒记账」，英文及其他国际语种展示「Swiftally」，统一由 `assets/locales/miaomiaojizhang.js` 维护，日期 `2026-11-28`，33 页）；AlignerDiary 33 页及模板 9 页保持不变，站点总计 86 页（首页 11 + AlignerDiary 33 + 秒秒记账 33 + 模板 9）。

> 2026-11-23 首页现为双应用文档目录。首页对应 AlignerDiary 的 11 种语言；秒秒记账在其余八种首页语言提示使用英语文档。当前生成总数 62。下方带日期的记录描述当时范围。

> 2026-11-12 本地准备：AlignerDiary 简明政策与支持扩为 11 语言（33 页），当前全部输出共 54 页；用户提供 1.2.0 已审核通过事实。共通 1.9.31 核心、UI 与现有语言偏好涉及的 DATA 已由本技术会话实际读取并显式 ack，严格门禁通过；该状态不代表产品验收。未提交／推送／部署；最终测试和浏览器独立验收另行记录。

> 2026-10-26：AlignerDiary 中英日隐私／条款／支持已按当前 SDK58 真实实现准备本地同步，日期仅九份受影响文档更新为2026-10-26。补充主动30天免费试用、一次终身购买、旧生产原始build≤85.2资格、到期保留与限制、Keychain及Widget最小访问状态、相册另存和计划／全部数据清除边界。日期由 assets/app-catalog.js 的每App policyUpdated 生成；keepaccounts 与模板正文／日期保持原样。下文9月20日保护描述为此前内容基线，本次变更由当前发布准备范围明确授权。尚未部署、未经法律或母语审校，浏览器本轮未执行；事实映射与静态检查证据在主任务 output/apple-release-2026-10-26/legal-site/。

> 2026-10-12：秒秒记账新增中英日隐私／条款／支持共九页，与 AlignerDiary 在同站统一维护，目录 apps/keepaccounts。联系方式仍只来自 assets/site-config.js；三语内容与页面生成沿用现有流程。下方“只有 AlignerDiary／21页”为此前阶段；当前30页。新应用处于测试阶段，不提供虚构的商店下载链接。事实与验收见 KEEPACCOUNTS.md。

# App Legal & Support · 项目档案

- 类型：面向 GitHub Pages 的纯静态网站。访客端只有静态 HTML/CSS、本地图标与字体，以及渐进式语言偏好脚本；没有后端、数据库、框架或远程运行依赖。
- 使用者：查阅 App 政策、条款与支持的公众，以及维护页面的独立开发者。
- 核心流程：打开首页 → 从实际应用进入隐私／条款／支持 → 在可用语言中切换或返回同语言首页；在不支持的秒秒记账语言中进入明确标注的英语文档。
- 本次范围：保留既有配色与各语言字体，把发布首页改为简洁文档目录。页面目的、11 语言菜单、有效商店入口及联系邮箱见 `DESIGN.md`。

## 权威来源与生成方向

- 首页结构：`scripts/build-site.cjs`；专用文案：`assets/home-copy.js`。全部首页 HTML 由生成器写出。AlignerDiary 法律与支持正文仍取 `assets/locales/alignerdiary.js`，其他 App 和模板的英语正文仍取各自无语言后缀 HTML。
- 联系地址：`assets/site-config.js`，通过 `scripts/build-site.cjs` 同步至正式文档输出。模板保留 `YOUR_EMAIL`。
- 应用商店身份：`assets/app-catalog.js` 集中维护每个已列应用的三语商品全称、下载 URL、应用 ID、核实日期和来源。AlignerDiary 的商店 ID 为 `6811375012`，2026-10-07 通过 Apple 公开 lookup 接口核实中、美、日店面，Bundle ID 均为 `com.dzy.alignerdiary`。对应三语首页各展示当地商品全称，其余语言使用 AlignerDiary 品牌名；对应文档标题、描述与应用标签复用此数据，法律正文继续使用原有名称与事实。
- 首页与 AlignerDiary 文档的 11 语言 UI、标题与语言自称：`assets/aligner-languages.js`；其余三语公共 UI：`assets/i18n.js`。其他 App 与模板简中、日文正文来自 `assets/locales/zh-Hans.js`、`ja.js`。
- 输出：AlignerDiary 11 语言×3 文档，秒秒记账与模板各三语×3，首页 11 语，共 62 页。英语无后缀及原有语言路径保留。脚本幂等，`--check` 验证全部输出。
- 样式与资源：`assets/style.css`、`assets/favicon.svg`。三语主字体分别为 Fraunces、LXGW WenKai、Zen Maru Gothic；英文正文与英文应用名使用已有 Inter，中日文应用全称分别使用其语言字体。字体文件、来源、许可证和子集清单在 `assets/fonts/`，均本地加载。运行时偏好脚本 `assets/site-language.js` 不负责提供正文。
- 字体维护：`scripts/update-fonts.cjs --check` 离线检查当前页面字符与字体快照；新增字符时，在生成页面后运行 `node scripts/update-fonts.cjs` 联网更新已记录来源的字体子集。常规生成与 CI 不联网下载字体。
- 正式法律事实、2026-09-20 日期和模板令牌以现有英语正文为基线；不推断新事实。文案、页面输出和检查脚本在本目录统一维护。

## 本地验证与限制

维护命令为 `node scripts/build-site.cjs`、`node scripts/build-site.cjs --check`、`node scripts/check-site.cjs`。脚本核对当前 62 页生成一致性、内链、语言导航、英语回退、资源版本、每页单一 h1、模板令牌与联系地址。浏览器需进一步在 320px、375px 和桌面核对布局、键盘焦点、语言持久化与直接访问行为；只有实际执行后才能标为完成。原 URL 与各语言后缀均须在最终托管路径复验。

2026-10-07 最终本地验证：使用仓库指定的 Node 24.19.0，通过生成一致性、1039 项静态/语言断言以及三语字体覆盖、资源引用、文件校验和与许可证检查。18 份正式及模板文档正文与修改前 Git 版本逐一比对一致。浏览器在 320、375、1280 px 检查三语首页、三语隐私页、日文条款、中文支持及英文隐私模板，共 27 个页面/尺寸组合，均无水平溢出；字体请求完成后三种专属字体均已就绪。另实测跳至正文、键盘焦点、三语切换、同语言返回首页和模拟仓库子路径导航。未发布，线上托管与其他浏览器引擎未验证。

2026-10-07 字体定稿：按用户选定的候选，将简中改为 LXGW WenKai（霞鹜文楷 v1.250 / webfont 1.7.0），日文改为 Zen Maru Gothic，沿用本地加载并同步语言栏与中文应用名。中文首页标题使用 400，日文使用 500；保留真实粗体供强调文字使用。替换后重新通过 21 页生成一致性、1039 项静态/语言断言、离线字体检查和字符分包范围边界核验。浏览器核对三语首页、中日文隐私页的 320、375、1280 px 共 15 个组合，字体就绪且无水平溢出；人工查看中日文首页及小屏隐私正文，并实测语言切换、键盘焦点与跳至正文。未发布。

2026-10-07 应用全称与下载入口：三语首页展示 App Store 的全部三语商品名，并按页面语言链接到对应店面；正式文档标题、描述和应用标签同步全称。通过 21 页生成一致性、1069 项静态/语言断言、离线字体检查和差异格式检查，18 份正式及模板文档正文仍与原有 Git 版本一致。浏览器核对三语首页及三语隐私页在 320、375、1280 px 的 18 个组合，未出现横向溢出或名称裁切；实测下载按钮键盘焦点，并从中文按钮打开了匹配应用 ID 的 App Store 商品页。英文和日文下载地址通过 Apple lookup 接口核实，未逐一浏览器打开。未发布。

> 2026-11-09 本地发布准备：依当前 ab-aligner-sdk58 工作树 app.json 的 expo.extra.access.legacyMaximumBuild=92.2，仅将 AlignerDiary 隐私／条款／支持三语九页的旧用户资格数值85.2改为92.2；同步两份语言正文源以免再生成回退。仅 AlignerDiary 的 policyUpdated 由 assets/app-catalog.js 改为2026-11-09，沿现有 scripts/build-site.cjs 生成九页日期。其余业务数据声明、其他 App、模板、日期及既有未提交改动保持原样。本轮仅实现自查；静态测试待可用 Sol high 执行，Astra 独立验收待主任务完成。未做 UI、母语或法律审查；须 legal 网站审核通过后方可另行授权部署，本轮禁止推送／部署。before/after、增量 patch 与交接存于主任务 output/app-store-draft-2026-11-09/legal-site/。

### 2026-11-12 技术边界

本次只修改生成器、AlignerDiary 专用样式／11 语 UI 模块及共享偏好增强、该 App 的日期；保持 Keepaccounts／模板／首页原输出；字体维护脚本按后续独立审核批准补齐 WOFF2 内容版本链。AlignerDiary 页面正文由另一负责者维护；测试负责者独占 `scripts/check-site.cjs`、字体维护运行及 fonts 产物，技术实施者另负责 `scripts/update-fonts.cjs` 源码，主代理承担设计和浏览器独立验收。技术实现不冒称正文母语／法律审核。

语言入口、键盘／菜单高度与关闭、320／375／桌面及 RTL 的证据义务见 DESIGN.md 和主任务记录。明确差异：AlignerDiary 无后缀英语页也不再按旧偏好自动重定向，以保证存储失败时英语静态入口仍有效；额外语言回首页显式带 `?lang=en`。首页原偏好增强保留，所有显式语言 URL 优先。三套字库检查只维护原三语页面文本字符快照（含 11 个菜单自称）及资源完整性，不能替代新增字种的系统字体可读性验收。

2026-11-12 证据驱动修正：主代理实际浏览记录新 HTML 命中旧 CSS 缓存造成巨大图形与页首错位（原截图保留在主任务 browser/first-preview-stale-css.jpg）。仅 AlignerDiary 的 CSS、语言脚本与字体 CSS 引用增加确定性内容哈希版本；字体维护后重新生成以刷新 hash。另按主代理对首次 full-name 检查失败的裁定，既有 en／zh-Hans／ja 均保留 catalog 已核实商品全名，新增八语使用品牌。检查器不因不必要变更而减弱；本技术记录只陈述修正及生成，实际原路径复验由主代理完成。

2026-11-12 Astra R1 后补缓存链：`scripts/update-fonts.cjs` 对每个生成 WOFF2 引用写入当前字节 SHA-256 前 12 位，并在离线检查中分开验证本地 path、唯一 v query 和实际字体字节，保留原字符／完整性／许可门禁与字节下载缓存。共享 CSS 会影响其他页面字体请求；不改其他页面 HTML，主代理补 Keepaccounts en／zh-Hans／ja 最小浏览器回归。正文 R1 修正与字体维护 ready 后再生成最终 HTML，并重开相关检查及包；此前通过结果只属前一版本。
