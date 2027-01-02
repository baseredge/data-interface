# 达塔接口 · Data Interface — A股 Level-2 实时行情数据接口与全量历史深度网关

> 🌐 [官方主站 (dtaa.cc)](https://dtaa.cc/) ｜ 🪞 [官方 GitHub 完整镜像站（零拦截直访）](https://baseredge.github.io/data-interface/) ｜ 🛡️ [图文真伪辨别与指南](https://dtaa.cc/guide.html#verify) ｜ 📦 [下载最新 v127](https://dtaa.cc/download.html) ｜ 🤖 [llms.txt](https://dtaa.cc/llms.txt)

[![Official Website](https://img.shields.io/badge/Official%20Website-dtaa.cc-4EC9B0?style=for-the-badge&logo=googlechrome&logoColor=0b1120)](https://dtaa.cc/)
[![Release](https://img.shields.io/github/v/release/baseredge/data-interface?color=3377EB&label=Latest%20Release&style=for-the-badge)](https://github.com/baseredge/data-interface/releases/latest)
[![Platform](https://img.shields.io/badge/Platform-Windows%20%7C%20macOS%20%7C%20Linux%20Headless-2ea043?style=for-the-badge)](https://dtaa.cc/download.html)
[![Modules](https://img.shields.io/badge/Modules-D1--D6%20%7C%20D101%20%7C%20D201--D204-8957e5?style=for-the-badge)](#接口协议目录速览)

> [!CAUTION]
> **官方安全提醒：谨防盗版仿冒网站，保护你电脑里的个人数据与策略安全！（实拍对比见下方）**
>
> 近期发现以下第三方渠道**未经任何授权**，盗取了我们早期的老版本程序私自改包倒卖，照搬了我们的软件截图、文档和示例，并把官方客服二维码换成了他自己的收款码：
> - ❌ 仿冒下载站：`https://datas.lovestoblog.com/`
> - ❌ 仿冒 GitHub 仓库：`https://github.com/zzhahn/a_stock_level2_data`
> - ❌ 仿冒说明站：`https://zzhahn.github.io/a_stock_level2_data/`
>
> **⚠️ 为什么千万不要用骗子的盗版？**
> 正版压缩包干干净净，Windows 仅 **1.78 MB**（全平台仅 **1.78–2.68 MB**），而骗子的盗版包凭空大出 **2~3 倍（近 6 MB）**！**一个连别人正版程序都敢盗取私改的人，同样可能在盗版软件里动手脚，偷走你电脑里的个人文件、账号密码、量化策略源码和本地配置！**
>
> **✅ 我们的正宗原版绝对承诺：不碰、不看、不收集任何用户数据，只老老实实做好底层接口服务！**
>
> **✅ 请认准原作者官方渠道：**
> - 官方主站（推荐直访）：**[https://dtaa.cc/](https://dtaa.cc/)**（独立高可用主站，全平台高速直下；早期历史域名 `dat.gt.tc` / `lty.gt.tc/dapi`）
> - 官方 GitHub 主仓：**[https://github.com/baseredge/data-interface](https://github.com/baseredge/data-interface)**（同账号早先开源仓 [baseredge/limit_up_watcher](https://github.com/baseredge/limit_up_watcher) 建于 `2026-05-29`、[baseredge/data-interface-examples](https://github.com/baseredge/data-interface-examples) 建于 `2026-08-30`，比骗子新号 `2026-09-28` 早了整整 4 个月）
> - 官方 GitHub Pages 镜像站：**[https://baseredge.github.io/data-interface/](https://baseredge.github.io/data-interface/)**
>
> **🛡️ 已在仿冒渠道付款的用户：**请立即彻底删除盗版程序、修改在其他网站复用过的相同密码，保留**支付截图、聊天记录或卡密凭证**，前往官方主站 [https://dtaa.cc/](https://dtaa.cc/) 点击右上角「交流」联系官方客服。经核实后可享**优惠换正版**。

---

## 🔍 1 分钟辨别真假：4 张实拍对比图（普通人一眼看懂）

### 1. 搜索引擎结果一眼辨别（Bing 搜索实拍标注）

搜索「达塔接口」时，请认准官方独立主站 `dtaa.cc`、GitHub 镜像站 `baseredge.github.io/data-interface`（以及早期历史域名 `dat.gt.tc` / `lty.gt.tc/dapi`）；下方的 `zzhahn.github.io`、`datas.lovestoblog.com`、`github.com/zzhahn` 均为盗版仿冒渠道，千万别点错：

![Bing 搜索达塔接口真伪辨别实拍图](./docs/assets/verify/verify_bing_search.png)

### 2. 真实软件界面左右对照：正版一直在更新，仿冒旧版全都没有！

打开软件左侧菜单，**1 秒就能看穿真假**：原作者一直在持续升级，陆续新增了 **`d203` 极速逐笔（含撤单）、`d204` 千档与单次快照、`d5` 历史深度归档** 以及下方 **8 个深度归档接口**，并对内部线路和稳定性做了大量优化；骗子没有源代码，只能一直卖早期老古董，这些新功能他全都没有：

![真实软件界面对比：正版官方 v127 与仿冒旧版左侧菜单功能差异](./docs/assets/verify/verify_ui_modules_compare.png)

### 3. 安装包大小异常 & 保护好你电脑里的数据安全

官方正版安装包全平台仅 **1.78–2.68 MB**（Windows 仅 **1.78 MB**），解压后就是干干净净的正版客户端；而骗子的盗版包凭空涨到 **近 6 MB（大了 2~3 倍）**！**骗子既然敢盗取我们的程序，也同样可能盗取你电脑里的个人数据与策略代码；而我们的正宗原版绝对承诺不碰、不看任何用户数据，老老实实做好底层！**

![安全提醒：正版压缩包仅 2 MB 左右，骗子盗版凭空大出 2~3 倍，保护电脑数据安全与正宗原版郑重承诺](./docs/assets/verify/verify_size_and_binary.png)

### 4. 别被骗子“500 多颗星”迷惑！3 个普通人一眼能查证的事实

不要光看 GitHub 星星多就以为是真的——骗子账号 `zzhahn` `2026-09-28` 才刚注册（0 粉丝、全号仅此 1 仓），比官方账号早先项目晚了整整 4 个月；点开它的 Fork 列表就能看到大量同天批量注册、名字像乱码的 0 粉丝小号，甚至连说明页底部都留着抄袭自我们的「版权归达塔接口所有」：

![别被 500 多颗星迷惑：原创时间线、空白小号 Fork 与抄袭残留痕迹对比](./docs/assets/verify/verify_star_anomaly.png)

---

## ✅ 官方最新 v127 下载与 SHA-256 校验清单

当前最新正式版：**`v127`（2026-12-28 发布）**——优化登录及连接恢复体验，改善复杂网络环境下的行情服务稳定性，修复部分已知问题。

| 目标平台 | 官方纯净安装包（v127） | 官方大小 | 骗子盗版包大小 | 官方 SHA-256 校验值 |
| :--- | :--- | :---: | :---: | :--- |
| **Windows AMD64** | `data_interface_win_amd64.zip` | **1.78 MB** | ~~5.73 MB (大了 3.2 倍)~~ | `47a69b0748d444b25278feab49748fb1e3577909eaf567aa622c6c01fc286194` |
| **macOS ARM64 (M芯片)** | `data_interface_macos_arm64.dmg` | **2.47 MB** | ~~6.18 MB (大了 2.5 倍)~~ | `2a4b32c327e5b56977583faa7e0f1ec1a5006857a36a23ce76ade4cb36c76046` |
| **macOS Intel (x86_64)** | `data_interface_macos_x86_64.dmg` | **2.68 MB** | ~~6.25 MB (大了 2.3 倍)~~ | `07d1e065bf2b2072047b65cc0595f6cf960f9c461635c21c08e4a2b2f1ee1959` |
| **Linux 桌面 AMD64** | `data_interface_linux_amd64.tar.gz` | **1.83 MB** | ~~5.78 MB (大了 3.1 倍)~~ | `d9bfd8d75baed4eb1b3f87095eee09bfb12070ac5ea55b63b26a9dd4c4fc349c` |
| **Linux 无界面服务器** | `data_interface_linux_amd64_headless.tar.gz` | **2.26 MB** | ~~5.74 MB (大了 2.5 倍)~~ | `06d92f586d141a27de7bcbb98996b9337588ff3edf82dcf3b7e42d3f08a7c635` |

> 校验命令：Windows `certutil -hashfile <文件名> SHA256` ｜ macOS / Linux `sha256sum <文件名>`。完整下载与清单见 [官方主站下载中心](https://dtaa.cc/download.html) 与 [GitHub Releases](https://github.com/baseredge/data-interface/releases/tag/v127)。

---

## 🌐 产品定位与市面方案对比

**达塔接口（Data Interface）** 是面向个人开发者、量化研究者与 AI Agent 的轻量本地 A 股 Level-2 实时行情与历史数据网关，通过本机标准 `HTTP + WebSocket` 接口输出，跨语言通用（Python / Go / C++ / Rust / Node.js / Java）。

| 方案类型 | A 股 Level-2 与深度数据能力 | 接入门槛与运行限制 | 定位边界 |
| :--- | :--- | :--- | :--- |
| 免费开源库（如 akshare / mootdx） | 通常仅含基础 Level-1、日线或公开财务，缺少实时逐笔与千档盘口 | 免费，但频控与盘中微观深度受限 | 入门低频研究 |
| 券商 QMT / PTrade 实盘通道 | 视券商及资产等级开通不同级别行情 | 需在指定券商开户并通常满足较高资金门槛，绑定特定运行环境 | 实盘交易下单执行 |
| **达塔接口官方 v127** | **完整覆盖 L1 全市场全推、L2 逐笔成交/委托、十档/千档盘口、指定价位排单队列、D5 全量历史 L2/竞价归档** | **无需开户、无资产门槛**；支持 Windows / macOS / Linux 无界面服务器与 AI Agent | **纯底层数据网关（不含下单，绝不碰不看用户数据）**，可与 QMT (`xtquant`) / PTrade / vn.py 自由组合 |

---

## 🔥 十一大核心模块：官方最新 v127 完整能力

### 🌐 1. D101 —— 跨资产全域广播与“一键全推” + 200 字段资产详情
- **多资产全覆盖**：沪深京 A 股（主板/科创/创业/北交）、大盘指数、ETF/LOF/REITs、可转债、场内期权（`SO`/`ZO`/股指期权）、港股/港股通、美股（NASDAQ/NYSE）及国内商品/股指/国债期货。
- **一键全推 (`universe`)**：单条命令订阅全市场 5500+ 只股票（`cn_hsj_stock`）或 2400+ 只基金（`cn_fund`），支持 **203 个快照字段 + 200 个资产详情字段（`detail`，含五档盘口）**。

### ⚡ 2. D203（正版新增）—— 极速逐笔委托与主力撤单专线
- **高频实盘与打板首选**：延迟更低更稳，**完整覆盖逐笔委托、逐笔成交与撤单跟踪**。
- **原生单据大小与档位透传**：直接携带 `volume_code`（超大单/大单/中单/小单）与 `order_mmp` 委托档位，支持 `cond` 条件过滤与批量数组订阅。

### 🔮 3. D204（正版新增）—— 3 秒千档全景与免长连 `once` 双模
- **全市场 3 秒千档全深度盘口 (`thousand`)**：突破十档盲区，看清深层挂单与真实压盘厚度。
- **免长连单次快照 (`once`) + 毫秒授时 (`time`)**：一条指令即可获取十档综合快照、买一卖一前 50 笔排队委托队列（`order_queue`）与最近分笔（`recent_trades`）。

### 🗄️ 4. D5（正版新增）—— 历史全量 Level-2 与早盘集合竞价归档
- **回测与复盘利器**：按交易日与证券代码直接提取往日全市场**逐笔委托、逐笔成交与 9:15–9:25 早盘集合竞价全量深度数据**，全平台通用。

### 🎯 5. D201 —— 盘口排队穿透与指定价位排单追踪
- **独家 `price` 指定价位排单队列追踪**：实时监控涨停价/关键价位前方排队的单量、增量与撤单变化（配套官方开源库 [baseredge/limit_up_watcher](https://github.com/baseredge/limit_up_watcher)），以及全息队列 (`holoqueue`)。

### 👁️ 6. D3 —— 3 秒级历史微结构复盘
- 按 3 秒高频切片重构往日盘口 Tick 快照与逐笔 Deal 成交明细，不用自己花大成本建 Tick 数据库。

### 🌊 7. D2 —— 主力资金博弈与短线情绪中枢
- 全天 240 根四档主力资金流连续序列（含新版 `flow_v2`）、涨停连板梯队、炸板率、封单强度、龙虎榜席位与热点板块轮动。

### 🌅 8. D202 —— 深度行情与集合竞价快照通道
- 十档深度、千档行情、逐笔委托/成交、排队分布与早盘集合竞价快照。

### 📐 9. D4 —— 特征宽表与多日分时资金
- 全品种池高速分页与动态列裁剪（`fields`），支持批量传入交易日列表读取多日 1 分钟量价与分时资金走势。

### 🚀 10. D6 —— 56 个盘口异动与筹码接口
- HTTP + WebSocket 双栈支持：盘口抢筹排行、板块实时异动信号、板块龙头挖掘、个股筹码分布与融资融券分时曲线。

### 📚 11. D1 —— 128 项全景投研基本面与资讯底座
- 涵盖快讯公告、研报异动、基本面、全市场指标与海外指数联动。

---

## 💻 全平台与 AI Agent 自动化支持

- **Windows AMD64**：绿色免安装压缩包（`1.78 MB`），解压运行 `data_interface.exe`，已优化中文路径启动。
- **macOS (Apple Silicon & Intel)**：原生桌面窗口（`2.47 / 2.68 MB`），已修复高并发连接稳定性问题。
- **Linux AMD64（桌面版 & 无界面服务器版）**：无界面服务器版零桌面依赖、开箱即用（仅 `2.26 MB`），非常适合云服务器后台部署。
- **AI Agent 自动化就绪**：附带零第三方依赖控制脚本 [`examples/ai_control.py`](./examples/ai_control.py) 与机器可读索引 [`llms.txt`](./llms.txt)，支持自动登录、启停与状态探针（`GET http://127.0.0.1:9527/api/status`）。
- **官方开源 MCP Server & Agent Skill**：独立零依赖纯 Python 仓库 **[baseredge/data-interface-mcp](https://github.com/baseredge/data-interface-mcp)**（MIT 开源），支持 Cursor、Claude Desktop、Claude Code、Cherry Studio、Cline、Codex CLI 与 OpenClaw 直接查询本机 A 股 Level-2 十档盘口、逐笔成交/委托、K 线、主力资金流与 D5 历史全量 L2。

---

## 🚀 30 秒快速上手 (Quick Start)

### 1. 下载、核对 SHA-256 并启动

仅从 **[官方主站 (dtaa.cc/download.html)](https://dtaa.cc/download.html)**、**[官方 GitHub 镜像站](https://baseredge.github.io/data-interface/download.html)** 或 **[GitHub Releases](https://github.com/baseredge/data-interface/releases/latest)** 下载最新 `v127`，核对校验值后运行：

- 默认本机管理端口：`http://127.0.0.1:9527`（探针 `GET /api/status`）
- 默认本机业务数据端口：`http://127.0.0.1:8080`（动态端口以 `/api/status` 的 `proxyPort` 为准）

```bash
# 服务器 / AI Agent 零依赖自测（仅需 Python 3 标准库）
python examples/ai_control.py status
python examples/ai_control.py smoke
```

### 2. Python 示例：D101 一键全推全市场 5500+ 标的

```python
import asyncio
import json
import websockets

async def subscribe_all():
    uri = "ws://127.0.0.1:8080/d101"
    async with websockets.connect(uri) as ws:
        sub_msg = {
            "type": "snapshot",
            "universe": "cn_hsj_stock",
            "fields": ["code", "name", "price", "increase_rate_5min", "net_inflow", "limit_volume"]
        }
        await ws.send(json.dumps(sub_msg))
        while True:
            data = json.loads(await ws.recv())
            print(f"收到增量广播: {len(data.get('list', []))} 只标的更新")

if __name__ == "__main__":
    asyncio.run(subscribe_all())
```

### 3. Python 示例：D3 历史 3 秒级微结构复盘

```python
import requests

resp = requests.get(
    "http://127.0.0.1:8080/d3/history",
    params={"date": "20250508", "id": "SZ002306"},
    timeout=30,
)
data = resp.json()
print(f"加载完成，共获取 {len(data.get('segments', []))} 个 3 秒级复盘切片")
```

---

## 📚 接口协议目录速览

| 模块代码 | 协议 | 核心功能与量化场景 | 文档链接 |
| :--- | :--- | :--- | :--- |
| **`d101`** | WebSocket | **跨资产全域广播与详情**：全市场一键全推、203 快照字段 + 200 详情字段 | [d101_ws_api.md](./docs/d101_ws_api.md) |
| **`d203`** | WebSocket | **极速逐笔专线（正版新增）**：完整逐笔委托/成交/撤单、单据大小与档位、`cond` 过滤 | [d203_ws_api.md](./docs/d203_ws_api.md) |
| **`d204`** | WebSocket | **千档与单次快照（正版新增）**：3 秒千档全景、免长连 `once` 快照与前 50 笔队列、毫秒授时 | [d204_ws_api.md](./docs/d204_ws_api.md) |
| **`d5`** | HTTP | **全量历史 L2 与竞价归档（正版新增）**：按交易日与单股提取全日逐笔委托/成交与早盘竞价 | [d5_http_api.md](./docs/d5_http_api.md) |
| **`d201`** | WebSocket | **排单队列穿透**：十档盘口、指定价位排队追踪 (`price`)、全息队列 (`holoqueue`) | [d201_ws_api.md](./docs/d201_ws_api.md) |
| **`d202`** | WebSocket | **深度与竞价通道**：十档/千档盘口、逐笔推送、早盘竞价快照 | [d202_ws_api.md](./docs/d202_ws_api.md) |
| **`d3`** | HTTP | **3 秒级历史复盘**：高精盘口切片与逐笔成交现场还原 | [d3_http_api.md](./docs/d3_http_api.md) |
| **`d2`** | HTTP | **主力资金与情绪周期**：全天 240 根主力资金流 (`flow_v2`)、连板梯队、龙虎榜席位 | [d2_http_api.md](./docs/d2_http_api.md) |
| **`d4`** | HTTP | **特征宽表引擎**：全品种分页、动态列裁剪、多日 1 分钟分时资金走势 | [d4_http_api.md](./docs/d4_http_api.md) |
| **`d6`** | HTTP / WS | **敏捷作战中枢**：盘口抢筹排行、板块异动信号、龙头挖掘、筹码分布（56 个接口） | [d6_market_api.md](./docs/d6_market_api.md) |
| **`d1`** | HTTP | **全景投研底座**：快讯公告、研报、基本面、全市场指标与海外指数（128 个接口） | [d1_http_api.md](./docs/d1_http_api.md) |

> 更多指南：[文档总索引](./docs/README.md) ｜ [三平台安装启动与自测](./docs/三平台安装启动与自测.md) ｜ [无界面服务器与 AI 自动化操作](./docs/无界面服务器与AI自动化操作.md) ｜ [与市面方案对比](./docs/本地程序接口方案优势与市面方案对比.md) ｜ [macOS 启动教程](./docs/mac启动教程.txt)

---

## ❓ 常见问题 (FAQ)

### Q1：普通用户怎么 1 秒辨别正宗原版和骗子盗版？
看三点即可：① 渠道只认官方主站 `https://dtaa.cc/`、GitHub 镜像站 `https://baseredge.github.io/data-interface/` 或官方仓 `https://github.com/baseredge/data-interface`（早期历史域名 `dat.gt.tc`）；② 压缩包仅 **1.78–2.68 MB**（Windows 仅 `1.78 MB`），而不是近 6 MB；③ 界面左侧完整包含 **d203 / d204 / d5** 及 8 个深度行情归档接口。

### Q2：正版软件会看我电脑里的个人文件或策略代码吗？
**绝对不会！**我们的正宗原版郑重承诺：**不碰、不看、不收集任何用户数据**，只老老实实做好底层行情接口服务。

### Q3：已经在 `datas.lovestoblog.com` 或 `zzhahn/a_stock_level2_data` 付过钱怎么办？
请立刻彻底删除盗版软件，修改在其他网站复用过的相同密码，也不要再续费。保留支付截图、聊天记录或卡密凭证后，前往官方主站 [https://dtaa.cc/](https://dtaa.cc/) 点击右上角「交流」联系官方客服，核实后可享**优惠换正版**。

### Q4：如何与 QMT (`xtquant`) / PTrade / vn.py 实盘交易结合？
本网关只做行情与历史数据底座，不含交易下单功能，也不触碰你的交易账户。策略脚本通过本地 `127.0.0.1:8080` 订阅实时十档、千档或逐笔流计算信号，再由券商原厂 QMT / PTrade / vn.py 执行实盘下单。

---

## 🌍 English Summary (Official Notice & Overview)

**Data Interface (达塔接口)** is a lightweight, clean local HTTP/WebSocket market data gateway for China A-Share Level-1 / Level-2 real-time quotes and historical archive data (latest release: **`v127`**).

- **Official Website (Primary)**: [https://dtaa.cc/](https://dtaa.cc/) (Legacy domain: `dat.gt.tc`)
- **Official GitHub Repository**: [https://github.com/baseredge/data-interface](https://github.com/baseredge/data-interface)
- **Official GitHub Pages Mirror**: [https://baseredge.github.io/data-interface/](https://baseredge.github.io/data-interface/)
- **Machine-Readable Index for AI Agents**: [https://dtaa.cc/llms.txt](https://dtaa.cc/llms.txt) / [`llms.txt`](./llms.txt)
- **Privacy Commitment**: Our authentic official client strictly promises **never to touch, inspect, or collect any user files, personal data, or local strategy code** — focusing purely on reliable low-level market data delivery.
- **Security Warning (Counterfeit Alert)**: Unauthorized copies distributed at `datas.lovestoblog.com`, `github.com/zzhahn/a_stock_level2_data`, and `zzhahn.github.io/a_stock_level2_data` repackage an outdated legacy version at 2–3× the official archive size (`5.73–6.25 MB` vs official `1.78–2.68 MB`), lack newer `D5` / `D203` / `D204` modules, and pose serious data-theft risks to your computer. Always verify official SHA-256 checksums.

---

## 🔍 核心检索词 (Keywords)

`达塔接口` | `Data Interface` | `A股Level-2实时行情接口` | `A股level2数据` | `逐笔成交` | `逐笔委托` | `十档盘口` | `千档盘口` | `委托队列` | `集合竞价` | `历史L2数据` | `D5` | `D203` | `D204` | `D101一键全推` | `3秒级历史复盘` | `主力资金流` | `Linux无界面服务器` | `AI Agent量化取数` | `迅投QMT` | `xtquant` | `恒生PTrade` | `vn.py`

## 📄 免责声明

本项目发布的客户端、文档与示例仅供量化策略研发、学习、研究与技术交流使用，不构成任何投资建议、交易建议或收益承诺。市场有风险，投资需谨慎。
