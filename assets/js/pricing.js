(function () {
  'use strict';

  // 正式点数只在此处维护；未提供的数字保持 null，页面显示“待配置”。
  // 中文方法名与当前对外方法目录同步；价格仍只在本配置中维护。
  var SERVICE_PRICING = [
    {
      code: 'd1', title: '基础数据服务',
      core: '资讯快讯、主题资讯、全球指数、指数行情、股票行情、K线、板块轮动、龙虎榜、资金与复盘资料等基础数据',
      use: '适合做综合查询、资讯工具和基础数据接入',
      methods: [
        "按ID获取列表", "获取列表", "个股资讯", "板块资讯", "主题状态", "全球通用", "全部全球指数", "外围变动",
        "全球指数搜索列表", "历史排行W8", "板块信息", "北向资金列表B", "南向资金列表", "历史打板列表", "历史涨幅明细", "变更统计",
        "大盘复盘", "市场容量", "急速回撤", "权重表现", "涨停表现", "获取数量", "雷达", "异动板块核心",
        "异动龙虎大单", "情绪面买卖力度", "情绪面买卖力度", "情绪面快线先行", "涨跌停统计", "涨跌停统计", "情绪数量统计", "资金日期",
        "资金明细", "文章标题", "新版列表", "游资动向列表", "获取信息", "今日指数K线", "指数K线", "父板块代码",
        "指数分时增量", "指数量额增量", "个股排行榜标签", "子板块信息", "实时排行", "实时排行", "板块信息全景", "板块轮动配置",
        "指数列表", "实时排行W8", "直播内容", "获取点位", "板块分时直播", "板块信息", "个股排行", "北向资金总计",
        "北向资金趋势", "板块排行", "沪深港通K线板块", "沪深港通K线板块", "获取指数", "现货分组", "全部现货", "现货分组",
        "现货列表", "现货文章", "全球日K线", "全球日K线", "指数实时", "指数趋势窄幅", "个股历史分时", "指数趋势",
        "指数趋势窄幅", "涨停基因", "盘口委托明细", "个股所属板块", "近十日换手概况", "权重表现列表", "模块多功能", "雷达",
        "机构K线", "机构列表V2", "机构日列表", "沪深港通资金", "股票列表", "获取南向资金", "营业部列表", "顶部标题",
        "榜单更新列表", "北交所榜单配置", "获取状态", "个股F10概况", "个股分红", "个股大事提醒", "个股公告列表", "个股定期报告列表",
        "机构调研纪要列表", "调研纪要导出", "机构持仓披露日期", "个股机构持仓", "持股基金明细", "个股龙虎榜概况", "个股龙虎K线", "游资博弈趋势",
        "个股评论列表", "个股消息栏聚合", "节假日交易日历"
      ],
      prices: { day: { original: 6, current: 3 }, month: { original: 98, current: 49 }, year: { original: 798, current: 399 }, lifetime: { original: 1998, current: 999 } }
    },
    {
      code: 'd2', title: '数据筛选服务',
      core: '涨停/炸板/跌停股池、龙虎榜、行业/概念/个股资金流、申购解禁、分红业绩、持仓、估值、公告等选股数据',
      use: '适合做选股、监控、策略筛选和数据看板',
      methods: [
        "涨停/炸板/跌停池_可查近一月", "涨停/炸板/跌停池_可查近一年", "股池日期列表", "服务器时间", "龙虎榜每日详情", "龙虎榜机构席位追踪", "龙虎榜营业部排行", "行业资金流向排行",
        "概念板块资金流向排行", "个股资金流向排行", "大宗交易每日数据", "新股申购日历与中签", "限售解禁一览", "分红送转方案", "业绩预告", "大股东高管持股变动",
        "沪深港通资金与持仓", "股票热度人气榜", "股东户数筹码变动", "融资融券多视图", "沪深港通多视图", "股权质押多视图", "主力持仓多视图", "估值分析多视图",
        "停复牌多视图", "公告查询", "分红送转多视图", "市场指标多视图", "新增数据视图", "个股诊断多视图", "期货持仓与成交多视图", "交易日序列",
        "研究内容详情", "主力建仓数据", "资料详情兼容通道", "期货最新交易日兼容通道", "交易日状态", "年度报告日期兼容通道", "板块估值与股息率", "热门主题与关联证券",
        "市场涨跌家数统计", "龙虎榜市场摘要", "市场指标热门主题", "市场指标日期状态", "沪深港通额度概览", "暗盘资金榜", "涨停专题多视图", "行情与历史序列",
        "证券名称与代码搜索", "市场总览与宽度统计", "证券搜索建议", "沪深港通页面数据", "股权质押页面数据", "研究报告列表", "公告与正文内容", "个股资料与基本面",
        "白名单报表 POST"
      ],
      prices: { day: { original: 16, current: 8 }, month: { original: 198, current: 99 }, year: { original: 1798, current: 899 }, lifetime: { original: 3998, current: 1999 } }
    },
    {
      code: 'd3', title: '历史数据服务',
      core: '历史分时、盘口变化、逐笔成交和复盘记录，支持按时间回看历史市场数据',
      use: '适合做复盘、回放、策略验证和离线研究',
      methods: ["历史复盘数据"],
      prices: { day: { original: 20, current: 10 }, month: { original: 258, current: 129 }, year: { original: 2198, current: 1099 }, lifetime: { original: 4998, current: 2499 } }
    },
    {
      code: 'd4', title: '数据浏览服务',
      core: '证券品种目录和 K 线数据，覆盖股票、指数、基金、债券、期权等品种的基础浏览需求',
      use: '适合做品种搜索、行情列表和基础图表',
      methods: ["证券品种列表", "K线"],
      prices: { day: { original: 10, current: 5 }, month: { original: 118, current: 59 }, year: { original: 998, current: 499 }, lifetime: { original: 2398, current: 1199 } }
    },
    {
      code: 'd101', title: '实时行情推送',
      core: '实时行情快照、按市场或品种全推和盘口异动，支持持续订阅',
      use: '适合做行情看板、实时监控和量化策略',
      methods: ["行情快照/市场全推", "盘口异动"],
      prices: { day: { original: 30, current: 15 }, month: { original: 398, current: 199 }, year: { original: 3398, current: 1699 }, lifetime: { original: 7998, current: 3999 } }
    },
    {
      code: 'd201', title: '深度行情推送',
      core: '委托、成交、全息队列、单个价位、买卖队列和千档行情实时订阅',
      use: '适合做实时策略、逐笔分析和深度盘口看板',
      methods: ["委托", "成交", "全息队列", "单个价位", "买卖队列", "千档行情"],
      prices: { day: { original: 60, current: 30 }, month: { original: 798, current: 399 }, year: { original: 6998, current: 3499 }, lifetime: { original: 15998, current: 7999 } }
    },
    {
      code: 'd202', title: '备用实时推送',
      core: '十档深度、千档行情、逐笔委托、成交还原、大单资金、排队情况和全市场一键快照',
      use: '适合做备用接入、竞价快照和批量数据采集',
      methods: ["十档深度", "千档行情", "逐笔委托", "成交还原", "大单资金", "排队情况", "全市场一键快照"],
      prices: { day: { original: 50, current: 25 }, month: { original: 658, current: 329 }, year: { original: 5598, current: 2799 }, lifetime: { original: 12998, current: 6499 } }
    },
    {
      code: 'd6', title: '行情总览服务',
      core: '个股/指数行情、K线、资金流、龙虎榜、板块、涨跌、公告、研报、融资融券和交易日历，统一 HTTP + WebSocket 接入',
      use: '适合做一站式行情应用、数据服务和多模块看板',
      methods: [
        "个股 K 线数据", "个股历史 K 线", "指数/个股技术分析", "龙虎榜趋势线", "龙虎榜席位销售排行", "龙虎榜个股资金排行", "个股历史净流入", "个股实时资金流快照",
        "指数分时资金流", "个股筹码分布", "北向活跃股票排行", "北向资金分时概况", "北向资金周期历史", "沪深港通净流入分时", "A 股大宗交易列表", "板块周期资金排行",
        "个股诊断热搜", "连续涨跌停股票", "市场情绪指标", "二次异动股票列表", "全市场涨跌分布", "涨跌停监控统计", "涨跌停趋势分时", "盘口抢筹排行",
        "涨停/跌停股票列表", "股票涨跌幅排行", "沪深京 A 股行情排行", "上市公司研报列表", "公告掘金筛选", "新股申购发行列表", "业绩公告列表", "业绩预告汇总",
        "热门股票搜索", "板块当前异动信号", "行业板块资金排行", "板块涨跌及龙头排行", "行业/概念板块涨跌排行", "个股异动监控", "沪深涨跌幅概览", "沪深主要指数行情",
        "沪深指数资金概览", "A 股基本面与盘口摘要", "港股映射沪深行情", "市场概览资金快照", "AH 股比价列表", "沪深股票行情排序", "交易日历", "板块实时行情列表",
        "风格板块列表", "融资融券汇总", "融资融券前五名", "融资融券差额曲线", "个股融资融券明细", "个股融资融券历史", "融资融券分时曲线", "个股复权基础信息"
      ],
      prices: { day: { original: 24, current: 12 }, month: { original: 318, current: 159 }, year: { original: 2798, current: 1399 }, lifetime: { original: 6598, current: 3299 } }
    }
  ];
  var PERIODS = [
    { key: 'day', label: '日' },
    { key: 'month', label: '月' },
    { key: 'year', label: '年' },
    { key: 'lifetime', label: '永久' }
  ];

  function $(id) { return document.getElementById(id); }
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function validPrice(value) { return typeof value === 'number' && isFinite(value) && value >= 0 ? value : null; }
  function priceAmount(value) {
    return value && typeof value === 'object' ? validPrice(value.current) : validPrice(value);
  }
  function priceMarkup(value) {
    var price = priceAmount(value);
    if (price === null) return '<span class="pricing-choice is-pending">待配置</span>';
    var original = value && typeof value === 'object' ? validPrice(value.original) : null;
    var originalMarkup = original !== null && original > price ? '<del class="pricing-original"><span class="pricing-original-label">原积分 </span>' + esc(original) + '点</del>' : '';
    return '<span class="pricing-choice">' + originalMarkup + '<span class="pricing-sale"><em class="pricing-sale-label">活动价</em><strong>' + esc(price) + '</strong><small>点</small></span></span>';
  }
  function renderTable() {
    var body = $('pricingTableBody');
    if (!body) return;
    body.innerHTML = SERVICE_PRICING.map(function (product) {
      var cells = PERIODS.map(function (period) { return '<td>' + priceMarkup(product.prices[period.key]) + '</td>'; }).join('');
      var methodCount = Array.isArray(product.methods) ? product.methods.length : 0;
      return '<tr><td><span class="pricing-code">' + esc(product.code) + '</span></td><td class="pricing-description"><span class="pricing-description-title">' + esc(product.title) + '</span><span class="pricing-description-separator"> · </span><span class="pricing-description-core"><b>功能：</b>' + esc(product.core) + '</span><span class="pricing-description-separator"> · </span><span class="pricing-description-use"><b>适合：</b>' + esc(product.use) + '</span><button type="button" class="pricing-method-button" data-method-code="' + esc(product.code) + '">全部中文方法 <span>' + methodCount + '项</span></button></td>' + cells + '</tr>';
    }).join('');
    body.querySelectorAll('[data-method-code]').forEach(function (button) {
      button.addEventListener('click', function () { openMethodList(button.getAttribute('data-method-code')); });
    });
  }
  function closeMethodList() {
    var layer = $('pricingMethodLayer');
    if (layer) layer.hidden = true;
  }
  function openMethodList(code) {
    var product = SERVICE_PRICING.find(function (item) { return item.code === code; });
    var layer = $('pricingMethodLayer');
    var title = $('pricingMethodTitle');
    var meta = $('pricingMethodMeta');
    var list = $('pricingMethodList');
    if (!product || !layer || !title || !meta || !list) return;
    var methods = Array.isArray(product.methods) ? product.methods : [];
    title.textContent = product.code + ' · ' + product.title;
    meta.textContent = '共 ' + methods.length + ' 项中文方法名 · 内容按当前方法目录展示';
    list.innerHTML = methods.length ? methods.map(function (method, index) {
      return '<span class="pricing-method-item"><b>' + (index + 1) + '.</b> ' + esc(method) + '</span>';
    }).join('') : '<span class="pricing-method-empty">暂未配置方法名</span>';
    layer.hidden = false;
    var close = layer.querySelector('.pricing-method-close');
    if (close) close.focus();
  }
  function bindMethodLayer() {
    var layer = $('pricingMethodLayer');
    if (!layer || layer.dataset.bound) return;
    layer.dataset.bound = 'true';
    layer.querySelectorAll('[data-method-close]').forEach(function (element) {
      element.addEventListener('click', closeMethodList);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && layer && !layer.hidden) closeMethodList();
    });
  }
  renderTable();
  bindMethodLayer();
}());
