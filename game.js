"use strict";

const MAX_WEEKS = 16;
const STORAGE_KEY = "mirror_city_meta_v1";
const DAILY_PREFIX = "镜城周议程";

const METRIC_LABELS = {
  livelihood: "民生",
  order: "秩序",
  innovation: "创新",
  trust: "信任",
  agency: "自主",
  budget: "财政",
};

const START_METRICS = {
  livelihood: 52,
  order: 52,
  innovation: 50,
  trust: 51,
  agency: 49,
  budget: 58,
};

const TRENDS = [
  {
    name: "边缘设备降价潮",
    line: "中小企业加速引入轻量智体工具，创新热度上升。",
    effects: { innovation: 3, budget: 1, order: -1 },
  },
  {
    name: "合成内容泛滥周",
    line: "虚假短讯增多，市民辨识成本上升。",
    effects: { trust: -3, order: -1 },
  },
  {
    name: "志愿协作季",
    line: "社区自组织项目活跃，公共参与度提升。",
    effects: { agency: 2, trust: 2 },
  },
  {
    name: "算力限电预警",
    line: "区域电网紧张，系统算力配额被临时压缩。",
    effects: { innovation: -2, budget: -1, order: 1 },
  },
  {
    name: "开放协议周",
    line: "多方共享标准落地，技术互通成本下降。",
    effects: { innovation: 2, trust: 1, agency: 1 },
  },
  {
    name: "就业情绪波动",
    line: "岗位替代讨论升温，居民焦虑指数上涨。",
    effects: { livelihood: -2, trust: -1 },
  },
  {
    name: "本地制造回暖",
    line: "人机协同工坊订单增长，基层经济回稳。",
    effects: { livelihood: 2, budget: 2 },
  },
  {
    name: "治理问责窗口",
    line: "公众更关注算法透明度和责任归属。",
    effects: { trust: 2, order: -1, agency: 1 },
  },
];

const LEGACY_PERKS = [
  {
    id: "civic-fund",
    name: "社区共助基金",
    note: "开局获得财政缓冲。",
    effects: { budget: 6, trust: 2 },
  },
  {
    id: "audit-playbook",
    name: "审计预案库",
    note: "秩序与信任初始更稳。",
    effects: { order: 4, trust: 3 },
  },
  {
    id: "open-workbench",
    name: "开放工坊",
    note: "创新能力起步更高。",
    effects: { innovation: 5, agency: 2, budget: -2 },
  },
  {
    id: "mental-support",
    name: "心理支持网络",
    note: "民生与自主提升。",
    effects: { livelihood: 4, agency: 3 },
  },
];

const EVENT_POOL = [
  {
    id: "job-shift-wave",
    weekMin: 1,
    weekMax: 4,
    title: "岗位迁徙潮",
    body: "镜城装配区大量重复工位被流程智体接管，一周内登记转岗人数暴增。",
    options: [
      {
        title: "发放全民转岗券",
        detail: "短期财政压力上升，但缓冲失业冲击。",
        effects: { budget: -8, livelihood: 7, trust: 4, agency: 2 },
        flags: ["reskill"],
      },
      {
        title: "让平台自调岗位",
        detail: "财政负担小，可能引发民间不满。",
        effects: { budget: 2, innovation: 4, livelihood: -5, trust: -4 },
        flags: ["market-first"],
      },
      {
        title: "冻结自动化扩张四周",
        detail: "稳住就业情绪，但创新速度放缓。",
        effects: { livelihood: 4, order: 2, innovation: -5, budget: -3 },
        flags: ["strict-control"],
      },
    ],
  },
  {
    id: "night-school-reopen",
    weekMin: 1,
    weekMax: 6,
    title: "夜校再点灯",
    body: "多所社区夜校提出开设人机协作课程，但师资和经费都不足。",
    options: [
      {
        title: "政府与工坊共建师训",
        detail: "中等投入，稳定提升长期能力。",
        effects: { budget: -5, innovation: 3, livelihood: 3, agency: 2 },
        flags: ["reskill"],
      },
      {
        title: "完全线上自学计划",
        detail: "成本低但完成率不稳定。",
        effects: { budget: 2, innovation: 2, trust: -2, agency: 1 },
      },
      {
        title: "只补贴失业家庭",
        detail: "针对性强，但公平争议增大。",
        effects: { livelihood: 4, budget: -3, trust: -1, order: 1 },
      },
    ],
  },
  {
    id: "delivery-mesh",
    weekMin: 2,
    weekMax: 8,
    title: "自治配送冲突",
    body: "自治配送网在旧街区频繁与行人争道，投诉激增。",
    options: [
      {
        title: "划设慢行共享带",
        detail: "改造成本较高，但冲突可控。",
        effects: { budget: -6, order: 4, trust: 2, innovation: 1 },
      },
      {
        title: "临时禁入核心商圈",
        detail: "秩序改善明显，但商户效率下降。",
        effects: { order: 5, innovation: -3, livelihood: -1, trust: 1 },
        flags: ["strict-control"],
      },
      {
        title: "放开并要求自担保险",
        detail: "效率继续提升，事故风险转嫁给个人。",
        effects: { innovation: 4, budget: 2, trust: -3, livelihood: -2 },
        flags: ["market-first"],
      },
    ],
  },
  {
    id: "learning-companion",
    weekMin: 2,
    weekMax: 7,
    title: "学习伴读争议",
    body: "学校尝试引入合成伴读系统，家长担心孩子过度依赖。",
    options: [
      {
        title: "教师+AI双导师制度",
        detail: "投入增加，但兼顾效率和人际成长。",
        effects: { budget: -5, innovation: 3, trust: 3, agency: 1 },
        flags: ["human-review"],
      },
      {
        title: "全面数字陪学",
        detail: "成绩提升快，家校信任下滑。",
        effects: { innovation: 5, budget: 1, trust: -4, agency: -2 },
      },
      {
        title: "维持传统课堂",
        detail: "短期稳定，长期竞争力受限。",
        effects: { trust: 2, order: 1, innovation: -4, livelihood: 1 },
      },
    ],
  },
  {
    id: "carebot-in-home",
    weekMin: 3,
    weekMax: 9,
    title: "居家照护升级",
    body: "社区提出为高龄家庭部署照护智体，隐私与情感替代问题被热议。",
    options: [
      {
        title: "签署知情同意后推广",
        detail: "推进稳健，成本可控。",
        effects: { livelihood: 4, trust: 2, budget: -4, agency: 1 },
        flags: ["community-ai"],
      },
      {
        title: "快速普及，先用后改",
        detail: "覆盖率高，舆论风险大。",
        effects: { livelihood: 5, innovation: 2, trust: -3, budget: -2 },
      },
      {
        title: "仅试点，不全面落地",
        detail: "风险低但改善有限。",
        effects: { trust: 1, order: 1, livelihood: 1, innovation: -1 },
      },
    ],
  },
  {
    id: "city-assistant-overload",
    weekMin: 3,
    weekMax: 10,
    title: "政务助手宕机",
    body: "市民政务助手在高峰时段连续答非所问，窗口服务被挤爆。",
    options: [
      {
        title: "启动人工兜底班次",
        detail: "服务恢复快，但财政承压。",
        effects: { order: 4, trust: 4, budget: -6, livelihood: 1 },
        flags: ["human-review"],
      },
      {
        title: "限流+等待补丁",
        detail: "成本可控，满意度下降。",
        effects: { budget: 2, order: -2, trust: -3, innovation: 1 },
      },
      {
        title: "开放错误样本公示",
        detail: "短期争议，长期信任改善。",
        effects: { trust: 5, agency: 2, order: -1, budget: -2 },
        flags: ["open-data"],
      },
    ],
  },
  {
    id: "deep-rumor-night",
    weekMin: 4,
    weekMax: 12,
    title: "深伪传闻夜",
    body: "一段伪造视频在社区群疯传，街区出现抢购与恐慌。",
    options: [
      {
        title: "启动溯源与辟谣联动",
        detail: "需要跨部门协作，恢复信任较快。",
        effects: { order: 3, trust: 4, budget: -4, agency: 1 },
      },
      {
        title: "封禁多个频道",
        detail: "骚动降温，但言论压抑感上升。",
        effects: { order: 5, trust: -2, agency: -3 },
        flags: ["strict-control"],
      },
      {
        title: "放任讨论自净",
        detail: "成本低但风险高。",
        effects: { budget: 2, trust: -4, order: -4, agency: 1 },
      },
    ],
  },
  {
    id: "creative-rights",
    weekMin: 4,
    weekMax: 11,
    title: "创作归属纠纷",
    body: "本地创作者联盟抗议合成内容挤占市场，要求明确收益分配。",
    options: [
      {
        title: "建立二次创作分账池",
        detail: "财政有压力，但文化生态更稳。",
        effects: { trust: 4, livelihood: 2, budget: -5, innovation: 1 },
        flags: ["royalty-pool"],
      },
      {
        title: "维持现有平台规则",
        detail: "创新提速，创作者流失。",
        effects: { innovation: 4, budget: 2, trust: -3, agency: -1 },
        flags: ["market-first"],
      },
      {
        title: "全面限制合成内容商用",
        detail: "保护传统岗位，经济活力受损。",
        effects: { livelihood: 3, order: 2, innovation: -5, budget: -2 },
      },
    ],
  },
  {
    id: "compute-grid",
    weekMin: 5,
    weekMax: 13,
    title: "算力电网吃紧",
    body: "公共服务系统与商业应用争夺算力配额，关键基础设施接近上限。",
    options: [
      {
        title: "公共服务优先配额",
        detail: "民生稳定，创新受限。",
        effects: { livelihood: 3, order: 2, innovation: -3, trust: 1 },
      },
      {
        title: "市场竞价分配",
        detail: "效率更高，弱势群体可得性下降。",
        effects: { innovation: 4, budget: 3, livelihood: -3, trust: -2 },
      },
      {
        title: "启用社区微算力站",
        detail: "建设周期长，但自主性提升。",
        effects: { budget: -5, agency: 4, innovation: 2, trust: 1 },
      },
    ],
  },
  {
    id: "freelance-rate-drop",
    weekMin: 5,
    weekMax: 12,
    title: "零工费率下坠",
    body: "任务平台单价持续下滑，接单者普遍工作时长增加却收入下降。",
    options: [
      {
        title: "设定最低任务保障价",
        detail: "缓冲收入冲击，平台增长放缓。",
        effects: { livelihood: 5, trust: 2, innovation: -2, budget: -2 },
        flags: ["freelance-support"],
      },
      {
        title: "鼓励公会联合议价",
        detail: "自主性提高，短期秩序波动。",
        effects: { agency: 4, trust: 2, order: -1, livelihood: 2 },
      },
      {
        title: "保持完全自由定价",
        detail: "平台活跃，但贫富分化扩大。",
        effects: { innovation: 3, budget: 2, livelihood: -4, trust: -3 },
        flags: ["market-first"],
      },
    ],
  },
  {
    id: "health-memory-cloud",
    weekMin: 6,
    weekMax: 14,
    title: "记忆云治疗申请",
    body: "新型心理疗程可通过合成回忆重塑创伤反应，伦理争议升温。",
    options: [
      {
        title: "建立伦理审查后开放",
        detail: "推进稳健，审批成本增加。",
        effects: { trust: 3, livelihood: 3, budget: -3, innovation: 1 },
        flags: ["human-review"],
      },
      {
        title: "全面商业放开",
        detail: "产业增长快，社会争议加剧。",
        effects: { innovation: 4, budget: 2, trust: -3, agency: -1 },
      },
      {
        title: "暂缓应用",
        detail: "风险降低，患者等待增加。",
        effects: { order: 2, trust: 1, livelihood: -2, innovation: -2 },
      },
    ],
  },
  {
    id: "water-grid-opt",
    weekMin: 6,
    weekMax: 15,
    title: "水务优化争论",
    body: "水务智体建议动态调价以节能，普通家庭担忧负担上升。",
    options: [
      {
        title: "分档补贴+动态调价",
        detail: "平衡效率与公平。",
        effects: { budget: -3, order: 2, livelihood: 2, innovation: 2 },
      },
      {
        title: "统一低价保民生",
        detail: "短期好评，财政压力变大。",
        effects: { livelihood: 4, trust: 2, budget: -6, innovation: -1 },
      },
      {
        title: "直接按算法推荐执行",
        detail: "效率高，但解释成本巨大。",
        effects: { innovation: 3, budget: 2, trust: -3, agency: -2 },
      },
    ],
  },
  {
    id: "youth-apprentice",
    weekMin: 7,
    weekMax: 13,
    title: "青年实习断档",
    body: "初级岗位被自动化后，毕业生缺少积累经验的入口。",
    options: [
      {
        title: "公共项目设置人机学徒位",
        detail: "培养人才但投入较大。",
        effects: { livelihood: 3, agency: 3, innovation: 2, budget: -5 },
        flags: ["reskill"],
      },
      {
        title: "企业自愿开放学徒名额",
        detail: "财政友好，但覆盖有限。",
        effects: { budget: 1, innovation: 2, livelihood: 1, trust: -1 },
      },
      {
        title: "发放短期补贴代替实习",
        detail: "缓解眼前压力，长期能力提升有限。",
        effects: { livelihood: 2, budget: -3, innovation: -1, agency: -1 },
      },
    ],
  },
  {
    id: "jury-demand",
    weekMin: 7,
    weekMax: 15,
    title: "公民评审提案",
    body: "多个社区要求对关键算法建立公开评审机制。",
    options: [
      {
        title: "设立随机公民评审团",
        detail: "透明度上升，决策节奏放缓。",
        effects: { trust: 5, agency: 4, order: -1, budget: -2 },
        flags: ["open-data"],
      },
      {
        title: "交由专家委员会闭门审查",
        detail: "效率高，但公众参与感低。",
        effects: { order: 2, innovation: 1, trust: -2, agency: -2 },
      },
      {
        title: "先试点，再决定是否推广",
        detail: "风险中等，争议可控。",
        effects: { trust: 2, order: 1, budget: -1, agency: 1 },
      },
    ],
  },
  {
    id: "robot-tax",
    weekMin: 8,
    weekMax: 16,
    title: "智体分红法案",
    body: "议会提议对高收益自动化流程征收分红，用于再培训和社会保障。",
    options: [
      {
        title: "通过并设再就业基金",
        detail: "民生改善，创新资本趋谨慎。",
        effects: { livelihood: 5, trust: 3, innovation: -2, budget: 2 },
        flags: ["dividend"],
      },
      {
        title: "暂缓，先观察季度数据",
        detail: "短期稳定，问题延后。",
        effects: { order: 1, innovation: 1, trust: -1 },
      },
      {
        title: "否决，维持低税环境",
        detail: "吸引投资，但分配矛盾扩大。",
        effects: { innovation: 4, budget: 3, livelihood: -3, trust: -3 },
        flags: ["market-first"],
      },
    ],
  },
  {
    id: "human-zone",
    weekMin: 9,
    weekMax: 16,
    title: "纯人工街区诉求",
    body: "部分手作街区希望设立“纯人工服务时段”，保护传统体验与就业。",
    options: [
      {
        title: "划定夜间人工时段",
        detail: "文化活力上升，效率下降。",
        effects: { agency: 3, livelihood: 2, innovation: -2, budget: -1 },
      },
      {
        title: "不设限，由市场选择",
        detail: "效率优先，传统行业承压。",
        effects: { innovation: 3, budget: 1, livelihood: -2, trust: -1 },
      },
      {
        title: "设专项补贴支持手作业",
        detail: "岗位稳定，财政压力上升。",
        effects: { livelihood: 3, trust: 2, budget: -4, innovation: -1 },
      },
    ],
  },
  {
    id: "insurance-score",
    weekMin: 9,
    weekMax: 16,
    title: "风险定价争议",
    body: "保险系统按行为画像实时定价，低收入群体保费快速上涨。",
    options: [
      {
        title: "强制解释+申诉机制",
        detail: "公平性提升，平台成本上升。",
        effects: { trust: 4, order: 2, budget: -2, innovation: -1 },
        flags: ["human-review"],
      },
      {
        title: "补贴高风险群体保费",
        detail: "民生稳定，但财政压力较高。",
        effects: { livelihood: 4, trust: 2, budget: -5 },
      },
      {
        title: "完全放开动态定价",
        detail: "效率上升，社会分层扩大。",
        effects: { innovation: 3, budget: 2, trust: -4, livelihood: -3 },
      },
    ],
  },
  {
    id: "civic-data-coop",
    weekMin: 5,
    weekMax: 16,
    requires: ["open-data"],
    title: "市民数据合作社",
    body: "市民提出成立数据合作社，要求平台按用途分红并接受社区审计。",
    options: [
      {
        title: "支持并提供法务模板",
        detail: "自主权提升，执行复杂。",
        effects: { agency: 5, trust: 3, innovation: 1, budget: -2 },
      },
      {
        title: "只允许行业试点",
        detail: "节奏可控，群众期待下降。",
        effects: { order: 2, innovation: 1, trust: -1, agency: 1 },
      },
      {
        title: "不予支持",
        detail: "短期省成本，舆论转冷。",
        effects: { budget: 2, trust: -4, agency: -3, innovation: 1 },
      },
    ],
  },
  {
    id: "oversight-fatigue",
    weekMin: 10,
    weekMax: 16,
    requires: ["strict-control"],
    title: "监管疲劳",
    body: "连续高压管控后，基层执行团队出现效率下降和抵触情绪。",
    options: [
      {
        title: "放宽低风险场景限制",
        detail: "缓解疲劳，部分风险回升。",
        effects: { order: -1, trust: 2, innovation: 2, agency: 2 },
      },
      {
        title: "补充审计人手并维持强控",
        detail: "秩序稳定，但成本高。",
        effects: { order: 3, trust: -1, budget: -5, agency: -2 },
      },
      {
        title: "引入社区共治替代纯管控",
        detail: "治理更柔性，需要磨合时间。",
        effects: { trust: 3, agency: 3, order: -1, budget: -2 },
      },
    ],
  },
  {
    id: "dividend-debate",
    weekMin: 11,
    weekMax: 16,
    requires: ["dividend"],
    title: "分红资金分配争论",
    body: "智体分红基金到账后，出现“投向培训”与“直接补贴”两派争论。",
    options: [
      {
        title: "六成培训四成现金",
        detail: "兼顾短期与长期目标。",
        effects: { livelihood: 3, innovation: 2, trust: 2, budget: -1 },
      },
      {
        title: "全部直接现金补贴",
        detail: "即时满意度高，能力建设不足。",
        effects: { livelihood: 5, trust: 2, innovation: -2, agency: -1 },
      },
      {
        title: "全部投入高端训练营",
        detail: "创新潜力高，但短期民生承压。",
        effects: { innovation: 5, agency: 1, livelihood: -2, trust: -2 },
      },
    ],
  },
  {
    id: "prompt-black-market",
    weekMin: 8,
    weekMax: 16,
    title: "影子提示词市场",
    body: "地下市场售卖绕过审查的高危提示模板，造成多起欺诈事件。",
    options: [
      {
        title: "联合打击+公开教育",
        detail: "秩序与信任改善，成本可观。",
        effects: { order: 4, trust: 3, budget: -4, agency: 1 },
      },
      {
        title: "只封堵交易通道",
        detail: "见效快但容易反复。",
        effects: { order: 3, trust: -1, innovation: -1 },
      },
      {
        title: "放开部分合法沙盒",
        detail: "减少灰产利润，风险管理更复杂。",
        effects: { innovation: 2, agency: 2, order: -2, trust: 1 },
      },
    ],
  },
  {
    id: "rural-link",
    weekMin: 10,
    weekMax: 16,
    title: "远郊联动计划",
    body: "远郊乡镇请求接入镜城协同平台，担心“只接任务不接权益”。",
    options: [
      {
        title: "共建分布式合作节点",
        detail: "公平提升，建设周期较长。",
        effects: { agency: 4, trust: 3, innovation: 1, budget: -4 },
      },
      {
        title: "仅开放任务端口",
        detail: "短期效率高，长期矛盾积累。",
        effects: { innovation: 3, budget: 2, trust: -3, livelihood: -2 },
      },
      {
        title: "先做半年试点",
        detail: "节奏稳，成效中等。",
        effects: { order: 2, trust: 1, budget: -1, innovation: 1 },
      },
    ],
  },
  {
    id: "festival-commons",
    weekMin: 11,
    weekMax: 16,
    title: "城市共创节",
    body: "多个社区提议举办人机共创节，展示协作成果并讨论伦理边界。",
    options: [
      {
        title: "办成全城开放活动",
        detail: "凝聚力提升，组织成本不低。",
        effects: { trust: 4, agency: 3, innovation: 2, budget: -4 },
      },
      {
        title: "缩小为行业论坛",
        detail: "效率高，公众参与有限。",
        effects: { innovation: 2, order: 1, trust: -1, budget: -1 },
      },
      {
        title: "取消，资源投向基础设施",
        detail: "财政更稳，但社会情绪偏冷。",
        effects: { budget: 3, trust: -2, agency: -1, order: 1 },
      },
    ],
  },
  {
    id: "mentor-fatigue",
    weekMin: 12,
    weekMax: 16,
    requires: ["reskill"],
    title: "转岗导师过载",
    body: "转岗项目扩容后，导师资源紧缺，课程质量明显下滑。",
    options: [
      {
        title: "引入行业志愿导师",
        detail: "覆盖增加，管理更复杂。",
        effects: { livelihood: 2, agency: 2, trust: 2, order: -1 },
      },
      {
        title: "缩班提质，淘汰低完成率课程",
        detail: "质量回升，但覆盖下降。",
        effects: { innovation: 2, order: 2, livelihood: -2, trust: 1 },
      },
      {
        title: "追加预算扩招导师",
        detail: "成效显著，财政吃紧。",
        effects: { livelihood: 3, innovation: 2, budget: -6, trust: 1 },
      },
    ],
  },
];

const ENDINGS = {
  "civic-symbiosis": {
    name: "共生晴空",
    flavor:
      "你在效率与公平之间找到动态平衡。人机协作成为主流，社会保持开放与温度。",
    advice: "启示：持续学习 + 参与公共讨论，能显著提升个人与社区韧性。",
  },
  "steel-efficiency": {
    name: "高效围城",
    flavor:
      "城市效率冲上高点，但多数人逐渐失去选择空间。系统稳定，却缺少信任。",
    advice: "启示：AGI时代要主动争取解释权和申诉权，而不是只追求快。",
  },
  "welfare-strain": {
    name: "温室财政",
    flavor:
      "你保住了基本民生，但长期创新动力不足，财政压力开始挤压未来选择。",
    advice: "启示：安全网必须和能力建设同时推进，避免长期依赖。",
  },
  "shadow-monopoly": {
    name: "黑箱繁荣",
    flavor:
      "创新与资本迅猛增长，但规则透明度不足，社会信任持续下坠。",
    advice: "启示：面对强工具，审计机制和信息核验能力同样关键。",
  },
  "civic-revival": {
    name: "手艺回潮",
    flavor:
      "你让城市形成了多样的人机分工，传统技能与新工具并存，社区活力回升。",
    advice: "启示：打造“不可替代的复合能力”比押注单一岗位更稳。",
  },
  "stratified-order": {
    name: "有序分层",
    flavor:
      "秩序保持良好，但机会开始向少数群体聚集，隐性断层正在扩大。",
    advice: "启示：提前关注技能差距和资源鸿沟，越早补越便宜。",
  },
  "trust-crash": {
    name: "信任雪崩",
    flavor:
      "虚假信息与不透明决策叠加，市民对系统失去信心，协作基础被打穿。",
    advice: "启示：信息免疫力是未来公民核心能力，慢一点核验比快转发更重要。",
  },
  "livelihood-crisis": {
    name: "民生断流",
    flavor:
      "岗位转型节奏失衡，家庭安全垫被快速消耗，社会焦虑触发连锁反应。",
    advice: "启示：个人应尽早建立技能第二曲线和3-6个月现金缓冲。",
  },
  "order-break": {
    name: "系统失序",
    flavor:
      "治理节奏被连续冲击打乱，关键服务响应失败，城市被迫进入紧急状态。",
    advice: "启示：再先进的系统也需要人工兜底和应急预案。",
  },
  "budget-freeze": {
    name: "财政冻结",
    flavor:
      "你在多重危机中透支了预算，公共服务被迫缩减，长期修复成本飙升。",
    advice: "启示：技术投资要有现金流边界，避免把未来抵押给当下。",
  },
  "transition-fog": {
    name: "过渡迷航",
    flavor:
      "城市勉强完成转型，却缺少清晰方向。没有崩盘，但也没形成共识。",
    advice: "启示：比“完美答案”更重要的是持续迭代和公开反馈。",
  },
  "balanced-leap": {
    name: "跃迁协定",
    flavor:
      "你构建出可信的协作制度，创新、民生、秩序和自主都保持在高位。",
    advice: "启示：AGI时代最强护城河是“学习能力 + 组织协作 + 责任机制”。",
  },
};

const DOM = {
  screens: {
    home: document.querySelector("#screen-home"),
    game: document.querySelector("#screen-game"),
    result: document.querySelector("#screen-result"),
  },
  homeEnding: document.querySelector("#meta-endings"),
  homeBestScore: document.querySelector("#meta-best-score"),
  homeRuns: document.querySelector("#meta-runs"),
  homeDailySeed: document.querySelector("#meta-daily-seed"),
  weekNow: document.querySelector("#week-now"),
  weekTotal: document.querySelector("#week-total"),
  weekProgress: document.querySelector("#week-progress"),
  seedText: document.querySelector("#seed-text"),
  trendLine: document.querySelector("#trend-line"),
  eventTitle: document.querySelector("#event-title"),
  eventBody: document.querySelector("#event-body"),
  optionsWrap: document.querySelector("#options-wrap"),
  newsLine: document.querySelector("#news-line"),
  meter: {
    livelihood: document.querySelector("#meter-livelihood"),
    order: document.querySelector("#meter-order"),
    innovation: document.querySelector("#meter-innovation"),
    trust: document.querySelector("#meter-trust"),
    agency: document.querySelector("#meter-agency"),
    budget: document.querySelector("#meter-budget"),
  },
  values: {
    livelihood: document.querySelector("#value-livelihood"),
    order: document.querySelector("#value-order"),
    innovation: document.querySelector("#value-innovation"),
    trust: document.querySelector("#value-trust"),
    agency: document.querySelector("#value-agency"),
    budget: document.querySelector("#value-budget"),
  },
  endingTitle: document.querySelector("#ending-title"),
  endingFlavor: document.querySelector("#ending-flavor"),
  resultScore: document.querySelector("#result-score"),
  resultWeeks: document.querySelector("#result-weeks"),
  resultEndings: document.querySelector("#result-endings"),
  resultSeed: document.querySelector("#result-seed"),
  toast: document.querySelector("#toast"),
  btnNew: document.querySelector("#btn-new-run"),
  btnDaily: document.querySelector("#btn-daily-run"),
  btnRestart: document.querySelector("#btn-restart"),
  btnShare: document.querySelector("#btn-share"),
  btnCopyLink: document.querySelector("#btn-copy-link"),
  btnBackHome: document.querySelector("#btn-back-home"),
};

let gameState = null;
let finalResult = null;
let toastTimer = null;
let meta = loadMeta();

function createRng(seed) {
  let t = seed >>> 0;
  return function rng() {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function loadMeta() {
  const fallback = { runs: 0, bestScore: 0, endings: {} };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      runs: Number.isFinite(parsed.runs) ? parsed.runs : 0,
      bestScore: Number.isFinite(parsed.bestScore) ? parsed.bestScore : 0,
      endings: parsed.endings && typeof parsed.endings === "object" ? parsed.endings : {},
    };
  } catch (_) {
    return fallback;
  }
}

function saveMeta() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(meta));
}

function localDateSeed() {
  const now = new Date();
  return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
}

function randomSeed() {
  if (window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return (arr[0] % 900000000) + 100000000;
  }
  return Math.floor(Math.random() * 900000000) + 100000000;
}

function switchScreen(name) {
  Object.entries(DOM.screens).forEach(([key, node]) => {
    node.classList.toggle("active", key === name);
  });
}

function showToast(text) {
  DOM.toast.textContent = text;
  DOM.toast.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => DOM.toast.classList.remove("show"), 1600);
}

function updateHomeMeta() {
  const endingsCount = Object.keys(meta.endings).length;
  DOM.homeEnding.textContent = `${endingsCount}/12`;
  DOM.homeBestScore.textContent = String(meta.bestScore);
  DOM.homeRuns.textContent = String(meta.runs);
  DOM.homeDailySeed.textContent = String(localDateSeed());
}

function applyEffects(effects) {
  Object.entries(effects).forEach(([key, delta]) => {
    if (!(key in gameState.metrics)) return;
    gameState.metrics[key] = clamp(gameState.metrics[key] + delta);
  });
}

function chooseLegacyPerk(rng) {
  const unlocked = Object.keys(meta.endings).length;
  if (unlocked < 2) return null;
  const perk = LEGACY_PERKS[Math.floor(rng() * LEGACY_PERKS.length)];
  return perk || null;
}

function eventAvailable(event, week, used, flags) {
  if (event.weekMin && week < event.weekMin) return false;
  if (event.weekMax && week > event.weekMax) return false;
  if (used.has(event.id)) return false;
  if (event.requires && !event.requires.every((flag) => flags.has(flag))) return false;
  if (event.excludes && event.excludes.some((flag) => flags.has(flag))) return false;
  return true;
}

function chooseEvent() {
  let candidates = EVENT_POOL.filter((event) =>
    eventAvailable(event, gameState.week, gameState.usedEvents, gameState.flags),
  );

  if (candidates.length === 0) {
    candidates = EVENT_POOL.filter((event) => {
      if (event.weekMin && gameState.week < event.weekMin) return false;
      if (event.weekMax && gameState.week > event.weekMax) return false;
      if (event.requires && !event.requires.every((flag) => gameState.flags.has(flag))) {
        return false;
      }
      return true;
    });
  }

  if (candidates.length === 0) return null;
  const picked = candidates[Math.floor(gameState.rng() * candidates.length)];
  gameState.usedEvents.add(picked.id);
  return picked;
}

function effectText(effects) {
  const chunks = [];
  Object.keys(METRIC_LABELS).forEach((key) => {
    const delta = effects[key] || 0;
    if (!delta) return;
    const sign = delta > 0 ? "+" : "";
    chunks.push(`${METRIC_LABELS[key]}${sign}${delta}`);
  });
  return chunks.join(" / ");
}

function renderMeters() {
  Object.keys(gameState.metrics).forEach((key) => {
    const value = Math.round(gameState.metrics[key]);
    DOM.values[key].textContent = String(value);
    DOM.meter[key].style.width = `${value}%`;

    if (value < 30) {
      DOM.meter[key].style.background = "linear-gradient(90deg, #ff6b6b, #ff4d6d)";
    } else if (value < 60) {
      DOM.meter[key].style.background = "linear-gradient(90deg, #ffd166, #ff9f1c)";
    } else {
      DOM.meter[key].style.background = "linear-gradient(90deg, #9be15d, #00e3ae)";
    }
  });
}

function generateNewsLine(trend) {
  const entries = Object.entries(gameState.metrics).sort((a, b) => b[1] - a[1]);
  const [topKey, topVal] = entries[0];
  const [lowKey, lowVal] = entries[entries.length - 1];
  if (lowVal < 28) {
    return `警报：${METRIC_LABELS[lowKey]}已降至${Math.round(lowVal)}，公众焦虑正在扩散。`;
  }
  if (topVal > 78) {
    return `观察：${METRIC_LABELS[topKey]}表现突出，但仍需防止单指标过热。`;
  }
  return `简报：${trend.line}`;
}

function crisisReason() {
  const m = gameState.metrics;
  if (m.livelihood <= 8) return "livelihood";
  if (m.order <= 8) return "order";
  if (m.trust <= 8) return "trust";
  if (m.budget <= 6 && m.livelihood < 45) return "budget";
  return null;
}

function statVariance(stats) {
  const values = Object.values(stats);
  const max = Math.max(...values);
  const min = Math.min(...values);
  return max - min;
}

function computeScore() {
  const m = gameState.metrics;
  const stability = (m.livelihood + m.order + m.trust + m.agency) / 4;
  const scoreRaw =
    stability * 0.6 +
    m.innovation * 0.2 +
    m.budget * 0.15 +
    (gameState.week - 1) * 1.8 -
    statVariance(m) * 0.45;
  return Math.max(0, Math.round(scoreRaw));
}

function evaluateEnding(reason) {
  const m = gameState.metrics;
  const variance = statVariance(m);
  const avg = Object.values(m).reduce((sum, n) => sum + n, 0) / 6;

  if (reason === "trust") return ENDINGS["trust-crash"];
  if (reason === "livelihood") return ENDINGS["livelihood-crisis"];
  if (reason === "order") return ENDINGS["order-break"];
  if (reason === "budget") return ENDINGS["budget-freeze"];

  if (avg > 68 && variance < 20 && m.trust > 62 && m.agency > 58) {
    return ENDINGS["balanced-leap"];
  }
  if (m.innovation > 80 && m.order > 66 && m.agency < 40) {
    return ENDINGS["steel-efficiency"];
  }
  if (m.trust > 70 && m.agency > 65 && m.livelihood > 65) {
    return ENDINGS["civic-symbiosis"];
  }
  if (m.innovation > 80 && m.trust < 48) {
    return ENDINGS["shadow-monopoly"];
  }
  if (m.livelihood > 74 && m.innovation < 52) {
    return ENDINGS["welfare-strain"];
  }
  if (m.agency > 76 && m.innovation > 55 && m.trust > 56) {
    return ENDINGS["civic-revival"];
  }
  if (m.order > 80 && m.livelihood < 50) {
    return ENDINGS["stratified-order"];
  }
  return ENDINGS["transition-fog"];
}

function endingKeyByName(name) {
  return (
    Object.keys(ENDINGS).find((key) => ENDINGS[key].name === name) || "transition-fog"
  );
}

function prepareWeek() {
  if (!gameState) return;
  if (gameState.week > MAX_WEEKS) {
    finishGame(null);
    return;
  }

  const trend = TRENDS[Math.floor(gameState.rng() * TRENDS.length)];
  gameState.currentTrend = trend;
  applyEffects(trend.effects);

  const reasonAfterTrend = crisisReason();
  if (reasonAfterTrend) {
    finishGame(reasonAfterTrend);
    return;
  }

  const event = chooseEvent();
  if (!event) {
    finishGame(null);
    return;
  }

  gameState.currentEvent = event;
  gameState.turnLocked = false;
  renderGame();
}

function renderGame() {
  DOM.weekNow.textContent = `第${gameState.week}周`;
  DOM.weekTotal.textContent = `${MAX_WEEKS}周`;
  DOM.seedText.textContent = String(gameState.seed);
  DOM.weekProgress.style.width = `${((gameState.week - 1) / MAX_WEEKS) * 100}%`;
  DOM.trendLine.textContent = `时代风向：${gameState.currentTrend.name}`;
  DOM.eventTitle.textContent = gameState.currentEvent.title;
  DOM.eventBody.textContent = gameState.currentEvent.body;
  DOM.newsLine.textContent = generateNewsLine(gameState.currentTrend);
  renderMeters();
  renderOptions(gameState.currentEvent.options);
  switchScreen("game");
}

function renderOptions(options) {
  DOM.optionsWrap.innerHTML = "";
  options.forEach((option, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.type = "button";
    btn.innerHTML = `
      <span class="option-title">${idx + 1}. ${option.title}</span>
      <span class="option-impact">${option.detail}</span>
      <span class="option-impact">影响：${effectText(option.effects)}</span>
    `;
    btn.addEventListener("click", () => handleOption(option), { once: true });
    DOM.optionsWrap.appendChild(btn);
  });
}

function handleOption(option) {
  if (!gameState) return;
  if (gameState.turnLocked) return;
  gameState.turnLocked = true;
  applyEffects(option.effects);

  if (Array.isArray(option.flags)) {
    option.flags.forEach((flag) => gameState.flags.add(flag));
  }
  if (Array.isArray(option.removeFlags)) {
    option.removeFlags.forEach((flag) => gameState.flags.delete(flag));
  }

  gameState.history.push({
    week: gameState.week,
    eventId: gameState.currentEvent.id,
    optionTitle: option.title,
  });

  const reason = crisisReason();
  if (reason) {
    finishGame(reason);
    return;
  }

  gameState.week += 1;
  prepareWeek();
}

function finishGame(reason) {
  const ending = evaluateEnding(reason);
  const score = computeScore();
  const survivedWeeks = Math.min(gameState.week, MAX_WEEKS);
  const endingKey = endingKeyByName(ending.name);

  meta.runs += 1;
  meta.bestScore = Math.max(meta.bestScore, score);
  meta.endings[endingKey] = true;
  saveMeta();

  finalResult = {
    ending,
    endingKey,
    score,
    seed: gameState.seed,
    weeks: survivedWeeks,
    challengeMode: gameState.challengeMode,
  };

  renderResult();
}

function renderResult() {
  if (!finalResult) return;
  DOM.endingTitle.textContent = finalResult.ending.name;
  DOM.endingFlavor.textContent = `${finalResult.ending.flavor} ${finalResult.ending.advice}`;
  DOM.resultScore.textContent = String(finalResult.score);
  DOM.resultWeeks.textContent = `${finalResult.weeks}/${MAX_WEEKS}`;
  DOM.resultSeed.textContent = String(finalResult.seed);
  DOM.resultEndings.textContent = `${Object.keys(meta.endings).length}/12`;
  switchScreen("result");
  updateHomeMeta();
}

function buildChallengeUrl(seed) {
  return `${window.location.origin}${window.location.pathname}?seed=${seed}&mode=challenge`;
}

function buildShareText() {
  if (!finalResult) return "";
  return `${DAILY_PREFIX}：我达成结局「${finalResult.ending.name}」，韧性分 ${finalResult.score}，完成 ${finalResult.weeks}/${MAX_WEEKS} 周。挑战种子 ${finalResult.seed}，来试试你的版本。`;
}

async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (_) {
    // fallback below
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "readonly");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.focus();
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch (_) {
    return false;
  }
}

async function shareResult() {
  if (!finalResult) return;
  const text = buildShareText();
  const url = buildChallengeUrl(finalResult.seed);
  if (navigator.share) {
    try {
      await navigator.share({
        title: DAILY_PREFIX,
        text,
        url,
      });
      showToast("已调起分享面板");
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  const ok = await copyText(`${text}\n${url}`);
  showToast(ok ? "分享文案已复制" : "复制失败，请手动复制链接");
}

function startRun({ seed, challengeMode }) {
  const rng = createRng(seed);
  gameState = {
    seed,
    rng,
    challengeMode,
    week: 1,
    currentTrend: null,
    currentEvent: null,
    usedEvents: new Set(),
    flags: new Set(),
    history: [],
    turnLocked: false,
    metrics: { ...START_METRICS },
  };
  finalResult = null;

  const perk = chooseLegacyPerk(rng);
  if (perk) {
    applyEffects(perk.effects);
    gameState.perk = perk.id;
    showToast(`继承加成：${perk.name}`);
  }

  prepareWeek();
}

function attachEvents() {
  DOM.btnNew.addEventListener("click", () =>
    startRun({ seed: randomSeed(), challengeMode: "normal" }),
  );

  DOM.btnDaily.addEventListener("click", () =>
    startRun({ seed: localDateSeed(), challengeMode: "daily" }),
  );

  DOM.btnRestart.addEventListener("click", () =>
    startRun({
      seed: randomSeed(),
      challengeMode: "normal",
    }),
  );

  DOM.btnBackHome.addEventListener("click", () => {
    switchScreen("home");
    updateHomeMeta();
  });

  DOM.btnShare.addEventListener("click", () => {
    shareResult();
  });

  DOM.btnCopyLink.addEventListener("click", async () => {
    if (!finalResult) return;
    const ok = await copyText(buildChallengeUrl(finalResult.seed));
    showToast(ok ? "挑战链接已复制" : "复制失败，请手动复制");
  });
}

function bootFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const rawSeed = params.get("seed");
  if (!rawSeed) return false;
  const parsed = Number.parseInt(rawSeed, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return false;
  const mode = params.get("mode") === "challenge" ? "challenge" : "shared";
  startRun({ seed: parsed, challengeMode: mode });
  showToast("已进入挑战局");
  return true;
}

function init() {
  attachEvents();
  updateHomeMeta();
  if (!bootFromQuery()) {
    switchScreen("home");
  }
}

init();
