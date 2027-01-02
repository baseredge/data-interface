# D203 WebSocket 实时行情接口开发指南

> 适用于沪深 A 股逐笔委托、成交与撤单分析，以及盘口队列还原和历史回放。价格换算和时间精度见第 3 节，成交与撤单的区分方法见第 4.2 节。

---

## 1. 快速接入与前置条件

D203 提供标准 WebSocket 流式接口。所有数据均采用标准 **UTF-8 JSON** 格式传输，无需安装第三方专有 SDK，任何支持 WebSocket 的编程语言（Python、Go、C++、Java、Rust、Node.js 等）均可直接接入。

### 1.1 服务连接地址

```text
ws://127.0.0.1:<ProxyPort>/d203
```

- `<ProxyPort>` 为本机 `data_interface` 运行端口（默认为 `8080`，以客户端界面显示的本机代理端口为准）；
- 默认完整连接地址：`ws://127.0.0.1:8080/d203`；
- `/d203` 为固定请求路由路径，连接建立后由客户端直接下发 JSON 指令。

### 1.2 认证与前置条件
1. **本地客户端就绪**：本机已启动 `data_interface` 并已成功登录账号；
2. **积分充足**：当前账号通用积分余额（`pointsBalance`）大于 0；
3. **即连即用**：客户端在本地完成账户认证，外部程序连接本机 WebSocket 时无需在握手协议中注入 Token 或 Cookie。

---

## 2. 请求指令与订阅协议

连接建立后，客户端通过 WebSocket 发送 JSON 指令订阅实时行情或进行单次查询。支持发送**单个 JSON 对象**，或由多个完整命令对象组成的**批量 JSON 数组** `[{...}, {...}]`（可在同一条连接上一次性订阅多只标的、多种数据类型）。

### 2.1 核心请求字段与指令支持矩阵

| 字段名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `type` | string | 是 | `entrust`（逐笔委托）、`trade`（逐笔成交与撤单）、`orderstat`（委买委卖挂单统计）、`fullqueue`（全息千档队列）、`maintrade`（主力大单成交） |
| `code` | string | 是 | 标的代码，格式为大写市场前缀 + 6位代码，如 `SH600519`、`SZ000001`、`BJ832000` |
| `enable` | int | 是 | 操作类型：`1` = 实时持续推送，`2` = 单次/历史序列翻页查询（各数据类型支持的操作详见下表） |
| `num` | int | 否 | 请求条数，适用于 `entrust`、`trade`、`maintrade`。翻页建议填 20 或 50，实际条数以返回的 `rows` 为准 |
| `startseq` | int | 条件必填 | `trade` 和 `entrust` 单次翻页时必填。取同一标的、同一交易日已收到的 `trade_no` 或 `order_no`，详见 2.2 节 |
| `limit` | int | 否 | **返回档位深度限制**（**仅适用于 `fullqueue` 全息队列**；默认全量推送可达千档深度，亦可指定如 10、50 按需限制最大下发档位数） |
| `cond` | object | 否 | 过滤条件对象（**仅适用于 `entrust` 逐笔委托**，详见 2.3 节） |

#### 各数据类型指令与参数支持矩阵

| `type` | 业务含义 | `enable` 允许取值 | 允许的可选参数 | 约束说明与防错提示 |
| :--- | :--- | :---: | :--- | :--- |
| **`entrust`** | 逐笔委托（含撤单） | `1`（推送）, `2`（翻页） | `num`, `startseq`, `cond` | `enable: 2` 历史回溯翻页时必须提供 `startseq`；支持 `cond` 条件过滤。 |
| **`trade`** | 逐笔成交与撤单 | `1`（推送）, `2`（翻页） | `num`, `startseq` | `enable: 2` 历史回溯翻页时必须提供 `startseq`。 |
| **`fullqueue`** | **全息千档队列** | `1`（实时推送） | `limit` | **原生千档全档位深度**；仅接受 `limit` 限制档位数；不可传入 `num`、`startseq` 或 `cond`。 |
| **`orderstat`** | 委买委卖瞬时统计 | `1`（实时推送） | 无 | 仅接受 `code`, `marketid`, `enable`；不可传入 `num`、`limit` 等额外参数。 |
| **`maintrade`** | 主力大单成交 | `1`（推送）, `2`（单次） | `num`, `tradeno`, `reqtype`, `sortfield`, `sorttype`, `begindex`, `endindex` | 专项大额撮合成交流水通道。 |

### 2.2 基础请求示例

#### 实时流式订阅（以下两条指令分别发送）
```json
{"type":"trade","code":"SH600519","enable":1,"num":50}
```

```json
{"type":"entrust","code":"SH600519","enable":1,"num":50}
```

#### 批量指令数组（单连接一次性订阅多股多类型）
```json
[
  {"type":"entrust","code":"SH600519","enable":1,"num":50},
  {"type":"trade","code":"SH600519","enable":1,"num":50},
  {"type":"fullqueue","code":"SZ000001","enable":1}
]
```

#### 实时订阅全息千档队列（以下两种方式任选其一）
```json
{"type":"fullqueue","code":"SH600519","enable":1}
```

```json
{"type":"fullqueue","code":"SH600519","enable":1,"limit":50}
```

#### 实时订阅委买委卖瞬时挂单统计
```json
{"type":"orderstat","code":"SH600519","enable":1}
```

#### 历史序列回溯与单次翻页查询

首次取最近的成交，发送 `{"type":"trade","code":"SH600519","enable":1,"num":20}`，留空 `startseq`。这是持续订阅。收到 `action=push` 的成交数据后，取当前最早一行的 **`trade_no`** 作为 `startseq`，用 `enable=2` 查更早的记录。假设这笔成交的 `trade_no` 为 `36101178`，则发送

```json
{"type":"trade","code":"SH600519","enable":2,"startseq":36101178,"num":20}
```

逐笔委托同理，改用最早一行的 **`order_no`**。假设它为 `100001`，则发送

```json
{"type":"entrust","code":"SH600519","enable":2,"startseq":100001,"num":50}
```

- 示例号码仅用于说明。每次翻页都要使用同一标的、同一交易日返回的真实编号，换股或跨日后重新取值。编号可能跳号，直接传原值，无需加减 1。不要传秒内序号 `seq`，也不要拼接 `time` 和 `seq`。
- v127 起，`trade` 和 `entrust` 的行情项中，`enable=1` 表示订阅数据，`enable=2` 表示单次查询结果。两者的 `action` 均为 `push`。查询发送成功的控制消息只确认已发送，等待对应标的的查询结果再翻页。
- 继续向前翻页时，取本页最早一行的编号。收到 `is_begin=true`、`rows=[]` 或编号没有前进时停止。使用不存在的编号也可能返回空页，先核对标的、交易日和编号。不要把 `0` 当作获取最近一页的约定。

#### 调整订阅与断流恢复（v125 起）

- 同一连接可继续订阅新标的或新类型，也可用 `enable=2` 单次查询，不影响实时订阅。
- 对同一标的、同一类型重复发送相同的订阅，只有一份推送。修改参数（例如 `num` 或 `limit`）或发送 `enable=0` 在线退订会返回 `400`，原订阅继续。要减少订阅或修改参数，请先关闭旧 WebSocket，再按需建立连接，重新发送所有需要的订阅。
- 有活动订阅时，行情断流后可能收到 `action=system` 的通知。收到 `event=reconnecting` 后请暂停发送请求，恢复期间新请求会返回 `503`。收到 `event=reconnected` 后可继续请求，无需重发原订阅。恢复不保证补齐断流期间的数据。
- 没有活动订阅时，断流后不会自动恢复。若 WebSocket 已断开，新连接需要重新订阅。
- 收到带有 `clear=true` 的 `fullqueue` 更新时，先清空该标的原有的买卖两侧队列，再合并这条消息。单档上的 `is_full=true` 只覆盖对应方向和价位。
- 只需首包时，可将多只标的合并为一批订阅，收齐后关闭连接。用 `type`、`action` 和 `symbol` 识别行情。行情里的 `code` 是证券代码，`name` 可省略。遇到 `429` 时建议暂停新建连接 60 秒，再按需重试。

### 2.3 高级条件过滤（`cond` 参数）

在订阅 `entrust`（逐笔委托）时，可通过 `cond` 对象精确按价格、股数、委托类型或**委托状态（如只看撤单）**进行服务端过滤，大幅降低无效数据下发量：

```json
{
  "type": "entrust",
  "code": "SH600519",
  "enable": 1,
  "cond": {
    "status": [3, 4],
    "lowvol": 10000,
    "highvol": 1000000
  }
}
```

| `cond` 子字段 | 类型 | 说明 |
| :--- | :--- | :--- |
| `status` | int[] | **委托状态过滤数组**。可选值：`0`（新增申报）、`1`（挂单排队）、`2`（部分成交）、`3`（部分撤单）、`4`（全部撤单）、`5`（全部成交）。例如订阅全部撤单变动使用 `[3, 4]`（部撤 + 全撤），仅订阅新申报使用 `[0]` |
| `lowprice` / `highprice` | int | 最低/最高委托价格区间（原生整型价码） |
| `lowvol` / `highvol` | int | 最低/最高委托股数区间（单位：股） |
| `ordermmp` | int[] | **委托档数（申报盘口档位）过滤数组**。过滤指定委托档位（如 `[1, 2, 3]` 仅监控买一到买三，`[4]` 涨停价挂单，`[8]` 跌停价挂单，详见 4.1 节档位字典） |

---

## 3. 响应报文与数据结构

响应包含外层时间戳 `ts` 和消息列表 `list`。下面是一条深市 A 股成交消息。

```json
{
  "ts": 1792545900122,
  "list": [
    {
      "action": "push",
      "type": "trade",
      "symbol": "SZ000001",
      "code": "000001",
      "market_id": 0,
      "precise": 2,
      "unit": 100,
      "rows": [
        {"time": 92500, "trade_no": 398772, "price": 1144, "volume": 100, "buy_no": 2430, "sell_no": 1415}
      ]
    }
  ]
}
```

- `ts` 是本地代理生成该消息包时的 Unix 毫秒时间戳，同一包内的多条记录共用一个值。
- `list[]` 中每项对应一个标的或一条控制消息。`entrust`、`trade`、`maintrade` 的逐笔记录在 `rows[]` 中。`fullqueue` 使用 `buy` 和 `sell` 数组，`orderstat` 提供挂单汇总及可选的买一、卖一队列。

### 沪深 A 股的价格、数量与时间

| 字段 | 沪市 A 股（`SH`） | 深市 A 股（`SZ`） |
| :--- | :--- | :--- |
| `list[].market_id` | `1` | `0` |
| `list[].precise` | 通常为 `2`，整数价格除以 100 | 通常为 `2`，整数价格除以 100 |
| `rows[].volume` | 股 | 股 |
| `entrust` / `trade` 的 `rows[].time` | `HHMMSS`，精确到秒 | `HHMMSS`，精确到秒 |
| `trade` 中的无价单边记录 | 买单或卖单撤销，见第 4.2 节 | 买单或卖单撤销，见第 4.2 节 |

**价格和成交额**　从当前 `list[]` 项读取 `precise`，它与 `rows` 同级。每股价格（元）为 `price / (10 ** precise)`。`trade` 可以省略 `amount`。先按第 4.2 节识别真实成交，再用 `price * volume / (10 ** precise)` 计算成交金额（元）。`volume` 已按股计，`unit=100` 表示交易单位，计算时无需再乘 100。

| 示例 | `precise` | `price` | `volume`（股） | 成交价（元） | 成交金额（元） |
| :--- | ---: | ---: | ---: | ---: | ---: |
| 沪市 `SH600519` | 2 | 133188 | 200 | 1,331.88 | 266,376.00 |
| 深市 `SZ000001` | 2 | 1144 | 100 | 11.44 | 1,144.00 |

**时间精度**　`time` 是日内时间整数。5 位值左侧补 0 后按 6 位解析，例如 `93005` 表示 09:30:05，`112959` 表示 11:29:59。当前 D203 的沪深 A 股 `entrust` 和 `trade` 未提供交易所原始毫秒时间，不能用 `ts` 的后三位补齐，也不能从同秒内的顺序反推出毫秒。

---

## 4. 核心数据模型与字段解析

### 4.1 逐笔委托 (`entrust`)

实时还原盘口每一笔委托申报与撤单变动，是洞察主力真实意图、排查虚假挂单的核心数据。

> [!IMPORTANT]
> **⭐️ 沪深两市早盘集合竞价（09:15:00 – 09:25:00）逐笔委托下发时机差异（量化必读）**：
>
> 沪深两家交易所官方在早盘集合竞价阶段的逐笔行情下发机制存在本质差异，请在编写量化策略和监控程序时特别留意，**切勿将交易所正常下发机制误判为本地程序故障或断流**：
>
> 1. **深交所（深市，如 `SZ000001`、`SZ300750`）**：
>    - **09:15:00 起实时流式下发**。自 09:15:00 集合竞价开始，深交所逐笔委托由撮合引擎事件驱动**即时推送**。在 09:15:00 至 09:25:00 期间，客户端能够持续实时接收到最新的逐笔申报明细。
> 2. **上交所（沪市，如 `SH600519`、`SH688981`）**：
>    - **09:15:00 – 09:24:59 期间保持静默，09:25:00 集中一次性批量下发**。
>    - 根据上交所官方 Level 2 行情规范，在早盘集合竞价期间（09:15:00 – 09:24:59），交易所系统**不外发任何逐笔委托明细**（该时段仅推送 3 秒一次的盘口快照）。
>    - 只有在 **09:25:00 集合竞价撮合完成时刻**，上交所交易系统才会将早盘 09:15 至 09:25 期间累计产生的所有逐笔委托明细，**以批量突发（Burst）方式一次性集中释放下发**。
>    - **开发者排查提示**：若在 09:15 – 09:24 期间订阅沪市标的发现未收到逐笔委托推送，此为**上交所官方规则机制的物理固有表现**，属完全正常现象；09:25:00 将瞬间涌入早盘全量委托，09:30:00 连续竞价开始后恢复常规的逐笔实时推送。

#### 响应结构示例

以下两行展示同一笔卖单从排队到全撤的状态变化，实际可分包到达。两行的 `time` 都是原申报时间，撤单时间见第 4.2 节第一行。

```json
{
  "action": "push",
  "type": "entrust",
  "symbol": "SH600519",
  "code": "600519",
  "market_id": 1,
  "precise": 2,
  "unit": 100,
  "total_num": 2,
  "statistics": {
    "buy_volume": 12890500,
    "sell_volume": 15402100,
    "buy_order_count": 8920,
    "sell_order_count": 9410,
    "buy_num": 5600,
    "sell_num": 6120,
    "buy_cancel_count": 420,
    "sell_cancel_count": 510,
    "buy_cancel_volume": 850000,
    "sell_cancel_volume": 920000,
    "buy_cancel_amount": 1402500000,
    "sell_cancel_amount": 1518000000
  },
  "rows": [
    {
      "time": 93001,
      "seq": 102401,
      "order_no": 589314,
      "price": 165000,
      "volume": 2000,
      "direction": 1,
      "status": 1,
      "order_mmp": 5,
      "volume_code": 2
    },
    {
      "time": 93001,
      "seq": 102401,
      "order_no": 589314,
      "price": 165000,
      "volume": 2000,
      "direction": 1,
      "status": 4,
      "order_mmp": 5,
      "volume_code": 2
    }
  ]
}
```

#### `rows` 字段定义与数据字典

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| `time` | int | 原委托申报时间，秒级 `HHMMSS`。同一委托更新为撤单状态时可以保留原申报时间，撤单事件时间见 `trade` |
| `seq` | int | 秒内序号，可能省略。翻页用 `order_no` |
| `order_no` | int | 委托单号，在同一交易日、同一标的内与 `trade` 的 `buy_no` 或 `sell_no` 关联 |
| `price` | int | 原委托价码。`precise=2` 时，`165000` 表示 1,650.00 元。委托撤销后仍可带原申报价 |
| `volume` | int | 委托股数（单位：股） |
| `direction` | int | **买卖方向**：`0` = 买入（字段缺省时默认代表 0），`1` = 卖出 |
| `status` | int | **委托状态代码**（`0`=新增申报, `1`=挂单排队, `2`=部分成交, `3`=部分撤单, `4`=全部撤单, `5`=全部成交；字段缺省时默认代表 0，详见下表） |
| `order_mmp` | int | **委托档数（申报盘口位置）**：委托下单当时所处的买卖盘口深度档位（1~3=买1~买3, 4=涨停, 5~7=卖1~卖3, 8=跌停等，详见下表） |
| `volume_code` | int | **单据体量级别**：`1`=超大单，`2`=大单，`3`=中单，`4`=小单 |
| `flags` | int | 业务标记位（整型） |

#### ⭐️ 重点：全日委托撤单统计对象 (`statistics`)

当服务端随逐笔委托下发累计统计时，`statistics` 对象提供全日累计统计指标，是追踪主力撤单规模的核心指标：

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| `buy_volume` / `sell_volume` | int | 当前在册委买/委卖总股数 |
| `buy_order_count` / `sell_order_count` | int | 当前在册委买/委卖总笔数 |
| `buy_num` / `sell_num` | int | 累计委买/委卖成交订单数 |
| `buy_cancel_count` / `sell_cancel_count` | int | **累计买方撤单笔数 / 卖方撤单笔数** |
| `buy_cancel_volume` / `sell_cancel_volume` | int | **累计买方撤单总股数 / 卖方撤单总股数** |
| `buy_cancel_amount` / `sell_cancel_amount` | int | **累计买方撤单总金额 / 卖方撤单总金额** |

#### ⭐️ 重点：委托状态代码 (`status`) 对照表

| `status` 取值 | 状态名称 | 核心业务含义与实盘行为 | 量化策略应用要点 |
| :---: | :--- | :--- | :--- |
| **`0`** | **新增申报** | 订单初次进入交易所撮合队列，正式挂入买/卖盘口。<br>*(注：当 JSON 响应缺省此字段时，默认值即代表 0)* | 捕捉实时新增委托深度、大资金挂单测压。 |
| **`1`** | **挂单排队** | 订单在交易所队列中排队等待撮合，未完成成交。 | 追踪在册未撮合的有效存量挂单。 |
| **`2`** | **部分成交** | 该笔订单部分股数被撮合，剩余未成交股数继续保留在挂单队列。 | 追踪未完全撮合的被动挂单消耗进度。 |
| **`3`** | **部分撤单（部撤）** | 交易者在部分成交后，撤回剩余未成交的股数。 | 监控大单吃进部分后的撤退动作，还原真实撤单规模。 |
| **`4`** | **全部撤单（全撤）** | **交易者主动全额撤回该订单**。未成交部分全部注销，直接从盘口中删除。 | **核心风向标**：监控高频撤单、假挂单垫单、压盘后瞬间撤单突破等操盘动作。 |
| **`5`** | **全部成交** | 整笔挂单已全额被对手盘撮合吃掉，订单生命周期彻底终结并退出盘口。 | 确认挂单完全兑现，用于构建真实成交链条与订单完结闭环。 |

#### ⭐️ 重点：委托档数 (`order_mmp`) 对照表

`order_mmp`（Order Market Position）记录了委托申报时所处的盘口挂单档位，是洞察挂单意图（如是否顶格涨停申报、是压在卖一还是深埋十档）的核心指标：

| `order_mmp` 取值 | 盘口位置 | 业务含义说明 | 典型量化策略应用 |
| :---: | :--- | :--- | :--- |
| **`1` ~ `3`** | **买一 ~ 买三** | 下单时委托价位于买方最优盘口前三档 | 监测最前沿核心买盘支撑与逼空垫单 |
| **`4`** | **涨停价** | 下单委托价格直接报在涨停价位（封板委托） | **打板/封单监测**：监控涨停板排队挂单与封板资金规模 |
| **`5` ~ `7`** | **卖一 ~ 卖三** | 下单时委托价位于卖方最优盘口前三档 | 监测最前沿核心卖盘抛压与压盘试盘 |
| **`8`** | **跌停价** | 下单委托价格直接报在跌停价位（跌停封单） | **撬板/跌停监测**：监控跌停板封单堆积或出逃 |
| **`14` ~ `20`** | **买四 ~ 买十** | 委托价位于买四至买十深度档位（值 = `10 + 档位`，如 14=买4, 20=买10） | 监控主力中远端真假护盘大单与底仓托单 |
| **`24` ~ `30`** | **卖四 ~ 卖十** | 委托价位于卖四至卖十深度档位（值 = `20 + 档位`，如 24=卖4, 30=卖10） | 监控中远端压盘大单、空中楼阁假压单 |
| **`0`** | **盘口外 / 未入档** | 挂单价格超出当前十档盘口范围，或直接成交流水 | 统计超深度挂单与场外沉淀单 |

#### ⭐️ 辅助维度：单据体量 (`volume_code`) 对照表

| `volume_code` 取值 | 体量级别 | 说明 |
| :---: | :--- | :--- |
| **`1`** | **超大单** | 机构与特大主力资金订单 |
| **`2`** | **大单** | 大户及一般机构订单 |
| **`3`** | **中单** | 中户及大散户订单 |
| **`4`** | **小单** | 普通散户订单 |

---

### 4.2 逐笔成交与撤单 (`trade`)

沪市和深市 A 股的 `trade.rows[]` 都可能包含撤单。**先区分事件类型，再统计成交量和成交金额。** 下表只适用于 `trade`，不能用来判断 `entrust` 中的市价申报或撤单状态。

#### 识别真实成交与单边撤单

有效单号是大于 0 的整数。下表前三类均要求 `volume > 0`。

| 记录类型 | `price` | `buy_no` | `sell_no` | 统计方式 |
| :--- | :--- | :--- | :--- | :--- |
| 真实成交 | 大于 0 | 有效 | 有效 | 按 `volume` 计入成交股数，按第 3 节计算成交额 |
| 买方撤单 | 缺省或 0 | 有效 | 缺省或 0 | `volume` 为本次买单撤销股数 |
| 卖方撤单 | 缺省或 0 | 缺省或 0 | 有效 | `volume` 为本次卖单撤销股数 |
| 待核验 | 其他组合，或数量缺省、非正 | — | — | 单独记录，暂不计入成交或撤单 |

撤单也可带 `trade_no`。仅凭 `price` 或 `amount` 缺省、`active_flag` 的取值或有无流水号，都不足以判定事件类型。统计成交额、成交量、成交量加权均价（VWAP）和主动买卖资金流时，只使用真实成交。

#### 响应结构示例

以下三行依次为卖方撤单、买方撤单和真实成交。只有最后一行计入成交，成交额为 1,650.00 × 500 = 825,000.00 元。

```json
{
  "action": "push",
  "type": "trade",
  "symbol": "SH600519",
  "code": "600519",
  "market_id": 1,
  "precise": 2,
  "unit": 100,
  "rows": [
    {"time": 93002, "trade_no": 91821, "volume": 2000, "sell_no": 589314},
    {"time": 93003, "trade_no": 91822, "volume": 100, "buy_no": 589213},
    {
      "time": 93005,
      "seq": 182390,
      "trade_no": 91823,
      "price": 165000,
      "volume": 500,
      "active_flag": 0,
      "buy_no": 589215,
      "buy_volume": 500,
      "buy_status": 5,
      "buy_volume_code": 3,
      "sell_no": 589310,
      "sell_volume": 1200,
      "sell_status": 2,
      "sell_volume_code": 3,
      "volume_code": 3
    }
  ]
}
```

**关联委托时按单号核对**　第一行的 `sell_no=589314` 对应第 4.1 节的 `entrust.rows[].order_no`。该单于 09:30:01 申报，09:30:02 撤销。`entrust` 更新为 `status=4` 时仍可保留申报时间和原委托价格。两条记录描述同一次撤单，统计撤单量时只计一次。买单使用 `buy_no` 关联，匹配范围限定在同一交易日和同一标的。

#### `rows` 字段定义与数据字典

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| `time` | int | 成交或撤单事件时间，秒级 `HHMMSS`，如 `93005` 表示 09:30:05 |
| `seq` | int | 秒内序号，可能省略。仅用于区分同一秒内的记录 |
| `trade_no` | int | 逐笔事件流水号，成交和撤单都可出现。单次成交翻页时把该值填入 `startseq` |
| `price` | int | 成交价码，除以 `10 ** precise` 换算为元。撤单时通常缺省 |
| `volume` | int | 本次成交股数或本次撤销股数，按事件类型解释 |
| `amount` | int | 可选金额字段。沪深 A 股成交额（元）可按 `price * volume / (10 ** precise)` 计算，撤单不计成交额 |
| `active_flag` | int | 仅对真实成交解析主动方向。`0` 或缺省为主动买入，`1` 为主动卖出 |
| `buy_no` | int | 买方委托单号。卖方撤单时缺省或为 0 |
| `buy_volume` | int | 买方关联委托量，可能大于本次成交量 |
| `buy_status` | int | 买方委托状态，详见下表 |
| `buy_volume_code` | int | 买方单据体量级别，详见第 4.1 节 |
| `sell_no` | int | 卖方委托单号。买方撤单时缺省或为 0 |
| `sell_volume` | int | 卖方关联委托量，可能大于本次成交量 |
| `sell_status` | int | 卖方委托状态，详见下表 |
| `sell_volume_code` | int | 卖方单据体量级别，详见第 4.1 节 |
| `volume_code` | int | 本笔事件的体量级别 |

#### ⭐️ 重点：逐笔成交委托状态码 (`buy_status` / `sell_status`) 对照表

`buy_status` 和 `sell_status` 描述关联委托的状态，可能缺省。判断本行是否发生撮合时，使用本节开头的事件分类表。

| 状态码 | 对应基础状态 | 撮合微观行为说明 | 订单盘口队列去向 |
| :---: | :---: | :--- | :--- |
| **`1`** / **`11`** | 1 (挂单排队) | **在册排队挂单被撮合**（Maker 角色，原在盘口中排队被吃） | 视成交量决定是否继续留存 |
| **`2`** | 2 (部分成交) | **部分成交（非终态）**：本次撮合仅吃掉部分委托量，剩余量继续排队 | **继续保留在盘口队列** |
| **`4`** / **`14`** | 4 (全部撤单) | **撤单/注销确认**：订单剩余未成交部分撤回 | 从盘口队列彻底移除 |
| **`10`** | 0+10 | **主动吃单方到达即撮合**（Taker 角色，新增申报直接命中对手盘） | 视成交量决定是否终结 |
| **`13`** | 3+10 | **撮合伴随部分撤单/自动废单** | 扣除撤单部分 |
| **`5`** / **`15`** | 5 (全部成交) | **全部成交完结（终态）**：整笔订单在本次撮合后剩余量为 0，生命周期完全终结 | **从盘口队列彻底移除** |

#### 主动买卖方向 (`active_flag`)

先排除撤单和待核验记录。真实成交中，`active_flag=0` 或字段缺省按主动买入处理，`active_flag=1` 按主动卖出处理。遇到其他值时保留原值，暂不归入任一方向。不要用相邻成交价的涨跌推断主动方向。

若需还原排队余量，按第 4.4 节的 `fullqueue` 快照和增量合并。

---

### 4.3 委买委卖挂单统计 (`orderstat`)

提供**当前盘口在册排队挂单**的加权均价、总量与总金额统计，适合构建盘口挂单冷热与微观动能指标。

> 💡 **统计口径说明**：
> - **`orderstat`** 反映的是**当前瞬时在册挂单快照**（委买/委卖加权均价、在册总量与总金额）。
> - **全日累计委托与撤单笔数**（`buy_cancel_count`、`sell_cancel_count`）请通过订阅 **`entrust`（逐笔委托）** 报文内嵌的 `statistics` 对象获取。

#### 响应结构示例
```json
{
  "action": "push",
  "type": "orderstat",
  "symbol": "SH600519",
  "code": "600519",
  "market_id": 1,
  "precise": 2,
  "buy_avg_price": 164980,
  "buy_volume": 12890500,
  "buy_order_count": 8920,
  "buy_num": 5600,
  "buy_amount": 21266746900,
  "sell_avg_price": 165030,
  "sell_volume": 15402100,
  "sell_order_count": 9410,
  "sell_num": 6120,
  "sell_amount": 25418085630,
  "buy": {
    "price": 165000,
    "volume": 20000,
    "big_sum_volume": 20000,
    "order_count": 1,
    "flags": 0,
    "direction": 1,
    "is_full": true,
    "operations": [
      {"order_no": 589214, "volume": 20000, "trade_volume": 0, "status": 1, "flags": 0}
    ]
  },
  "sell": {
    "price": 165010,
    "volume": 15000,
    "big_sum_volume": 15000,
    "order_count": 1,
    "flags": 0,
    "direction": 2,
    "is_full": true,
    "operations": [
      {"order_no": 589220, "volume": 15000, "trade_volume": 0, "status": 1, "flags": 0}
    ]
  }
}
```

#### 字段定义与数据字典

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| `buy_avg_price` / `sell_avg_price` | int | 委买加权均价 / 委卖加权均价（原生整数价码） |
| `buy_volume` / `sell_volume` | int | 当前在册委买总股数 / 委卖总股数 |
| `buy_order_count` / `sell_order_count` | int | 当前在册委买总笔数 / 委卖总笔数 |
| `buy_num` / `sell_num` | int | 当前委买/委卖成交订单数 |
| `buy_amount` / `sell_amount` | int | 当前在册委买总金额 / 委卖总金额 |
| `buy` / `sell` | object | 最优买一 / 卖一档位的单档队列结构（可选，字段格式同 `fullqueue` 价位对象） |

---

### 4.4 全息千档队列 (`fullqueue`)

提供买卖双向**全量千档深度（全档位深度）**盘口，以及每个价格档位内部挂接的具体订单微观排队队列与挂单撤单明细事件。

> ⭐️ **全息千档深度与档位控制**：
> - **原生千档全深度**：D203 的 `fullqueue` 原生覆盖买卖双方全部申报档位（买盘与卖盘深度可达上千档），绝非传统有限十档；
> - **档位数量约束 (`limit`)**：订阅时默认推送全量千档队列；如策略仅需观察盘口核心浅层或中层深度，可在订阅请求中传入 `"limit": 10` 或 `"limit": 50` 灵活控制最大返回档位数，兼顾超低带宽消耗与核心深度洞察；
> - **结构差异提示**：`fullqueue` 响应中顶层**不包含 `rows` 数组**，而是按买卖方向拆分为 **`buy`**（买盘各价位数组）与 **`sell`**（卖盘各价位数组）。

#### 响应结构示例
```json
{
  "action": "push",
  "type": "fullqueue",
  "symbol": "SH600519",
  "code": "600519",
  "market_id": 1,
  "precise": 2,
  "buy": [
    {
      "price": 165000,
      "volume": 25000,
      "big_sum_volume": 20000,
      "order_count": 2,
      "direction": 1,
      "is_full": true,
      "flags": 0,
      "operations": [
        {
          "order_no": 589214,
          "volume": 5000,
          "trade_volume": 0,
          "status": 1,
          "flags": 0
        },
        {
          "order_no": 589218,
          "volume": 22000,
          "trade_volume": 2000,
          "status": 2,
          "flags": 0
        }
      ]
    }
  ],
  "sell": [
    {
      "price": 165020,
      "volume": 10000,
      "big_sum_volume": 10000,
      "order_count": 1,
      "direction": 2,
      "is_full": true,
      "flags": 0,
      "operations": [
        {
          "order_no": 589110,
          "volume": 10000,
          "trade_volume": 0,
          "status": 1,
          "flags": 0
        }
      ]
    }
  ]
}
```

#### 价位层级（`buy[]` / `sell[]`）字段定义

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| `price` | int | 档位委托价格（原生整型价码） |
| `volume` | int | 该档位在册总排队股数（单位：股） |
| `big_sum_volume` | int | 该档位大单（大额委托）排队汇总股数 |
| `order_count` | int | 该档位在册排队委托订单总笔数 |
| `direction` | int | **队列买卖方向**：`1` = 买方队列，`2` = 卖方队列 |
| `is_full` | bool | `true` 表示该价位的完整快照，`false` 或缺省表示增量更新 |
| `flags` | int | 档位业务标记位 |
| `operations` | object[] | 该价位的订单明细。增量只列出变动事件，数组长度不能当作在册笔数 |

#### 订单排队明细（`operations[]`）字段定义

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| `order_no` | int | 交易所原始委托单号，可关联同一标的的 `entrust.rows[].order_no` |
| `volume` | int | 该笔订单的原委托股数。全撤、全成时仍可能为正数 |
| `trade_volume` | int | 该笔订单的累计成交股数，缺省为 0 |
| `status` | int | 委托状态。**`4` 表示全部撤单，`5` 表示全部成交**，两者均应移除该笔订单 |
| `flags` | int | 排队条目业务标记位 |

#### 排队状态与本地处理（`operations[].status`）

| 状态码 | 含义 | 本地队列操作 |
| :---: | :--- | :--- |
| `0` | 新增申报（兼容处理） | 有剩余量时加入或更新 |
| `1` | 挂单排队 | 保留在队订单，新单追加至队尾 |
| `2` | 部分成交 | 按累计成交量更新剩余量，保留原排队位置 |
| `3` | 撤单移除（兼容处理） | 移除该单 |
| **`4`** | **全部撤单（全撤）** | **移除该单，即使 `volume > 0`** |
| `5` | 全部成交（全成） | 移除该单 |

先判断状态。对于仍在队的订单，剩余股数为 `max(volume - trade_volume, 0)`，余量为 0 时移除。重复收到相同的累计成交量时，不要再次扣减。**价位层的 `volume` 已是整档剩余量**，可直接使用。

#### 全撤增量示例

接上面的买盘快照，价位 `165000` 原有两笔订单。收到以下增量后，只删除 `589214`，保留 `589218`。后者原委托 22,000 股，已成交 2,000 股，因此该档剩余 1 笔、20,000 股。

```json
{
  "action": "push",
  "type": "fullqueue",
  "symbol": "SH600519",
  "precise": 2,
  "buy": [{
    "price": 165000,
    "volume": 20000,
    "order_count": 1,
    "is_full": false,
    "operations": [{"order_no": 589214, "volume": 5000, "status": 4}]
  }]
}
```

#### 快照与增量合并

1. 按标的、买卖方向、价位分别维护队列。`is_full=true` 时用该档快照替换旧明细，只保留仍在队且有余量的订单。空快照清除该档。
2. `is_full=false` 或缺省时，按推送顺序对每笔 `order_no` 执行上表操作。未涉及的订单和档位保持不变，重复移除已离队的单号可忽略。
3. 有完整明细时，可按在队订单数和剩余股数之和重算档位汇总，最后一笔离队后清除该档。明细不完整时优先使用价位层的 `order_count` 和 `volume`。若没有明细变动且档位总量或笔数明确为 0，清除该档。
4. 买盘按价格从高到低排列，卖盘按价格从低到高排列。

---

### 4.5 主力成交 (`maintrade`)

专门筛选下发大额成交订单，剔除散户小单杂波，方便量化策略直接捕获大机构、主力游资扫盘动作。

#### 响应结构示例
```json
{
  "action": "push",
  "type": "maintrade",
  "symbol": "SH600519",
  "code": "600519",
  "market_id": 1,
  "precise": 2,
  "total_num": 1,
  "rows": [
    {
      "time": 93015,
      "trade_no": 120560,
      "price": 165000,
      "volume": 50000,
      "amount": 82500000,
      "active_flag": 0
    }
  ]
}
```

#### `rows` 字段定义与数据字典

| 字段名 | 类型 | 说明 |
| :--- | :--- | :--- |
| `time` | int | 撮合成交时间（原生整型 `HHMMSSmmm` 或 `HHMMSS`） |
| `trade_no` | int | 成交流水号（业务唯一主键） |
| `price` | int | 撮合成交价格（原生整型价码） |
| `volume` | int | 大额成交数量（股） |
| `amount` | int | 大额成交金额（元） |
| `active_flag` | int | **主动买卖方向**：`0` = 主动买入（外盘），`1` = 主动卖出（内盘）；枚举定义与 `trade.active_flag` 完全一致，字段缺省时代表 0 |

---

### 4.6 微观结构与量化识别指南（冰山订单 / 隐藏量识别）

1. **A 股集中竞价撮合机制说明**：
   沪深交易所股票集中竞价交易系统中，撮合引擎**不存在原生的冰山保留量订单类型（Reserve/Iceberg Order）**。市场上所有所谓的“冰山订单”，100% 属于算法交易执行端（如 TWAP、VWAP、POV 等分批拆单算法）在客户端或交易柜台总线层面的行为。
2. **数据接口边界**：
   本接口严格透传交易所下发的原始委托与成交流水，不存在也不伪造任何“原生隐藏量字段”。量化策略对冰山订单应作为**“行为特征识别（疑似隐藏量）”**。
3. **推荐识别方法**：
   - **盘口吃完快速回填（Queue Refill）**　观察同一价位成交后，是否很快有数量相近的新委托补入。`entrust.time` 和 `trade.time` 仅精确到秒，无法据此测量毫秒级回填间隔。
   - **累计成交远超初始挂单量**　按第 4.2 节筛选真实成交后，比较同一价位的累计成交量与最初挂单量。
   - **委托特征聚集性**：连续多次补单在单笔委托数量（`volume`）、体量分级（`volume_code`）上呈现高度统计一致性。

---

## 5. 错误码与控制响应

| 代码 (`code`) | 提示信息 | 处理建议 |
| :---: | :--- | :--- |
| `400` | 参数错误 / 格式非法 | 检查 JSON 语法、字段类型与 `code` 大小写格式 |
| `405` | 请先认证登录 | 打开本地客户端完成用户登录 |
| `407` | 积分不足 | 账号通用积分已耗尽，请充值或等待次日赠送积分重置 |
| `503` | 服务连接失败 / 暂不可用 | 确认客户端本地数据服务处于“运行中”状态 |

---

## 6. 端到端 Python 开发实战范例

以下程序使用 `websocket-client` 订阅沪深 A 股的委托、成交、队列与挂单统计。`classify_trade` 区分撮合与撤单，只有真实成交进入金额和主动方向计算。示例用 `Decimal` 保留小数精度。

```python
#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
D203 WebSocket 极速逐笔行情接收客户端
依赖安装: pip install websocket-client
"""

import json
from decimal import Decimal

import websocket

# 本机 data_interface 代理端口（默认 8080）
WS_URL = "ws://127.0.0.1:8080/d203"
TARGET_STOCK = "SH600519"  # 目标标的: 贵州茅台


def format_time(value):
    """将 5 位或 6 位的 HHMMSS 整数转为秒级时间。"""
    s = str(value)
    if len(s) not in (5, 6) or not s.isdigit():
        return "—"
    s = s.zfill(6)
    return f"{s[:2]}:{s[2:4]}:{s[4:6]}"


def price_yuan(raw_price, precise):
    return Decimal(raw_price) / (10 ** precise)



def format_mmp(mmp):
    """格式化委托档数 (Order Market Position)"""
    if 1 <= mmp <= 3:
        return f"买{mmp}"
    if mmp == 4:
        return "涨停"
    if 5 <= mmp <= 7:
        return f"卖{mmp - 4}"
    if mmp == 8:
        return "跌停"
    if 14 <= mmp <= 20:
        return f"买{mmp - 10}"
    if 24 <= mmp <= 30:
        return f"卖{mmp - 20}"
    return "—" if mmp == 0 else f"档{mmp}"


def format_vol_code(vc):
    """单据体量级别说明"""
    return {1: "超大单", 2: "大单", 3: "中单", 4: "小单"}.get(vc, "—")


def parse_entrust(stock_code, row, precise):
    """撤单状态仍可带原委托的时间和价格。"""
    time_str = format_time(row.get("time"))
    order_no = row.get("order_no", 0)
    price = price_yuan(row["price"], precise) if "price" in row else "—"
    vol = row.get("volume", 0)
    direction = "卖出" if row.get("direction") == 1 else "买入"
    status = row.get("status", 0)
    mmp_str = format_mmp(row.get("order_mmp", 0))
    vc_str = format_vol_code(row.get("volume_code", 0))

    # 委托状态映射字典
    status_desc = {
        0: "新增申报",
        1: "挂单排队",
        2: "部分成交",
        3: "🟠【部分撤单】",
        4: "🔴【全部撤单】",
        5: "全部成交"
    }.get(status, f"状态({status})")

    print(f"[委托] {stock_code} 申报时间 {time_str} | 单号 {order_no} | {direction} | "
          f"档位 {mmp_str} | 级别 {vc_str} | 委托价 {price} | 申报 {vol} 股 | {status_desc}")


def classify_trade(row):
    """仅用于 trade.rows[]。缺省的价格或单号按 0 参与判断。"""
    price = row.get("price", 0)
    volume = row.get("volume", 0)
    buy_no = row.get("buy_no", 0)
    sell_no = row.get("sell_no", 0)
    if not all(type(v) is int for v in (price, volume, buy_no, sell_no)) or volume <= 0:
        return "待核验"
    if price > 0 and buy_no > 0 and sell_no > 0:
        return "真实成交"
    if price == 0 and buy_no > 0 and sell_no == 0:
        return "买方撤单"
    if price == 0 and sell_no > 0 and buy_no == 0:
        return "卖方撤单"
    return "待核验"


def parse_trade(stock_code, row, precise):
    kind = classify_trade(row)
    time_str = format_time(row.get("time"))
    trade_no = row.get("trade_no", "—")
    if kind == "待核验":
        print(f"[待核验] {stock_code} {time_str} | 流水号 {trade_no}")
        return

    volume = row["volume"]
    if kind in ("买方撤单", "卖方撤单"):
        order_no = row["buy_no"] if kind == "买方撤单" else row["sell_no"]
        print(f"[{kind}] {stock_code} {time_str} | 单号 {order_no} | 撤销 {volume} 股")
        return

    price = price_yuan(row["price"], precise)
    amount = price * volume
    active = {0: "主动买入", 1: "主动卖出"}.get(row.get("active_flag", 0), "未知")
    print(f"[逐笔成交] {stock_code} {time_str} | 流水号 {trade_no} | "
          f"买单 {row['buy_no']} | 卖单 {row['sell_no']} | {active} | "
          f"成交价 {price:.{precise}f} 元 | 成交 {volume} 股 | 金额 {amount:.2f} 元")


def parse_maintrade(stock_code, row, precise):
    """主力成交单独解析，兼容该类型携带的毫秒后缀。"""
    raw_time = str(row.get("time", ""))
    if len(raw_time) in (8, 9) and raw_time.isdigit():
        time_str = format_time(raw_time[:-3]) + "." + raw_time[-3:]
    else:
        time_str = format_time(raw_time)
    price = price_yuan(row.get("price", 0), precise)
    volume = row.get("volume", 0)
    print(f"[主力成交] {stock_code} {time_str} | 成交号 {row.get('trade_no')} | "
          f"成交价 {price:.{precise}f} 元 | 成交 {volume} 股 | 金额 {price * volume:.2f} 元")



def parse_fullqueue(stock_code, item):
    """仅统计本次消息中的变动事件。完整盘口需按第 4.4 节合并。"""
    for side, label in (("buy", "买盘"), ("sell", "卖盘")):
        levels = item.get(side, [])
        if not levels:
            continue
        events = cancelled = filled = 0
        for level in levels:
            for op in level.get("operations", []):
                events += 1
                if op.get("status") == 4:
                    cancelled += 1
                elif op.get("status") == 5:
                    filled += 1
        print(f"[队列] {stock_code} {label} 本次 {len(levels)} 档，"
              f"明细 {events} 笔，全撤 {cancelled} 笔，全成 {filled} 笔")


def on_message(ws, message):
    try:
        data = json.loads(message)
    except Exception as e:
        print("JSON 解析失败:", e)
        return

    # 遍历外层 list 项
    msg_list = data.get("list", [])
    for item in msg_list:
        action = item.get("action")
        msg_type = item.get("type")
        code = item.get("symbol") or item.get("code")

        # 系统控制或通知消息
        if action == "system" or msg_type == "system":
            print(f"[系统提示] {item.get('event', '')} {item.get('message')}")
            continue

        # 错误消息
        if action == "error" or msg_type == "error":
            print(f"[错误提醒] code={item.get('code')}, msg={item.get('message')}")
            continue

        # 价格精度属于当前消息项。仅在确认标的是沪深 A 股时才用 2 作为缺省值。
        precise = item.get("precise", 2)
        rows = item.get("rows", [])
        if msg_type == "entrust":
            # 1. 打印逐笔委托与撤单
            for r in rows:
                parse_entrust(code, r, precise)
            # 2. 若携带全日委托统计与撤单累计，打印撤单概况
            stats = item.get("statistics")
            if stats:
                bc_cnt = stats.get("buy_cancel_count", 0)
                sc_cnt = stats.get("sell_cancel_count", 0)
                bc_vol = stats.get("buy_cancel_volume", 0)
                sc_vol = stats.get("sell_cancel_volume", 0)
                print(f"[委托统计快照] 标的:{code} | 累计买撤:{bc_cnt}笔({bc_vol}股) | 累计卖撤:{sc_cnt}笔({sc_vol}股)")
        elif msg_type == "trade":
            for r in rows:
                parse_trade(code, r, precise)
        elif msg_type == "maintrade":
            for r in rows:
                parse_maintrade(code, r, precise)
        elif msg_type == "fullqueue":
            parse_fullqueue(code, item)
        elif msg_type == "orderstat":
            b_vol = item.get("buy_volume", 0)
            s_vol = item.get("sell_volume", 0)
            b_avg = price_yuan(item.get("buy_avg_price", 0), precise)
            s_avg = price_yuan(item.get("sell_avg_price", 0), precise)
            print(f"[委买委卖统计] {code} | 委买 {b_vol} 股 (均价 {b_avg:.{precise}f}) | "
                  f"委卖 {s_vol} 股 (均价 {s_avg:.{precise}f})")


def on_open(ws):
    print(">>> WebSocket 连接成功！准备下发订阅指令...")

    # 1. 订阅逐笔成交与撤单事件
    sub_trade = {
        "type": "trade",
        "code": TARGET_STOCK,
        "enable": 1,
        "num": 50
    }
    ws.send(json.dumps(sub_trade))

    # 2. 订阅逐笔委托（包含挂单与撤单明细）
    sub_entrust = {
        "type": "entrust",
        "code": TARGET_STOCK,
        "enable": 1,
        "num": 50
    }
    ws.send(json.dumps(sub_entrust))

    # 3. 订阅全息千档队列 (原生千档深度，亦可加 "limit": 50 按需限制最大档位数)
    sub_queue = {
        "type": "fullqueue",
        "code": TARGET_STOCK,
        "enable": 1
    }
    ws.send(json.dumps(sub_queue))

    # 4. 订阅委买委卖瞬时挂单统计
    sub_stat = {
        "type": "orderstat",
        "code": TARGET_STOCK,
        "enable": 1
    }
    ws.send(json.dumps(sub_stat))


def on_error(ws, error):
    print("WebSocket 异常:", error)


def on_close(ws, close_status_code, close_msg):
    print(f"WebSocket 已断开连接: {close_status_code} - {close_msg}")


if __name__ == "__main__":
    print(f"正在连接 D203 行情端点: {WS_URL} ...")
    ws_app = websocket.WebSocketApp(
        WS_URL,
        on_open=on_open,
        on_message=on_message,
        on_error=on_error,
        on_close=on_close
    )
    # 启动 WebSocket 接收循环
    ws_app.run_forever()
```
