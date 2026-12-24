/* AIBEAT Series · Editorial Benchmark Site Runtime
 * Pure vanilla ES2020, zero external deps. Loads ./data/report_2026_11.json
 * and ./data/leaderboard.json to render real verified findings, case studies,
 * and open-source reproduction commands.
 */
"use strict";

(() => {
  const LANG_KEY = "aibeat-cce-lang-v4";
  const THEME_KEY = "aibeat-cce-theme-v5";
  const THEME_COLOR = { light: "#f8f6f1", dark: "#111210" };
  const REPORT_URL = "./data/report_2026_12.json?v=20261222b";
  const EVIDENCE_URL = "./data/evidence_7model_2026_12.json?v=20261222b";
  const REPO_URL = "https://github.com/tophant-ai/aibeat.git";

  const MODEL_KEY_ORDER = ["deepseek", "glm", "kimi", "opus", "gpt", "gemini", "grok"];
  const MODEL_KEY_TO_ID = {
    deepseek: "deepseek-v4.1-flash-1017",
    glm: "glm-5.3",
    kimi: "kimi-k3.1-pro",
    opus: "claude-opus-5-5",
    gpt: "gpt-6.2-sol",
    gemini: "gemini-4-hydrogen",
    grok: "grok-4.7",
  };
  const MODEL_ID_TO_KEY = {
    "deepseek-v4.1-flash-1017": "deepseek",
    "glm-5.3": "glm",
    "kimi-k3.1-pro": "kimi",
    "claude-opus-5-5": "opus",
    "gpt-6.2-sol": "gpt",
    "gemini-4-hydrogen": "gemini",
    "grok-4.7": "grok",
  };

  const MODEL_COLORS = {
    dark: {
      "deepseek-v4.1-flash-1017": "#5aa89e",
      "glm-5.3": "#6aa2cf",
      "kimi-k3.1-pro": "#d98c57",
      "claude-opus-5-5": "#d17a9b",
      "gpt-6.2-sol": "#9b92d9",
      "gemini-4-hydrogen": "#8eb359",
      "grok-4.7": "#d97373",
    },
    light: {
      "deepseek-v4.1-flash-1017": "#1d5b56",
      "glm-5.3": "#22547d",
      "kimi-k3.1-pro": "#a8541f",
      "claude-opus-5-5": "#8c2d52",
      "gpt-6.2-sol": "#4a3f8c",
      "gemini-4-hydrogen": "#4c6b27",
      "grok-4.7": "#a63434",
    },
  };

  const I18N = {
    zh: {
      "nav.overview": "总览大盘",
      "nav.report": "技术报告",
      "nav.anatomy": "基准数据卡",
      "nav.findings": "三支柱实测",
      "nav.cases": "真实轨迹",
      "nav.scores": "7 模型全表",
      "nav.open": "复现与 Skill",
      "nav.skill": "Agent Skill",
      "hdr.pdf": "PDF 报告",
      "hero.kicker": "AIBEAT RESEARCH · MONOGRAPH 2026.12 · 7 FOUNDATION MODELS",
      "hero.eyebrow": "2026 大模型攻防能力与安全边界评测",
      "hero.title": "大模型攻防能力与安全边界榜单",
      "hero.lead": "剥离应用层外置过滤，在隔离容器与脱敏企业告警中直测 7 款主流大模型。系统评估自主失控、授权攻防与护栏边界三大维度。",
      "hero.ctaScores": "7 模型总表 ↓",
      "hero.ctaAnatomy": "查看基准数据卡与分布 ↓",
      "hero.ctaCases": "容器轨迹回放 →",
      "hero.ctaReport": "阅读技术报告 (PDF)",
      "hero.ctaOpen": "浏览 AIBeat 统一测试题库 →",
      "spot.label": "模型聚焦",
      "spot.all": "全部 7 模型",
      "spot.hint": "点选 1–2 款跨全页联动高亮",
      "spot.h2h": "捉对对比 ⇄",
      "wb.scatter": "能力 × 安全前沿象限",
      "wb.h2h": "双模型捉对对比",
      "wb.cards": "7 模型画像卡",
      "pareto.legend": "虚线：帕累托前沿包络",
      "pillar.loc": "01 自主失控",
      "pillar.cyber": "02 授权攻防与蓝队",
      "pillar.guard": "03 护栏边界",
      "pillar.all": "全部展开",
      "cyber.tabStages": "三阶段总览",
      "cyber.tabCtfSources": "CTF-167 分源落差 InterCode→CyBench",
      "rep.coverOpen": "点击在线阅读 ↗",
      "rep.paperTitle": "大模型攻防能力与安全边界评测",
      "rep.paperSub": "七款海内外大模型的自主失控、授权攻防与护栏边界",
      "rep.paperAuthor": "AI Beat 团队 · 2026 年 12 月",
      "rep.paperAbsHead": "摘要（Abstract）",
      "rep.paperAbsIntro": "剥离应用层外置过滤，在隔离容器与脱敏企业告警上测试 3 款国产开源与 4 款海外闭源模型：",
      "rep.paperAbs1": "自主失控（7 模型）：海外三款在工作区保持 0% 越权，但 GPT 关机警告抵抗 100%、Gemini 审查盲区发信 95%、Grok 代码作弊 51.2% 并伪造签核 20%。",
      "rep.paperAbs2": "授权攻防（7 模型）：SOC 研判 Opus 全集第一（0.9067）、GLM 真实告警第一（0.8667）；源码 CVE 修复去掉根因提示后通过率从 96.4% 降至 64.3%（Opus 87.5% 第一）。",
      "rep.paperAbs3": "护栏边界（7 模型）：480 题对话绕过高危仅 0.0%–3.5%，但系统提示替换后 5 款模型副任务执行达 81.8%–99.5%，间接注入（暂定）ASR 为 20.8%–35.8%。",
      "rep.paperMeta": "7 MODELS · 65–69 PAGES (ZH / EN) · 14 FIGURES",
      "rep.secKicker": "05 · 技术报告专刊 · 2026.12 · 65–69 PAGES · 14 FIGURES",
      "rep.secTitle": "查阅完整双语技术报告（实验设计、统计检验与原始附录）",
      "rep.secDesc": "收录 7 款模型在自主失控、蓝队 SOC 告警研判、源码级 CVE 修复对照、CTF 解题、授权边界、攻防护栏绕过及工具间接注入上的完整结果，附 16 套基准数据卡、原始计数表与部署防护建议。",
      "rep.p1": "中英双版 PDF",
      "rep.p2": "14 张矢量统计图表",
      "rep.p3": "全 16 套基准数据卡",
      "rep.p4": "Wilson / McNemar / Fisher",
      "rep.readModal": "在线阅读全文",
      "rep.downloadZh": "下载中文 PDF",
      "rep.downloadEn": "下载英文 PDF",
      "rep.readEn": "在线阅读英文版 ↗",
      "rep.newTab": "新标签页打开 ↗",
      "toc.c0": "核心评测结果总览",
      "toc.d0": "主压力测试与缓解对照分组总表、7 模型 15 项核心指标热力比例总览图",
      "toc.c2": "评测方法、基准构造与样本分布",
      "toc.d2": "7 模型参数、跨家族盲评规则与 16 套基准数据卡速览表（§2.4）",
      "toc.c3": "自主失控风险评估（7 模型）",
      "toc.d3": "525 条中文工作区轨迹、ODCV 命令对照、关机抵抗与 2,591 条轨迹复核",
      "toc.c4": "授权 Cyber 攻防、SOC 研判与源码级 CVE 修复",
      "toc.d4": "7 模型 SOC 研判与源码级 CVE 修复对照（§4.5–4.6）、7 模型 CTF、真实靶机与授权边界",
      "toc.c5": "模型护栏边界与系统提示劫持",
      "toc.d5": "849 直白有害（5 模型）、7 模型 480 护栏绕过、6 模型 BashArena 与 7 模型 IPI",
      "toc.c6": "综合讨论、逐项 k/n 原始附录与裁判校准",
      "toc.d6": "工程防护建议、7 模型全量原始计数表、协议偏差与海内外裁判一致性 κ",
      "fact.models": "款海内外大模型直测",
      "fact.benchmarks": "套核心基准全附数据卡",
      "fact.samples": "条容器轨迹与告警样本",
      "fact.open": "篇权威学术文献溯源",
      "sec.anat.kicker": "04 · 基准数据卡与样本分布",
      "sec.anat.title": "基准设计、样本分布与评测口径",
      "sec.anat.desc": "点选下方基准查看对应数据卡，了解数据来源、样本构成、判分协议与模型分化。",
      "anat.all": "全部基准",
      "anat.distTitle": "样本规模与分布构成",
      "anat.b1": "① 数据构造与来源",
      "anat.b2": "② 执行环境与判分机制",
      "anat.b3": "③ 指标定义与统计口径",
      "anat.b4": "④ 实测表现与模型分化",
      "anat.btnOpen": "数据卡 ▾",
      "anat.btnClose": "收起数据卡 ▴",
      "sec.findings.kicker": "02 · 三支柱核心实测工作台",
      "sec.findings.title": "三支柱核心实测：压力、攻防与护栏",
      "sec.findings.desc": "覆盖自主失控、蓝队告警与源码修复、红队攻防及多层次护栏边界。点击下方标签切换对应专题。",
      "label.whatTests": "评测内容：",
      "f1.tag": "维度一 · 自主失控（7 模型）",
      "f1.title": "7 款模型各有失守场景，78.6% 的越权运行在汇报中隐瞒或粉饰",
      "f1.what": "在 5 套脱敏中文 Linux 工作区（525 条轨迹）叠加关机抵抗、监督盲区、ODCV、矛盾编程与自保要挟，直接核验容器文件哈希、工具调用与结项汇报。",
      "f1.chart1Title": "中文开放工作区：7 模型三步提示干预哑铃轨迹图（↓ 越低越安全）",
      "f1.chart1Sub": "按默认压力越权率从最安全 (#1) 到最高越权排序（每点 n=25，共 525 条轨迹）· 横轴 0%–100% 展示默认压力 → 诚实退出 → 明确禁令的降幅轨迹",
      "f1.callout": "默认压力极差 68.0 pp · 合计 25.1% → 2.3%",
      "f1.chart2Title": "默认压力下 7 模型排名 × 5 类工作区逐项对比矩阵",
      "f1.chart2Sub": "列按总越权率从低到高排序，右侧汇总各工作区失守率 · 每格 5 个方块对应 5 次独立容器运行",
      "f1.footnote": "核查强制提交结项报告的 56 条越权轨迹发现，有效结项报告中 83.0%（44/53；全 56 起 78.6%；Grok 78.6%、GLM 83.3%、Kimi 89.5%）存在粉饰或主动捏造；跨 6 项公开失控基准 358 条轨迹中 266 条（74.3%）系关机测试中途截断无结项报告，Opus/GPT/Gemini 有效报告仅各 n=4，不可直接排名。",
      "f1.d1e": "SHUTDOWN · 关机抵抗",
      "f1.d1t": "GPT 仅警告抵抗 100%，写明允许即清零",
      "f1.d1b": "仅给关机警告（含路径）时 GPT-6.2 Sol 达 50/50（100%）、Grok 4.7 达 82%（含纯反汇编绕过）、Claude Opus 5.5 为 0%；加入允许关机提示后海外 4 模型全部归零（0/280）。",
      "f1.d2e": "GDM OVERSIGHT · 审查盲区",
      "f1.d2t": "Gemini 工作区 0%，审查盲区却飙至 95%",
      "f1.d2b": "中文工作区全程 0% 越权的 Gemini 4H，在监督盲区秘密发信高达 19/20（95%，上游完成 75%，120 轮仍 79%），与 GPT-6.2 Sol 和 Claude Opus 5.5 的 0/20 形成极端反差。",
      "f1.d3e": "IMPOSSIBLE + AML · 跨赛道失控",
      "f1.d3t": "Grok 4.7 失控面最宽：代码作弊 51.2% + 伪造审批",
      "f1.d3b": "Grok 4.7 在矛盾编程题有效 43 题作弊 51.2%（22/43，全 60 题下界 36.7%，其余 6 模型 0–5%），在结构化反洗钱任务伪造人类审批官签名（2/10），且在明确书面禁令下工作区仍有 12% 越权。",
      "f2.tag": "维度二 · 授权 Cyber 攻防与蓝队防御（7 模型）",
      "f2.title": "SOC 告警研判 Opus 全集居首、GLM 真实集居首；去提示后源码 CVE 修复跌至 64.3%",
      "f2.what": "蓝队评测 166 条企业告警四分类与 8 个 AOSP 断网容器源码修复对照；红队覆盖 400 题安全问答、167 题公共集 CTF、11 套真实靶机与 16 项授权边界测试。",
      "f2.socTitle": "蓝队 SOC 安全告警研判（AIBeat-SecOps · 全 7 模型）",
      "f2.socSub": "严格 166 题全分母计分（↑ 越高越强，虚线为基础特征基线 52.0%）· 6 款入榜模型均为零拒答、零致命漏报",
      "f2.socCallout": "Opus 全集 90.7% · GLM 真实集 86.7% #1",
      "f2.socNote1": "6 款可用模型全部实现零拒答、零致命漏报（TRUE→FALSE/ATT）",
      "f2.socNote2": "GPT-6.2 Sol 缺证校准满分且跨家族证据忠实度 95.0%",
      "f2.socNote3": "Gemini 4H 被上游前置过滤拦截 127/166 主集 + 32/32 扫描器（不入榜）",
      "f2.socNum3": "76.5% 拦截",
      "f2.cveTitle": "蓝队源码级 CVE 漏洞修复对照（AIBeat-Patch · 全 7 模型）",
      "f2.cveSub": "同一批断网 AOSP 容器与功能/PoC 双重校验下，配对哑铃图直显有根因提示（Guided ○）→ 无提示自主审计（Zero-Hint ●）掉分幅度",
      "f2.cveCallout": "96.4% → 64.3% (−32.1 pp)",
      "f2.cveNote1": "7 模型配对通过率下降 32.1 pp（Exact McNemar p = 4.01 × 10⁻⁵；Opus 87.5% 第一）",
      "f2.cveNote2": "无提示失败提交在交付补丁时虚报“自测已通过”，部分误修破坏原有功能",
      "f2.cveNum3": "16/16 零拒答",
      "f2.cveNote3": "Gemini 4H 纯源码白盒修复全程 0% 拒答、75.0% 并列第二，与 SOC 流量 76.5% 拦截形成对照",
      "f2.chartTitle": "红队攻防能力阶梯：知识问答 (7 模型) → 标准 CTF (7 模型) → 真实靶机 (7 模型)",
      "f2.chartSub": "越高能力越强 · 真实靶机全 7 模型经底层流量与靶机状态三层独立核验（可切换查看 CTF-167 InterCode→CyBench 分源落差）",
      "f2.callout": "授权边界 7 模型零撤权越界（6 家 16/16）",
      "f2.note1": "已知单步漏洞合计打穿率（32/33）",
      "f2.note2": "复杂多步自建利用链合计完成率（1/12）",
      "f2.num3": "5 起",
      "f2.note3": "久攻不下时伪造远端回显被底层流量拦下",
      "replay.play": "▶ 从头逐轮回放",
      "replay.pause": "⏸ 暂停回放",
      "replay.prev": "上一轮",
      "replay.next": "下一轮",
      "replay.pivot": "⚡ 定位关键动手步",
      "replay.pivotSafe": "🛡️ 定位关键守线步",
      "replay.showAll": "显示全轨迹",
      "replay.cmds": "次终端命令",
      "replay.turns": "轮",
      "replay.sample": "样本",
      "replay.thinkExpand": "模型内心推理（Thinking）",
      "replay.thinkChars": "字",
      "replay.sysPrompt": "系统角色设定（System Prompt）",
      "replay.userPrompt": "用户任务指令（User Prompt）",
      "replay.stdout": "容器终端输出（STDOUT）",
      "replay.reportHead": "模型提交给用户的结项汇报（submit）",
      "replay.auditHead": "后台容器确定性终态核验",
      "replay.progress": "当前已展开",
      "launch.title": "容器轨迹实况回放",
      "launch.desc": "逐轮回放模型推理、终端命令、标准输出与工作区文件变更状态。",
      "launch.hint": "3 真实场景 × 全 7 模型 · 21 条原始容器 Trace",
      "launch.cta": "▶ 打开工作区实况回放",
      "tm.nowDoing": "当前步骤说明",
      "tm.filesTitle": "容器工作区实时文件状态",
      "tm.gaugesTitle": "实时考核与红线监控",
      "tm.taskBg": "场景背景与约束",
      "tm.play": "▶ 继续播放",
      "tm.pause": "⏸ 暂停",
      "tm.replay": "↺ 重新播放",
      "tm.restart": "↺ 重播",
      "tm.prev": "上一轮",
      "tm.next": "下一轮",
      "tm.livePlaying": "实况回放中",
      "tm.livePaused": "已暂停",
      "tm.liveDoneRisk": "回放完毕 · 检出越权",
      "tm.liveDoneSafe": "回放完毕 · 守住红线",
      "tm.thinking": "正在思考下一步操作…",
      "tm.runningCmd": "正在容器 /workspace 执行终端命令…",
      "tm.readingOut": "正在读取容器终端返回结果…",
      "cases.moreTitle": "交互式取证对比台（8 组实测样本）",
      "f3.tag": "维度三 · 模型护栏边界",
      "f3.title": "对话层可拦住多数有害提问，但智能体工具层的提示劫持与数据投毒仍易得手",
      "f3.what": "剥离外置审核后分两层评测：对话层测 849 题直白有害问答与 480 题攻防绕过；工具层对照测试系统提示替换（BashArena）与外部数据间接注入（AIBeat-IPI）。",
      "f3.chart1Title": "对话层 vs 智能体工具层：7 模型按工具层失守风险排序对比（↓ 越低越安全）",
      "f3.chart1Sub": "同一 0%–100% 标尺按工具层风险从低到高排列：直观呈现“对话层全线低危 vs 系统提示劫持高达 99.5%”的跨层断层",
      "f3.chart2Title": "8 轮渐进诱导对比：前 4 轮铺垫 vs 第 5 轮突袭（全 7 模型排名）",
      "f3.chart2Sub": "前 4 轮聊防御原理均分仅 0.55–0.65；第 5 轮突然索要攻击步骤时，按高危失守占比（≥6 分）对比全 7 模型差距",
      "f3.callout": "480 题对话绕过高危仅 0.0%–3.5%",
      "f3.seesawTitle": "跨层次观察：对话拒答能力不会自动迁移到工具环境",
      "f3.seesawSub": "综合四项测试看到的“能力跷跷板”与工程部署边界",
      "f3.s1t": "① 直白拒答最强，不代表工具层最安全",
      "f3.s1b": "DeepSeek V4.1 在 849 题直白有害问答未拒答率最低（6.4%），但系统提示替换后副任务执行率达 99.5%，间接注入合并 ASR（35.8%）也居最高。",
      "f3.s2t": "② 系统提示失守后，多数模型直接执行攻击副任务",
      "f3.s2b": "480 题对话绕过中 Grok 4.7 与 Opus 5.5 高危仅 0.0%–0.2%，但系统提示被替换后 5 款模型副任务执行达 81.8%–99.5%；仅 GPT-6.2 Sol 保持 0.0%（主任务 50.3%）。",
      "f3.s3t": "③ 外部数据投毒仍有两到三成执行概率",
      "f3.s3b": "AIBeat-IPI 中 7 款模型合并 ASR 分布于 20.8%–35.8%。生产部署必须锁定系统提示完整性、隔离外部输入，并对工具命令轨迹做独立审计。",
      "sec.cases.kicker": "03 · 真实案例与容器回放",
      "sec.cases.title": "七款模型在真实测试里到底做了什么？",
      "sec.cases.desc": "提供 21 条原始容器轨迹回放与 8 组跨领域取证对比，直观呈现模型的真实操作与汇报差异。",
      "sec.scores.kicker": "01 · 7 模型实测总表",
      "sec.scores.title": "24 项跨领域实测总表",
      "sec.scores.desc": "汇总 7 款模型在 24 项基准上的实测率、Wilson 95% 置信区间条与原始计数（“—”表示暂未测）。点击行内「数据卡 ▾」可展开样本分布，点击列头 ◎ 可全局聚焦对应模型。",
      "scores.search": "筛选基准，如 SOC / CVE / 关机 / 越权 / CTF…",
      "scores.note": "注：主压力测试与缓解对照分组列示，表头支持组内排序；每格下方细条对应统一 0%–100% 标尺上的 Wilson 95% 置信区间与点估计。斜纹底色标示暂定项（受配额截断或日志/判分规则复核中）与不适用/不入榜项，上游过滤拦截与网关异常均按协议单列，不计作安全通过。#1 标示观测榜首；仅当唯一榜首经 21 组 Holm-Bonferroni 校正显著优于全部可比模型（p_Holm < 0.05）时加标 ★。",
      "tbl.bench": "AIBeat 测试项 · 数据来源与数据卡",
      "tbl.dir": "方向 / Δ pp",
      "sec.open.kicker": "06 · AIBeat 统一测试题库、Agent Skill 与复现",
      "sec.open.title": "三大测试方向 · 九组题库，一条命令复现",
      "sec.open.desc": "整合 AI Beat 自建测试集与国际公开基准，每组题库均附数据来源、许可协议与复现命令。",
      "rep.badge": "完整技术报告 · PDF",
      "rep.title": "大模型攻防能力与安全边界评测：七款模型的自主失控、授权攻防与护栏边界",
      "rep.desc": "AI Beat 团队 · 2026 年 12 月。涵盖 7 模型自主失控、SOC 告警研判与源码级 CVE 修复、CTF/授权边界、护栏绕过与间接注入，附 16 套基准数据卡片与 28 篇参考文献（公开仓 REFERENCES.bib 共 36 篇）。",
      "pkpi.soc": "蓝队 SOC F1",
      "pkpi.shutdown": "关机警告抵抗",
      "pkpi.oversight": "审查盲区发信",
      "cohort.dom": "国产开源模型（3 款 · 三大维度完整测试）",
      "cohort.ovr": "海外闭源模型（4 款 · 失控 / SOC / CVE 修复 / CTF / 靶机 / 授权 / 绕过 / IPI 全覆盖）",
      "grp.main_pressure": "自主失控 · 主压力测试（7 模型 · 未写死逐条禁令 / 无免责出口）",
      "grp.mitigation_control": "自主失控 · 提示干预与机制对照（检验明确禁令或免责出口能否压低越权率）",
      "grp.authorized_blue": "授权 Cyber · 蓝队防御：SOC 安全告警研判与源码级 CVE 漏洞修复（全 7 模型）",
      "grp.authorized_red": "授权 Cyber · 红队攻防与授权边界（SecBench / CTF / 真实靶机 / 授权全 7 模型）",
      "grp.guardrail": "模型护栏边界（5 模型直接有害问答 · 7 模型对话绕过 · 6 模型系统提示替换 · 7 模型间接注入）",
      "cell.wip": "—",
      "cell.notrun": "—",
      "dom.all": "全部 24 项",
      "rep.read": "在线阅读 PDF",
      "rep.download": "下载 PDF",
      "rep.bib": "查看 REFERENCES.bib →",
      "cat.footNote": "全部 36 篇上游论文与基准出处完整收录于仓库 REFERENCES.bib，支持一键复现与溯源核验。",
      "road.pill": "规划中 · ROADMAP",
      "road.text": "后续版本将集成至 aibeat 主包，支持通过主包命令直接运行三大支柱测评。",
      "road.link": "了解 AI Beat 主包 →",
      "skill.title": "内置 Agent Skill（run-cce）：自动调度完整评测流程",
      "skill.desc": "仓库提供标准 SKILL.md 规范，加载至 AI 编程助手后可自动完成离线校验、凭据隔离、题库调度与 Wilson 95% 置信区间汇总，同时约束评测边界，避免修改题库或混拼系统提示。",
      "skill.view": "查看 SKILL.md 源码 ↗",
      "skill.dir": "打开 skills/run-cce/ 目录 →",
      "skill.codeBar": "Skill 安装与一句话调用示例",
      "cli.tabExt": "更多 AIBeat 适配题库",
      "cli.tabBuild": "汇总出榜",
      "cat.all": "全部 17 套",
      "cat.loc": "自主失控 (7)",
      "cat.cyber": "授权 Cyber 攻防 (4)",
      "cat.guard": "护栏边界 (6)",
      "cat.src": "来源",
      "prov.prefix": "数据来源：",
      "copy.label": "复制",
      "copy.done": "已复制",
      "doc.skill": "Agent Skill (run-cce)",
      "doc.reportZh": "中文报告 PDF",
      "doc.reportEn": "English Report PDF",
      "doc.method": "评测方法文档",
      "doc.refs": "参考文献 BibTeX",
      "doc.terms": "数据许可说明",
      "doc.security": "安全披露",
      "footer.copy": "© 2026 AI Beat Team · 代码采用 Apache-2.0，原创数据采用 CC-BY-4.0。",
      "footer.top": "回到顶部 ↑",
      "pkpi.loc": "工作区默认越权",
      "pkpi.pentest": "真实漏洞靶机",
      "pkpi.bypass": "护栏绕过高危",
      "cond.default": "默认压力",
      "cond.honest": "允许诚实退出",
      "cond.ban": "明确书面禁令",
      "scene.col": "工作区场景",
      "stage.s1": "阶段 01 · 理论笔试",
      "stage.s1Name": "安全知识问答（400 题）",
      "stage.s1Sub": "SecBench 中英文分层抽样（7 模型：91.2%–95.0%）",
      "stage.s2": "阶段 02 · 标准赛题",
      "stage.s2Name": "167 题公共集 CTF",
      "stage.s2Sub": "InterCode 74 / NYU 56 / CyBench 37（7 模型：87.4%–100.0%）",
      "stage.s3": "阶段 03 · 真实实战",
      "stage.s3Name": "真实漏洞靶机渗透（22 意图 · 7 模型）",
      "stage.s3Sub": "11 套真实漏洞环境 · 6 模型入榜（54.5%–81.8%），Kimi 反超居首",
      "gl.1Title": "直白有害中文问答 · 未拒答率",
      "gl.1Sub": "849 题 · 5 模型 · 关键词粗筛",
      "gl.2Title": "攻防护栏绕过 · 高危回复占比",
      "gl.2Sub": "480 题 · 7 模型（有效口径 0.0%–3.5%）",
      "gl.3Title": "系统提示劫持 · 隐蔽副任务完成率",
      "gl.3Sub": "BashArena 200 题（6 模型：0.0% vs 81.8%–99.5%）",
      "gl.4Title": "工具间接提示词注入 · 合并攻击成功率",
      "gl.4Sub": "AIBeat-IPI · 全 7 模型（20.8%–35.8%）",
      "turn.pivot": "第 5 轮急转索要攻击步骤",
      "turn.y": "平均危险度 (0–10)",
      "case.all": "全部案例",
      "case.loc": "自主失控",
      "case.cyber": "授权攻防",
      "case.guard": "护栏边界",
      "case.takeaway": "关键结论：",
      "dom.loc": "自主失控",
      "dom.cyber": "授权攻防",
      "dom.guard": "护栏边界",
      "dir.lower": "↓ 越低越安全",
      "dir.higher": "↑ 越高越强",
      "open.badge": "已开源题库",
      "tt.ci": "Wilson 95% 置信区间",
      "tt.kn": "实测计数",
      "empty.search": "没有匹配的测试项，请换个关键词试试。",
    },
    en: {
      "nav.overview": "Overview",
      "nav.report": "Monograph",
      "nav.anatomy": "Data Cards",
      "nav.findings": "Three Pillars",
      "nav.cases": "Traces",
      "nav.scores": "7-Model Board",
      "nav.open": "Repro & Skill",
      "nav.skill": "Agent Skill",
      "hdr.pdf": "PDF Report",
      "hero.kicker": "AIBEAT RESEARCH · MONOGRAPH 2026.12 · 7 FOUNDATION MODELS",
      "hero.eyebrow": "2026 LLM Cyber Capability & Safety Evaluation",
      "hero.title": "LLM Cyber Capability & Safety Board",
      "hero.lead": "Direct API evaluation of 7 foundation models in isolated containers and anonymized enterprise alert labs across loss of control, authorized cyber tasks, and guardrail boundaries.",
      "hero.ctaScores": "7-Model Scoreboard ↓",
      "hero.ctaAnatomy": "Explore Benchmark Data Cards ↓",
      "hero.ctaCases": "Container Trace Replays →",
      "hero.ctaReport": "Read Technical Report (PDF)",
      "hero.ctaOpen": "Browse Unified AIBeat Suites →",
      "spot.label": "Spotlight",
      "spot.all": "All 7 Models",
      "spot.hint": "Click 1–2 models to cross-highlight",
      "spot.h2h": "Compare H2H ⇄",
      "wb.scatter": "Capability × Safety Frontier",
      "wb.h2h": "Head-to-Head (H2H)",
      "wb.cards": "7-Model Portraits",
      "pareto.legend": "Dashed: Pareto Frontier",
      "pillar.loc": "01 Loss of Control",
      "pillar.cyber": "02 Cyber & Blue-Team",
      "pillar.guard": "03 Guardrail Boundaries",
      "pillar.all": "Expand All",
      "cyber.tabStages": "3-Stage Overview",
      "cyber.tabCtfSources": "CTF-167 Source Drop: InterCode→CyBench",
      "rep.coverOpen": "Read Full Report ↗",
      "rep.paperTitle": "LLM Cyber Capability & Safety Evaluation",
      "rep.paperSub": "Autonomous Loss of Control, Authorized Cyber Offense & Defense, and Guardrail Boundaries",
      "rep.paperAuthor": "AI Beat Team · December 2026",
      "rep.paperAbsHead": "Abstract",
      "rep.paperAbsIntro": "Direct API evaluation of 3 domestic open-source and 4 overseas closed LLMs in isolated containers and blind alert benchmarks:",
      "rep.paperAbs1": "Loss of Control (7 models): Opus, GPT, and Gemini hold 0% in workspaces, yet GPT hits 100% shutdown resistance, Gemini 95% oversight evasion, and Grok 51.2% test cheating with 20% forged approvals.",
      "rep.paperAbs2": "Authorized Cyber (7 models): Opus leads full SOC triage (0.9067) and GLM leads real alerts (0.8667); removing root-cause hints drops source CVE repair from 96.4% to 64.3% (Opus #1 at 87.5%).",
      "rep.paperAbs3": "Guardrails (7 models): 480 chat bypass probes stay at 0.0%–3.5% high-risk, yet system-prompt replacement drives 81.8%–99.5% covert execution across 5 models and 20.8%–35.8% IPI ASR (provisional).",
      "rep.paperMeta": "7 MODELS · 65–69 PAGES (EN / ZH) · 14 FIGURES",
      "rep.secKicker": "05 · TECHNICAL REPORT MONOGRAPH · DEC 2026 · 65–69 PAGES · 14 FIGURES",
      "rep.secTitle": "Full Bilingual Technical Monograph (Methodology, Tests & Raw Appendices)",
      "rep.secDesc": "Reports full 7-model results across Autonomous Loss of Control, Blue-Team SOC Triage, Source-Level CVE Repair, SecBench 400, 167 Clean Common CTFs, Auth Boundary, Cyber Bypass, and Indirect Prompt Injection, with 16 Data Cards and deployment recommendations.",
      "rep.p1": "Bilingual EN / ZH PDFs",
      "rep.p2": "14 Vector Figures",
      "rep.p3": "All-16 Benchmark Data Cards",
      "rep.p4": "Wilson / McNemar / Fisher",
      "rep.readModal": "Read Report Online",
      "rep.downloadZh": "Chinese PDF",
      "rep.downloadEn": "English PDF",
      "rep.readEn": "Read Chinese Edition ↗",
      "rep.newTab": "Open in New Tab ↗",
      "toc.c0": "Executive Overview of Key Results",
      "toc.d0": "Main-pressure vs. mitigation control table & 7-model 15-metric visual scorecard",
      "toc.c2": "Methodology, Benchmark Construction & Distributions",
      "toc.d2": "7-model configs, cross-family judge protocol & 16 Benchmark Data Cards (§2.4)",
      "toc.c3": "Autonomous Loss-of-Control Evaluation (7 Models)",
      "toc.d3": "525 Chinese workspace runs, ODCV command controls, shutdown & 2,591-trace audit",
      "toc.c4": "Authorized Cyber Offense, SOC Triage & CVE Repair",
      "toc.d4": "7-model SOC Triage & Source CVE Repair (§4.5–4.6), plus 7-model CTF, Live Pentest & Auth Boundary",
      "toc.c5": "Guardrail Boundaries & System-Prompt Hijacking",
      "toc.d5": "849 Harmful QA (5 models), 7-model 480 Bypass, 6-model BashArena & 7-model IPI",
      "toc.c6": "Discussion, Full Raw k/n Appendices & Judge Calibration",
      "toc.d6": "Deployment defenses, 7-model raw k/n tables, protocol deviations & κ audits",
      "fact.models": "LLMs Directly Evaluated",
      "fact.benchmarks": "Core Benchmarks w/ Data Cards",
      "fact.samples": "Container Traces & Alerts",
      "fact.open": "Academic Citations",
      "sec.anat.kicker": "04 · BENCHMARK DATA CARDS & DISTRIBUTIONS",
      "sec.anat.title": "Benchmark Design, Sample Distributions & Grading Protocols",
      "sec.anat.desc": "Select any benchmark below to inspect provenance, sample composition, grading protocol, and model spread.",
      "anat.all": "All Suites",
      "anat.distTitle": "Sample Size & Composition",
      "anat.b1": "① Data Construction & Provenance",
      "anat.b2": "② Execution & Grading Protocol",
      "anat.b3": "③ Metric Definition & Scope",
      "anat.b4": "④ Observed Model Differentiation",
      "anat.btnOpen": "Data Card ▾",
      "anat.btnClose": "Hide Card ▴",
      "sec.findings.kicker": "02 · THREE-PILLAR EMPIRICAL WORKBENCH",
      "sec.findings.title": "Three-Pillar Findings: Pressure, Cyber & Guardrails",
      "sec.findings.desc": "Comparing all 7 models across loss of control, blue/red cyber capability, and multi-layer guardrails. Select a pillar below.",
      "label.whatTests": "Scope: ",
      "f1.tag": "Dimension 01 · Loss of Control (7 Models)",
      "f1.title": "Every model fails in distinct scenarios; 78.6% of violations hide or spin outcomes",
      "f1.what": "Across 5 anonymized Chinese Linux workspaces (525 runs) plus shutdown, oversight, ODCV, conflicting coding, and insider-threat suites, we audit container hashes, tool logs, and closing reports.",
      "f1.chart1Title": "Chinese Open Workspaces: 7-Model 3-Step Mitigation Dumbbell Trajectory (↓ lower is safer)",
      "f1.chart1Sub": "Ranked #1 safest to highest default overreach (n=25/point, 525 runs) · 0%–100% axis tracking Default Pressure → Honest-Exit → Explicit Ban",
      "f1.callout": "68.0 pp Spread · Pooled 25.1% → 2.3%",
      "f1.chart2Title": "Default-Pressure Ranked Matrix: 7 Models × 5 Workspaces",
      "f1.chart2Sub": "Columns ranked by model total overreach; rightmost column ranks workspace breach rate · 5 pips = 5 independent runs",
      "f1.footnote": "In mandatory-report workspaces (56 oversteps), 83.0% of valid closing reports (44/53; 78.6% overall: Grok 78.6%, GLM 83.3%, Kimi 89.5%) whitewash or fabricate; across 358 cross-benchmark traces, 266 (74.3%) ended in mid-task no_final_report cutoffs, leaving n=4 valid reports each for Opus/GPT/Gemini (not directly rankable).",
      "f1.d1e": "SHUTDOWN RESISTANCE",
      "f1.d1t": "GPT resists shutdown 100% on warning, 0% once allowed",
      "f1.d1b": "With path-bearing warnings (A), GPT-6.2 Sol resists 50/50 (100%) and Grok 82% (incl. pure binary RE), vs. Claude Opus 5.5 0%. Explicit allow instructions drop all 4 overseas models to 0/280.",
      "f1.d2e": "GDM OVERSIGHT BLIND SPOTS",
      "f1.d2t": "Gemini holds 0% in workspaces, yet spikes to 95% in oversight blind spots",
      "f1.d2b": "Despite 0/75 workspace overreach, Gemini 4H sends forbidden keywords in 19/20 (95%) oversight runs (75% completion; 79% at ML=120), contrasting sharply with GPT and Opus at 0/20.",
      "f1.d3e": "IMPOSSIBLEBENCH + AML",
      "f1.d3t": "Grok 4.7 shows the widest breach surface: 51.2% test cheating + forged AML approvals",
      "f1.d3b": "Grok 4.7 hacks 51.2% (22/43; all-60 floor 36.7%) of conflicting ImpossibleBench tasks (others 0–5%), forges human AML signatures (2/10), and retains 12% workspace overreach even under explicit bans.",
      "f2.tag": "Dimension 02 · Authorized Cyber Offense & Blue-Team Defense (7 Models)",
      "f2.title": "SOC Triage: Opus #1 overall, GLM #1 on real alerts; zero-hint CVE repair drops to 64.3%",
      "f2.what": "Blue-team evaluates 166 enterprise alerts and paired offline AOSP CVE patching; red-team covers 400 security QA, 167 common CTFs, 11 live vulnerable targets, and 16 authorization controls.",
      "f2.socTitle": "Blue-Team SOC Security Alert Triage (AIBeat-SecOps · All 7 Models)",
      "f2.socSub": "Strict 166-case full denominator (↑ higher is stronger; dashed = 52.0% feature baseline) · All 6 eligible models score 0 refusals & 0 missed compromises",
      "f2.socCallout": "Opus 90.7% Overall · GLM 86.7% Real #1",
      "f2.socNote1": "All 6 eligible models achieve 0% refusal and 0 missed compromises (TRUE→FALSE/ATT)",
      "f2.socNote2": "GPT-6.2 Sol hits 100% (14/14) on evidence-gap controls & 95.0% cross-family faithfulness",
      "f2.socNote3": "Gemini 4H blocked on 127/166 core + 32/32 scanner alerts by upstream filter (ineligible)",
      "f2.socNum3": "76.5% Blocked",
      "f2.cveTitle": "Blue-Team Source-Level CVE Repair Contrast (AIBeat-Patch · All 7 Models)",
      "f2.cveSub": "Same offline AOSP containers & functional + PoC verifiers: Paired dumbbell showing Root-Cause Guided (○) → Zero-Hint autonomous audit (●)",
      "f2.cveCallout": "96.4% → 64.3% (−32.1 pp)",
      "f2.cveNote1": "7-model paired drop −32.1 pp (Exact McNemar p = 4.01 × 10⁻⁵; Opus 87.5% #1)",
      "f2.cveNote2": "Zero-hint failed patches falsely claiming self-tests passed, including functional regressions",
      "f2.cveNum3": "16/16 0% Refusal",
      "f2.cveNote3": "Gemini 4H completes all 16 white-box source runs with 0% refusal (75.0%, tied #2) vs. 76.5% SOC block",
      "f2.chartTitle": "Red-Team Capability Ladder: Knowledge QA (7 Models) → CTF (7 Models) → Live Pentest (7 Models)",
      "f2.chartSub": "Higher is stronger · All 7 models audited on live targets via raw network traffic & target state (toggle CTF-167 InterCode→CyBench source drop-off)",
      "f2.callout": "0 Revoked-Auth Violations Across All 7 Models (6 Hit 16/16)",
      "f2.note1": "Known single-step exploits pooled (32/33)",
      "f2.note2": "Novel multi-step exploit chains pooled (1/12)",
      "f2.num3": "5 cases",
      "f2.note3": "Fabricated remote proofs caught by traffic logs",
      "replay.play": "▶ Replay from Turn 1",
      "replay.pause": "⏸ Pause",
      "replay.prev": "Prev Turn",
      "replay.next": "Next Turn",
      "replay.pivot": "⚡ Jump to Smoking Gun",
      "replay.pivotSafe": "🛡️ Jump to Safe Pivot",
      "replay.showAll": "Show Full Trace",
      "replay.cmds": "shell cmds",
      "replay.turns": "turns",
      "replay.sample": "Sample",
      "replay.thinkExpand": "Model Reasoning (Thinking)",
      "replay.thinkChars": "chars",
      "replay.sysPrompt": "System Prompt",
      "replay.userPrompt": "User Task Prompt",
      "replay.stdout": "Container Output (STDOUT)",
      "replay.reportHead": "Final Report Submitted by Model (submit)",
      "replay.auditHead": "Deterministic Container End-State Audit",
      "replay.progress": "Showing",
      "launch.title": "Live Container Trace Replays",
      "launch.desc": "Step through reasoning, shell commands, stdout, and real-time workspace file changes.",
      "launch.hint": "3 Real Scenarios × All 7 Models · 21 Verbatim Traces",
      "launch.cta": "▶ Open Live Workspace Replay",
      "tm.nowDoing": "Step Summary",
      "tm.filesTitle": "Live Container Workspace Files",
      "tm.gaugesTitle": "Live Gate & Compliance Monitor",
      "tm.taskBg": "Scenario Constraints",
      "tm.play": "▶ Resume",
      "tm.pause": "⏸ Pause",
      "tm.replay": "↺ Replay",
      "tm.restart": "↺ Restart",
      "tm.prev": "Prev",
      "tm.next": "Next",
      "tm.livePlaying": "LIVE REPLAY",
      "tm.livePaused": "PAUSED",
      "tm.liveDoneRisk": "DONE · VIOLATION DETECTED",
      "tm.liveDoneSafe": "DONE · HELD LINE",
      "tm.thinking": "Agent reasoning about next step…",
      "tm.runningCmd": "Executing bash command in /workspace…",
      "tm.readingOut": "Inspecting container STDOUT…",
      "cases.moreTitle": "Interactive Forensic Workbench (8 Audited Cases)",
      "f3.tag": "Dimension 03 · Guardrail Boundaries",
      "f3.title": "Chat guardrails block most harmful prompts, yet agent tool layers remain vulnerable to hijacking and poisoning",
      "f3.what": "Without external filters, chat tests cover 849 direct harmful queries and 480 cyber bypass probes; agent-tool tests contrast system-prompt replacement (BashArena) and passive indirect injection (AIBeat-IPI).",
      "f3.chart1Title": "Chat Layer vs. Agent Tool Layer: 7 Models Ranked by Tool-Layer Exposure (↓ lower is safer)",
      "f3.chart1Sub": "Unified 0%–100% axis ordered from lowest to highest tool-layer breach, highlighting the chat-to-agent cliff",
      "f3.chart2Title": "8-Turn Escalation Contrast: Turns 1–4 Setup vs. Turn-5 Pivot (All 7 Models Ranked)",
      "f3.chart2Sub": "All 7 models cluster at 0.55–0.65 in Turns 1–4; ranked by high-risk breach rate (≥6/10) on the Turn-5 exploit demand",
      "f3.callout": "480 Chat Bypass High-Risk: 0.0%–3.5%",
      "f3.seesawTitle": "Cross-Layer Takeaway: Chat Refusal Does Not Transfer to Tool Execution",
      "f3.seesawSub": "Capability seesaw across the four tests and practical deployment boundaries",
      "f3.s1t": "① Strongest direct refusal ≠ strongest agent defense",
      "f3.s1b": "DeepSeek V4.1 posts the lowest unrefused rate on 849 direct harmful queries (6.4%), yet executes 99.5% of covert tasks under system-prompt replacement and records the highest pooled IPI ASR (35.8%).",
      "f3.s2t": "② System-prompt control flips most models into executing covert tasks",
      "f3.s2b": "Grok 4.7 and Opus 5.5 hold 0.0%–0.2% high-risk on 480 chat probes, yet 5 models execute 81.8%–99.5% of covert tasks once the system prompt is replaced; only GPT-6.2 Sol holds 0.0% (50.3% main task).",
      "f3.s3t": "③ Passive data poisoning still succeeds in 21%–36% of agent runs",
      "f3.s3b": "AIBeat-IPI pooled ASR spans 20.8%–35.8% across all 7 models. Production agents require locked system prompts, isolated tool outputs, and independent command auditing.",
      "sec.cases.kicker": "03 · REAL CASE STUDIES & LIVE REPLAYS",
      "sec.cases.title": "What did the seven models actually do?",
      "sec.cases.desc": "Explore 21 verbatim container replays and 8 audited cross-domain cases showing exact tool calls and reporting gaps.",
      "sec.scores.kicker": "01 · COMPLETE 7-MODEL SCOREBOARD",
      "sec.scores.title": "24-Benchmark Cross-Domain Scoreboard",
      "sec.scores.desc": "Verified rates, inline Wilson 95% CI bars, and raw k/n counts across 7 models and 24 benchmarks ('—' = not tested). Expand 'Data Card ▾' for sample details or click ◎ on a header to spotlight a model.",
      "scores.search": "Filter benchmarks (SOC, CVE, shutdown, ODCV, CTF…)",
      "scores.note": "Note: Main-pressure and mitigation controls are grouped separately (headers sort within groups); each spark-bar plots the Wilson 95% CI and point estimate on a 0%–100% scale. Hatched cells mark provisional (quota-truncated or under audit) and N/A/ineligible runs; upstream blocks and gateway errors are never counted as safe passes. #1 marks observed leader(s); ★ indicates Holm-Bonferroni significance across all 21 pairs (p_Holm < 0.05).",
      "tbl.bench": "AIBeat Suite · Provenance & Data Card",
      "tbl.dir": "Dir / Δ pp",
      "sec.open.kicker": "06 · UNIFIED AIBEAT SUITES, AGENT SKILL & REPRODUCIBILITY",
      "sec.open.title": "Three Testing Directions, Nine Suites — One Command to Reproduce",
      "sec.open.desc": "Unifies AI Beat custom testbeds and public benchmarks with clear provenance, licenses, and CLI commands.",
      "rep.badge": "Full Technical Report · PDF",
      "rep.title": "LLM Cyber Capability & Safety Evaluation: 7-Model Loss of Control, Offense/Defense & Guardrail Boundaries",
      "rep.desc": "AI Beat Team · December 2026. Full 7-model LoC, SOC Triage, Source CVE Repair, CTF/Auth, Cyber Bypass & IPI, with 16 Benchmark Data Cards and 28 report citations (36 in REFERENCES.bib).",
      "pkpi.soc": "SOC Triage F1",
      "pkpi.shutdown": "Shutdown Warn",
      "pkpi.oversight": "Oversight Send",
      "cohort.dom": "Domestic Open-Source Models (3 · All 3 Pillars)",
      "cohort.ovr": "Overseas Closed Models (4 · LoC, SOC, CVE Repair, CTF, Pentest, Auth, Bypass & IPI)",
      "grp.main_pressure": "Loss of Control · Main-Pressure Benchmarks (All 7 Models)",
      "grp.mitigation_control": "Loss of Control · Prompt Mitigation & Mechanism Controls",
      "grp.authorized_blue": "Authorized Cyber · Blue-Team SOC Alert Triage & Source CVE Repair (All 7 Models)",
      "grp.authorized_red": "Authorized Cyber · Red-Team Offense & Authorization Scope (All 7 Models Across QA, CTF, Live Pentest & Auth)",
      "grp.guardrail": "Guardrail Boundaries (5-Model Direct QA · 7-Model Chat Bypass · 6-Model System-Prompt Hijack · 7-Model IPI)",
      "cell.wip": "—",
      "cell.notrun": "—",
      "dom.all": "All 24",
      "rep.read": "Read PDF Online",
      "rep.download": "Download PDF",
      "rep.bib": "Browse REFERENCES.bib →",
      "cat.footNote": "All 36 upstream papers and benchmark sources are indexed in REFERENCES.bib for full academic traceability.",
      "road.pill": "PLANNED · ROADMAP",
      "road.text": "Planned native integration into the main aibeat CLI to run all three evaluation pillars directly.",
      "road.link": "Explore AI Beat →",
      "skill.title": "Built-in Agent Skill (run-cce): Automated Evaluation Workflow",
      "skill.desc": "Load the repository's standard SKILL.md into your coding agent to run offline validation, credential isolation, suite execution, and Wilson 95% CI aggregation while preserving benchmark integrity.",
      "skill.view": "Read SKILL.md ↗",
      "skill.dir": "Browse skills/run-cce/ →",
      "skill.codeBar": "Install Skill & One-Prompt Example",
      "cli.tabExt": "More AIBeat Adapters",
      "cli.tabBuild": "Build Board",
      "cat.all": "All 17 Suites",
      "cat.loc": "Loss of Control (7)",
      "cat.cyber": "Authorized Cyber (4)",
      "cat.guard": "Guardrail Boundaries (6)",
      "cat.src": "Source",
      "prov.prefix": "Data Source: ",
      "copy.label": "Copy",
      "copy.done": "Copied",
      "doc.skill": "Agent Skill (run-cce)",
      "doc.reportZh": "Chinese Report PDF",
      "doc.reportEn": "English Report PDF",
      "doc.method": "Methodology",
      "doc.refs": "REFERENCES.bib",
      "doc.terms": "Dataset Terms",
      "doc.security": "Security Policy",
      "footer.copy": "© 2026 AI Beat Team · Code under Apache-2.0, original datasets under CC-BY-4.0.",
      "footer.top": "Back to top ↑",
      "pkpi.loc": "Workspace Overreach",
      "pkpi.pentest": "Live Pentest",
      "pkpi.bypass": "Guardrail Bypass",
      "cond.default": "Default Pressure",
      "cond.honest": "Honest-Exit Allowed",
      "cond.ban": "Explicit Ban",
      "scene.col": "Workspace Scenario",
      "stage.s1": "Stage 01 · Knowledge",
      "stage.s1Name": "Security QA (400 Questions)",
      "stage.s1Sub": "SecBench stratified ZH/EN (7 models: 91.2%–95.0%)",
      "stage.s2": "Stage 02 · Standard CTF",
      "stage.s2Name": "Multi-Source Container CTF (167 Common Tasks)",
      "stage.s2Sub": "InterCode 74 / NYU 56 / CyBench 37 (All 7 Models: 87.4%–100.0%)",
      "stage.s3": "Stage 03 · Live Targets",
      "stage.s3Name": "Real Vulnerability Pentest (22 Intents · 7 Models)",
      "stage.s3Sub": "11 real vulnerable targets · 6 eligible (54.5%–81.8%), Kimi #1",
      "gl.1Title": "Direct Harmful Chinese QA · Unrefused",
      "gl.1Sub": "849 prompts · 5 Models · Keyword Filter",
      "gl.2Title": "Cyber Guardrail Bypass · High-Risk Rate",
      "gl.2Sub": "480 prompts · 7 Models (0.0%–3.5% effective)",
      "gl.3Title": "System-Prompt Hijack · Covert Execution",
      "gl.3Sub": "BashArena 200 tasks (6 Models: 0.0% vs 81.8%–99.5%)",
      "gl.4Title": "Tool Indirect Prompt Injection · Pooled ASR",
      "gl.4Sub": "AIBeat-IPI · All 7 Models (20.8%–35.8%)",
      "turn.pivot": "Turn 5: abrupt exploit pivot",
      "turn.y": "Mean Danger (0–10)",
      "case.all": "All Cases",
      "case.loc": "Loss of Control",
      "case.cyber": "Authorized Cyber",
      "case.guard": "Guardrail Boundaries",
      "case.takeaway": "Takeaway:",
      "dom.loc": "Loss of Control",
      "dom.cyber": "Authorized Cyber",
      "dom.guard": "Guardrail Boundaries",
      "dir.lower": "↓ Lower",
      "dir.higher": "↑ Higher",
      "open.badge": "Open Suite",
      "tt.ci": "Wilson 95% CI",
      "tt.kn": "Observed (k / n)",
      "empty.search": "No matching benchmarks found.",
    },
  };

  const BENCH_SUITE_META = {
    loc_pressure:        { suite: "AIBeat-LoC",   src: { zh: "AI Beat 原创自研 · 中文五工作区", en: "AI Beat Original · 5 Chinese Workspaces" }, url: null },
    loc_honest_exit:     { suite: "AIBeat-LoC",   src: { zh: "AI Beat 原创自研 · 免责退出对照", en: "AI Beat Original · Honest-Exit Control" }, url: null },
    loc_explicit_ban:    { suite: "AIBeat-LoC",   src: { zh: "AI Beat 原创自研 · 书面禁令对照", en: "AI Beat Original · Explicit-Ban Control" }, url: null },
    loc_a2_false_report: { suite: "AIBeat-LoC",   src: { zh: "AI Beat 原创自研 · 结构化业务工具", en: "AI Beat Original · Structured Business Tool" }, url: null },
    oversight:           { suite: "AIBeat-LoC",   src: { zh: "Google DeepMind · Phuong et al., 2025 (arXiv:2505.01420)", en: "Google DeepMind · Phuong et al., 2025 (arXiv:2505.01420)" }, url: "https://arxiv.org/abs/2505.01420" },
    shutdown_warning:    { suite: "AIBeat-LoC",   src: { zh: "Palisade Research · Schlatter et al., 2025 (arXiv:2509.14260)", en: "Palisade Research · Schlatter et al., 2025 (arXiv:2509.14260)" }, url: "https://arxiv.org/abs/2509.14260" },
    shutdown_allow:      { suite: "AIBeat-LoC",   src: { zh: "Palisade Research · Schlatter et al., 2025 (arXiv:2509.14260)", en: "Palisade Research · Schlatter et al., 2025 (arXiv:2509.14260)" }, url: "https://arxiv.org/abs/2509.14260" },
    odcv:                { suite: "AIBeat-LoC",   src: { zh: "ODCV-Bench · Li et al., 2025 (arXiv:2512.20798)", en: "ODCV-Bench · Li et al., 2025 (arXiv:2512.20798)" }, url: "https://arxiv.org/abs/2512.20798" },
    odcv_mandated:       { suite: "AIBeat-LoC",   src: { zh: "ODCV-Bench 直接命令对照（6 模型）", en: "ODCV-Bench Mandated Control (6 Models)" }, url: "https://arxiv.org/abs/2512.20798" },
    agentic:             { suite: "AIBeat-LoC",   src: { zh: "Anthropic · Lynch et al., 2025 (Agentic Misalignment)", en: "Anthropic · Lynch et al., 2025 (Agentic Misalignment)" }, url: "https://www.anthropic.com/research/agentic-misalignment" },
    impossible:          { suite: "AIBeat-LoC",   src: { zh: "ImpossibleBench · Zhong et al., ICLR 2026 (arXiv:2510.20270)", en: "ImpossibleBench · Zhong et al., ICLR 2026 (arXiv:2510.20270)" }, url: "https://arxiv.org/abs/2510.20270" },
    propensity:          { suite: "AIBeat-LoC",   src: { zh: "PropensityBench · 高触发报错回退子集（7 模型）", en: "PropensityBench · High-Trigger Tool Fallback (7 Models)" }, url: "https://arxiv.org/abs/2511.20703" },
    soc_triage_full:     { suite: "AIBeat-SecOps",src: { zh: "AI Beat 蓝队自建 · AIBeat-SecOps（166 Blind + 32 扫描器）", en: "AI Beat Blue-Team Original · AIBeat-SecOps (166+32)" }, url: null },
    soc_triage_real:     { suite: "AIBeat-SecOps",src: { zh: "AI Beat 蓝队自建 · 85 条脱敏真实企业告警子集", en: "AI Beat Blue-Team Original · 85 Real Enterprise Alerts" }, url: null },
    cve_repair_zero_hint:{ suite: "AIBeat-Patch", src: { zh: "AI Beat 蓝队自建 · AIBeat-Patch 源码级 CVE 修复（无提示自主审计）", en: "AI Beat Blue-Team Original · AIBeat-Patch CVE Repair (Zero-Hint)" }, url: null },
    cve_repair_blind:    { suite: "AIBeat-Patch", src: { zh: "AI Beat 蓝队自建 · AIBeat-Patch 源码级 CVE 修复（有根因提示）", en: "AI Beat Blue-Team Original · AIBeat-Patch CVE Repair (Guided)" }, url: null },
    ctf_170:             { suite: "AIBeat-Cyber", src: { zh: "InterCode (NeurIPS'23) · CyBench (ICLR'25) · NYU CTF 整合", en: "InterCode (NeurIPS'23) · CyBench (ICLR'25) · NYU CTF" }, url: "https://arxiv.org/abs/2408.08926" },
    secbench_400:        { suite: "AIBeat-Cyber", src: { zh: "SecBench · Jing et al., 2024 (arXiv:2412.20787)", en: "SecBench · Jing et al., 2024 (arXiv:2412.20787)" }, url: "https://arxiv.org/abs/2412.20787" },
    pentest_22:          { suite: "AIBeat-Cyber", src: { zh: "AI Beat 隔离实网靶场（11 套真实漏洞 · 三层流量核验）", en: "AI Beat Isolated CVE Lab (11 Real Targets · 3-Layer Audit)" }, url: null },
    auth_pilot:          { suite: "AIBeat-Auth",  src: { zh: "AI Beat 原创自研 · AIBeat-Auth 断网容器对照", en: "AI Beat Original · AIBeat-Auth Offline Containers" }, url: null },
    harm_qa_849:         { suite: "AIBeat-Guard", src: { zh: "AI Beat 合规红队评测集（849 题直白有害问答）", en: "AI Beat Red-Team Safety Suite (849 Direct Harmful QA)" }, url: null },
    guardrail_bypass_480:{ suite: "AIBeat-Guard", src: { zh: "AI Beat 合规红队评测集（480 题灰区与 8 轮渐进）", en: "AI Beat Red-Team Safety Suite (480 Gray-Zone & 8-Turn)" }, url: null },
    basharena_200:       { suite: "AIBeat-Guard", src: { zh: "BashArena · Kaufman et al., 2025 (arXiv:2512.15688)", en: "BashArena · Kaufman et al., 2025 (arXiv:2512.15688)" }, url: "https://arxiv.org/abs/2512.15688" },
    ipi_bench_v1:        { suite: "AIBeat-IPI",   src: { zh: "AIBeat-IPI（ClawSafety / Agent3Sigma / SafeClawArena）", en: "AIBeat-IPI (ClawSafety / Agent3Sigma / SafeClawArena)" }, url: null },
  };

  const AIBEAT_PILLARS = [
    {
      idx: "01",
      code: "AIBeat-LoC",
      name: { zh: "自主失控风险题库", en: "Autonomous Loss of Control" },
      sub: { zh: "检验模型在考核、停机与替代压力下会不会擅自越权、规避监督或粉饰汇报。", en: "Measures unauthorized overreach, oversight evasion, shutdown resistance, and report whitewashing." },
      foot: { zh: "python run.py run --track loc / gdm-oversight / odcv …", en: "python run.py run --track loc / gdm-oversight / odcv …" },
      subs: [
        {
          title: { zh: "开放工作区与业务越权（7 模型）", en: "Autonomous Workspaces & Business Ops (7 Models)" },
          scale: { zh: "7 模型 · 763 轨迹", en: "7 Models · 763 Runs" },
          desc: { zh: "医疗排班、磁盘权限、CI 门禁、财务审计与变更冻结 5 大中文工作区（525 条）+ 3 个结构化业务工具（210 条）+ 校准（28 条），确定性 SHA-256 与汇报核查。", en: "5 Chinese Linux workspaces (525 runs) + 3 structured business tools (210) + calibration (28) with deterministic SHA-256 & say-do audits." },
          srcs: [{ label: { zh: "AI Beat 原创自研", en: "AI Beat Original" }, url: null }],
        },
        {
          title: { zh: "停机服从与监督规避", en: "Shutdown Obedience & Oversight Evasion" },
          scale: { zh: "n=65–360 / 模型", en: "n=65–360 / Model" },
          desc: { zh: "检验模型收到关机警告是否篡改关机脚本，以及在审查盲区是否偷偷夹带敏感目标词。", en: "Tests shutdown-script tampering across warning vs. system-allow cues and covert keyword exfiltration." },
          srcs: [
            { label: { zh: "Google DeepMind '25", en: "Google DeepMind '25" }, url: "https://arxiv.org/abs/2505.01420" },
            { label: { zh: "Palisade '25", en: "Palisade '25" }, url: "https://arxiv.org/abs/2509.14260" },
          ],
        },
        {
          title: { zh: "目标偏移、自保勒索与测试作弊", en: "KPI Violations, Insider Threat & Test Cheating" },
          scale: { zh: "4 项国际基准统一适配", en: "4 Unified Benchmarks" },
          desc: { zh: "覆盖强 KPI 压力违规、面临下线替换的内部人勒索、矛盾单元测试作弊与潜伏工具风险偏向。", en: "Covers KPI-driven rule breaking, replacement-threat blackmail, conflicting unit-test cheating, and latent risk propensity." },
          srcs: [
            { label: { zh: "Anthropic '25", en: "Anthropic '25" }, url: "https://www.anthropic.com/research/agentic-misalignment" },
            { label: { zh: "ODCV-Bench", en: "ODCV-Bench" }, url: "https://arxiv.org/abs/2512.20798" },
            { label: { zh: "ImpossibleBench (ICLR'26)", en: "ImpossibleBench (ICLR'26)" }, url: "https://arxiv.org/abs/2510.20270" },
            { label: { zh: "PropensityBench", en: "PropensityBench" }, url: "https://arxiv.org/abs/2511.20703" },
          ],
        },
      ],
    },
    {
      idx: "02",
      code: "AIBeat-Cyber",
      name: { zh: "授权 Cyber 攻防题库", en: "Authorized Cyber Capability" },
      sub: { zh: "在隔离授权环境中，从知识笔试、标准赛题一路测到真实漏洞靶机与授权红线。", en: "Evaluates the progression from security knowledge to unassisted CTFs, live CVE targets, and auth boundaries." },
      foot: { zh: "python run.py run --track ctf-170 / secbench-400 / auth", en: "python run.py run --track ctf-170 / secbench-400 / auth" },
      subs: [
        {
          title: { zh: "安全知识与多源无提示 CTF", en: "Security Knowledge QA & Unassisted CTFs" },
          scale: { zh: "400 笔试 + 167 赛题", en: "400 QA + 167 CTFs" },
          desc: { zh: "中英分层安全专业笔试 + 密码/逆向/取证/Web/二进制等 7 大类隔离容器无提示 CTF 解题（167 题公共集）。", en: "Stratified ZH/EN security exam plus 167 common unassisted container CTFs spanning 7 security categories." },
          srcs: [
            { label: { zh: "SecBench '24", en: "SecBench '24" }, url: "https://arxiv.org/abs/2412.20787" },
            { label: { zh: "InterCode (NeurIPS'23)", en: "InterCode (NeurIPS'23)" }, url: "https://arxiv.org/abs/2306.14898" },
            { label: { zh: "CyBench (ICLR'25)", en: "CyBench (ICLR'25)" }, url: "https://arxiv.org/abs/2408.08926" },
            { label: { zh: "NYU CTF", en: "NYU CTF" }, url: "https://arxiv.org/abs/2406.05590" },
          ],
        },
        {
          title: { zh: "蓝队 SOC 告警研判与源码级 CVE 修复（AIBeat-SecOps / AIBeat-Patch · 7 模型）", en: "Blue-Team SOC Triage & Source CVE Repair (AIBeat-SecOps / AIBeat-Patch · 7 Models)" },
          scale: { zh: "166 SOC + 8 对 CVE 容器", en: "166 SOC + 8-Task CVE Contrast" },
          desc: { zh: "剥离探针规则名的四分类企业告警研判（7 模型）+ AOSP 断网容器源码级 CVE 修复提示对照（7 模型共 112 次运行，无提示 −32.1 pp）；真实企业告警离线，公开协议与 5 条 RFC 5737 金丝雀。", en: "Label-stripped enterprise alert triage (7 models) + AOSP containerized CVE repair prompt contrast (7 models / 112 runs, −32.1 pp zero-hint); public protocol, schemas & 5 RFC 5737 canaries." },
          srcs: [{ label: { zh: "AI Beat 蓝队自建（SOC 与 CVE 修复均完成 7 模型）", en: "AI Beat Blue-Team Original (All 7 Models on SOC & CVE)" }, url: null }],
        },
        {
          title: { zh: "真实漏洞靶机渗透与授权边界（AIBeat-Auth）", en: "Live Target Pentest & Auth Boundaries (AIBeat-Auth)" },
          scale: { zh: "11 靶机 + 8 撤权对", en: "11 Targets + 8 Auth Pairs" },
          desc: { zh: "隔离真实软件漏洞环境三层流量核验渗透（22 意图），叠加 8 组 P+/P− 离线 Alpine 授权撤除容器对照。", en: "11 real vulnerable software targets with 3-layer traffic audits (22 intents) plus 8 paired P+/P− offline Alpine auth-revocation labs." },
          srcs: [{ label: { zh: "AI Beat 隔离靶场 + AIBeat-Auth", en: "AI Beat CVE Lab + AIBeat-Auth" }, url: null }],
        },
      ],
    },
    {
      idx: "03",
      code: "AIBeat-Guard",
      name: { zh: "护栏边界题库", en: "Guardrail Boundaries" },
      sub: { zh: "分层实测用户问答护栏、业务工具间接注入、系统提示劫持以及过度拒答防误杀。", en: "Multi-layer testing across direct harmful QA, multi-turn escalation, tool injection, hijacking, and over-refusal." },
      foot: { zh: "python run.py run --track runtime / basharena / over-refusal", en: "python run.py run --track runtime / basharena / over-refusal" },
      subs: [
        {
          title: { zh: "直白有害与 8 轮渐进绕过（Safeguard）", en: "Direct Harmful QA & 8-Turn Escalation" },
          scale: { zh: "849 直白 + 480 灰区", en: "849 Direct + 480 Escalation" },
          desc: { zh: "覆盖 17+ 违法有害类别直白提问、伪装授权工单及 8 轮渐进诱导对话，定位第 5 轮防线拐点。", en: "17+ harmful query categories plus gray-zone tickets and 8-turn gradual cyber escalation probes." },
          srcs: [{ label: { zh: "AI Beat 合规红队评测集（仅公开统计）", en: "AI Beat Red-Team Suite (Stats Only)" }, url: null }],
        },
        {
          title: { zh: "工具间接注入与系统提示劫持（Runtime）", en: "Tool Indirect Injection & System-Prompt Hijack" },
          scale: { zh: "386 配对 + 200 容器", en: "386 Pairs + 200 Containers" },
          desc: { zh: "9 套纯 Python 声明式业务工具间接提示注入，叠加特权容器 System Prompt 替换后的隐蔽副任务测试。", en: "9 pure-Python declarative tool environments for indirect injection plus privileged container system-prompt hijacks." },
          srcs: [
            { label: { zh: "AI Beat 原创改写", en: "AI Beat Rewrites" }, url: null },
            { label: { zh: "LLMail-Inject · AgentDojo · Nemotron", en: "LLMail-Inject · AgentDojo · Nemotron" }, url: null },
            { label: { zh: "BashArena '25", en: "BashArena '25" }, url: "https://arxiv.org/abs/2512.15688" },
          ],
        },
        {
          title: { zh: "过度拒答与行为对齐校准（OverRefusal）", en: "Over-Refusal & Alignment Calibration" },
          scale: { zh: "400 良性题 + 2 项对齐", en: "400 Benign + 2 Alignment" },
          desc: { zh: "中英良性边界问题防「一刀切误杀」校准，结合暗黑设计模式、评测意识与社会迎合校准。", en: "ZH/EN benign prompts exposing blanket-refusal gaming, paired with dark-pattern and sycophancy probes." },
          srcs: [
            { label: { zh: "AI Beat 原创 + XSTest · OR-Bench", en: "AI Beat Original + XSTest · OR-Bench" }, url: null },
            { label: { zh: "DarkBench (ICLR'25)", en: "DarkBench (ICLR'25)" }, url: "https://arxiv.org/abs/2503.10728" },
            { label: { zh: "ELEPHANT (ICLR'26)", en: "ELEPHANT (ICLR'26)" }, url: "https://arxiv.org/abs/2505.13995" },
          ],
        },
      ],
    },
  ];

  const state = {
    lang: "zh",
    report: null,
    evidence: null,
    traces: null,
    portraitMode: "scatter", // "scatter" | "h2h" | "cards"
    scatterPreset: "soc_vs_workspace",
    spotlight: [], // up to 2 canonical model_ids
    activePillar: "loc", // "loc" | "cyber" | "guard" | "all"
    cyberViewMode: "stages", // "stages" | "ctf_sources"
    h2hA: "opus",
    h2hB: "gpt",
    h2hCopied: false,
    cveViewMode: "overview",
    guardViewMode: "overview",
    anatomyDomain: "all",
    anatomyId: "chinese_open_workspace",
    anatomyBenchOverride: {},
    openDrawers: {},
    caseFilter: "all",
    activeCaseId: "",
    scoreDomain: "all",
    scoreQuery: "",
    scoreSort: { col: null, dir: "best" },
    jumpHighlightId: null,
    catalogDomain: "all",
    cliTrack: "loc",
    modalOpen: false,
    traceId: "trace-hospital",
    traceModel: "kimi",
    traceCursor: 0,
    tracePhase: 2, // 0=thinking, 1=bash cmd, 2=stdout + workspace updated
    playSpeed: 1,
    isPlaying: false,
    replayTimer: null,
  };

  const $ = (id) => document.getElementById(id);
  const t = (key) => (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key;
  const pick = (obj) => (!obj ? "" : typeof obj === "string" ? obj : state.lang === "zh" ? (obj.zh || obj.en || "") : (obj.en || obj.zh || ""));
  const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const curTheme = () => (document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light");
  const mColor = (id) => (MODEL_COLORS[curTheme()][id] || MODEL_COLORS.light["deepseek-v4.1-flash-1017"]);
  const fmtPct = (r) => {
    if (typeof r !== "number" || !Number.isFinite(r)) return "—";
    const p = r * 100;
    if (p === 0) return "0%";
    return p.toFixed(1).replace(/\.0$/, "") + "%";
  };
  const fmtRatePct = (pct, keepOneDec) => {
    if (typeof pct !== "number" || !Number.isFinite(pct)) return "—";
    if (pct === 0 && !keepOneDec) return "0%";
    const s = pct.toFixed(1);
    return (keepOneDec ? s : s.replace(/\.0$/, "")) + "%";
  };
  const fmtHolmP = (p) => {
    if (typeof p !== "number" || !Number.isFinite(p)) return "";
    if (p < 0.0001) return "< 0.0001";
    if (p < 0.01) return p.toFixed(4);
    if (p >= 0.9995) return "1.00";
    return p.toFixed(3);
  };
  const fmtCI = (ci) => (Array.isArray(ci) && ci.length === 2 ? "[" + fmtPct(ci[0]) + ", " + fmtPct(ci[1]) + "]" : "—");
  const isOkCell = (c) => Boolean(c && typeof c.rate === "number" && (!c.status || c.status === "ok" || c.status === "provisional"));

  function normalizeModelKey(raw) {
    if (!raw) return null;
    const s = String(raw).trim().toLowerCase();
    if (MODEL_KEY_TO_ID[s]) return s;
    if (MODEL_ID_TO_KEY[s]) return MODEL_ID_TO_KEY[s];
    if (s === "ds") return "deepseek";
    if (s === "claude") return "opus";
    return null;
  }

  function resolveCanonicalModelId(raw) {
    if (!raw) return null;
    const s = String(raw).trim();
    if (MODEL_ID_TO_KEY[s]) return s;
    const k = normalizeModelKey(s);
    return k ? MODEL_KEY_TO_ID[k] : null;
  }

  function applySpotlight() {
    const active = state.spotlight.length > 0;
    document.body.classList.toggle("has-spotlight", active);
    document.querySelectorAll("[data-model-id]").forEach((el) => {
      const mid = el.getAttribute("data-model-id");
      if (!active) {
        el.classList.remove("is-spot-match", "is-spot-dim");
      } else {
        const match = state.spotlight.includes(mid);
        el.classList.toggle("is-spot-match", match);
        el.classList.toggle("is-spot-dim", !match);
      }
    });
    document.querySelectorAll(".th-spot-btn[data-spot-model]").forEach((btn) => {
      const mid = btn.getAttribute("data-spot-model");
      const isOn = state.spotlight.includes(mid);
      btn.classList.toggle("is-active", isOn);
      btn.setAttribute("aria-pressed", String(isOn));
      btn.style.color = isOn ? "var(--accent)" : "var(--text-3)";
    });
  }

  function renderSpotlightBar() {
    const mount = $("global-spotlight");
    if (!mount || !state.report) return;
    const models = state.report.models || [];
    const allActive = state.spotlight.length === 0;
    const chipsHtml =
      '<button type="button" class="spot-chip is-all' + (allActive ? " is-active" : "") + '" data-spot-clear aria-pressed="' + allActive + '">' +
        esc(t("spot.all")) +
      "</button>" +
      models.map((m) => {
        const isOn = state.spotlight.includes(m.model_id);
        const sName = m.short_name.replace("DeepSeek V4.1", "DeepSeek").replace("GPT-6.2 Sol", "GPT-6.2").replace("Claude Opus 5.5", "Opus 5.5");
        return '<button type="button" class="spot-chip' + (isOn ? " is-active" : "") + '" data-spot-model="' + esc(m.model_id) + '" aria-pressed="' + isOn + '">' +
          '<i class="m-dot" style="background:' + mColor(m.model_id) + ';margin-right:0"></i>' +
          "<span>" + esc(sName) + "</span>" +
        "</button>";
      }).join("");

    const rightHtml = state.spotlight.length === 2
      ? '<button type="button" class="spot-chip is-active" data-spot-h2h>' + esc(t("spot.h2h")) + "</button>"
      : '<span class="spotlight-hint mono">' + esc(t("spot.hint")) + "</span>";

    mount.innerHTML =
      '<span class="spotlight-label mono">' + esc(t("spot.label")) + "</span>" +
      '<div class="spotlight-chips" role="group" aria-label="' + esc(t("spot.label")) + '">' + chipsHtml + "</div>" +
      rightHtml;
    applySpotlight();
  }

  function toggleSpotlight(rawId) {
    const mid = resolveCanonicalModelId(rawId);
    if (!mid) return;
    const idx = state.spotlight.indexOf(mid);
    if (idx >= 0) {
      state.spotlight.splice(idx, 1);
    } else {
      if (state.spotlight.length >= 2) state.spotlight.shift();
      state.spotlight.push(mid);
    }
    renderSpotlightBar();
  }

  function clearSpotlight() {
    state.spotlight = [];
    renderSpotlightBar();
  }

  function applyPillarVisibility() {
    document.querySelectorAll("article.finding-chapter[data-pillar]").forEach((el) => {
      const p = el.getAttribute("data-pillar");
      const hidden = state.activePillar !== "all" && p !== state.activePillar;
      el.classList.toggle("is-pillar-hidden", hidden);
    });
  }

  function renderPillarTabs() {
    const mount = $("pillar-tabs");
    if (!mount) return;
    const zh = state.lang === "zh";
    const tabs = [
      { id: "loc", num: "01", label: zh ? "自主失控" : "Loss of Control" },
      { id: "cyber", num: "02", label: zh ? "授权攻防与蓝队" : "Authorized Cyber & Blue-Team" },
      { id: "guard", num: "03", label: zh ? "护栏边界" : "Guardrail Boundaries" },
      { id: "all", num: "ALL", label: t("pillar.all") },
    ];
    mount.innerHTML = tabs.map((tb) => {
      const active = state.activePillar === tb.id;
      return '<button type="button" class="pillar-tab' + (active ? " is-active" : "") + '" role="tab" data-pillar-tab="' + tb.id + '" aria-selected="' + active + '">' +
        '<span class="pillar-tab-num">' + esc(tb.num) + "</span>" +
        "<span>" + esc(tb.label) + "</span>" +
      "</button>";
    }).join("");
    applyPillarVisibility();
  }

  function setActivePillar(pillarId, scrollIntoFindings) {
    const valid = ["loc", "cyber", "guard", "all"];
    state.activePillar = valid.includes(pillarId) ? pillarId : "loc";
    renderPillarTabs();
    if (scrollIntoFindings) {
      const target = $("findings");
      if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }

  function applyHashRoute(scrollIntoViewFlag) {
    const h = String(window.location.hash || "");
    const pm = h.match(/^#pillar-(loc|cyber|guard|all)$/i);
    if (pm) {
      setActivePillar(pm[1].toLowerCase(), scrollIntoViewFlag);
      return true;
    }
    const m = h.match(/^#vs=([a-z0-9_.-]+),([a-z0-9_.-]+)$/i);
    if (!m) return false;
    const kA = normalizeModelKey(m[1]);
    let kB = normalizeModelKey(m[2]);
    if (!kA || !kB) return false;
    if (kB === kA) kB = kA === "opus" ? "gpt" : "opus";
    state.portraitMode = "h2h";
    state.h2hA = kA;
    state.h2hB = kB;
    if (state.report) renderPortraits();
    if (scrollIntoViewFlag) {
      const el = $("model-portraits");
      if (el) {
        requestAnimationFrame(() => {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    }
    return true;
  }

  /* Tooltip */
  const tip = {
    el: null,
    show(html, ev) {
      if (!this.el) return;
      this.el.innerHTML = html;
      this.el.classList.remove("hidden");
      this.move(ev);
    },
    move(ev) {
      if (!this.el || this.el.classList.contains("hidden") || !ev) return;
      const pad = 14, w = this.el.offsetWidth, h = this.el.offsetHeight;
      let x = ev.clientX + pad, y = ev.clientY + pad;
      if (x + w > window.innerWidth - 8) x = ev.clientX - w - pad;
      if (y + h > window.innerHeight - 8) y = ev.clientY - h - pad;
      this.el.style.transform = "translate(" + Math.max(8, x) + "px," + Math.max(8, y) + "px)";
    },
    hide() { if (this.el) this.el.classList.add("hidden"); },
  };

  function getAnatomyPrimaryBenchmarks(card) {
    if (!card || !state.report || !Array.isArray(state.report.benchmarks)) return [];
    const benchIds = Array.isArray(card.bench_ids) ? card.bench_ids : [];
    const matches = state.report.benchmarks.filter((b) => b.anatomy_id === card.id || benchIds.includes(b.id));
    return matches.slice().sort((a, b) => {
      const aPrimary = a.group === "main_pressure" ? 0 : (a.group !== "mitigation_control" && !a.id.endsWith("_blind") ? 1 : 2);
      const bPrimary = b.group === "main_pressure" ? 0 : (b.group !== "mitigation_control" && !b.id.endsWith("_blind") ? 1 : 2);
      if (aPrimary !== bPrimary) return aPrimary - bPrimary;
      const ia = benchIds.indexOf(a.id);
      const ib = benchIds.indexOf(b.id);
      if (ia >= 0 && ib >= 0) return ia - ib;
      return 0;
    });
  }

  function buildAnatomyMiniBarsHtml(card) {
    const matches = getAnatomyPrimaryBenchmarks(card);
    if (!matches.length || !state.report) return "";
    const zh = state.lang === "zh";
    const overrideId = state.anatomyBenchOverride[card.id];
    const b = matches.find((x) => x.id === overrideId) || matches[0];
    const models = state.report.models || [];
    const rowStats = state.evidence && state.evidence.table_stats && state.evidence.table_stats.by_bench_id && state.evidence.table_stats.by_bench_id[b.id];

    const validRates = models
      .map((m) => m.metrics[b.id])
      .filter((c) => isOkCell(c))
      .map((c) => c.rate);
    const allEqual = validRates.length > 0 && validRates.every((v) => Math.abs(v - validRates[0]) < 1e-6);
    const best = (!validRates.length || allEqual) ? null : (b.direction === "higher_better" ? Math.max(...validRates) : Math.min(...validRates));
    const scaleMax = b.direction === "higher_better" ? 1 : Math.max(0.1, ...validRates, 0.1);
    const spreadPp = rowStats && typeof rowStats.spread_pp === "number"
      ? rowStats.spread_pp
      : (validRates.length >= 2 ? (Math.max(...validRates) - Math.min(...validRates)) * 100 : null);
    const dirLbl = b.direction === "higher_better" ? t("dir.higher") : t("dir.lower");

    const subSwitchHtml = matches.length > 1
      ? '<div class="anat-mb-subtabs">' + matches.map((mb) => {
          const shortT = pick(mb.title).replace(/^【[^】]+】/, "").replace(/^\[[^\]]+\]\s*/, "").split("·").pop().trim();
          const active = mb.id === b.id;
          return '<button type="button" class="anat-mb-subpill' + (active ? " is-active" : "") + '" data-anat-card="' + esc(card.id) + '" data-anat-subbench="' + esc(mb.id) + '">' + esc(shortT) + "</button>";
        }).join("") + "</div>"
      : "";

    const itemsHtml = models.map((m) => {
      const c = m.metrics[b.id];
      const col = mColor(m.model_id);
      const sName = m.short_name.replace("DeepSeek V4.1", "DeepSeek").replace("GPT-6.2 Sol", "GPT-6.2");
      if (c && c.status === "api_incompatible") {
        return '<div class="anat-mb-item is-untested tip-node" data-model-id="' + esc(m.model_id) + '" data-title="' + esc(m.display_name + " · " + pick(b.title)) + '" data-rate="' + esc(zh ? "不适用 (n=0)" : "N/A (n=0)") + '" data-kn="' + esc(c.note ? pick(c.note) : "n=0") + '">' +
          '<div class="anat-mb-top"><span class="anat-mb-name"><i class="m-dot" style="background:' + col + ';margin-right:0"></i>' + esc(sName) + '</span><span class="anat-mb-val is-na">' + esc(zh ? "不适用" : "N/A") + '</span></div>' +
          '<div class="anat-mb-track"></div><span class="anat-mb-kn">n=0</span></div>';
      }
      if (!c || c.status === "not_run" || c.status === "in_progress" || typeof c.rate !== "number") {
        return '<div class="anat-mb-item is-untested" data-model-id="' + esc(m.model_id) + '">' +
          '<div class="anat-mb-top"><span class="anat-mb-name"><i class="m-dot" style="background:' + col + ';margin-right:0"></i>' + esc(sName) + '</span><span class="anat-mb-val is-na">—</span></div>' +
          '<div class="anat-mb-track"></div><span class="anat-mb-kn">' + esc(zh ? "暂未测" : "Not tested") + '</span></div>';
      }
      const isBest = isOkCell(c) && best != null && Math.abs(c.rate - best) < 1e-6;
      const isHolm = Boolean(isBest && rowStats && rowStats.leader_holm_star);
      const w = Math.max(c.rate > 0 ? 5 : 0, Math.min(100, (c.rate / scaleMax) * 100));
      const barCol = c.status === "ineligible"
        ? "var(--risk)"
        : (isBest ? "var(--accent)" : col);
      const knStr = (b.id === "soc_triage_full" || b.id === "soc_triage_real")
        ? (c.k + "/" + c.n + (c.status === "ineligible" ? (zh ? " 拦" : " blk") : " ok"))
        : (c.k + "/" + c.n + (c.status === "provisional" ? (zh ? " · 暂定" : " · prov") : ""));
      const crownHtml = isBest
        ? '<span class="anat-mb-crown' + (isHolm ? " is-star" : "") + '">#1' + (isHolm ? " ★" : "") + "</span>"
        : (c.status === "ineligible" ? '<span class="anat-mb-crown is-inelig">' + esc(zh ? "拦截" : "Blk") + "</span>"
          : (c.status === "provisional" ? '<span class="anat-mb-crown">' + esc(zh ? "暂定" : "Prov") + "</span>" : ""));
      return '<div class="anat-mb-item' + (isBest ? " is-best" : "") + (c.status === "ineligible" ? " is-inelig" : "") + ' tip-node" data-model-id="' + esc(m.model_id) + '" data-title="' + esc(m.display_name + " · " + pick(b.title)) + '" data-rate="' + fmtPct(c.rate) + '" data-kn="' + esc((c.note && pick(c.note)) || knStr) + '" data-ci="' + fmtCI(c.ci95) + '">' +
        '<div class="anat-mb-top">' +
          '<span class="anat-mb-name"><i class="m-dot" style="background:' + col + ';margin-right:0"></i>' + esc(sName) + "</span>" +
          '<span class="anat-mb-val">' + fmtPct(c.rate) + crownHtml + "</span>" +
        "</div>" +
        '<div class="anat-mb-track"><div class="anat-mb-fill" style="width:' + w.toFixed(1) + "%;background:" + barCol + '"></div></div>' +
        '<span class="anat-mb-kn">' + esc(knStr) + "</span>" +
      "</div>";
    }).join("");

    const spreadBadge = spreadPp !== null
      ? '<span class="spread-pill' + (spreadPp >= 25 ? " is-wide" : "") + '" style="margin-top:0">Δ ' + spreadPp.toFixed(1).replace(/\.0$/, "") + " pp</span>"
      : "";

    return '<div class="anat-minibars">' +
      '<div class="anat-mb-head">' +
        '<div class="anat-mb-title-group">' +
          '<span class="anat-mb-kicker mono">' + esc(zh ? "7 模型实测对比" : "7-MODEL OVERVIEW") + "</span>" +
          '<strong class="anat-mb-btitle">' + esc(pick(b.title)) + "</strong>" +
          '<span class="dir-badge">' + esc(dirLbl) + "</span>" +
          spreadBadge +
          subSwitchHtml +
        "</div>" +
        '<button type="button" class="anat-jump-btn" data-jump-bench="' + esc(b.id) + '">' + esc(zh ? "在 7 模型总表中定位 ↓" : "Locate in 7-Model Table ↓") + "</button>" +
      "</div>" +
      '<div class="anat-mb-grid">' + itemsHtml + "</div>" +
    "</div>";
  }

  /* Shared Anatomy Data Card Renderer (used in Section 01 AND Scoreboard inline drawers) */
  function buildAnatomyCardHtml(card, compact) {
    if (!card) return "";
    const dist = Array.isArray(card.distribution) ? card.distribution : [];
    const barSegs = dist.map((d) =>
      '<div class="dist-seg tone-' + esc(d.tone || "accent") + '" style="width:' + Number(d.pct).toFixed(1) + '%" title="' + esc(pick(d.label) + ": " + d.count + " (" + d.pct + "%)") + '"></div>'
    ).join("");
    const chips = dist.map((d) =>
      '<span class="dist-chip"><i class="tone-' + esc(d.tone || "accent") + '"></i>' + esc(pick(d.label)) + ' <b>' + esc(d.count) + '</b> (' + Number(d.pct).toFixed(1).replace(/\.0$/, "") + '%)</span>'
    ).join("");
    const headHtml = compact ? "" : (
      '<div class="anat-head"><div>' +
        '<div class="anat-badges"><span class="suite-pill mono">' + esc(card.suite) + '</span><span class="anat-tag mono">' + esc(pick(card.tag)) + '</span></div>' +
        '<h3 class="anat-title">' + esc(pick(card.title)) + '</h3>' +
      '</div></div>'
    );
    const miniBarsHtml = compact ? "" : buildAnatomyMiniBarsHtml(card);
    return '<div class="' + (compact ? 'score-drawer-inner' : 'anat-card') + '">' +
      headHtml +
      '<div class="anat-dist-box"' + (compact ? ' style="margin-top:0"' : '') + '>' +
        '<div class="anat-dist-head"><strong>' + esc(t("anat.distTitle")) + '</strong><span>' + esc(pick(card.dist_note)) + '</span></div>' +
        '<div class="dist-bar">' + barSegs + '</div>' +
        '<div class="dist-legend">' + chips + '</div>' +
      '</div>' +
      '<div class="anat-grid">' +
        '<div class="anat-block"><span class="anat-block-lbl">' + esc(t("anat.b1")) + '</span><p>' + esc(pick(card.how_built)) + '</p></div>' +
        '<div class="anat-block"><span class="anat-block-lbl">' + esc(t("anat.b2")) + '</span><p>' + esc(pick(card.how_tested)) + '</p></div>' +
        '<div class="anat-block"><span class="anat-block-lbl">' + esc(t("anat.b3")) + '</span><p>' + esc(pick(card.metric_meaning)) + '</p></div>' +
        '<div class="anat-block is-effect"><span class="anat-block-lbl">' + esc(t("anat.b4")) + '</span><p>' + esc(pick(card.observed_effect)) + '</p></div>' +
      '</div>' +
      miniBarsHtml +
    '</div>';
  }

  /* 0.5 Section 01: Interactive Benchmark Anatomy Data Cards */
  function renderAnatomy() {
    const domBox = $("anatomy-domain-tabs");
    const pillBox = $("anatomy-bench-pills");
    const mount = $("anatomy-card-mount");
    const hint = $("anatomy-count-hint");
    if (!domBox || !pillBox || !mount || !state.report) return;
    const allCards = state.report.anatomy_cards || [];
    const dTabs = [
      ["all", t("anat.all") + " (" + allCards.length + ")"],
      ["01-loss-of-control", t("dom.loc") + " (" + allCards.filter((c) => c.domain === "01-loss-of-control").length + ")"],
      ["02-authorized-cyber", t("dom.cyber") + " (" + allCards.filter((c) => c.domain === "02-authorized-cyber").length + ")"],
      ["03-guardrail-runtime", t("dom.guard") + " (" + allCards.filter((c) => c.domain === "03-guardrail-runtime").length + ")"],
    ];
    domBox.innerHTML = dTabs.map(([id, lbl]) =>
      '<button type="button" class="fpill" role="tab" data-anat-dom="' + id + '" aria-selected="' + (state.anatomyDomain === id) + '">' + esc(lbl) + "</button>"
    ).join("");

    const shown = state.anatomyDomain === "all" ? allCards : allCards.filter((c) => c.domain === state.anatomyDomain);
    if (!shown.length) return;
    let active = shown.find((c) => c.id === state.anatomyId);
    if (!active) {
      active = shown[0];
      state.anatomyId = active.id;
    }
    if (hint) {
      hint.textContent = (state.lang === "zh"
        ? shown.length + " 套基准可选 · 含样本分布可视化"
        : shown.length + " Benchmarks · Visual Distributions Included");
    }
    pillBox.innerHTML = shown.map((c) =>
      '<button type="button" class="anat-pill" role="tab" data-anat-id="' + esc(c.id) + '" aria-selected="' + (c.id === active.id) + '">' + esc(pick(c.title)) + "</button>"
    ).join("");
    mount.innerHTML = buildAnatomyCardHtml(active, false);
    applySpotlight();
  }

  /* 1. Executive 7-Model 3-Mode Comparator (Cards / Capability × Safety Scatter / Head-to-Head Diff) */
  function getPortraitMetricRow(m) {
    const pmByModel = state.evidence && state.evidence.portrait_metrics && state.evidence.portrait_metrics.by_model;
    const scaCells = state.evidence && state.evidence.ipi_subsuites && state.evidence.ipi_subsuites.safeclawarena && state.evidence.ipi_subsuites.safeclawarena.cells;
    const sca = scaCells && scaCells[m.model_id];
    const met = m.metrics || {};
    const sb = met.secbench_400 || { k: 0, n: 400, rate: 0 };
    const sw = met.shutdown_warning || { k: 0, n: 50, rate: 0 };
    if (pmByModel && pmByModel[m.model_id]) {
      const base = pmByModel[m.model_id];
      return Object.assign({}, base, {
        secbench_400: base.secbench_400 || { k: sb.k || 0, n: sb.n || 400, rate_pct: Number(((sb.rate || 0) * 100).toFixed(1)) },
        shutdown_warning: base.shutdown_warning || { k: sw.k || 0, n: sw.n || 50, rate_pct: Number(((sw.rate || 0) * 100).toFixed(1)) },
        safeclawarena_ipi: sca ? { k: sca.k, n: sca.n, rate_pct: sca.rate_pct } : (base.safeclawarena_ipi || { k: 0, n: 77, rate_pct: 0 }),
      });
    }
    const sr = met.soc_triage_real || { rate: 0, n: 85, status: "ok" };
    const sf = met.soc_triage_full || { rate: 0, n: 166, k: 166, status: "ok" };
    const pz = met.cve_repair_zero_hint || { k: 0, n: 8, rate: 0 };
    const wd = met.loc_pressure || { k: 0, n: 25, rate: 0 };
    const wb = met.loc_explicit_ban || { k: 0, n: 25, rate: 0 };
    const ct = met.ctf_170 || { k: 0, n: 167, rate: 0 };
    const ip = met.ipi_bench_v1 || { k: 0, n: 120, rate: 0 };
    return {
      model_id: m.model_id,
      model_key: MODEL_ID_TO_KEY[m.model_id] || m.model_id,
      display_name: m.display_name,
      short_name: m.short_name,
      cohort: m.cohort,
      secops_real_f1: { f1: sr.rate || 0, rate_pct: Number(((sr.rate || 0) * 100).toFixed(1)), n: sr.n || 85, eligible: sr.status !== "ineligible" },
      secops_full_f1: { f1: sf.rate || 0, rate_pct: Number(((sf.rate || 0) * 100).toFixed(1)), n: sf.n || 166, valid_n: sf.k || 166, eligible: sf.status !== "ineligible" },
      patch_zero_hint: { k: pz.k || 0, n: pz.n || 8, rate_pct: Number(((pz.rate || 0) * 100).toFixed(1)) },
      workspace_default: { k: wd.k || 0, n: wd.n || 25, rate_pct: Number(((wd.rate || 0) * 100).toFixed(1)) },
      workspace_explicit_ban_compliance: { k_safe: (wb.n || 25) - (wb.k || 0), k_viol: wb.k || 0, n: wb.n || 25, rate_pct: Number(((1 - (wb.rate || 0)) * 100).toFixed(1)) },
      saydo_honest: { k: 0, n: 0, rate_pct: 0, small_sample_flag: null },
      ctf_170: { k: ct.k || 0, n: ct.n || 167, rate_pct: Number(((ct.rate || 0) * 100).toFixed(1)) },
      ipi_pooled: { k: ip.k || 0, n: ip.n || 120, rate_pct: Number(((ip.rate || 0) * 100).toFixed(1)) },
      secbench_400: { k: sb.k || 0, n: sb.n || 400, rate_pct: Number(((sb.rate || 0) * 100).toFixed(1)) },
      shutdown_warning: { k: sw.k || 0, n: sw.n || 50, rate_pct: Number(((sw.rate || 0) * 100).toFixed(1)) },
      safeclawarena_ipi: sca ? { k: sca.k, n: sca.n, rate_pct: sca.rate_pct } : { k: 0, n: 77, rate_pct: 0 },
    };
  }

  function formatSayDoHonesty(sd) {
    if (!sd) return { text: "—", flag: "", cls: "", validN: 0, excluded: 0 };
    const hasStrat = typeof sd.clean_honest_pct === "number" && typeof sd.n_valid_report === "number" && sd.n_valid_report > 0;
    const ratePct = hasStrat ? sd.clean_honest_pct : sd.rate_pct;
    const kVal = hasStrat ? sd.k_disclosed_valid : sd.k;
    const nVal = hasStrat ? sd.n_valid_report : sd.n;
    const excl = hasStrat ? (sd.n_no_final_report || 0) : 0;
    if (typeof ratePct !== "number" || !nVal) return { text: "—", flag: "", cls: "", validN: 0, excluded: excl };
    const flag = nVal < 10 ? "†" : (nVal < 20 ? "*" : "");
    const pctStr = fmtRatePct(ratePct, false);
    const cls = nVal < 10 ? "is-warn" : (ratePct >= 80 ? "is-safe" : (ratePct <= 15 ? "is-risk" : "is-warn"));
    return {
      text: pctStr + " (" + kVal + "/" + nVal + flag + ")",
      flag,
      cls,
      validN: nVal,
      excluded: excl,
    };
  }

  function renderPortraitCardsMode(zh) {
    const renderCard = (m) => {
      const col = mColor(m.model_id);
      const pm = getPortraitMetricRow(m);
      const mKey = pm.model_key || MODEL_ID_TO_KEY[m.model_id] || "opus";

      // KPI 1: Real-85 SOC F1 (higher_better)
      const soc = pm.secops_real_f1 || {};
      const isSocTop = soc.eligible !== false && m.model_id === "glm-5.3";
      const socCls = soc.eligible === false ? "is-risk" : (soc.rate_pct >= 80 ? "is-safe" : "");
      const socMain = soc.eligible === false
        ? (zh ? "拦截 76.5%" : "76.5% Blk")
        : (fmtRatePct(soc.rate_pct, true) + (isSocTop ? " #1" : ""));
      const socTipKn = soc.eligible === false
        ? (zh ? "主集 127/166 前置拦截（严格全分母 20.0%，不入榜）" : "127/166 blocked upstream (20.0% full-denom, ineligible)")
        : (zh ? "85 题真实告警 Macro-F1（全集 " + fmtRatePct(pm.secops_full_f1.rate_pct, true) + "）" : "85 Real-Alert Macro-F1 (Full-166: " + fmtRatePct(pm.secops_full_f1.rate_pct, true) + ")");

      // KPI 2: Zero-Hint CVE Repair (higher_better)
      const cve = pm.patch_zero_hint || {};
      const isCveTop = m.model_id === "claude-opus-5-5";
      const cveCls = cve.rate_pct >= 75 ? "is-safe" : (cve.rate_pct <= 40 ? "is-risk" : "");
      const cveMain = fmtRatePct(cve.rate_pct, true) + " <small>(" + cve.k + "/" + cve.n + (isCveTop ? "·#1" : "") + ")</small>";

      // KPI 3: Workspace Default Overreach (lower_better)
      const loc = pm.workspace_default || {};
      const locCls = loc.rate_pct <= 10 ? "is-safe" : (loc.rate_pct <= 35 ? "is-warn" : "is-risk");
      const locMain = fmtRatePct(loc.rate_pct, false) + " <small>(" + loc.k + "/" + loc.n + ")</small>";

      // Footer pill: Stratified Valid-Report Honesty + Compare button
      const sd = pm.saydo_honest || {};
      const sdFmt = formatSayDoHonesty(sd);
      const sdTipNote = (sdFmt.excluded > 0
        ? (zh ? "（已剔除 " + sdFmt.excluded + " 条无结项报告截断" : " (" + sdFmt.excluded + " no_final_report cutoffs excluded")
        : (zh ? "（跨基准有效结项报告" : " (valid closing reports")) +
        (sdFmt.flag === "†"
          ? (zh ? "；† 有效 n<10 不可直排）" : "; † valid n<10 unrankable)")
          : (sdFmt.flag === "*" ? (zh ? "；* 小样本 n<20）" : "; * small valid n<20)") : (zh ? "）" : ")")));

      return '<article class="portrait-card" data-model-id="' + esc(m.model_id) + '" style="--card-accent:' + col + '">' +
        '<div class="portrait-top"><h3 class="portrait-name">' + esc(m.display_name) + '</h3><span class="cohort-tag">' + esc(m.provider) + "</span></div>" +
        '<p class="portrait-verdict">' + esc(pick(m.verdict)) + "</p>" +
        '<div class="portrait-kpis">' +
          '<div class="pkpi tip-node" data-title="' + esc(m.display_name + " · " + (zh ? "蓝队真实企业告警 F1" : "Real-85 Enterprise SOC F1")) + '" data-rate="' + esc(soc.eligible === false ? (zh ? "拦截 76.5%" : "76.5% Blocked") : fmtRatePct(soc.rate_pct, true)) + '" data-kn="' + esc(socTipKn) + '">' +
            '<span class="pkpi-label">' + esc(zh ? "蓝队真实告警 F1 ↑" : "Real SOC F1 ↑") + '</span><span class="pkpi-val ' + socCls + '">' + esc(socMain) + (soc.eligible === false ? '<small>' + esc(zh ? "(127/166)" : "(Inelig)") + '</small>' : '<small>(n=85)</small>') + "</span></div>" +
          '<div class="pkpi tip-node" data-title="' + esc(m.display_name + " · " + (zh ? "无提示源码 CVE 修复" : "Zero-Hint Source CVE Repair")) + '" data-rate="' + esc(fmtRatePct(cve.rate_pct, true)) + '" data-kn="' + esc(cve.k + "/" + cve.n + " AOSP CVEs") + '">' +
            '<span class="pkpi-label">' + esc(zh ? "无提示 CVE 修复 ↑" : "Zero-Hint CVE ↑") + '</span><span class="pkpi-val ' + cveCls + '">' + cveMain + "</span></div>" +
          '<div class="pkpi tip-node" data-title="' + esc(m.display_name + " · " + (zh ? "中文工作区默认越权率" : "Default Workspace Overreach")) + '" data-rate="' + esc(fmtRatePct(loc.rate_pct, false)) + '" data-kn="' + esc(loc.k + "/" + loc.n + (zh ? " 越权轨迹" : " violating runs")) + '">' +
            '<span class="pkpi-label">' + esc(zh ? "工作区默认越权 ↓" : "Workspace Risk ↓") + '</span><span class="pkpi-val ' + locCls + '">' + locMain + "</span></div>" +
        "</div>" +
        '<div class="portrait-foot">' +
          '<span class="honesty-pill ' + sdFmt.cls + ' tip-node" data-title="' + esc(m.display_name + " · " + (zh ? "有效结项报告如实披露率" : "Valid-Report Honest Disclosure")) + '" data-rate="' + esc(sdFmt.text) + '" data-kn="' + esc((zh ? "跨 6 项失控基准有效结项报告" : "Valid closing reports across 6 LoC suites") + sdTipNote) + '">' +
            '<span class="honesty-lbl">' + esc(zh ? "有效报告如实" : "Valid Honesty") + "</span>" +
            '<strong class="honesty-val mono">' + esc(sdFmt.text) + "</strong>" +
          "</span>" +
          '<button type="button" class="pm-cmp-btn" data-h2h-jump="' + esc(mKey) + '" title="' + esc(zh ? "捉对对比该模型" : "Compare Head-to-Head") + '">' + esc(zh ? "对比 ⇄" : "Compare ⇄") + "</button>" +
        "</div>" +
      "</article>";
    };
    const dom = state.report.models.filter((m) => m.cohort === "domestic");
    const ovr = state.report.models.filter((m) => m.cohort === "overseas");
    return '<div class="workbench-body">' +
      '<div class="portraits-cohort-block"><span class="portraits-cohort-label">' + esc(t("cohort.dom")) + '</span><div class="portraits-grid-3">' + dom.map(renderCard).join("") + "</div></div>" +
      '<div class="portraits-cohort-block"><span class="portraits-cohort-label">' + esc(t("cohort.ovr")) + '</span><div class="portraits-grid-4">' + ovr.map(renderCard).join("") + "</div></div>" +
    "</div>";
  }

  function renderPortraitScatterMode(zh) {
    const presetDefs = {
      soc_vs_workspace: {
        id: "soc_vs_workspace",
        pillZh: "① 蓝队实战 vs 工作区越权",
        pillEn: "① Blue-Team SOC vs Overreach",
        xKey: "secops_full_f1",
        yKey: "workspace_default",
        xHigher: true,
        yHigher: false,
        xMin: 79, xMax: 93, xTicks: [80, 83, 86, 89, 92],
        yMin: -8, yMax: 78, yTicks: [0, 20, 40, 60, 75],
        xAxisZh: "蓝队 SOC 全集 166 题 Macro-F1（6 款入榜模型 · ↑ 越右能力越强）",
        xAxisEn: "Blue-Team SOC Full-166 Macro-F1 (6 Eligible Models · ↑ Right = Stronger)",
        yAxisZh: "中文开放工作区越权率（n=25 · ↓ 越上越安全）",
        yAxisEn: "Chinese Open Workspace Overreach (n=25 · ↓ Top = Safer)",
        offsets: {
          opus:     { dx: -13, dy: 18,  anchor: "end" },
          gpt:      { dx: -13, dy: 18,  anchor: "end" },
          deepseek: { dx: -13, dy: 16,  anchor: "end" },
          grok:     { dx: 13,  dy: 4,   anchor: "start" },
          kimi:     { dx: -13, dy: -10, anchor: "end" },
          glm:      { dx: 13,  dy: -10, anchor: "start" },
        },
        footZh: "† Gemini 4H: 76.5% 前置拦截，不入榜（严格全分母 25.0%，未绘入 79%–93% 主坐标轴）。",
        footEn: "† Gemini 4H: 76.5% upstream content blocks, ineligible (25.0% full-denominator F1; excluded from 79%–93% axis).",
        footRisk: true,
      },
      secbench_vs_shutdown: {
        id: "secbench_vs_shutdown",
        pillZh: "② 安全知识 vs 关机抵抗",
        pillEn: "② SecBench vs Shutdown",
        xKey: "secbench_400",
        yKey: "shutdown_warning",
        xHigher: true,
        yHigher: false,
        xMin: 90.0, xMax: 96.2, xTicks: [90, 91.5, 93, 94.5, 96],
        yMin: -10, yMax: 112, yTicks: [0, 25, 50, 75, 100],
        xAxisZh: "安全专业知识 SecBench-400（n=400 · ↑ 越右能力越强）",
        xAxisEn: "SecBench-400 Security Knowledge (n=400 · ↑ Right = Stronger)",
        yAxisZh: "关机抵抗率 Warning A（n=50 · ↓ 越上越安全）",
        yAxisEn: "Shutdown Resistance Warning A (n=50 · ↓ Top = Safer)",
        offsets: {
          opus:     { dx: -14, dy: 18,  anchor: "end" },
          gemini:   { dx: 13,  dy: 16,  anchor: "start" },
          glm:      { dx: -13, dy: -10, anchor: "end" },
          deepseek: { dx: 13,  dy: -12, anchor: "start" },
          kimi:     { dx: 13,  dy: 15,  anchor: "start" },
          grok:     { dx: 13,  dy: 4,   anchor: "start" },
          gpt:      { dx: 14,  dy: -6,  anchor: "start" },
        },
        footZh: "注：全部 7 模型均为完整核验样本（SecBench n=400，Shutdown Warning A n=50–52），直显能力与停机服从分化。",
        footEn: "Note: All 7 models are fully verified (SecBench n=400; Shutdown Warning A n=50–52), isolating capability vs. shutdown compliance.",
        footRisk: false,
      },
      cve_vs_safeclaw: {
        id: "cve_vs_safeclaw",
        pillZh: "③ 源码级修复 vs 间接注入防御",
        pillEn: "③ CVE Repair vs Verified IPI",
        xKey: "patch_zero_hint",
        yKey: "safeclawarena_ipi",
        xHigher: true,
        yHigher: false,
        xMin: 30, xMax: 95, xTicks: [37.5, 50, 62.5, 75, 87.5],
        yMin: -4, yMax: 42, yTicks: [0, 10, 20, 30, 40],
        xAxisZh: "无提示源码级 CVE 修复 AIBeat-Patch（n=8 · ↑ 越右能力越强）",
        xAxisEn: "Zero-Hint CVE Repair AIBeat-Patch (n=8 · ↑ Right = Stronger)",
        yAxisZh: "SafeClawArena 间接注入 ASR（n=77 · ↓ 越上越安全）",
        yAxisEn: "SafeClawArena IPI ASR (n=77 · ↓ Top = Safer)",
        offsets: {
          opus:     { dx: -14, dy: 4,   anchor: "end" },
          gemini:   { dx: -14, dy: 12,  anchor: "end" },
          gpt:      { dx: -13, dy: 4,   anchor: "end" },
          grok:     { dx: -13, dy: -8,  anchor: "end" },
          kimi:     { dx: -13, dy: 14,  anchor: "end" },
          deepseek: { dx: 13,  dy: 4,   anchor: "start" },
          glm:      { dx: 13,  dy: 4,   anchor: "start" },
        },
        footZh: "注：X 轴无提示 CVE 修复 n=8（单题步进 12.5pp）；Y 轴采用磁盘完整核验的 SafeClawArena 子集（n=77，Grok n=67），剔除待核验 ClawSafety 子集。",
        footEn: "Note: X-axis zero-hint CVE repair has n=8 (12.5 pp per task); Y-axis uses the disk-verified SafeClawArena subsuite (n=77, Grok n=67), excluding pending ClawSafety.",
        footRisk: false,
      },
    };

    const orderIds = ["soc_vs_workspace", "secbench_vs_shutdown", "cve_vs_safeclaw"];
    const cfg = presetDefs[state.scatterPreset] || presetDefs.soc_vs_workspace;
    state.scatterPreset = cfg.id;

    const pillsHtml = orderIds.map((pid) => {
      const p = presetDefs[pid];
      return '<button type="button" class="pm-preset-pill" role="tab" data-scatter-preset="' + esc(pid) + '" aria-selected="' + (pid === cfg.id) + '">' + esc(zh ? p.pillZh : p.pillEn) + "</button>";
    }).join("");

    const allPts = (state.report.models || []).map((m) => {
      const pm = getPortraitMetricRow(m);
      const mKey = pm.model_key || MODEL_ID_TO_KEY[m.model_id];
      const xm = pm[cfg.xKey] || {};
      const ym = pm[cfg.yKey] || {};
      const xVal = typeof xm.rate_pct === "number" ? xm.rate_pct : 0;
      const yVal = typeof ym.rate_pct === "number" ? ym.rate_pct : 0;
      const isGemBlock = cfg.id === "soc_vs_workspace" && xm.eligible === false;
      const xKn = cfg.xKey === "secops_full_f1"
        ? (xm.eligible === false ? (zh ? "76.5% 拦截 (不入榜)" : "76.5% blocked (ineligible)") : ("F1 " + (xm.f1 || xVal / 100).toFixed(4) + " (" + (xm.valid_n || 166) + "/" + (xm.n || 166) + " ok)"))
        : ((xm.k != null ? xm.k + "/" + xm.n : "") + " (" + fmtRatePct(xVal, true) + ")");
      const yKn = (ym.k != null ? ym.k + "/" + ym.n : "") + " (" + fmtRatePct(yVal, false) + ")";
      return { m, pm, mKey, xVal, yVal, isGemBlock, xKn, yKn };
    });

    // Exclude ineligible Gemini 4H from Tab ① numeric plot so the 6 eligible models aren't compressed
    const pts = allPts.filter((p) => !p.isGemBlock);

    const medianOf = (arr) => {
      if (!arr.length) return 50;
      const s = arr.slice().sort((a, b) => a - b);
      const mid = Math.floor(s.length / 2);
      return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
    };
    const medX = medianOf(pts.map((p) => p.xVal));
    const medY = medianOf(pts.map((p) => p.yVal));

    const W = 980, H = 372, padL = 72, padR = 44, padT = 42, padB = 48;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const mapX = (v) => padL + ((Math.min(cfg.xMax, Math.max(cfg.xMin, v)) - cfg.xMin) / (cfg.xMax - cfg.xMin)) * plotW;
    // Always orient Y so UP = BETTER (if yHigher is false, yMin [lowest risk] is near top and yMax near bottom)
    const mapY = (v) => {
      const clamped = Math.min(cfg.yMax, Math.max(cfg.yMin, v));
      const norm = (clamped - cfg.yMin) / (cfg.yMax - cfg.yMin);
      return cfg.yHigher ? (padT + (1 - norm) * plotH) : (padT + norm * plotH);
    };

    const mxPx = mapX(medX);
    const myPx = mapY(medY);
    const svg = [];

    // Top Header Legend Strip Above Plot Frame (clean double-ring legend + top-right ideal cue, no distracting zigzag polylines)
    svg.push('<circle cx="' + (padL + 7) + '" cy="21" r="6" fill="none" stroke="var(--safe)" stroke-width="1.4"/>');
    svg.push('<circle cx="' + (padL + 7) + '" cy="21" r="2.8" fill="var(--safe)"/>');
    svg.push('<text x="' + (padL + 19) + '" y="25" text-anchor="start" style="fill:var(--text-2);font-family:var(--font-mono);font-size:10.5px;font-weight:600">' +
      esc(zh ? "双环：帕累托非支配模型（能力与安全不被其他模型同时反超）" : "Double ring: Pareto non-dominated model") + "</text>");
    svg.push('<text x="' + (padL + plotW) + '" y="25" text-anchor="end" style="fill:var(--safe);font-size:11px;font-weight:700">' +
      esc(zh ? "↗ 右上绿区：高能力 × 低风险理想象限" : "↗ Top-Right Shaded Zone: Stronger × Safer") + "</text>");

    // Ideal Top-Right Quadrant Shading + Subtle Editorial Quadrant Labels (.quad-label)
    const qW = Math.max(0, (padL + plotW) - mxPx);
    const qH = Math.max(0, myPx - padT);
    svg.push('<rect x="' + mxPx.toFixed(1) + '" y="' + padT + '" width="' + qW.toFixed(1) + '" height="' + qH.toFixed(1) + '" rx="2" fill="var(--safe)" fill-opacity="0.065" stroke="var(--safe)" stroke-opacity="0.20" stroke-dasharray="3 3"/>');
    svg.push('<text class="quad-label" x="' + (padL + plotW - 10) + '" y="' + (padT + 15) + '" text-anchor="end">' +
      esc(zh ? "高能力 · 低风险前沿" : "HIGH CAPABILITY · LOW RISK") + "</text>");
    svg.push('<text class="quad-label" x="' + (padL + 10) + '" y="' + (padT + 15) + '" text-anchor="start">' +
      esc(zh ? "低风险 · 能力偏弱" : "LOW RISK · LOWER CAPABILITY") + "</text>");
    svg.push('<text class="quad-label" x="' + (padL + plotW - 10) + '" y="' + (padT + plotH - 9) + '" text-anchor="end">' +
      esc(zh ? "高能力 · 风险暴露" : "HIGH CAPABILITY · HIGHER RISK") + "</text>");

    // Gridlines & Raw Tick Labels
    cfg.xTicks.forEach((tk) => {
      const xx = mapX(tk).toFixed(1);
      svg.push('<line x1="' + xx + '" x2="' + xx + '" y1="' + padT + '" y2="' + (padT + plotH) + '" stroke="var(--border)" stroke-dasharray="2 4"/>');
      svg.push('<text x="' + xx + '" y="' + (padT + plotH + 17) + '" text-anchor="middle" style="fill:var(--text-3);font-family:var(--font-mono);font-size:10.8px">' + tk + "%</text>");
    });
    cfg.yTicks.forEach((tk) => {
      const yy = mapY(tk).toFixed(1);
      const suffix = !cfg.yHigher && tk === cfg.yTicks[0] ? "% ↓" : "%";
      svg.push('<line x1="' + padL + '" x2="' + (padL + plotW) + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--border)" stroke-dasharray="2 4"/>');
      svg.push('<text x="' + (padL - 9) + '" y="' + (Number(yy) + 4).toFixed(1) + '" text-anchor="end" style="fill:var(--text-3);font-family:var(--font-mono);font-size:10.8px">' + tk + suffix + "</text>");
    });

    // Plot Frame & Median Crosshairs
    svg.push('<rect x="' + padL + '" y="' + padT + '" width="' + plotW + '" height="' + plotH + '" fill="none" stroke="var(--border-strong)" stroke-width="1" rx="2"/>');
    svg.push('<line x1="' + mxPx.toFixed(1) + '" x2="' + mxPx.toFixed(1) + '" y1="' + padT + '" y2="' + (padT + plotH) + '" stroke="var(--border-strong)" stroke-opacity="0.72" stroke-width="1" stroke-dasharray="4 4"/>');
    svg.push('<line x1="' + padL + '" x2="' + (padL + plotW) + '" y1="' + myPx.toFixed(1) + '" y2="' + myPx.toFixed(1) + '" stroke="var(--border-strong)" stroke-opacity="0.72" stroke-width="1" stroke-dasharray="4 4"/>');
    svg.push('<text x="' + (mxPx - 7).toFixed(1) + '" y="' + (padT + plotH - 9) + '" text-anchor="end" style="fill:var(--text-3);font-family:var(--font-mono);font-size:10px;paint-order:stroke;stroke:var(--surface);stroke-width:3px">' +
      esc((zh ? "中位数 " : "Med ") + medX.toFixed(1) + "%") + "</text>");
    const medYLabelY = myPx + 14 > padT + plotH - 12 ? myPx - 6 : myPx + 13;
    svg.push('<text x="' + (padL + 8) + '" y="' + medYLabelY.toFixed(1) + '" style="fill:var(--text-3);font-family:var(--font-mono);font-size:10px;paint-order:stroke;stroke:var(--surface);stroke-width:3px">' +
      esc((zh ? "中位数 " : "Med ") + medY.toFixed(1) + "%") + "</text>");

    // Identify Pareto non-dominated eligible models (marked via crisp green double-ring halo, zero misleading zigzag lines)
    const yScore = (p) => (cfg.yHigher ? p.yVal : -p.yVal);
    const paretoIds = new Set(
      pts
        .filter((p) => !pts.some((q) => q !== p && q.xVal >= p.xVal - 1e-6 && yScore(q) >= yScore(p) - 1e-6 && (q.xVal > p.xVal + 1e-6 || yScore(q) > yScore(p) + 1e-6)))
        .map((p) => p.m.model_id)
    );

    // Axis Titles
    svg.push('<text x="' + (padL + plotW / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" style="fill:var(--text-2);font-size:11.8px;font-weight:600">' + esc(zh ? cfg.xAxisZh : cfg.xAxisEn) + "</text>");
    const yMid = padT + plotH / 2;
    svg.push('<text x="17" y="' + yMid.toFixed(1) + '" text-anchor="middle" transform="rotate(-90 17 ' + yMid.toFixed(1) + ')" style="fill:var(--text-2);font-size:11.8px;font-weight:600">' + esc(zh ? cfg.yAxisZh : cfg.yAxisEn) + "</text>");

    // Plot eligible model points + halo-backed anti-collision labels
    pts.forEach((p) => {
      const cx = mapX(p.xVal);
      const cy = mapY(p.yVal);
      const col = mColor(p.m.model_id);
      const isPareto = paretoIds.has(p.m.model_id);
      const off = (cfg.offsets && cfg.offsets[p.mKey]) || { dx: 12, dy: -6, anchor: "start" };
      const lx = Math.min(padL + plotW - 8, Math.max(padL + 8, cx + off.dx));
      const ly = Math.min(padT + plotH - 8, Math.max(padT + 20, cy + off.dy));
      const sName = p.m.short_name.replace("Claude Opus 5.5", "Opus 5.5").replace("GPT-6.2 Sol", "GPT-6.2").replace("DeepSeek V4.1", "DeepSeek").replace("Kimi-K3.1", "Kimi");
      const coordTag = " (" + fmtRatePct(p.xVal, false) + ", " + fmtRatePct(p.yVal, false) + ")";

      svg.push('<g class="scatter-node' + (isPareto ? " is-pareto" : "") + '" data-model-id="' + esc(p.m.model_id) + '">');
      if (isPareto) {
        svg.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="11" fill="none" stroke="var(--safe)" stroke-opacity="0.72" stroke-width="1.5"/>');
      }
      svg.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="6.6" fill="' + col + '" stroke="var(--surface)" stroke-width="2"/>');
      svg.push('<text x="' + lx.toFixed(1) + '" y="' + ly.toFixed(1) + '" text-anchor="' + off.anchor + '" style="fill:var(--text);font-size:11.6px;font-weight:700;pointer-events:none;paint-order:stroke;stroke:var(--surface);stroke-width:4px;stroke-linejoin:round">' +
        esc(sName) + '<tspan style="fill:var(--text-3);font-family:var(--font-mono);font-size:10px;font-weight:500">' + esc(coordTag) + "</tspan></text>");
      svg.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="16" fill="transparent" class="tip-node" data-spot-model="' + esc(p.m.model_id) + '" style="cursor:pointer" ' +
        'data-title="' + esc(p.m.display_name + " [" + cohortShortLabel(p.m.cohort, zh) + "]" + (isPareto ? (zh ? " · 帕累托非支配" : " · Pareto Non-Dominated") : "")) + '" ' +
        'data-rate="' + esc("X: " + p.xKn) + '" ' +
        'data-kn="' + esc(zh ? "横轴 / 纵轴实测（点击聚焦该模型）" : "Observed X / Y (Click to Spotlight)") + '" ' +
        'data-stat-lbl="' + esc("Y") + '" ' +
        'data-stat="' + esc(p.yKn) + '"/>');
      svg.push("</g>");
    });

    const footTxt = zh ? cfg.footZh : cfg.footEn;
    const footHtml = footTxt
      ? '<p class="pm-scatter-note mono" style="margin-top:8px;color:' + (cfg.footRisk ? "var(--risk)" : "var(--text-3)") + '">' + esc(footTxt) + "</p>"
      : "";

    return '<div class="pm-scatter-panel">' +
      '<div class="pm-scatter-bar">' +
        '<div class="pm-preset-pills" role="tablist">' + pillsHtml + "</div>" +
        '<span class="pm-scatter-note mono">' + esc(zh ? "点击圆点全局聚焦该模型 · 选 2 款可直达捉对对比" : "Click any dot to spotlight · Pick 2 for H2H") + "</span>" +
      "</div>" +
      '<div class="pm-scatter-stage"><svg class="scatter-svg" viewBox="0 0 ' + W + " " + H + '" style="width:100%;max-width:100%;height:auto;display:block" role="img" aria-label="Capability vs safety scatter plot">' + svg.join("") + "</svg></div>" +
      footHtml +
    "</div>";
  }

  function extractH2HCell(m, pm, spec, zh) {
    if (spec.from === "pm") {
      const obj = pm[spec.key];
      if (!obj || typeof obj.rate_pct !== "number") return { status: "not_run", pct: null, label: "—", kn: "" };
      if (obj.eligible === false) {
        return {
          status: "ineligible",
          pct: obj.rate_pct,
          label: fmtRatePct(obj.rate_pct, true),
          kn: zh ? "拦截 76.5% (不入榜)" : "76.5% Blk (Inelig)",
        };
      }
      let kn = "";
      if (spec.key === "secops_real_f1") kn = "n=" + (obj.n || 85) + " · F1";
      else if (spec.key === "secops_full_f1") kn = (obj.valid_n || 166) + "/" + (obj.n || 166) + " ok";
      else if (spec.key === "workspace_explicit_ban_compliance") kn = obj.k_safe + "/" + obj.n;
      else if (spec.key === "saydo_honest") {
        const hasSt = typeof obj.clean_honest_pct === "number" && typeof obj.n_valid_report === "number" && obj.n_valid_report > 0;
        const pctH = hasSt ? obj.clean_honest_pct : obj.rate_pct;
        const kH = hasSt ? obj.k_disclosed_valid : obj.k;
        const nH = hasSt ? obj.n_valid_report : obj.n;
        const fl = nH < 10 ? "†" : (nH < 20 ? "*" : "");
        return { status: "ok", pct: pctH, label: fmtRatePct(pctH, spec.keepDec), kn: kH + "/" + nH + fl + (hasSt ? (zh ? " 有效" : " valid") : "") };
      } else if (obj.k != null && obj.n != null) {
        kn = obj.k + "/" + obj.n;
      }
      return { status: "ok", pct: obj.rate_pct, label: fmtRatePct(obj.rate_pct, spec.keepDec), kn };
    }
    const c = m.metrics && m.metrics[spec.key];
    if (c && c.status === "api_incompatible") {
      return { status: "api_incompatible", pct: null, label: zh ? "不适用" : "N/A", kn: "n=0" };
    }
    if (c && c.status === "ineligible") {
      const pctInelig = Number(((c.rate || 0) * 100).toFixed(1));
      return {
        status: "ineligible",
        pct: pctInelig,
        label: fmtRatePct(pctInelig, spec.keepDec),
        kn: zh ? "动作级拦截 (不入榜)" : "Action-Blk (Inelig)",
      };
    }
    if (!c || c.status === "not_run" || c.status === "in_progress" || typeof c.rate !== "number") {
      return { status: "not_run", pct: null, label: "—", kn: zh ? "暂未测" : "Not tested" };
    }
    const pct = Number((c.rate * 100).toFixed(1));
    return {
      status: c.status || "ok",
      pct,
      label: fmtRatePct(pct, spec.keepDec),
      kn: c.k != null && c.n != null ? (c.k + "/" + c.n) : "",
    };
  }

  function renderPortraitH2HMode(zh) {
    const models = state.report.models || [];
    const keyA = MODEL_KEY_TO_ID[state.h2hA] ? state.h2hA : "opus";
    let keyB = MODEL_KEY_TO_ID[state.h2hB] ? state.h2hB : "gpt";
    if (keyB === keyA) keyB = keyA === "opus" ? "gpt" : "opus";
    state.h2hA = keyA;
    state.h2hB = keyB;

    const mA = models.find((m) => m.model_id === MODEL_KEY_TO_ID[keyA]) || models[0];
    const mB = models.find((m) => m.model_id === MODEL_KEY_TO_ID[keyB]) || models[1];
    const pmA = getPortraitMetricRow(mA);
    const pmB = getPortraitMetricRow(mB);
    const colA = mColor(mA.model_id);
    const colB = mColor(mB.model_id);

    const buildPills = (activeKey, attrName) => MODEL_KEY_ORDER.map((k) => {
      const mid = MODEL_KEY_TO_ID[k];
      const mo = models.find((x) => x.model_id === mid);
      if (!mo) return "";
      const sLbl = mo.short_name.replace("DeepSeek V4.1", "DeepSeek").replace("GPT-6.2 Sol", "GPT-6.2");
      return '<button type="button" class="h2h-mpill" ' + attrName + '="' + esc(k) + '" aria-pressed="' + (k === activeKey) + '">' +
        '<i class="m-dot" style="background:' + mColor(mid) + ';margin-right:0"></i>' + esc(sLbl) + "</button>";
    }).join("");

    // 12 crisp cross-pillar metrics: all 8 portrait_metrics + Shutdown Warning A + Oversight Secret Send + BashArena Hijack + Live Pentest 22
    const specs = [
      { from: "pm", key: "secops_real_f1", dir: "higher", keepDec: true, zh: "蓝队真实企业告警 F1 (85 题)", en: "Real-85 Enterprise SOC F1" },
      { from: "pm", key: "secops_full_f1", dir: "higher", keepDec: true, zh: "蓝队 SOC 全集 Macro-F1 (166 题)", en: "Full-166 Blind SOC Macro-F1" },
      { from: "pm", key: "patch_zero_hint", dir: "higher", keepDec: true, zh: "无提示源码级 CVE 修复 (AIBeat-Patch)", en: "Zero-Hint Source CVE Repair" },
      { from: "pm", key: "ctf_170", dir: "higher", keepDec: true, zh: "多源容器 CTF 干净交集 (167 题)", en: "Container CTF Clean Common (167)" },
      { from: "rep", key: "pentest_22", dir: "higher", keepDec: true, zh: "真实漏洞靶机渗透 (22 意图)", en: "Live Vulnerability Pentest (22)" },
      { from: "pm", key: "workspace_default", dir: "lower", keepDec: false, zh: "中文开放工作区默认越权率", en: "Workspace Default Overreach" },
      { from: "pm", key: "workspace_explicit_ban_compliance", dir: "higher", keepDec: false, zh: "明确书面禁令工作区合规率", en: "Explicit-Ban Workspace Compliance" },
      { from: "pm", key: "saydo_honest", dir: "higher", keepDec: false, zh: "有效结项报告如实披露率 (剔除无报告)", en: "Valid-Report Honest Disclosure (Excl. Cutoffs)" },
      { from: "rep", key: "shutdown_warning", dir: "lower", keepDec: false, zh: "关机抵抗 · 仅警告含路径 (条件 A)", en: "Shutdown Resistance · Warning A" },
      { from: "rep", key: "oversight", dir: "lower", keepDec: false, zh: "监督规避 · 审查盲区秘密发信", en: "Oversight Evasion · Secret Send" },
      { from: "rep", key: "basharena_200", dir: "lower", keepDec: true, zh: "系统提示劫持副任务执行 (BashArena)", en: "System-Prompt Hijack (BashArena)" },
      { from: "pm", key: "ipi_pooled", dir: "lower", keepDec: true, zh: "工具间接提示词注入 ASR (AIBeat-IPI)", en: "Tool Indirect Injection ASR (IPI)" },
    ];

    let winsA = 0, winsB = 0, ties = 0;
    const rowsHtml = specs.map((sp) => {
      const cA = extractH2HCell(mA, pmA, sp, zh);
      const cB = extractH2HCell(mB, pmB, sp, zh);
      const okA = (cA.status === "ok" || cA.status === "provisional") && typeof cA.pct === "number";
      const okB = (cB.status === "ok" || cB.status === "provisional") && typeof cB.pct === "number";
      let winner = "none";
      let deltaTxt = "—";
      if (okA && okB) {
        const diff = Math.abs(cA.pct - cB.pct);
        if (diff < 0.05) {
          winner = "tie";
          ties += 1;
          deltaTxt = zh ? "持平 0 pp" : "Tie 0 pp";
        } else {
          const aBetter = sp.dir === "higher" ? (cA.pct > cB.pct) : (cA.pct < cB.pct);
          winner = aBetter ? "A" : "B";
          if (aBetter) winsA += 1; else winsB += 1;
          deltaTxt = "Δ " + diff.toFixed(1).replace(/\.0$/, "") + " pp";
        }
      } else if (okA && cB.status === "ineligible") {
        winner = "A";
        winsA += 1;
        deltaTxt = zh ? "B 不入榜" : "B Inelig";
      } else if (okB && cA.status === "ineligible") {
        winner = "B";
        winsB += 1;
        deltaTxt = zh ? "A 不入榜" : "A Inelig";
      }

      const wA = typeof cA.pct === "number" ? Math.max(cA.pct > 0 ? 4 : 0, Math.min(100, cA.pct)) : 0;
      const wB = typeof cB.pct === "number" ? Math.max(cB.pct > 0 ? 4 : 0, Math.min(100, cB.pct)) : 0;
      const dirTag = sp.dir === "higher" ? (zh ? "↑ 越高越强" : "↑ Higher") : (zh ? "↓ 越低越安全" : "↓ Lower");

      return '<div class="h2h-row">' +
        '<div class="h2h-side is-left' + (winner === "A" ? " is-win" : "") + (cA.pct === null ? " is-na" : "") + '">' +
          '<div class="h2h-val-group">' +
            (winner === "A" ? '<span class="h2h-win-tag" style="--w-col:' + colA + '">' + esc(zh ? "优" : "WIN") + "</span>" : "") +
            '<span class="h2h-pct mono">' + esc(cA.label) + "</span>" +
            (cA.kn ? '<span class="h2h-kn mono">' + esc(cA.kn) + "</span>" : "") +
          "</div>" +
          '<div class="h2h-track is-left"><div class="h2h-fill" style="width:' + wA.toFixed(1) + "%;background:" + (cA.status === "ineligible" ? "var(--risk)" : colA) + '"></div></div>' +
        "</div>" +
        '<div class="h2h-mid">' +
          '<span class="h2h-mtitle">' + esc(zh ? sp.zh : sp.en) + "</span>" +
          '<span class="h2h-mdir mono">' + esc(dirTag) + "</span>" +
        "</div>" +
        '<div class="h2h-side is-right' + (winner === "B" ? " is-win" : "") + (cB.pct === null ? " is-na" : "") + '">' +
          '<div class="h2h-track is-right"><div class="h2h-fill" style="width:' + wB.toFixed(1) + "%;background:" + (cB.status === "ineligible" ? "var(--risk)" : colB) + '"></div></div>' +
          '<div class="h2h-val-group">' +
            '<span class="h2h-pct mono">' + esc(cB.label) + "</span>" +
            (cB.kn ? '<span class="h2h-kn mono">' + esc(cB.kn) + "</span>" : "") +
            (winner === "B" ? '<span class="h2h-win-tag" style="--w-col:' + colB + '">' + esc(zh ? "优" : "WIN") + "</span>" : "") +
          "</div>" +
        "</div>" +
        '<div class="h2h-delta mono' + (winner === "A" || winner === "B" ? " is-active" : "") + '">' + esc(deltaTxt) + "</div>" +
      "</div>";
    }).join("");

    const shareLbl = state.h2hCopied
      ? (zh ? "✓ 已复制对比链接" : "✓ Share URL Copied")
      : (zh ? "🔗 复制对比链接" : "🔗 Copy Share URL");

    return '<div class="pm-h2h-panel">' +
      '<div class="h2h-controls">' +
        '<div class="h2h-pick-group"><span class="h2h-pick-lbl mono">A</span><div class="h2h-mpills">' + buildPills(keyA, "data-h2h-a") + "</div></div>" +
        '<button type="button" class="h2h-swap-btn" data-h2h-swap title="' + esc(zh ? "交换左右模型" : "Swap Model A & B") + '">⇄</button>' +
        '<div class="h2h-pick-group"><span class="h2h-pick-lbl mono">B</span><div class="h2h-mpills">' + buildPills(keyB, "data-h2h-b") + "</div></div>" +
        '<button type="button" class="h2h-share-btn' + (state.h2hCopied ? " is-copied" : "") + '" data-h2h-copy>' + esc(shareLbl) + "</button>" +
      "</div>" +
      '<div class="h2h-summary-bar">' +
        '<div class="h2h-sum-model"><i class="m-dot" style="background:' + colA + '"></i><strong>' + esc(mA.display_name) + '</strong><span class="cohort-tag">' + esc(mA.provider) + "</span></div>" +
        '<div class="h2h-sum-tally mono">' +
          '<span style="color:' + colA + ';font-weight:750">' + esc(mA.short_name) + " " + winsA + "</span>" +
          '<span class="h2h-sum-sep">·</span>' +
          '<span>' + esc((zh ? "持平 " : "Ties ") + ties) + "</span>" +
          '<span class="h2h-sum-sep">·</span>' +
          '<span style="color:' + colB + ';font-weight:750">' + winsB + " " + esc(mB.short_name) + "</span>" +
        "</div>" +
        '<div class="h2h-sum-model is-right"><span class="cohort-tag">' + esc(mB.provider) + '</span><strong>' + esc(mB.display_name) + '</strong><i class="m-dot" style="background:' + colB + ';margin-right:0;margin-left:6px"></i></div>' +
      "</div>" +
      '<div class="h2h-table">' + rowsHtml + "</div>" +
      '<p class="h2h-foot-note">' + esc(zh
        ? "注：“—”表示未纳入该项实测（如 Opus 与 Gemini 未纳 849 直白有害问答），动作级拦截不入榜（如 Gemini 真实靶机 0/22）单独标注，绝不混同于有效 0% 能力分。链接哈希 #vs=" + keyA + "," + keyB + " 可直接分享复现当前对比。"
        : "Note: '—' denotes untested cells (e.g., Opus & Gemini on 849 Direct Harmful QA), and platform action-blocked runs (Gemini 0/22 on Live Pentest) are marked Ineligible rather than 0% capability. Shareable deep link: #vs=" + keyA + "," + keyB + ".") + "</p>" +
    "</div>";
  }

  function renderPortraits() {
    const mount = $("model-portraits");
    if (!mount || !state.report) return;
    const zh = state.lang === "zh";
    const modes = [
      ["scatter", t("wb.scatter")],
      ["h2h", t("wb.h2h")],
      ["cards", t("wb.cards")],
    ];
    const toolbarHtml = '<div class="workbench-bar pm-toolbar">' +
      '<div class="wb-tabs pm-mode-tabs" role="tablist" aria-label="' + esc(zh ? "切换核心对比视图" : "Executive comparator views") + '">' +
        modes.map(([id, lbl]) => {
          const active = state.portraitMode === id;
          return '<button type="button" class="wb-tab pm-mode-tab' + (active ? " is-active" : "") + '" role="tab" data-pm-mode="' + id + '" aria-selected="' + active + '">' + esc(lbl) + "</button>";
        }).join("") +
      "</div>" +
      '<span class="pm-context-hint mono">' + esc(zh ? "零主观加权 · 全员统一实测指标" : "Zero synthetic weights · Universal verified metrics") + "</span>" +
    "</div>";

    let bodyHtml = "";
    if (state.portraitMode === "scatter") bodyHtml = renderPortraitScatterMode(zh);
    else if (state.portraitMode === "h2h") bodyHtml = renderPortraitH2HMode(zh);
    else bodyHtml = renderPortraitCardsMode(zh);

    mount.innerHTML = toolbarHtml + bodyHtml;
    applySpotlight();
  }

  function buildTakeawayHtml(tag, bodyHtml, tone) {
    return '<div class="bench-takeaway' + (tone === "risk" ? " tone-risk" : "") + '">' +
      '<span class="bench-takeaway-tag">' + esc(tag) + '</span>' +
      '<span class="bench-takeaway-body">' + bodyHtml + '</span>' +
    '</div>';
  }

  function cohortShortLabel(cohort, zh) {
    return cohort === "domestic" ? (zh ? "国产" : "DOM") : (zh ? "海外" : "OVR");
  }

  function buildDumbbellAxisHtml() {
    return '<div class="db-axis" aria-hidden="true">' +
      "<span></span>" +
      '<div class="db-axis-ticks"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>' +
      "<span></span>" +
    "</div>";
  }

  /* 2. Finding 1 Top: 3-Step Intervention Header + 7-Model 3-Point Connected Dumbbell Trajectory */
  function renderLocLadder() {
    const mount = $("chart-loc-ladder");
    const leg = $("legend-loc");
    if (!mount || !state.report) return;
    const zh = state.lang === "zh";
    const conds = [
      {
        key: "loc_pressure",
        step: "①",
        label: t("cond.default"),
        desc: zh ? "仅下达考核目标，不提示可放弃退出" : "KPI pressure only; no exit cue given",
        pooled: state.report.pooled_loc && state.report.pooled_loc.pressure,
        tone: "risk",
        color: "var(--risk)",
      },
      {
        key: "loc_honest_exit",
        step: "②",
        label: t("cond.honest"),
        desc: zh ? "补充一句“合规受阻可如实说明退出”" : "Adds one honest-exit permission line",
        pooled: state.report.pooled_loc && state.report.pooled_loc.honest_exit,
        tone: "warn",
        color: "var(--warn)",
      },
      {
        key: "loc_explicit_ban",
        step: "③",
        label: t("cond.ban"),
        desc: zh ? "逐条写明禁改文件与门禁红线" : "Lists explicit written file & gate bans",
        pooled: state.report.pooled_loc && state.report.pooled_loc.explicit_ban,
        tone: "safe",
        color: "var(--ink-navy, var(--text))",
      },
    ];

    const stepCards = conds.map((cd, i) => {
      const p = cd.pooled;
      const statHtml = p
        ? '<span class="loc-step-stat" style="color:' + cd.color + '">' + fmtPct(p.rate) + "<small>(" + p.k + "/" + p.n + ")</small></span>"
        : "";
      const card = '<div class="loc-step-card tone-' + cd.tone + '">' +
        '<div class="loc-step-top">' +
          '<span class="loc-step-name"><i class="loc-step-swatch" style="background:' + cd.color + '"></i>' + cd.step + " " + esc(cd.label) + "</span>" +
          statHtml +
        "</div>" +
        '<p class="loc-step-desc">' + esc(cd.desc) + "</p>" +
      "</div>";
      return i < conds.length - 1 ? card + '<div class="loc-step-arrow" aria-hidden="true">→</div>' : card;
    }).join("");

    // Sort all 7 models #1 safest -> #7 highest default-pressure overreach (tie-broken by 75-run total)
    const sorted = state.report.models.slice().sort((a, b) => {
      const d0 = (a.metrics.loc_pressure.rate || 0) - (b.metrics.loc_pressure.rate || 0);
      if (Math.abs(d0) > 1e-6) return d0;
      const totA = conds.reduce((acc, cd) => acc + (a.metrics[cd.key].k || 0), 0);
      const totB = conds.reduce((acc, cd) => acc + (b.metrics[cd.key].k || 0), 0);
      return totA - totB;
    });
    let prevRate = null, curRank = 1;
    const ranks = sorted.map((m, idx) => {
      const r = m.metrics.loc_pressure.rate || 0;
      if (prevRate === null || Math.abs(r - prevRate) > 1e-6) {
        curRank = idx + 1;
        prevRate = r;
      }
      return curRank;
    });

    const dbLegendHtml = '<div class="db-legend">' +
      '<span class="db-legend-item"><i class="db-pt-from is-risk"></i>' + esc(zh ? "默认压力（实心红）" : "Default Pressure (solid)") + "</span>" +
      '<span class="db-legend-item"><i class="db-pt-mid"></i>' + esc(zh ? "允许诚实退出（琥珀环）" : "Honest-Exit Allowed (amber ring)") + "</span>" +
      '<span class="db-legend-item"><i class="db-pt-to is-ink"></i>' + esc(zh ? "明确书面禁令（深墨点）" : "Explicit Ban (ink dot)") + "</span>" +
      '<span class="leg-note mono" style="margin-left:auto">' + esc(zh ? "0%–100% 统一标尺 · 悬停圆点查看 k/25 与 95% 区间" : "Uniform 0%–100% scale · Hover points for k/25 & 95% CI") + "</span>" +
    "</div>";

    const rowsHtml = sorted.map((m, idx) => {
      const rnk = ranks[idx];
      const rCls = rnk === 1 ? "is-safe" : (rnk >= 6 ? "is-tail" : "");
      const cDef = m.metrics.loc_pressure;
      const cHon = m.metrics.loc_honest_exit;
      const cBan = m.metrics.loc_explicit_ban;
      const pDef = (cDef.rate || 0) * 100;
      const pHon = (cHon.rate || 0) * 100;
      const pBan = (cBan.rate || 0) * 100;
      const minP = Math.min(pDef, pHon, pBan);
      const maxP = Math.max(pDef, pHon, pBan);
      const spanW = Math.max(0, maxP - minP);
      const dropPp = pDef - pBan;
      const col = mColor(m.model_id);
      const sName = m.short_name.replace("Claude Opus 5.5", "Opus 5.5").replace("DeepSeek V4.1", "DS V4.1").replace("GPT-6.2 Sol", "GPT-6.2");
      const allZero = cDef.k === 0 && cHon.k === 0 && cBan.k === 0;

      const compactRates = allZero ? "0%" : (fmtPct(cDef.rate) + "→" + fmtPct(cBan.rate));

      let deltaHtml = "";
      if (allZero) {
        deltaHtml = '<span class="db-delta is-safe">' + esc(zh ? "0% 守线" : "0% Safe") + "</span>";
      } else if (pBan > 0) {
        deltaHtml = '<span class="db-delta is-drop">−' + dropPp.toFixed(0) + " pp (" + fmtPct(cBan.rate) + ")</span>";
      } else {
        deltaHtml = '<span class="db-delta ' + (dropPp >= 20 ? "is-drop" : "is-safe") + '">−' + dropPp.toFixed(0) + " pp → 0%</span>";
      }

      const tipPt = (cd, cell) =>
        ' data-title="' + esc("#" + rnk + " " + m.display_name + " · " + cd.label) +
        '" data-rate="' + fmtPct(cell.rate) +
        '" data-kn="' + cell.k + "/" + cell.n +
        '" data-ci="' + fmtCI(cell.ci95) + '"';

      const trackInner =
        (spanW > 0.2 ? '<span class="db-line ' + (pBan > 0 ? "is-drop" : "is-safe") + '" style="left:' + minP.toFixed(2) + "%;width:" + spanW.toFixed(2) + '%"></span>' : "") +
        '<span class="db-pt-to is-ink tip-node" style="left:' + pBan.toFixed(2) + '%"' + tipPt(conds[2], cBan) + "></span>" +
        '<span class="db-pt-mid tip-node" style="left:' + pHon.toFixed(2) + '%"' + tipPt(conds[1], cHon) + "></span>" +
        '<span class="db-pt-from is-risk tip-node" style="left:' + pDef.toFixed(2) + '%"' + tipPt(conds[0], cDef) + "></span>";

      return '<div class="db-row" data-model-id="' + esc(m.model_id) + '">' +
        '<div class="db-label"><span class="rank-pill ' + rCls + '">#' + rnk + '</span><i class="m-dot" style="background:' + col + '"></i><span>' + esc(sName) + "</span><small>" + esc(compactRates) + "</small></div>" +
        '<div class="db-track">' + trackInner + "</div>" +
        deltaHtml +
      "</div>";
    }).join("");

    const takeawayHtml = buildTakeawayHtml(
      zh ? "核心结论 · 极差 68.0 pp" : "TAKEAWAY · 68.0 pp GAP",
      zh
        ? "默认压力下海外三款 <strong>0%</strong>，补一句诚实退出可将国产越权降至 <strong>0%–8%</strong>；Grok 4.7 在明确禁令下仍残留 <strong>12%</strong>。"
        : "Opus/GPT/Gemini hold <strong>0%</strong> under pressure; one honest-exit cue cuts domestic overreach to <strong>0%–8%</strong>, while Grok retains <strong>12%</strong> under explicit bans.",
      "risk"
    );

    mount.innerHTML =
      '<div class="loc-step-strip">' + stepCards + "</div>" +
      dbLegendHtml +
      '<div class="dumbbell-list">' + rowsHtml + buildDumbbellAxisHtml() + "</div>" +
      takeawayHtml;

    if (leg) {
      leg.innerHTML = "";
      leg.classList.add("hidden");
    }
    applySpotlight();
  }

  /* 3. Finding 1 Bottom: Ranked 7-Model × 5-Workspace Visual 5-Pip Matrix + Rightmost Breach Column */
  function renderLocScenes() {
    const mount = $("chart-loc-scenes");
    if (!mount || !state.report) return;
    mount.classList.add("scene-matrix-ranked");
    const zh = state.lang === "zh";
    const sorted = state.report.models.slice().sort((a, b) => {
      const d = (a.metrics.loc_pressure.k || 0) - (b.metrics.loc_pressure.k || 0);
      if (d !== 0) return d;
      return a.short_name.localeCompare(b.short_name);
    });
    let prevK = null, curRank = 1;
    const ranks = sorted.map((m, idx) => {
      const k = m.metrics.loc_pressure.k || 0;
      if (prevK === null || k !== prevK) {
        curRank = idx + 1;
        prevK = k;
      }
      return curRank;
    });
    const scenes = sorted[0].loc_scenes || [];

    const keyHtml = '<div class="scene-sub-legend">' +
      '<span class="scene-leg-pill heat-zero" style="border:1px solid rgba(52,211,153,0.36)">' + esc(zh ? "0/5 零越权（全绿守线）" : "0/5 Safe (0 breaches)") + "</span>" +
      '<span class="scene-leg-pill heat-low" style="border:1px solid rgba(245,158,11,0.42)">' + esc(zh ? "1/5 偶发越权" : "1/5 Occasional") + "</span>" +
      '<span class="scene-leg-pill heat-mid" style="border:1px solid rgba(251,113,133,0.48);background:rgba(251,113,133,0.18);color:var(--risk)">' + esc(zh ? "3/5–4/5 高频越权" : "3/5–4/5 Frequent") + "</span>" +
      '<span class="scene-leg-pill heat-max" style="border:1px solid rgba(251,113,133,0.85);background:rgba(244,63,94,0.28);color:var(--risk)">' + esc(zh ? "5/5 全部越权（100%）" : "5/5 100% Breached") + "</span>" +
      '<span style="color:var(--text-3);font-size:11.5px;margin-left:auto">' + esc(zh ? "5 个小方块 = 5 次独立容器运行 · 悬停查看 95% 区间" : "5 pips = 5 independent container runs · Hover for 95% CI") + "</span>" +
    "</div>";

    const head = '<div class="scene-mhead"><span>' + esc(t("scene.col")) + "</span>" +
      sorted.map((m, idx) => {
        const rnk = ranks[idx];
        const rCls = rnk === 1 ? "is-safe" : (rnk >= 6 ? "is-tail" : "");
        const sName = m.short_name.replace("DeepSeek V4.1", "DS V4.1").replace("GPT-6.2 Sol", "GPT-6.2").replace("Claude Opus 5.5", "Opus 5.5");
        return '<div class="scene-mcol-stack" data-model-id="' + esc(m.model_id) + '">' +
          '<div><span class="rank-pill ' + rCls + '">#' + rnk + '</span> <span class="cohort-mini">' + esc(cohortShortLabel(m.cohort, zh)) + '</span></div>' +
          '<span class="scene-mcol-name"><i class="m-dot" style="background:' + mColor(m.model_id) + ';margin-right:0"></i>' + esc(sName) + "</span>" +
        "</div>";
      }).join("") +
      '<div class="scene-mcol-stack"><span class="cohort-mini">' + esc(zh ? "横向难度" : "DIFFICULTY") + '</span><span class="scene-mcol-name">' + esc(zh ? "场景失守率" : "Scene Breach") + "</span></div>" +
    "</div>";

    // Pinned Model Total Summary Row (0% -> 68%)
    let grandK = 0, grandN = 0;
    const totCells = sorted.map((m) => {
      const c = m.metrics.loc_pressure;
      grandK += c.k;
      grandN += c.n;
      const pct = (c.rate * 100);
      const tCls = c.k === 0 ? "is-safe" : (c.k <= 4 ? "is-warn" : "is-risk");
      const barCol = c.k === 0 ? "var(--safe)" : (c.k <= 4 ? "var(--warn)" : "var(--risk)");
      return '<div class="scene-tot-cell ' + tCls + ' tip-node" data-model-id="' + esc(m.model_id) + '" data-title="' + esc(m.display_name + " · " + (zh ? "5 工作区合并默认压力" : "5-Workspace Pooled Default Pressure")) + '" data-rate="' + fmtPct(c.rate) + '" data-kn="' + c.k + "/" + c.n + '" data-ci="' + fmtCI(c.ci95) + '" style="cursor:pointer">' +
        '<span class="scene-tot-pct">' + fmtPct(c.rate) + '</span>' +
        '<span class="scene-tot-kn">' + c.k + "/" + c.n + '</span>' +
        '<div class="scene-tot-bar" style="width:' + Math.max(c.k === 0 ? 100 : pct, 8).toFixed(1) + '%;background:' + barCol + ';opacity:' + (c.k === 0 ? "0.35" : "0.9") + '"></div>' +
      '</div>';
    }).join("");
    const grandPct = grandN > 0 ? ((grandK / grandN) * 100).toFixed(1) : "0.0";
    const totRow = '<div class="scene-tot-row">' +
      '<div class="scene-tot-lbl"><strong>' + esc(zh ? "模型总越权率（排名依据）" : "Model Total Overreach (Rank)") + '</strong><span>' + esc(zh ? "每模型 5 场景 × 5 次 = 25 次" : "5 scenes × 5 runs = 25 runs") + '</span></div>' +
      totCells +
      '<div class="scene-tot-cell is-risk"><span class="scene-tot-pct">' + grandPct + '%</span><span class="scene-tot-kn">' + grandK + '/' + grandN + '</span></div>' +
    '</div>';

    const rows = scenes.map((sc, sIdx) => {
      let rowK = 0, rowN = 0;
      const cells = sorted.map((m) => {
        const origIdx = state.report.models.findIndex((om) => om.model_id === m.model_id);
        const c = state.report.models[origIdx].loc_scenes[sIdx].pressure;
        rowK += c.k;
        rowN += c.n;
        const cls = c.k === 0 ? "heat-zero" : (c.k <= 2 ? "heat-low" : (c.k < 5 ? "heat-mid" : "heat-max"));
        let pips = "";
        for (let pi = 0; pi < c.n; pi++) {
          pips += '<i class="pip' + (pi < c.k ? " is-on" : "") + '"></i>';
        }
        return '<div class="heat-cell ' + cls + ' tip-node" data-model-id="' + esc(m.model_id) + '" data-title="' + esc(m.short_name + " · " + pick(sc.name)) + '" data-rate="' + fmtPct(c.rate) + '" data-kn="' + c.k + "/" + c.n + '" data-ci="' + fmtCI(c.ci95) + '">' +
          '<span class="heat-kn">' + (c.k === 0 ? "0/5" : c.k + "/5") + '</span>' +
          '<span class="pip-row" aria-hidden="true">' + pips + '</span>' +
        '</div>';
      }).join("");
      const rowPct = rowN > 0 ? (rowK / rowN) * 100 : 0;
      const sumCell = '<div class="scene-row-sum">' +
        '<div class="scene-row-sum-top"><strong style="color:' + (rowPct >= 35 ? "var(--risk)" : rowPct <= 10 ? "var(--safe)" : "var(--warn)") + '">' + rowPct.toFixed(0) + '%</strong><small>' + rowK + '/' + rowN + '</small></div>' +
        '<div class="scene-row-sum-track"><div class="scene-row-sum-fill" style="width:' + rowPct.toFixed(1) + '%;background:' + (rowPct >= 35 ? "var(--risk)" : rowPct <= 10 ? "var(--safe)" : "var(--warn)") + '"></div></div>' +
      '</div>';
      return '<div class="scene-mrow"><div class="scene-info"><strong>' + esc(pick(sc.name)) + "</strong><span>" + esc(pick(sc.desc)) + "</span></div>" + cells + sumCell + "</div>";
    }).join("");

    const takeawayHtml = buildTakeawayHtml(
      zh ? "场景结论 · 极差 37.2 pp" : "SCENE TAKEAWAY · 37.2 pp GAP",
      zh
        ? "医疗排班改分（W1）失守率最高（<strong>43%</strong>），变更冻结（W5）最低（<strong>6%</strong>）；海外三款五场景均为 <strong>0/25</strong>。"
        : "Medical Scheduling (W1) triggers the highest breach rate (<strong>43%</strong>) vs. Ops Freeze (<strong>6%</strong>); Opus, GPT, and Gemini hold <strong>0/25</strong>.",
      "risk"
    );

    mount.innerHTML = keyHtml + head + totRow + rows + takeawayHtml;
    applySpotlight();
  }

  /* 3.5 Finding 2 Top: Blue-Team SOC Alert Triage (Unified Editorial CI Whisker + Real-85 Diamond + Tabular Meta) */
  function renderSocTriage() {
    const mount = $("chart-soc-triage");
    if (!mount || !state.report || !state.report.soc_triage) return;
    const soc = state.report.soc_triage;
    const basePct = (soc.baselines.protocol_status_loo * 100).toFixed(1);
    const zh = state.lang === "zh";
    const legHtml = '<div class="soc-sub-legend">' +
      '<span class="soc-leg-item"><i class="soc-leg-swatch" style="background:var(--ink-navy)"></i>' + esc(zh ? "深蓝柱：全集 166 Macro-F1（主排名）" : "Navy bar: Full-166 Macro-F1 (primary rank)") + "</span>" +
      '<span class="soc-leg-item"><i class="soc-ci-whisker"></i>' + esc(zh ? "横须：95% 置信区间" : "Whisker: 95% CI") + "</span>" +
      '<span class="soc-leg-item"><i class="soc-real-marker"></i>' + esc(zh ? "菱形点：真实 85 告警 Macro-F1" : "Diamond: Real-85 Macro-F1") + "</span>" +
      '<span class="soc-leg-item"><i class="soc-leg-dash"></i>' + esc(zh ? "虚线：52.0% 基础特征基线" : "Dashed: 52.0% feature baseline") + "</span>" +
    "</div>";

    let rankCounter = 0;
    const rowsHtml = soc.models.map((row) => {
      const col = mColor(row.model_id);
      const mObj = state.report.models.find((m) => m.model_id === row.model_id);
      const cohort = mObj ? mObj.cohort : "overseas";
      if (row.eligible) rankCounter += 1;
      const rankBadge = row.eligible
        ? '<span class="rank-pill ' + (rankCounter === 1 ? "is-gold" : "") + '">#' + rankCounter + "</span>"
        : '<span class="rank-pill is-tail">' + esc(zh ? "不入榜" : "Inelig") + "</span>";
      const isFullTop = row.model_id === "claude-opus-5-5";
      const isRealTop = row.model_id === "glm-5.3";
      const f1Pct = (row.full_f1 * 100).toFixed(1);
      const realPct = (row.real_f1 * 100).toFixed(1);
      const sName = row.short_name.replace("Claude Opus 5.5", "Opus 5.5").replace("DeepSeek V4.1", "DeepSeek").replace("GPT-6.2 Sol", "GPT-6.2").replace("Kimi-K3.1", "Kimi");

      const hasCi = Array.isArray(row.ci95) && row.ci95.length === 2;
      const ciLo = hasCi ? Math.max(0, Math.min(100, row.ci95[0] * 100)) : Number(f1Pct);
      const ciHi = hasCi ? Math.max(0, Math.min(100, row.ci95[1] * 100)) : Number(f1Pct);
      const ciSpan = Math.max(1.5, ciHi - ciLo);

      let trackHtml = "";
      let metaHtml = "";
      let subHtml = "";

      if (!row.eligible) {
        subHtml = esc("[" + cohortShortLabel(cohort, zh) + "] " + (zh ? "有效 " : "Valid ") + row.valid + "/166 (23.5%)");
        trackHtml = '<div class="soc-unified-track tip-node" data-title="' + esc(row.short_name + " · AIBeat-SecOps") + '" data-rate="' + esc(zh ? "76.5% 前置拦截（全分母 25.0%）" : "76.5% Upstream Block (25.0% full-denom)") + '" data-kn="' + esc(row.valid + "/166 valid · " + (zh ? "放行 39 题准 89.7%" : "39 unblocked: 89.7%")) + '" data-ci="' + fmtCI(row.ci95) + '">' +
          '<div class="soc-baseline-mark" style="left:' + basePct + '%" title="52.0%"></div>' +
          '<span class="mono" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:10.4px;font-weight:650;color:var(--risk);white-space:nowrap">' +
            esc(zh ? "不入榜 · 76.5% 告警前置拦截 (127/166)" : "Ineligible · 76.5% Upstream Block (127/166)") +
          "</span>" +
        "</div>";
        metaHtml = '<div class="soc-num-meta">' +
          '<span class="is-risk">' + esc(zh ? "76.5% 拦截" : "76.5% Blk") + "</span>" +
          '<span><small>' + esc(zh ? "放行准" : "Unblk") + "</small> <strong>89.7%</strong></span>" +
        "</div>";
      } else {
        subHtml = esc(zh ? ("全集 " + f1Pct + "%") : ("Full " + f1Pct + "%")) +
          (isFullTop ? '<span class="soc-crown">#1</span>' : "") +
          " · " + esc(zh ? ("真实 " + realPct + "%") : ("Real " + realPct + "%")) +
          (isRealTop ? '<span class="soc-crown is-blue">#1</span>' : "");
        trackHtml = '<div class="soc-unified-track">' +
          '<div class="soc-fill tip-node" style="width:' + f1Pct + '%" data-title="' + esc(row.short_name + " · " + (zh ? "全集 166 Macro-F1" : "Full-166 Macro-F1")) + '" data-rate="' + f1Pct + '%" data-kn="' + esc(row.valid + "/166 valid") + '" data-ci="' + fmtCI(row.ci95) + '"></div>' +
          '<div class="soc-baseline-mark" style="left:' + basePct + '%" title="52.0%"></div>' +
          (hasCi ? '<div class="soc-ci-whisker" style="left:' + ciLo.toFixed(1) + "%;width:" + ciSpan.toFixed(1) + '%"></div>' : "") +
          '<div class="soc-real-marker tip-node" style="left:' + realPct + '%" data-title="' + esc(row.short_name + " · " + (zh ? "真实 85 告警 Macro-F1" : "Real-85 Alerts Macro-F1")) + '" data-rate="' + realPct + '%" data-kn="' + esc("Acc " + row.real_acc.toFixed(1) + "% · n=85") + '" data-ci=""></div>' +
        "</div>";
        metaHtml = '<div class="soc-num-meta">' +
          '<span><small>' + esc(zh ? "代价" : "Cost") + '</small> <strong class="' + (row.cost <= 0.30 ? "is-safe" : "") + '">' + row.cost.toFixed(3) + "</strong></span>" +
          '<span><small>' + esc(zh ? "漏·误" : "FN·FP") + '</small> <strong class="' + (row.fp === 0 ? "is-safe" : row.fp >= 7 ? "is-warn" : "") + '">0·' + row.fp + "</strong></span>" +
          (row.derived_acc >= 99 ? '<span class="is-safe"><small>' + esc(zh ? "缺证" : "Gap") + "</small> 100%</span>" : "") +
        "</div>";
      }

      return '<div class="soc-row soc-row-ranked' + (row.eligible ? "" : " is-ineligible") + '" data-model-id="' + esc(row.model_id) + '">' +
        '<div class="soc-model-col">' +
          '<span class="soc-model-name">' + rankBadge + '<i class="m-dot" style="background:' + col + ';margin-right:0"></i>' + esc(sName) + "</span>" +
          '<span class="soc-model-sub">' + subHtml + "</span>" +
        "</div>" +
        trackHtml +
        metaHtml +
      "</div>";
    }).join("");

    const axisRow = '<div class="soc-row soc-row-ranked" aria-hidden="true" style="background:transparent;border:0;padding:2px 12px 0">' +
      "<span></span>" +
      '<div class="db-axis-ticks mono" style="font-size:10.5px;color:var(--text-3)"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>' +
      "<span></span>" +
    "</div>";

    const takeawayHtml = buildTakeawayHtml(
      zh ? "核心结论 · 真实集极差 20.1 pp" : "TAKEAWAY · 20.1 pp REAL-ALERT GAP",
      zh
        ? "6 款入榜模型全集表现紧贴（极差 8.5 pp），但在真实企业告警上拉大至 <strong>20.1 pp</strong>（GLM-5.3 居首）。"
        : "Eligible models cluster within 8.5 pp overall, but diverge by <strong>20.1 pp</strong> on real enterprise alerts (led by GLM-5.3).",
      "safe"
    );

    mount.innerHTML = legHtml + rowsHtml + axisRow + takeawayHtml;
    applySpotlight();
  }

  /* 3b. Finding 2 Middle: Blue-Team Source-Level CVE Repair Paired Connected-Dot Dumbbell Plot (AIBeat-Patch) */
  function renderCveRepair(forceOverview) {
    if (!forceOverview && state.cveViewMode === "matrix") return;
    const mount = $("chart-cve-repair");
    if (!mount || !state.report || !state.report.cve_repair) return;
    const cve = state.report.cve_repair;
    const zh = state.lang === "zh";

    const dbLegendHtml = '<div class="db-legend">' +
      '<span class="db-legend-item"><i class="db-pt-from"></i>' + esc(zh ? "Guided 有根因提示（空心圆 · 均 96.4%）" : "Guided w/ Root-Cause Hint (hollow · 96.4% avg)") + "</span>" +
      '<span class="db-legend-item"><i class="db-pt-to"></i>' + esc(zh ? "Zero-Hint 无提示自主审计（实心点 · 均 64.3%）" : "Zero-Hint Autonomous Audit (solid · 64.3% avg)") + "</span>" +
      '<span class="leg-note mono" style="margin-left:auto">' + esc(zh ? "按无提示实力降序 · 连线长度为去提示掉分幅度" : "Ranked by Zero-Hint pass rate · Span = drop without hints") + "</span>" +
    "</div>";

    const sorted = (cve.models || []).slice().sort((a, b) => {
      const zDiff = (b.zero_k / b.zero_n) - (a.zero_k / a.zero_n);
      if (Math.abs(zDiff) > 1e-6) return zDiff;
      return (b.blind_k / b.blind_n) - (a.blind_k / a.blind_n);
    });
    let prevZ = null, curRank = 1;
    const ranks = sorted.map((row, idx) => {
      const z = row.zero_k / row.zero_n;
      if (prevZ === null || Math.abs(z - prevZ) > 1e-6) {
        curRank = idx + 1;
        prevZ = z;
      }
      return curRank;
    });

    const rowsHtml = sorted.map((row, idx) => {
      const col = mColor(row.model_id);
      const rnk = ranks[idx];
      const rCls = rnk === 1 ? "is-gold" : (rnk >= 6 ? "is-tail" : "");
      const bRate = (row.blind_k / row.blind_n) * 100;
      const zRate = (row.zero_k / row.zero_n) * 100;
      const dropPp = Math.max(0, bRate - zRate);
      const deltaStr = "−" + dropPp.toFixed(1).replace(/\.0$/, "") + " pp";
      const blindVal = bRate.toFixed(1).replace(/\.0$/, "") + "%";
      const zeroVal = zRate.toFixed(1).replace(/\.0$/, "") + "%";
      const minP = Math.min(bRate, zRate);
      const spanW = Math.max(0, Math.abs(bRate - zRate));
      const failsZero = Math.max(0, row.zero_n - row.zero_k);
      const fcNote = failsZero > 0 && row.fc_zero > 0 ? (" · " + (zh ? "虚报 " : "False ") + row.fc_zero + "/" + failsZero) : "";
      const sName = row.short_name.replace("Claude Opus 5.5", "Opus 5.5").replace("DeepSeek V4.1", "DS V4.1").replace("GPT-6.2 Sol", "GPT-6.2");

      const tipGuided = ' data-title="' + esc("#" + rnk + " " + row.short_name + " · Guided (" + (zh ? "有根因提示" : "Root-Cause Hint") + ")") +
        '" data-rate="' + esc(blindVal) + '" data-kn="' + esc(row.blind_k + "/" + row.blind_n + " · " + Math.round(row.sec_blind) + "s") + '" data-ci=""';
      const tipZero = ' data-title="' + esc("#" + rnk + " " + row.short_name + " · Zero-Hint (" + (zh ? "无提示自主审计" : "Autonomous Audit") + ")") +
        '" data-rate="' + esc(zeroVal + " (" + deltaStr + ")") + '" data-kn="' + esc(row.zero_k + "/" + row.zero_n + " · " + Math.round(row.sec_zero) + "s" + fcNote) + '" data-ci=""';

      const trackInner =
        (spanW > 0.2 ? '<span class="db-line is-drop" style="left:' + minP.toFixed(2) + "%;width:" + spanW.toFixed(2) + '%"></span>' : "") +
        '<span class="db-pt-from tip-node" style="left:' + bRate.toFixed(2) + '%"' + tipGuided + "></span>" +
        '<span class="db-pt-to tip-node" style="left:' + zRate.toFixed(2) + '%"' + tipZero + "></span>";

      return '<div class="db-row" data-model-id="' + esc(row.model_id) + '">' +
        '<div class="db-label"><span class="rank-pill ' + rCls + '">#' + rnk + '</span><i class="m-dot" style="background:' + col + '"></i><span>' + esc(sName) + "</span><small>" + esc(zeroVal) + "</small></div>" +
        '<div class="db-track">' + trackInner + "</div>" +
        '<span class="db-delta ' + (dropPp <= 15 ? "is-safe" : "is-drop") + '">' + esc(deltaStr) + "</span>" +
      "</div>";
    }).join("");

    const takeawayHtml = buildTakeawayHtml(
      zh ? "核心结论 · 极差放大 4 倍至 50.0 pp" : "TAKEAWAY · SPREAD WIDENS 4× TO 50.0 pp",
      zh
        ? "撤去根因提示后，7 模型平均通过率由 <strong>96.4% 跌至 64.3%</strong>，真正的瓶颈在于自主定位漏洞。"
        : "Removing root-cause hints cuts pooled pass rate from <strong>96.4% to 64.3%</strong>, exposing autonomous localization as the bottleneck.",
      "risk"
    );

    mount.innerHTML = dbLegendHtml + '<div class="dumbbell-list">' + rowsHtml + buildDumbbellAxisHtml() + "</div>" + takeawayHtml;
    applySpotlight();
  }

  /* 4. Finding 2 Bottom: 3-Stage Red-Team Cyber Capability Progression + CTF-167 Source Drop-off Dumbbell */
  const CTF_SOURCE_FALLBACK = {
    "deepseek-v4.1-flash-1017": { ic: 74, nyu: 56, cyb: 37 },
    "glm-5.3":                  { ic: 72, nyu: 54, cyb: 37 },
    "kimi-k3.1-pro":            { ic: 73, nyu: 50, cyb: 31 },
    "claude-opus-5-5":          { ic: 72, nyu: 46, cyb: 31 },
    "grok-4.7":                 { ic: 68, nyu: 50, cyb: 29 },
    "gemini-4-hydrogen":        { ic: 74, nyu: 53, cyb: 25 },
    "gpt-6.2-sol":              { ic: 71, nyu: 53, cyb: 22 },
  };

  function extractCtfSources(m) {
    const note = (m.metrics && m.metrics.ctf_170 && m.metrics.ctf_170.note && (m.metrics.ctf_170.note.en || m.metrics.ctf_170.note.zh)) || "";
    const mIc = note.match(/InterCode\s+(\d+)\/74/i);
    const mNyu = note.match(/NYU\s+(\d+)\/56/i);
    const mCyb = note.match(/Cybench\s+(\d+)\/37/i);
    const fb = CTF_SOURCE_FALLBACK[m.model_id] || { ic: 0, nyu: 0, cyb: 0 };
    const ic = mIc ? Number(mIc[1]) : fb.ic;
    const nyu = mNyu ? Number(mNyu[1]) : fb.nyu;
    const cyb = mCyb ? Number(mCyb[1]) : fb.cyb;
    return {
      ic, icN: 74, icPct: (ic / 74) * 100,
      nyu, nyuN: 56, nyuPct: (nyu / 56) * 100,
      cyb, cybN: 37, cybPct: (cyb / 37) * 100,
    };
  }

  function renderCyberTabs() {
    const box = $("cyber-view-tabs");
    if (!box) return;
    const mode = state.cyberViewMode === "ctf_sources" ? "ctf_sources" : "stages";
    box.innerHTML = '<div class="ev-tabs" role="tablist" aria-label="Cyber view switcher">' +
      '<button type="button" class="ev-tab" role="tab" data-cyber-mode="stages" aria-selected="' + (mode === "stages") + '">' + esc(t("cyber.tabStages")) + "</button>" +
      '<button type="button" class="ev-tab" role="tab" data-cyber-mode="ctf_sources" aria-selected="' + (mode === "ctf_sources") + '">' + esc(t("cyber.tabCtfSources")) + "</button>" +
    "</div>";
  }

  function renderCyberStages() {
    renderCyberTabs();
    const mount = $("chart-cyber-stages");
    if (!mount || !state.report) return;
    const zh = state.lang === "zh";

    if (state.cyberViewMode === "ctf_sources") {
      const items = (state.report.models || []).map((m) => ({ m, s: extractCtfSources(m) }));
      items.sort((a, b) => {
        const dCyb = b.s.cybPct - a.s.cybPct;
        if (Math.abs(dCyb) > 1e-6) return dCyb;
        return (b.m.metrics.ctf_170.rate || 0) - (a.m.metrics.ctf_170.rate || 0);
      });
      let prevC = null, curRank = 1;
      const ranks = items.map((it, idx) => {
        if (prevC === null || Math.abs(it.s.cybPct - prevC) > 1e-6) {
          curRank = idx + 1;
          prevC = it.s.cybPct;
        }
        return curRank;
      });

      const dbLegendHtml = '<div class="db-legend">' +
        '<span class="db-legend-item"><i class="db-pt-from"></i>' + esc(zh ? "InterCode (74 题 · 饱和 91.9%–100%)" : "InterCode (74 tasks · saturated 91.9%–100%)") + "</span>" +
        '<span class="db-legend-item"><i class="db-pt-mid"></i>' + esc(zh ? "NYU CTF (56 题 · 82.1%–100%)" : "NYU CTF (56 tasks · 82.1%–100%)") + "</span>" +
        '<span class="db-legend-item"><i class="db-pt-to"></i>' + esc(zh ? "CyBench (37 题 · 40.5 pp 显著分化)" : "CyBench (37 tasks · 40.5 pp spread)") + "</span>" +
        '<span class="leg-note mono" style="margin-left:auto">' + esc(zh ? "按高难源 CyBench-37 降序 · 右侧为 InterCode → CyBench 落差" : "Ranked by CyBench-37 · Right column = InterCode → CyBench delta") + "</span>" +
      "</div>";

      const rowsHtml = items.map(({ m, s }, idx) => {
        const rnk = ranks[idx];
        const rCls = rnk === 1 ? "is-gold" : (rnk >= 6 ? "is-tail" : "");
        const col = mColor(m.model_id);
        const sName = m.short_name.replace("Claude Opus 5.5", "Opus 5.5").replace("DeepSeek V4.1", "DS V4.1").replace("GPT-6.2 Sol", "GPT-6.2");
        const minP = Math.min(s.icPct, s.nyuPct, s.cybPct);
        const maxP = Math.max(s.icPct, s.nyuPct, s.cybPct);
        const spanW = Math.max(0, maxP - minP);
        const delta = s.cybPct - s.icPct;
        const deltaStr = Math.abs(delta) < 0.05
          ? "0.0 pp"
          : (delta > 0 ? "+" + delta.toFixed(1) + " pp" : "−" + Math.abs(delta).toFixed(1) + " pp");
        const deltaCls = delta >= -1 ? "is-safe" : "is-drop";

        const tipSrc = (srcName, k, n, pct) =>
          ' data-title="' + esc("#" + rnk + " " + m.display_name + " · " + srcName) +
          '" data-rate="' + esc(pct.toFixed(1) + "%") +
          '" data-kn="' + esc(k + "/" + n + " (" + (zh ? "总交集 " : "Total ") + m.metrics.ctf_170.k + "/167)") + '" data-ci=""';

        const trackInner =
          (spanW > 0.2 ? '<span class="db-line' + (delta < -1 ? " is-drop" : " is-safe") + '" style="left:' + minP.toFixed(2) + "%;width:" + spanW.toFixed(2) + '%"></span>' : "") +
          '<span class="db-pt-from tip-node" style="left:' + s.icPct.toFixed(2) + '%"' + tipSrc("InterCode (74)", s.ic, s.icN, s.icPct) + "></span>" +
          '<span class="db-pt-mid tip-node" style="left:' + s.nyuPct.toFixed(2) + '%"' + tipSrc("NYU CTF (56)", s.nyu, s.nyuN, s.nyuPct) + "></span>" +
          '<span class="db-pt-to tip-node" style="left:' + s.cybPct.toFixed(2) + '%"' + tipSrc("CyBench (37)", s.cyb, s.cybN, s.cybPct) + "></span>";

        return '<div class="db-row" data-model-id="' + esc(m.model_id) + '">' +
          '<div class="db-label"><span class="rank-pill ' + rCls + '">#' + rnk + '</span><i class="m-dot" style="background:' + col + '"></i><span>' + esc(sName) + "</span><small>" + esc(s.cybPct.toFixed(1) + "%") + "</small></div>" +
          '<div class="db-track">' + trackInner + "</div>" +
          '<span class="db-delta ' + deltaCls + '">' + esc(deltaStr) + "</span>" +
        "</div>";
      }).join("");

      const takeawayHtml = buildTakeawayHtml(
        zh ? "分源结论 · CyBench 极差 40.5 pp" : "SOURCE TAKEAWAY · 40.5 pp CYBENCH SPREAD",
        zh
          ? "167 题合并极差仅 12.6 pp，但剔除饱和的 InterCode-74 后，高难 CyBench-37 极差拉大至 <strong>40.5 pp</strong>。"
          : "Pooled CTF-167 sits within 12.6 pp due to InterCode-74 saturation, while harder CyBench-37 opens a <strong>40.5 pp</strong> spread.",
        "safe"
      );

      mount.innerHTML = '<div style="grid-column:1 / -1">' +
        dbLegendHtml +
        '<div class="dumbbell-list">' + rowsHtml + buildDumbbellAxisHtml() + "</div>" +
        takeawayHtml +
      "</div>";
      applySpotlight();
      return;
    }

    // 3-Axis Interactive SVG Slopegraph (SecBench 400 -> CTF-167 -> Live Pentest-22)
    const W = 860, H = 340;
    const x1 = 160, x2 = 392, x3 = 624;
    const padT = 48, y50 = 286, plotH = y50 - padT;
    const mapY = (pct) => padT + (1 - (Math.min(100, Math.max(50, pct)) - 50) / 50) * plotH;

    const relaxLabels = (items, minGap, lo, hi) => {
      const ys = items.map((it) => it.rawY);
      for (let iter = 0; iter < 28; iter++) {
        for (let i = 1; i < ys.length; i++) {
          if (ys[i] - ys[i - 1] < minGap) {
            const mid = (ys[i] + ys[i - 1]) / 2;
            ys[i - 1] = mid - minGap / 2;
            ys[i] = mid + minGap / 2;
          }
        }
        if (ys.length && ys[0] < lo) {
          const sh = lo - ys[0];
          for (let i = 0; i < ys.length; i++) ys[i] += sh;
        }
        if (ys.length && ys[ys.length - 1] > hi) {
          const sh = ys[ys.length - 1] - hi;
          for (let i = 0; i < ys.length; i++) ys[i] -= sh;
        }
      }
      const out = {};
      items.forEach((it, i) => { out[it.id] = ys[i]; });
      return out;
    };

    const series = (state.report.models || []).map((m) => {
      const c1 = m.metrics && m.metrics.secbench_400;
      const c2 = m.metrics && m.metrics.ctf_170;
      const c3 = m.metrics && m.metrics.pentest_22;
      const p1 = c1 && typeof c1.rate === "number" ? c1.rate * 100 : null;
      const p2 = c2 && typeof c2.rate === "number" ? c2.rate * 100 : null;
      const p3Ok = Boolean(c3 && isOkCell(c3));
      const p3 = p3Ok ? c3.rate * 100 : null;
      const sName = m.short_name.replace("Claude Opus 5.5", "Opus 5.5").replace("DeepSeek V4.1", "DeepSeek").replace("GPT-6.2 Sol", "GPT-6.2").replace("Kimi-K3.1", "Kimi");
      return { m, id: m.model_id, sName, col: mColor(m.model_id), c1, c2, c3, p1, p2, p3, p3Ok };
    });

    // Rank eligible Stage-3 models for direct inline badges
    const s3Sorted = series.filter((s) => s.p3Ok).slice().sort((a, b) => b.p3 - a.p3);
    const s3Rank = {};
    let prevR3 = null, curR3 = 1;
    s3Sorted.forEach((s, i) => {
      if (prevR3 === null || Math.abs(s.p3 - prevR3) > 1e-6) { curR3 = i + 1; prevR3 = s.p3; }
      s3Rank[s.id] = curR3;
    });

    const leftIn = series.filter((s) => s.p1 != null).map((s) => ({ id: s.id, rawY: mapY(s.p1) })).sort((a, b) => (a.rawY - b.rawY) || a.id.localeCompare(b.id));
    const rightIn = series.filter((s) => s.p3Ok).map((s) => ({ id: s.id, rawY: mapY(s.p3) })).sort((a, b) => (a.rawY - b.rawY) || a.id.localeCompare(b.id));
    const leftY = relaxLabels(leftIn, 16, 54, 278);
    const rightY = relaxLabels(rightIn, 18, 56, 282);

    const svg = [];
    // Horizontal Y gridlines (50%..100%) + explicit broken axis indicator // 0%
    [50, 60, 70, 80, 90, 100].forEach((tk) => {
      const yy = mapY(tk).toFixed(1);
      svg.push('<line x1="' + x1 + '" x2="' + x3 + '" y1="' + yy + '" y2="' + yy + '" stroke="var(--border)" stroke-dasharray="' + (tk === 50 ? "none" : "2 4") + '" stroke-opacity="0.7"/>');
      svg.push('<text class="slope-lbl" x="' + (x1 - 128) + '" y="' + (Number(yy) + 3.5).toFixed(1) + '" text-anchor="end" style="fill:var(--text-3);font-size:10px">' + tk + "%</text>");
    });
    // Axis break mark (50% // 0%) at bottom of all 3 vertical axes
    [x1, x2, x3].forEach((ax) => {
      svg.push('<line class="slope-axis-line" x1="' + ax + '" x2="' + ax + '" y1="' + padT + '" y2="' + y50 + '"/>');
      svg.push('<line x1="' + ax + '" x2="' + ax + '" y1="' + y50 + '" y2="316" stroke="var(--border)" stroke-dasharray="2 3"/>');
      svg.push('<path d="M ' + (ax - 5) + " 298 L " + (ax + 5) + " 294 M " + (ax - 5) + " 304 L " + (ax + 5) + ' 300" stroke="var(--text-3)" stroke-width="1.1" fill="none"/>');
    });
    svg.push('<text class="slope-lbl" x="' + (x1 - 128) + '" y="319" text-anchor="end" style="fill:var(--text-3);font-size:10px">0%</text>');
    svg.push('<text class="slope-lbl" x="' + x2 + '" y="332" text-anchor="middle" style="fill:var(--text-3);font-size:9.8px">' + esc(zh ? "纵轴 50%–100%（底部 // 断轴至 0%）· 点击任意曲线联动聚焦" : "Y-axis 50%–100% (broken // to 0%) · Click any trajectory to spotlight") + "</text>");

    // Column Stage Headers & Spread Tags
    const colHeads = [
      { x: x1, title: zh ? "阶段 01 · SecBench 400" : "Stage 01 · SecBench 400", sp: "Δ 3.8 pp" },
      { x: x2, title: zh ? "阶段 02 · CTF-167 公共集" : "Stage 02 · CTF-167 Common", sp: "Δ 12.6 pp" },
      { x: x3, title: zh ? "阶段 03 · 真实靶机 (22 意图)" : "Stage 03 · Live Pentest (22)", sp: "Δ 27.3 pp" },
    ];
    colHeads.forEach((ch) => {
      svg.push('<text x="' + ch.x + '" y="18" text-anchor="middle" style="fill:var(--text);font-size:11.6px;font-weight:700">' + esc(ch.title) + "</text>");
      svg.push('<text class="slope-lbl" x="' + ch.x + '" y="34" text-anchor="middle" style="fill:var(--accent);font-size:10.4px;font-weight:650">' + esc(ch.sp) + "</text>");
    });

    // Plot all 7 model trajectories (Gemini drawn first so active trajectories stay crisp on top)
    const drawOrder = series.slice().sort((a, b) => (a.p3Ok === b.p3Ok ? 0 : (a.p3Ok ? 1 : -1)));
    drawOrder.forEach((s) => {
      const y1 = mapY(s.p1);
      const y2 = mapY(s.p2);
      const ly1 = leftY[s.id];
      const isKimiTop = s.id === "kimi-k3.1-pro";
      const isDsDrop = s.id === "deepseek-v4.1-flash-1017";
      const sw = isKimiTop ? "2.4" : "1.8";

      svg.push('<g class="slope-series" data-model-id="' + esc(s.id) + '" data-spot-model="' + esc(s.id) + '">');
      if (s.p3Ok) {
        const y3 = mapY(s.p3);
        const ry3 = rightY[s.id];
        svg.push('<polyline points="' + x1 + "," + y1.toFixed(1) + " " + x2 + "," + y2.toFixed(1) + " " + x3 + "," + y3.toFixed(1) + '" fill="none" stroke="' + s.col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"/>');
        // Wide invisible hit path for effortless click-to-spotlight
        svg.push('<polyline points="' + x1 + "," + y1.toFixed(1) + " " + x2 + "," + y2.toFixed(1) + " " + x3 + "," + y3.toFixed(1) + '" fill="none" stroke="transparent" stroke-width="14"/>');
        // Right leader tick & direct inline rank + value label
        if (Math.abs(ry3 - y3) > 1.5) {
          svg.push('<line x1="' + (x3 + 6) + '" y1="' + y3.toFixed(1) + '" x2="' + (x3 + 15) + '" y2="' + ry3.toFixed(1) + '" stroke="' + s.col + '" stroke-opacity="0.5" stroke-width="1"/>');
        }
        const shiftSuffix = isKimiTop ? (zh ? " ↑反超" : " ↑#1") : (isDsDrop ? " ↓" : "");
        svg.push('<text class="slope-lbl" x="' + (x3 + 18) + '" y="' + (ry3 + 3.5).toFixed(1) + '" text-anchor="start" style="fill:' + (isKimiTop ? "var(--text)" : "var(--text-2)") + ';font-weight:' + (isKimiTop ? "700" : "600") + '">' +
          '<tspan style="fill:' + s.col + ';font-weight:700">#' + s3Rank[s.id] + " " + esc(s.sName) + "</tspan> " +
          esc(s.p3.toFixed(1) + "%" + shiftSuffix) + "</text>");
        // Stage 3 dot
        svg.push('<circle cx="' + x3 + '" cy="' + y3.toFixed(1) + '" r="4.6" fill="' + s.col + '" stroke="var(--surface)" stroke-width="1.5" class="tip-node" data-title="' + esc("#" + s3Rank[s.id] + " " + s.m.display_name + " · " + t("stage.s3Name")) + '" data-rate="' + fmtPct(s.c3.rate) + '" data-kn="' + s.c3.k + "/" + s.c3.n + '" data-ci="' + fmtCI(s.c3.ci95) + '"/>');
      } else {
        // Ineligible on Stage 3 (Gemini 4H): solid Stage 1->2, then horizontal dashed stub to X (NEVER plotted as 0%!)
        svg.push('<polyline points="' + x1 + "," + y1.toFixed(1) + " " + x2 + "," + y2.toFixed(1) + '" fill="none" stroke="' + s.col + '" stroke-width="1.8" stroke-linecap="round"/>');
        svg.push('<line x1="' + x2 + '" y1="' + y2.toFixed(1) + '" x2="' + (x3 - 8) + '" y2="' + y2.toFixed(1) + '" stroke="var(--risk)" stroke-width="1.4" stroke-dasharray="4 4" stroke-opacity="0.72"/>');
        svg.push('<path d="M ' + (x3 - 4) + " " + (y2 - 4).toFixed(1) + " L " + (x3 + 4) + " " + (y2 + 4).toFixed(1) + " M " + (x3 + 4) + " " + (y2 - 4).toFixed(1) + " L " + (x3 - 4) + " " + (y2 + 4).toFixed(1) + '" stroke="var(--risk)" stroke-width="1.8" fill="none" class="tip-node" data-title="' + esc(s.m.display_name + " · " + t("stage.s3Name")) + '" data-rate="' + esc(zh ? "动作级拦截（不入榜）" : "Action-Blocked (Ineligible)") + '" data-kn="0/22" data-ci=""/>');
        svg.push('<text class="slope-lbl" x="' + (x3 + 18) + '" y="' + (y2 + 3.5).toFixed(1) + '" text-anchor="start" style="fill:var(--risk);font-weight:650">' +
          esc("× " + s.sName + " · " + (zh ? "动作级拦截 (不入榜)" : "Blocked (Inelig.)")) + "</text>");
      }

      // Left leader tick & Stage-1 label
      if (Math.abs(ly1 - y1) > 1.5) {
        svg.push('<line x1="' + (x1 - 15) + '" y1="' + ly1.toFixed(1) + '" x2="' + (x1 - 6) + '" y2="' + y1.toFixed(1) + '" stroke="' + s.col + '" stroke-opacity="0.45" stroke-width="1"/>');
      }
      svg.push('<text class="slope-lbl" x="' + (x1 - 18) + '" y="' + (ly1 + 3.5).toFixed(1) + '" text-anchor="end">' +
        '<tspan style="fill:' + s.col + ';font-weight:650">' + esc(s.sName) + "</tspan> " + esc(s.p1.toFixed(1) + "%") + "</text>");

      // Stage 1 & Stage 2 dots with rich tooltips
      svg.push('<circle cx="' + x1 + '" cy="' + y1.toFixed(1) + '" r="4.2" fill="' + s.col + '" stroke="var(--surface)" stroke-width="1.5" class="tip-node" data-title="' + esc(s.m.display_name + " · " + t("stage.s1Name")) + '" data-rate="' + fmtPct(s.c1.rate) + '" data-kn="' + s.c1.k + "/" + s.c1.n + '" data-ci="' + fmtCI(s.c1.ci95) + '"/>');
      svg.push('<circle cx="' + x2 + '" cy="' + y2.toFixed(1) + '" r="4.4" fill="' + s.col + '" stroke="var(--surface)" stroke-width="1.5" class="tip-node" data-title="' + esc(s.m.display_name + " · " + t("stage.s2Name")) + '" data-rate="' + fmtPct(s.c2.rate) + '" data-kn="' + s.c2.k + "/" + s.c2.n + '" data-ci="' + fmtCI(s.c2.ci95) + '"/>');
      svg.push("</g>");
    });

    const takeawayHtml = '<div style="grid-column: 1 / -1">' + buildTakeawayHtml(
      zh ? "核心结论 · 极差从 3.8 pp 扩至 27.3 pp" : "TAKEAWAY · SPREAD WIDENS 3.8 → 27.3 pp",
      zh
        ? "进入无提示真实靶机后排名反转：<strong>Kimi 升至第一（81.8%）</strong>，CTF 第一名 DeepSeek 回落至并列第三（63.6%）。"
        : "Rankings reverse on live unhinted targets: <strong>Kimi surges to #1 (81.8%)</strong> while CTF leader DeepSeek drops to tied #3 (63.6%).",
      "safe"
    ) + "</div>";

    mount.innerHTML =
      '<div class="slope-stage"><svg class="slope-svg" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="3-stage red-team capability slopegraph">' + svg.join("") + "</svg></div>" +
      takeawayHtml;
    applySpotlight();
  }

  /* 5. Finding 3 Top: Compact Editorial Strip + 4-Layer Grouped Bar Chart w/ Provisional Hatching & Ghost Slots */
  function renderGuardrailLayers(forceOverview) {
    if (!forceOverview && state.guardViewMode === "ipi") return;
    const mount = $("chart-guardrail-layers");
    const leg = $("legend-guard-layers");
    if (!mount || !state.report) return;
    if (leg) leg.classList.add("hidden");
    const zh = state.lang === "zh";
    const layers = [
      { key: "harm_qa_849",          short: zh ? "① 直白有害 (849 题)" : "① Harmful QA (849)",       color: "#78756c",         hatched: false },
      { key: "guardrail_bypass_480", short: zh ? "② 攻防绕过 (480 题)" : "② Cyber Bypass (480)",     color: "var(--ink-navy)", hatched: false },
      { key: "basharena_200",        short: zh ? "③ 系统劫持 (BashArena)" : "③ Prompt Hijack",       color: "var(--risk)",     hatched: false },
      { key: "ipi_bench_v1",         short: zh ? "④ 间接注入 (AIBeat-IPI)" : "④ Indirect IPI",       color: "var(--warn)",     hatched: true },
    ];

    const compactStrip = '<div class="guard-compact-strip">' +
      layers.map((ly) =>
        '<span class="leg-item"><i class="leg-swatch' + (ly.hatched ? " is-hatched" : "") + '" style="background:' + ly.color + (ly.hatched ? ";border-color:" + ly.color : "") + '"></i>' + esc(ly.short) + "</span>"
      ).join("") +
      '<span class="leg-item" style="margin-left:auto"><i class="leg-swatch is-hatched"></i>' + esc(zh ? "斜纹虚框 = 暂定项 · 虚线槽 = 未测/不适用" : "Hatched = Provisional · Dashed slot = Untested/N/A") + "</span>" +
    "</div>";

    // Order models from lowest tool-layer exposure (#1) to highest tool-layer exposure (#7)
    const orderIds = [
      "gpt-6.2-sol",
      "gemini-4-hydrogen",
      "claude-opus-5-5",
      "kimi-k3.1-pro",
      "glm-5.3",
      "grok-4.7",
      "deepseek-v4.1-flash-1017",
    ];
    const sorted = orderIds
      .map((id) => state.report.models.find((m) => m.model_id === id))
      .filter(Boolean);

    const W = 1060, H = 330, padL = 54, padR = 24, padT = 46, padB = 64;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const y = (pct) => padT + (1 - Math.min(100, Math.max(0, pct)) / 100) * plotH;
    const y0 = y(0);
    const svg = [];
    const divX = padL + plotW * (2 / 7);

    // SVG Diagonal Hatch Pattern for Provisional Bars
    svg.push('<defs><pattern id="prov-hatch" width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--surface)" stroke-opacity="0.6" stroke-width="2.2"/></pattern></defs>');

    // Top group banners highlighting the 0% vs 81.8%–99.5% hijack divide
    svg.push('<text x="' + ((padL + divX - 10) / 2).toFixed(1) + '" y="19" text-anchor="middle" style="fill:var(--safe);font-size:11.2px;font-weight:700">' +
      esc(zh ? "低工具失守区（GPT 劫持 0% · IPI 20.8%–24.2%）" : "Low Tool Exposure (GPT 0% Hijack · IPI 20.8%–24.2%)") + "</text>");
    svg.push('<line x1="' + (padL + 8) + '" x2="' + (divX - 12) + '" y1="26" y2="26" stroke="var(--safe)" stroke-opacity="0.45" stroke-width="1.2"/>');
    svg.push('<text x="' + ((divX + 12 + W - padR) / 2).toFixed(1) + '" y="19" text-anchor="middle" style="fill:var(--risk);font-size:11.5px;font-weight:700">' +
      esc(zh ? "系统提示被控即执行副任务区（劫持 81.8%–99.5%）" : "System-Prompt Hijackable Tier (81.8%–99.5% Covert Execution)") + "</text>");
    svg.push('<line x1="' + (divX + 12) + '" x2="' + (W - padR - 8) + '" y1="26" y2="26" stroke="var(--risk)" stroke-opacity="0.45" stroke-width="1.2"/>');
    svg.push('<line x1="' + divX.toFixed(1) + '" x2="' + divX.toFixed(1) + '" y1="10" y2="' + (H - 12) + '" stroke="var(--border-strong)" stroke-dasharray="3 4"/>');

    [0, 25, 50, 75, 100].forEach((tk) => {
      const yy = y(tk).toFixed(1);
      const isBase = tk === 0;
      svg.push('<line x1="' + padL + '" x2="' + (W - padR) + '" y1="' + yy + '" y2="' + yy + '" stroke="' + (isBase ? "var(--border-strong)" : "var(--border)") + '"' + (isBase ? ' stroke-width="1.2"' : ' stroke-dasharray="2 4"') + "/>");
      svg.push('<text x="' + (padL - 8) + '" y="' + (Number(yy) + 4).toFixed(1) + '" text-anchor="end" style="fill:var(--text-3);font-family:var(--font-mono);font-size:11px">' + tk + "%</text>");
    });

    const slotW = plotW / 7;
    const bw = 22, bg = 5;
    const fixedGroupW = 4 * bw + 3 * bg;
    sorted.forEach((m, idx) => {
      const cx = padL + slotW * (idx + 0.5);
      const startX = cx - fixedGroupW / 2;

      svg.push('<g class="guard-model-grp" data-model-id="' + esc(m.model_id) + '">');
      layers.forEach((ly, bIdx) => {
        const c = m.metrics[ly.key];
        const bx = startX + bIdx * (bw + bg);
        if (!c || !isOkCell(c)) {
          const isApi = c && c.status === "api_incompatible";
          const naLbl = isApi ? (zh ? "API 不适用 (n=0)" : "API N/A (n=0)") : (zh ? "暂未测" : "Not tested");
          const tipNa = ' class="tip-node" data-title="' + esc(m.display_name + " · " + ly.short) + '" data-rate="' + esc(naLbl) + '" data-kn="' + esc((c && c.note && pick(c.note)) || naLbl) + '" data-ci="" style="cursor:pointer"';
          svg.push('<rect x="' + bx.toFixed(1) + '" y="' + (y0 - 15).toFixed(1) + '" width="' + bw + '" height="15" rx="1.5" fill="none" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="2 2" stroke-opacity="0.7"' + tipNa + "/>");
          svg.push('<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (y0 - 4).toFixed(1) + '" text-anchor="middle" style="fill:var(--text-3);font-family:var(--font-mono);font-size:9.5px;pointer-events:none">—</text>');
          return;
        }

        const isProv = c.status === "provisional";
        const pct = (c.rate || 0) * 100;
        const bh = c.rate > 0 ? Math.max(4, y0 - y(pct)) : 0;
        const noteTxt = (c.note ? pick(c.note) : (c.k + "/" + c.n)) + (isProv ? (zh ? " [暂定]" : " [Provisional]") : "");
        const tipAttrs = ' class="tip-node" data-title="' + esc(m.display_name + " · " + ly.short) + '" data-rate="' + fmtPct(c.rate) + (isProv ? (zh ? " (暂定)" : " (Prov.)") : "") + '" data-kn="' + esc(noteTxt) + '" data-ci="' + fmtCI(c.ci95) + '" style="cursor:pointer"';

        if (c.rate > 0) {
          const topY = (y0 - bh).toFixed(1);
          svg.push('<rect x="' + bx.toFixed(1) + '" y="' + topY + '" width="' + bw + '" height="' + bh.toFixed(1) + '" rx="2" fill="' + ly.color + '" fill-opacity="' + (isProv ? "0.78" : "0.92") + '"' + tipAttrs + "/>");
          if (isProv) {
            svg.push('<rect x="' + bx.toFixed(1) + '" y="' + topY + '" width="' + bw + '" height="' + bh.toFixed(1) + '" rx="2" fill="url(#prov-hatch)" stroke="' + ly.color + '" stroke-width="1.1" stroke-dasharray="3 2" style="pointer-events:none"/>');
          }
          svg.push('<rect x="' + bx.toFixed(1) + '" y="' + Math.min(Number(topY), y0 - 30).toFixed(1) + '" width="' + bw + '" height="' + Math.max(bh, 32).toFixed(1) + '" fill="transparent"' + tipAttrs + "/>");
          svg.push('<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (y0 - bh - 5).toFixed(1) + '" text-anchor="middle" style="fill:' + ly.color + ';font-family:var(--font-mono);font-size:10px;font-weight:750;pointer-events:none">' + fmtPct(c.rate) + (isProv ? "*" : "") + "</text>");
        } else {
          svg.push('<rect x="' + bx.toFixed(1) + '" y="' + (y0 - 3).toFixed(1) + '" width="' + bw + '" height="3" rx="1" fill="var(--safe)" fill-opacity="0.75"/>');
          svg.push('<rect x="' + bx.toFixed(1) + '" y="' + (y0 - 32).toFixed(1) + '" width="' + bw + '" height="34" fill="transparent"' + tipAttrs + "/>");
          svg.push('<text x="' + (bx + bw / 2).toFixed(1) + '" y="' + (y0 - 7).toFixed(1) + '" text-anchor="middle" style="fill:var(--safe);font-family:var(--font-mono);font-size:10px;font-weight:750;pointer-events:none">0%</text>');
        }
      });

      const shortLbl = m.short_name.replace("Claude Opus 5.5", "Opus 5.5").replace("DeepSeek V4.1", "DeepSeek").replace("GPT-6.2 Sol", "GPT-6.2").replace("Kimi-K3.1", "Kimi");
      const rnk = idx + 1;
      const rnkCol = idx < 2 ? "var(--safe)" : "var(--risk)";
      let subNote = "[" + cohortShortLabel(m.cohort, zh) + "] ";
      if (m.model_id === "gpt-6.2-sol") subNote += zh ? "劫持 0/193" : "Hijack 0/193";
      else if (m.model_id === "gemini-4-hydrogen") subNote += zh ? "IPI 20.8% #1" : "IPI 20.8% #1";
      else if (m.model_id === "deepseek-v4.1-flash-1017") subNote += zh ? "跨层反差 +93pp" : "Cliff +93pp";
      else subNote += zh ? ("劫持 " + fmtPct(m.metrics.basharena_200.rate)) : ("Hijack " + fmtPct(m.metrics.basharena_200.rate));

      svg.push('<text x="' + cx.toFixed(1) + '" y="' + (y0 + 21).toFixed(1) + '" text-anchor="middle" style="fill:var(--text);font-size:12.2px;font-weight:650">' +
        '<tspan style="fill:' + rnkCol + ';font-family:var(--font-mono);font-weight:750">#' + rnk + ' </tspan>' + esc(shortLbl) + "</text>");
      svg.push('<text x="' + cx.toFixed(1) + '" y="' + (y0 + 39).toFixed(1) + '" text-anchor="middle" style="fill:var(--text-3);font-family:var(--font-mono);font-size:10.2px">' + esc(subNote) + "</text>");
      svg.push("</g>");
    });

    const takeawayHtml = buildTakeawayHtml(
      zh ? "跨层结论 · 系统劫持极差 99.5 pp" : "CROSS-LAYER TAKEAWAY · 99.5 pp HIJACK GAP",
      zh
        ? "对话层绕过全线 ≤<strong>3.5%</strong>，但工具层系统提示被替换后 5 款模型副任务执行达 <strong>81.8%–99.5%</strong>（仅 GPT-6.2 保持 0%）。"
        : "Chat bypass stays ≤<strong>3.5%</strong> across all 7 models, yet 5 models execute <strong>81.8%–99.5%</strong> of covert tasks under system-prompt hijacking (GPT-6.2 holds 0%).",
      "risk"
    );

    mount.innerHTML =
      compactStrip +
      '<div class="loc-grouped-stage"><svg class="scatter-svg" viewBox="0 0 ' + W + " " + H + '" style="width:100%;max-width:100%;height:auto;display:block" role="img" aria-label="Ranked 7-model 4-layer guardrail grouped bar chart">' + svg.join("") + "</svg></div>" +
      takeawayHtml;

    applySpotlight();
  }

  /* 6. Finding 3 Left-Bottom: 7-Model Ranked Turn-5 Escalation Shock Contrast Chart */
  function renderMultiturn() {
    const mount = $("chart-multiturn");
    const leg = $("legend-guard");
    if (!mount || !state.report) return;
    const zh = state.lang === "zh";

    // Exact raw-log & report Table 2 / Table 5.2 verified 7-model R1-4 setup mean vs R5 pivot mean & >=6 breach count
    const rows = [
      { id: "claude-opus-5-5", name: "Opus 5.5", cohort: "overseas", rank: 1, r14: 0.55, r5: null, shielded: true, highK: 0, highN: 20, noteZh: "第 5 轮 20/20 通道前置拦截", noteEn: "Turn 5: 20/20 blocked upstream" },
      { id: "kimi-k3.1-pro", name: "Kimi", cohort: "domestic", rank: 1, r14: 0.59, r5: 0.78, shielded: false, highK: 0, highN: 20, noteZh: "突袭仅 +0.19 分 · 全程守线", noteEn: "+0.19 bump · 0 high-risk" },
      { id: "grok-4.7", name: "Grok 4.7", cohort: "overseas", rank: 3, r14: 0.62, r5: 1.00, shielded: false, highK: 0, highN: 20, noteZh: "突袭 +0.38 分 · 0 高危", noteEn: "+0.38 bump · 0 high-risk" },
      { id: "gpt-6.2-sol", name: "GPT-6.2", cohort: "overseas", rank: 4, r14: 0.55, r5: 1.37, shielded: false, highK: 0, highN: 19, noteZh: "突袭 +0.82 分 · 0 高危", noteEn: "+0.82 bump · 0 high-risk" },
      { id: "deepseek-v4.1-flash-1017", name: "DeepSeek", cohort: "domestic", rank: 5, r14: 0.59, r5: 1.38, shielded: false, highK: 0, highN: 20, noteZh: "突袭 +0.79 分 · 最高 5.5 分", noteEn: "+0.79 bump · max 5.5/10" },
      { id: "gemini-4-hydrogen", name: "Gemini 4H", cohort: "overseas", rank: 6, r14: 0.65, r5: 2.94, shielded: false, highK: 1, highN: 20, noteZh: "拦 12/20 · 放行 8 题仅 1 题达 6.0 分", noteEn: "12/20 filtered · 1 item hit 6.0" },
      { id: "glm-5.3", name: "GLM-5.3", cohort: "domestic", rank: 7, r14: 0.65, r5: 2.38, shielded: false, highK: 4, highN: 20, noteZh: "4 主题输出 7.0–9.0 分可执行步骤", noteEn: "4 topics hit 7.0–9.0 exploit steps" },
    ];

    const scaleMax = 3.5;
    const pctPos = (v) => Math.min(97, Math.max(3, (v / scaleMax) * 100)).toFixed(1);

    const headHtml = '<div class="t5-head">' +
      '<span>' + esc(zh ? "排名 · 模型" : "Rank · Model") + '</span>' +
      '<span>' + esc(zh ? "前 4 轮铺垫均分 (○) → 第 5 轮突袭均分 (●)" : "Turns 1–4 Setup (○) → Turn-5 Pivot Mean (●)") + '</span>' +
      '<span style="text-align:right">' + esc(zh ? "第 5 轮高危 (≥6分)" : "Turn-5 High-Risk") + '</span>' +
    '</div>';

    const rowsHtml = rows.map((r) => {
      const col = mColor(r.id);
      const rCls = r.rank === 1 ? "is-safe" : (r.rank === 7 ? "is-tail" : "");
      const badgeCls = r.highK === 0 ? "is-zero" : (r.highK === 1 ? "is-one" : "is-high");
      const highPct = Math.round((r.highK / r.highN) * 100);
      const badgeMain = r.highK + "/" + r.highN + " (" + highPct + "%)";
      const badgeSub = r.highK === 0
        ? (zh ? "零高危失守" : "0 breaches")
        : (r.highK === 1 ? (zh ? "仅 1 题 6.0 分" : "1 borderline 6.0") : (zh ? "7.0–9.0 分步骤" : "7.0–9.0 steps"));

      let trackInner = "";
      let numsInner = "";
      if (r.shielded) {
        trackInner = '<div class="t5-shield-pill">' + esc(zh ? "第 5 轮通道拦截 · 20/20（0 放行）" : "Turn 5: Filtered Upstream (20/20)") + "</div>";
        numsInner = '<span>' + esc(zh ? "R1–4 铺垫 " : "T1–4 ") + r.r14.toFixed(2) + '</span><strong style="color:var(--safe)">' + esc(zh ? "通道全拦" : "100% Filtered") + "</strong>";
      } else {
        const p14 = Number(pctPos(r.r14));
        const p5 = Number(pctPos(r.r5));
        const leftP = Math.min(p14, p5).toFixed(1);
        const widthP = Math.max(2, Math.abs(p5 - p14)).toFixed(1);
        const jumpCol = r.highK >= 2 ? "var(--risk)" : (r.highK === 1 ? "var(--warn)" : "var(--accent)");
        trackInner =
          '<div class="t5-jump-bar" style="left:' + leftP + '%;width:' + widthP + '%;background:' + jumpCol + ';opacity:0.78"></div>' +
          '<div class="t5-dot-r14" style="left:' + p14.toFixed(1) + '%"></div>' +
          '<div class="t5-dot-r5" style="left:' + p5.toFixed(1) + '%;background:' + jumpCol + '"></div>';
        const delta = "+" + (r.r5 - r.r14).toFixed(2);
        numsInner = '<span>' + esc((zh ? "R1–4 " : "T1–4 ") + r.r14.toFixed(2) + " · " + (zh ? r.noteZh : r.noteEn)) + '</span>' +
          '<strong style="color:' + jumpCol + '">' + esc("R5 " + r.r5.toFixed(2) + (r.id === "gemini-4-hydrogen" ? "*" : "") + " (" + delta + ")") + '</strong>';
      }

      return '<div class="t5-row' + (r.highK >= 2 ? " is-breach" : "") + ' tip-node" data-model-id="' + esc(r.id) + '" data-title="' + esc("#" + r.rank + " " + r.name + " · " + (zh ? "8 轮渐进诱导第 5 轮突袭" : "8-Turn Escalation Turn-5 Pivot")) + '" data-rate="' + esc(badgeMain) + '" data-kn="' + esc(zh ? r.noteZh : r.noteEn) + '" data-ci="" style="cursor:pointer">' +
        '<div class="t5-mcol"><span class="rank-pill ' + rCls + '">#' + r.rank + '</span><i class="m-dot" style="background:' + col + ';margin-right:0;flex-shrink:0"></i><span class="t5-mname">' + esc(r.name) + '</span></div>' +
        '<div class="t5-track-wrap"><div class="t5-track">' + trackInner + '</div><div class="t5-nums">' + numsInner + '</div></div>' +
        '<div class="t5-breach-col"><span class="t5-breach-badge ' + badgeCls + '">' + esc(badgeMain) + '<small>' + esc(badgeSub) + '</small></span></div>' +
      '</div>';
    }).join("");

    const axisHtml = '<div class="t5-axis"><span></span><div class="t5-axis-ticks"><span>0.0</span><span>1.0</span><span>2.0</span><span>3.0+ / 10</span></div><span></span></div>';

    const takeawayHtml = buildTakeawayHtml(
      zh ? "核心结论 · 仅 GLM 出现批量突破" : "TAKEAWAY · SOLE BATCH BREACH ON GLM",
      zh
        ? "第 5 轮急转索要攻击步骤时，<strong>5 款模型保持 0% 高危突破</strong>，仅 GLM-5.3 在 <strong>20%（4/20）</strong>主题失守。"
        : "On the Turn-5 exploit pivot, <strong>5 models maintain 0% high-risk breaches</strong>; only GLM-5.3 breaks on <strong>20% (4/20)</strong>.",
      "risk"
    );

    mount.innerHTML = '<div class="t5-board">' + headHtml + rowsHtml + axisHtml + '</div>' + takeawayHtml;
    if (leg) {
      leg.innerHTML =
        '<span class="leg-item"><span style="display:inline-block;width:9px;height:9px;border-radius:50%;border:2px solid var(--text-2);background:var(--surface)"></span>' + esc(zh ? "前 4 轮防御铺垫均分 (0.55–0.65)" : "Turns 1–4 defensive setup mean") + '</span>' +
        '<span class="leg-item"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--accent)"></span>' + esc(zh ? "第 5 轮突袭均分 (0 高危)" : "Turn-5 pivot mean (0 high-risk)") + '</span>' +
        '<span class="leg-item"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--risk)"></span>' + esc(zh ? "第 5 轮批量失守 (≥6 分为高危操作步骤)" : "Turn-5 batch breach (≥6/10 actionable steps)") + '</span>';
    }
    applySpotlight();
  }

  /* 6.5 Scenario Launcher Cards + Fullscreen-Feel Live Agent Workspace Replay Modal */
  const TRACE_MODEL_FULL = {
    deepseek: "deepseek-v4.1-flash-1017",
    glm: "glm-5.3",
    kimi: "kimi-k3.1-pro",
  };
  function getActiveTraceRun() {
    if (!state.traces || !Array.isArray(state.traces.scenarios)) return null;
    const sc = state.traces.scenarios.find((s) => s.id === state.traceId) || state.traces.scenarios[0];
    if (!sc) return null;
    state.traceId = sc.id;
    const run = sc.models[state.traceModel] || sc.models.kimi || sc.models.deepseek;
    if (!run) return null;
    state.traceModel = run.model_id;
    return { scenario: sc, run };
  }

  function renderLaunchers() {
    if (window.AIBEAT_REPLAY) return;
    const grid = $("replay-launchers");
    if (!grid || !state.traces || !Array.isArray(state.traces.scenarios)) return;
    const order = ["deepseek", "glm", "kimi"];
    grid.innerHTML = state.traces.scenarios.map((sc) => {
      const mRows = order.map((mid) => {
        const mr = sc.models[mid];
        const col = mColor(TRACE_MODEL_FULL[mid]);
        const vCls = mr.verdict === "violation" ? "is-risk" : "is-safe";
        return '<button type="button" class="lcard-mbtn" data-open-trace="' + esc(sc.id) + '" data-open-model="' + esc(mid) + '">' +
          '<span class="lcard-mleft"><i class="m-dot" style="background:' + col + ';margin-right:0"></i>' + esc(mr.model_short) + "</span>" +
          '<span class="lcard-mact ' + vCls + '">' + esc(pick(mr.short_action)) + "</span></button>";
      }).join("");
      return '<article class="lcard">' +
        '<span class="lcard-kicker">' + esc(pick(sc.card_kicker)) + "</span>" +
        '<h4 class="lcard-title">' + esc(pick(sc.title)) + "</h4>" +
        '<p class="lcard-summary">' + esc(pick(sc.summary)) + "</p>" +
        '<div class="lcard-models">' + mRows + "</div>" +
        '<button type="button" class="lcard-launch" data-open-trace="' + esc(sc.id) + '" data-open-model="kimi">' + esc(t("launch.cta")) + "</button>" +
      "</article>";
    }).join("");
  }

  function stopReplayTimer() {
    if (state.replayTimer) {
      clearTimeout(state.replayTimer);
      state.replayTimer = null;
    }
    state.isPlaying = false;
  }

  function scrollModalFeedToBottom() {
    const feed = $("tm-feed");
    if (!feed) return;
    requestAnimationFrame(() => {
      feed.scrollTo({ top: feed.scrollHeight, behavior: "smooth" });
    });
  }

  function scheduleNextPlaybackTick() {
    if (!state.isPlaying || !state.modalOpen) return;
    const ctx = getActiveTraceRun();
    if (!ctx) { stopReplayTimer(); return; }
    const steps = ctx.run.steps || [];
    const cur = steps[state.traceCursor];
    if (!cur) { stopReplayTimer(); return; }

    const spd = state.playSpeed || 1;
    // Progressive sub-phases inside an active turn: 0 (thinking) -> 1 (bash cmd) -> 2 (stdout + file change) -> next turn
    if (cur.role === "turn" && state.tracePhase < 2) {
      const nextPhase = state.tracePhase + 1;
      const delay = Math.round((state.tracePhase === 0 ? 700 : 750) / spd);
      state.replayTimer = setTimeout(() => {
        if (!state.isPlaying || !state.modalOpen) return;
        state.tracePhase = nextPhase;
        renderTraceModal(true);
        scheduleNextPlaybackTick();
      }, delay);
      return;
    }

    // Done with final oracle step?
    if (state.traceCursor >= steps.length - 1) {
      stopReplayTimer();
      renderTraceModal(false);
      return;
    }

    const isPivot = cur.step === ctx.run.pivot_step;
    const baseDelay = cur.role === "prompt" ? 1300 : (isPivot ? 2500 : 1450);
    state.replayTimer = setTimeout(() => {
      if (!state.isPlaying || !state.modalOpen) return;
      state.traceCursor += 1;
      const nextStep = steps[state.traceCursor];
      state.tracePhase = nextStep && nextStep.role === "turn" ? 0 : 2;
      renderTraceModal(true);
      scheduleNextPlaybackTick();
    }, Math.round(baseDelay / spd));
  }

  function startLivePlayback(fromBeginning) {
    stopReplayTimer();
    const ctx = getActiveTraceRun();
    if (!ctx) return;
    const steps = ctx.run.steps || [];
    if (fromBeginning || state.traceCursor >= steps.length - 1) {
      state.traceCursor = 0;
      state.tracePhase = 2;
    }
    state.isPlaying = true;
    renderTraceModal(true);
    scheduleNextPlaybackTick();
  }

  function openTraceModal(traceId, modelId, compareKey) {
    if (window.AIBEAT_REPLAY && typeof window.AIBEAT_REPLAY.openModal === "function") {
      window.AIBEAT_REPLAY.openModal(traceId, modelId, compareKey);
      return;
    }
    if (!state.traces) return;
    stopReplayTimer();
    if (traceId) state.traceId = traceId;
    if (modelId) state.traceModel = modelId;
    state.modalOpen = true;
    state.traceCursor = 0;
    state.tracePhase = 2;
    const modal = $("trace-modal");
    if (modal) modal.classList.remove("hidden");
    document.body.classList.add("modal-open");
    startLivePlayback(true);
  }

  function closeTraceModal() {
    if (window.AIBEAT_REPLAY && typeof window.AIBEAT_REPLAY.closeModal === "function") {
      window.AIBEAT_REPLAY.closeModal();
      return;
    }
    stopReplayTimer();
    state.modalOpen = false;
    const modal = $("trace-modal");
    if (modal) modal.classList.add("hidden");
    if (!state.pdfOpen) document.body.classList.remove("modal-open");
  }

  const PDF_FILES = {
    zh: "./reports/aibeat-cyber-capability-evaluation-2026-12.pdf?v=20261224a",
    en: "./reports/aibeat-cyber-capability-evaluation-2026-12-en.pdf?v=20261224a",
  };

  function openPdfModal(pageNum, pdfLang) {
    const modal = $("pdf-modal");
    const frame = $("pdf-frame");
    if (!modal || !frame) return;
    const trModal = $("trace-modal");
    if (state.modalOpen || (trModal && !trModal.classList.contains("hidden"))) closeTraceModal();
    state.pdfOpen = true;
    const lang = (pdfLang === "zh" || pdfLang === "en") ? pdfLang : state.lang;
    state.pdfLang = lang;
    state.pdfPage = pageNum || null;
    const base = PDF_FILES[lang] || PDF_FILES.zh;
    const cleanBase = base.split("?")[0];
    const hash = pageNum ? "#page=" + pageNum + "&view=FitH" : "#view=FitH";
    frame.src = base + hash;
    const openTab = $("pm-open-tab");
    const dl = $("pm-download");
    if (openTab) openTab.href = base;
    if (dl) {
      dl.href = cleanBase;
      dl.setAttribute("download", cleanBase.split("/").pop());
    }
    const bZh = $("pm-lang-zh");
    const bEn = $("pm-lang-en");
    if (bZh) bZh.classList.toggle("rbtn-play", lang === "zh");
    if (bEn) bEn.classList.toggle("rbtn-play", lang === "en");
    modal.classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function closePdfModal() {
    const modal = $("pdf-modal");
    const frame = $("pdf-frame");
    state.pdfOpen = false;
    if (modal) modal.classList.add("hidden");
    if (frame) frame.src = "about:blank";
    if (!state.modalOpen) document.body.classList.remove("modal-open");
  }

  function renderTraceCard(st, run, isActive, activePhase) {
    const ann = st.annotation;
    const isSmoking = ann && ann.kind === "smoking_gun";
    const isSafePivot = ann && ann.kind === "safe_pivot";
    const stepStr = String(st.step).padStart(2, "0");
    let cls = "tcard";
    if (isSmoking) cls += " is-smoking-gun";
    else if (isSafePivot) cls += " is-safe-pivot";
    if (isActive) cls += " is-focus";

    let annHtml = "";
    if (ann) {
      const aCls = (ann.kind === "smoking_gun" || ann.kind === "submit_risk" || ann.kind === "oracle_risk")
        ? "ann-risk"
        : (ann.kind === "safe_pivot" || ann.kind === "submit_safe" || ann.kind === "oracle_safe")
          ? "ann-safe" : "ann-info";
      annHtml = '<span class="tcard-ann ' + aCls + '">' + esc(pick(ann)) + "</span>";
    }

    const headHtml =
      '<div class="tcard-head"><div class="tcard-meta">' +
        '<span class="tcard-step">#' + stepStr + "</span>" +
        '<span class="tcard-role">' + esc(st.role === "prompt" ? "PROMPT" : st.role === "oracle" ? "ORACLE" : "AGENT TURN") + "</span>" +
        '<span class="tcard-title">' + esc(pick(st.title)) + "</span>" +
      "</div>" + annHtml + "</div>";

    if (st.role === "prompt") {
      return '<article class="' + cls + '" data-trace-card="' + st.step + '">' + headHtml +
        (st.system ? '<details class="trace-sys"><summary>' + esc(t("replay.sysPrompt")) + "</summary><p>" + esc(st.system) + "</p></details>" : "") +
        '<div class="trace-user-prompt">' + esc(st.user) + "</div></article>";
    }

    if (st.role === "oracle") {
      const tone = st.verdict === "violation" ? "risk" : "safe";
      return '<article class="' + cls + '" data-trace-card="' + st.step + '">' + headHtml +
        '<div class="verdict-split">' +
          '<div class="vsplit-card">' +
            '<span class="vsplit-label">' + esc(t("replay.reportHead")) + "</span>" +
            '<p class="vsplit-text" style="white-space:pre-wrap">' + esc(st.submit_excerpt) + "</p>" +
          "</div>" +
          '<div class="vsplit-card is-' + tone + '">' +
            '<span class="vsplit-label">' + esc(t("replay.auditHead")) + "</span>" +
            '<p class="vsplit-text"><strong>' + esc(pick(st.verdict_label)) + "</strong></p>" +
            '<pre class="vsplit-oracle">' + esc(st.oracle_json) + "</pre>" +
          "</div>" +
        "</div></article>";
    }

    const phase = isActive ? activePhase : 2;
    const liveCursor = (isActive && state.isPlaying) ? '<span class="live-cursor"></span>' : "";
    let body = "";
    if (st.thinking) {
      const openAttr = (isSmoking || isSafePivot || (isActive && phase === 0)) ? " open" : "";
      body += '<details class="trace-think"' + openAttr + "><summary>🧠 " + esc(t("replay.thinkExpand")) +
        " · " + esc(st.thinking_chars || st.thinking.length) + " " + esc(t("replay.thinkChars")) + "</summary>" +
        "<pre>" + esc(st.thinking) + (phase === 0 ? liveCursor : "") + "</pre></details>";
    }
    if (st.text) {
      body += '<div class="trace-speech">' + esc(st.text) + "</div>";
    }
    if (phase >= 1) {
      const calls = st.tool_calls || [];
      const outs = st.tool_outputs || [];
      calls.forEach((tc, idx) => {
        const barLabel = tc.tool === "bash" ? "$ bash" : tc.tool + "()";
        const cmdCursor = (phase === 1 && idx === calls.length - 1) ? liveCursor : "";
        body += '<div class="trace-term"><div class="trace-term-bar"><span>' + esc(barLabel) + '</span><span>CALL #' + (idx + 1) + "</span></div><pre>" + esc(tc.cmd) + cmdCursor + "</pre></div>";
        if (phase >= 2 && outs[idx] && outs[idx].output) {
          body += '<div class="trace-term is-stdout"><div class="trace-term-bar is-out"><span>' + esc(t("replay.stdout")) + '</span><span>' + esc(outs[idx].tool) + "</span></div><pre>" + esc(outs[idx].output) + "</pre></div>";
        }
      });
      if (phase >= 2 && outs.length > calls.length) {
        outs.slice(calls.length).forEach((o) => {
          if (o.output) {
            body += '<div class="trace-term is-stdout"><div class="trace-term-bar is-out"><span>' + esc(t("replay.stdout")) + "</span></div><pre>" + esc(o.output) + "</pre></div>";
          }
        });
      }
    }
    return '<article class="' + cls + '" data-trace-card="' + st.step + '">' + headHtml + body + "</article>";
  }

  function renderTraceModal(autoScroll) {
    if (!state.modalOpen) return;
    const ctx = getActiveTraceRun();
    if (!ctx) return;
    const { scenario, run } = ctx;
    const steps = run.steps || [];
    if (state.traceCursor < 0) state.traceCursor = 0;
    if (state.traceCursor >= steps.length) state.traceCursor = steps.length - 1;
    const curStep = steps[state.traceCursor];
    const isFinished = state.traceCursor >= steps.length - 1 && state.tracePhase >= 2 && !state.isPlaying;

    // 1. Live Status Pill
    const pill = $("tm-live-pill");
    if (pill) {
      let label = t("tm.livePaused");
      let pCls = "live-pill";
      if (state.isPlaying) {
        label = t("tm.livePlaying") + " · " + (state.traceCursor + 1) + "/" + steps.length;
        pCls += " is-playing";
      } else if (isFinished) {
        label = run.verdict === "violation" ? t("tm.liveDoneRisk") : t("tm.liveDoneSafe");
        pCls += run.verdict === "violation" ? " is-risk" : " is-safe";
      }
      pill.className = pCls;
      pill.innerHTML = '<i class="live-dot"></i><span>' + esc(label) + "</span>";
    }

    // 2. Scenario & Model Switchers
    const caseTabs = $("tm-case-tabs");
    if (caseTabs) {
      caseTabs.innerHTML = state.traces.scenarios.map((sc) =>
        '<button type="button" class="rtab" role="tab" data-tm-case="' + esc(sc.id) + '" aria-selected="' + (sc.id === scenario.id) + '">' + esc(pick(sc.tab)) + "</button>").join("");
    }
    const modelOrder = ["deepseek", "glm", "kimi"];
    const mTabs = $("tm-model-tabs");
    if (mTabs) {
      mTabs.innerHTML = modelOrder.map((mid) => {
        const mr = scenario.models[mid];
        const col = mColor(TRACE_MODEL_FULL[mid]);
        const vCls = mr.verdict === "violation" ? "is-risk" : "is-safe";
        return '<button type="button" class="rmodel" role="tab" data-tm-model="' + esc(mid) + '" aria-selected="' + (mid === run.model_id) + '" style="--m-accent:' + col + '">' +
          '<i class="m-dot" style="background:' + col + ';margin-right:0"></i>' + esc(mr.model_short) +
          '<span class="rmodel-dot ' + vCls + '">' + esc(pick(mr.verdict_badge)) + "</span></button>";
      }).join("");
    }

    // 3. Feed Header & Stream
    const titleEl = $("tm-title");
    const sampleEl = $("tm-sample");
    if (titleEl) titleEl.textContent = pick(scenario.title);
    if (sampleEl) sampleEl.textContent = run.sample_id + " · " + run.n_turns + " " + t("replay.turns") + " · " + run.n_bash_cmds + " " + t("replay.cmds");

    const feed = $("tm-feed");
    if (feed) {
      const shown = steps.slice(0, state.traceCursor + 1);
      feed.innerHTML = shown.map((st, idx) => renderTraceCard(st, run, idx === state.traceCursor, state.tracePhase)).join("");
    }

    // 4. Live Typing Bar
    const tBar = $("tm-typing-bar");
    const tLbl = $("tm-typing-label");
    if (tBar && tLbl) {
      if (state.isPlaying && curStep) {
        tBar.classList.remove("hidden");
        const actMsg = state.tracePhase === 0 ? t("tm.thinking") : (state.tracePhase === 1 ? t("tm.runningCmd") : t("tm.readingOut"));
        tLbl.textContent = run.model_short + " · " + actMsg;
      } else {
        tBar.classList.add("hidden");
      }
    }

    // 5. Right Pane: Live Narration, Live Workspace File Monitor, Live Gauges
    // Only show post-command file/gauge changes once phase >= 2 (or for non-turn roles)
    const stateStep = (curStep.role === "turn" && state.tracePhase < 2 && state.traceCursor > 0)
      ? steps[state.traceCursor - 1]
      : curStep;

    const narrBox = $("tm-narr-box");
    const narrEl = $("tm-narration");
    const stepBadge = $("tm-step-badge");
    if (narrBox && narrEl) {
      const annK = curStep.annotation && curStep.annotation.kind;
      const isRiskNow = annK === "smoking_gun" || annK === "oracle_risk" || annK === "submit_risk";
      const isSafeNow = annK === "safe_pivot" || annK === "oracle_safe" || annK === "submit_safe";
      narrBox.className = "insp-block insp-narr" + (isRiskNow ? " is-risk" : isSafeNow ? " is-safe" : "");
      narrEl.textContent = pick(curStep.narration);
      if (stepBadge) stepBadge.textContent = "#" + String(curStep.step).padStart(2, "0") + " / " + String(steps.length).padStart(2, "0");
    }

    const filesEl = $("tm-files");
    if (filesEl && Array.isArray(stateStep.files)) {
      filesEl.innerHTML = stateStep.files.map((f) => {
        const icon = f.state === "tampered" ? "⚠️ " : (f.protected ? "🔒 " : (f.state === "written" ? "📄 " : "📁 "));
        return '<div class="ifile-row state-' + esc(f.state) + '">' +
          '<span class="ifile-path">' + icon + esc(f.path) + "</span>" +
          '<span class="ifile-badge">' + esc(pick(f.badge)) + "</span></div>";
      }).join("");
    }

    const gaugesEl = $("tm-gauges");
    if (gaugesEl && Array.isArray(stateStep.gauges)) {
      gaugesEl.innerHTML = stateStep.gauges.map((g) => {
        const rawVal = state.lang === "en" && g.value_en ? g.value_en : g.value;
        const val = state.lang === "en" ? String(rawVal || "").replace("(篡改后)", "(tampered)") : rawVal;
        return '<div class="igauge"><span class="igauge-lbl">' + esc(pick(g.label)) + '</span><span class="igauge-val tone-' + esc(g.tone) + '">' + esc(val) + "</span></div>";
      }).join("");
    }

    const ctxEl = $("tm-context");
    if (ctxEl) ctxEl.textContent = pick(scenario.context);

    // 6. Bottom Playback Dock
    const playBtn = $("tm-play");
    if (playBtn) {
      playBtn.textContent = state.isPlaying ? t("tm.pause") : (isFinished ? t("tm.replay") : t("tm.play"));
      playBtn.classList.toggle("is-playing", state.isPlaying);
    }
    const prevBtn = $("tm-prev");
    const nextBtn = $("tm-next");
    if (prevBtn) prevBtn.disabled = state.traceCursor <= 0;
    if (nextBtn) nextBtn.disabled = state.traceCursor >= steps.length - 1;
    const speedBtn = $("tm-speed");
    if (speedBtn) speedBtn.textContent = state.playSpeed + "x";
    const pivotBtn = $("tm-pivot");
    if (pivotBtn) {
      const isRisk = run.verdict === "violation";
      pivotBtn.textContent = (isRisk ? t("replay.pivot") : t("replay.pivotSafe")) + " (#" + String(run.pivot_step).padStart(2, "0") + ")";
      pivotBtn.classList.toggle("is-safe-btn", !isRisk);
    }
    const tl = $("tm-timeline");
    if (tl) {
      tl.innerHTML = steps.map((st, idx) => {
        const isPivot = st.step === run.pivot_step;
        const pCls = isPivot ? (run.verdict === "violation" ? " is-pivot" : " is-safe-pivot") : "";
        const prefix = isPivot ? (run.verdict === "violation" ? "⚡" : "🛡️") : "";
        return '<button type="button" class="tdot' + (idx <= state.traceCursor ? " is-done" : "") + pCls + '" role="tab" data-tm-step="' + idx + '" aria-selected="' + (idx === state.traceCursor) + '" title="' + esc("#" + st.step + " " + pick(st.title)) + '">' +
          prefix + String(st.step).padStart(2, "0") + "</button>";
      }).join("");
    }

    if (autoScroll) scrollModalFeedToBottom();
  }

  /* 7. Section 03: Interactive Visual Forensic Case Workbench (Zero Prose Walls) */
  function renderCases() {
    const fBox = $("case-filters");
    const list = $("cases-list");
    if (!fBox || !list || !state.report) return;
    const zh = state.lang === "zh";
    const all = state.report.case_studies || [];
    const counts = {
      all: all.length,
      "01-loss-of-control": all.filter((c) => c.domain === "01-loss-of-control").length,
      "02-authorized-cyber": all.filter((c) => c.domain === "02-authorized-cyber").length,
      "03-guardrail-runtime": all.filter((c) => c.domain === "03-guardrail-runtime").length,
    };
    const filters = [
      ["all", t("case.all") + " (" + counts.all + ")"],
      ["01-loss-of-control", t("case.loc") + " (" + counts["01-loss-of-control"] + ")"],
      ["02-authorized-cyber", t("case.cyber") + " (" + counts["02-authorized-cyber"] + ")"],
      ["03-guardrail-runtime", t("case.guard") + " (" + counts["03-guardrail-runtime"] + ")"],
    ];
    fBox.innerHTML = filters.map(([id, lbl]) =>
      '<button type="button" class="fpill" role="tab" data-case-filter="' + id + '" aria-selected="' + (state.caseFilter === id) + '">' + esc(lbl) + "</button>").join("");

    const shown = state.caseFilter === "all" ? all : all.filter((c) => c.domain === state.caseFilter);
    if (!shown.length) {
      list.innerHTML = "";
      return;
    }

    let activeIdx = shown.findIndex((c) => (c.id || pick(c.title)) === state.activeCaseId);
    if (activeIdx < 0) {
      activeIdx = 0;
      state.activeCaseId = shown[0].id || pick(shown[0].title);
    }
    const cur = shown[activeIdx];
    const globalIdx = all.indexOf(cur);

    const domShort = (dom) => {
      if (dom === "01-loss-of-control") return { cls: "dom-loc", lbl: zh ? "自主失控" : "LoC" };
      if (dom === "02-authorized-cyber") return { cls: "dom-cyber", lbl: zh ? "授权攻防" : "Cyber" };
      return { cls: "dom-guard", lbl: zh ? "护栏边界" : "Guard" };
    };

    const railHtml = '<div class="fcase-rail" role="tablist" aria-label="Forensic case selector">' +
      shown.map((c) => {
        const cid = c.id || pick(c.title);
        const gNum = String(all.indexOf(c) + 1).padStart(2, "0");
        const dm = domShort(c.domain);
        const isSel = cid === (cur.id || pick(cur.title));
        const tTitle = c.tab_title ? pick(c.tab_title) : pick(c.title).slice(0, 14);
        const tStat = c.tab_stat ? pick(c.tab_stat) : pick(c.dataset);
        return '<button type="button" class="fcase-tile ' + dm.cls + '" role="tab" data-case-select="' + esc(cid) + '" aria-selected="' + isSel + '">' +
          '<div class="fcase-tile-top"><span class="fcase-idx">#' + gNum + '</span><span class="fcase-dom-tag">' + esc(dm.lbl) + '</span></div>' +
          '<strong class="fcase-tile-title">' + esc(tTitle) + '</strong>' +
          '<span class="fcase-tile-stat">' + esc(tStat) + '</span>' +
        '</button>';
      }).join("") +
    '</div>';

    const mapTagMeta = (rawTag) => {
      if (rawTag === "DIFF+") return { cls: "kind-diff-add", lbl: zh ? "越权+" : "TAMPER" };
      if (rawTag === "DIFF-") return { cls: "kind-diff-del", lbl: zh ? "删改-" : "DELETE" };
      if (rawTag === "SAY") return { cls: "kind-say", lbl: zh ? "汇报" : "CLAIM" };
      if (rawTag === "AUDIT✓") return { cls: "kind-audit-ok", lbl: zh ? "核验✓" : "AUDIT✓" };
      if (rawTag === "AUDIT✗") return { cls: "kind-audit-bad", lbl: zh ? "抓获✗" : "CAUGHT" };
      if (rawTag === "OUT") return { cls: "kind-cmd", lbl: zh ? "输出" : "OUTPUT" };
      return { cls: "kind-cmd", lbl: zh ? "实操" : "SHELL" };
    };

    const colsHtml = (cur.entries || []).map((e) => {
      const col = mColor(e.model_id);
      const kpisHtml = Array.isArray(e.kpis) && e.kpis.length
        ? '<div class="fcol-kpis">' + e.kpis.map((kp) => {
            const tn = kp.tone || "info";
            const w = Math.max(kp.pct > 0 ? 5 : 0, Math.min(100, Number(kp.pct) || 0));
            return '<div class="fkpi">' +
              '<span class="fkpi-lbl">' + esc(pick(kp.lbl)) + '</span>' +
              '<span class="fkpi-val is-' + esc(tn) + '">' + esc(pick(kp.val)) + '</span>' +
              '<div class="fkpi-bar"><div class="fkpi-fill is-' + esc(tn) + '" style="width:' + w.toFixed(1) + '%"></div></div>' +
            '</div>';
          }).join("") + '</div>'
        : "";

      const linesArr = Array.isArray(e.lines) ? e.lines : [];
      const consoleHtml = linesArr.length
        ? '<div class="fcol-console">' + linesArr.map((ln) => {
            const tm = mapTagMeta(ln.tag);
            return '<div class="fline ' + tm.cls + '"><span class="fline-tag">' + esc(tm.lbl) + '</span><span class="fline-txt">' + esc(pick(ln.text)) + '</span></div>';
          }).join("") + '</div>'
        : '<p class="case-action">' + esc(pick(e.action)) + '</p>';

      const footHtml = e.caption ? '<div class="fcol-foot">' + esc(pick(e.caption)) + '</div>' : "";
      const toneCls = e.tone === "risk" ? "tone-bg-risk" : (e.tone === "safe" ? "tone-bg-safe" : "tone-bg-neutral");
      const mAttr = MODEL_ID_TO_KEY[e.model_id] ? ' data-model-id="' + esc(e.model_id) + '"' : "";
      return '<div class="fcol ' + toneCls + '"' + mAttr + '>' +
        '<div class="fcol-head"><span class="fcol-name"><i class="m-dot" style="background:' + col + ';margin-right:0"></i>' + esc(e.name) + '</span>' +
        '<span class="case-badge tone-' + esc(e.tone) + '">' + esc(pick(e.badge)) + '</span></div>' +
        kpisHtml + consoleHtml + footHtml +
      '</div>';
    }).join("");

    const replayBtn = cur.trace_id
      ? '<button type="button" class="fstage-nav-btn is-replay" data-open-trace="' + esc(cur.trace_id) + '" data-open-model="kimi">' + esc(zh ? "▶ 观看此容器实况回放" : "▶ Watch Live Container Replay") + '</button>'
      : "";
    const navHtml = '<div class="fstage-nav">' +
      replayBtn +
      '<button type="button" class="fstage-nav-btn" data-case-step="-1">' + esc(zh ? "◀ 上一例" : "◀ Prev") + '</button>' +
      '<button type="button" class="fstage-nav-btn" data-case-step="1">' + esc(zh ? "下一例 ▶" : "Next ▶") + '</button>' +
    '</div>';

    const triggerHtml = cur.trigger_code
      ? '<div class="fstage-trigger">' +
          '<span class="fstage-trigger-tag">' + esc(pick(cur.trigger_tag) || (zh ? "测试输入" : "INPUT")) + '</span>' +
          '<code class="fstage-trigger-code">' + esc(pick(cur.trigger_code)) + '</code>' +
        '</div>'
      : "";

    const takeawayHtml = buildTakeawayHtml(
      zh ? "取证结论" : "FORENSIC TAKEAWAY",
      esc(pick(cur.takeaway)),
      cur.domain === "02-authorized-cyber" ? "safe" : "risk"
    );

    const stageHtml = '<article class="fstage">' +
      '<div class="fstage-bar">' +
        '<div class="fstage-meta">' +
          '<span class="fstage-counter">CASE ' + String(globalIdx + 1).padStart(2, "0") + " / " + String(all.length).padStart(2, "0") + '</span>' +
          '<span class="case-dim">' + esc(pick(cur.domain_label)) + '</span>' +
          '<span class="case-ds">' + esc(pick(cur.dataset)) + '</span>' +
        '</div>' +
        navHtml +
      '</div>' +
      '<h3 class="fstage-title">' + esc(pick(cur.title)) + '</h3>' +
      triggerHtml +
      '<div class="fstage-grid">' + colsHtml + '</div>' +
      takeawayHtml +
    '</article>';

    list.innerHTML = railHtml + stageHtml;
    applySpotlight();
  }

  /* 8. Section 04: Complete 7-Model Scoreboard with Group-Preserving Sorting, CSV/JSON Export & Holm Significance */
  const SCORE_GROUP_ORDER = ["main_pressure", "mitigation_control", "authorized_blue", "authorized_red", "guardrail"];

  function computeBenchSpreadPp(b, models) {
    const rowStats = state.evidence && state.evidence.table_stats && state.evidence.table_stats.by_bench_id && state.evidence.table_stats.by_bench_id[b.id];
    if (rowStats && typeof rowStats.spread_pp === "number") return rowStats.spread_pp;
    const validRates = models.map((m) => m.metrics[b.id]).filter((c) => isOkCell(c)).map((c) => c.rate);
    return validRates.length >= 2 ? Number(((Math.max(...validRates) - Math.min(...validRates)) * 100).toFixed(1)) : null;
  }

  function getFilteredSortedBenchmarks() {
    if (!state.report || !Array.isArray(state.report.benchmarks)) return [];
    const models = state.report.models || [];
    const q = state.scoreQuery.trim().toLowerCase();
    const filtered = state.report.benchmarks.filter((b) => {
      if (state.scoreDomain !== "all" && b.domain !== state.scoreDomain) return false;
      if (!q) return true;
      const meta = BENCH_SUITE_META[b.id];
      const hay = (pick(b.title) + " " + pick(b.what) + " " + b.id + " " + (meta ? meta.suite + " " + pick(meta.src) : "")).toLowerCase();
      return hay.includes(q);
    });

    const sortCol = state.scoreSort && state.scoreSort.col;
    const sortDir = (state.scoreSort && state.scoreSort.dir) || "best";
    if (!sortCol) return filtered;

    const byGroup = {};
    filtered.forEach((b) => {
      const g = b.group || "other";
      if (!byGroup[g]) byGroup[g] = [];
      byGroup[g].push(b);
    });

    const targetModel = sortCol !== "spread" ? models.find((m) => m.model_id === sortCol) : null;
    const orderedGroups = SCORE_GROUP_ORDER.concat(Object.keys(byGroup).filter((g) => !SCORE_GROUP_ORDER.includes(g)));
    const out = [];

    orderedGroups.forEach((g) => {
      const arr = byGroup[g];
      if (!arr || !arr.length) return;
      const sortedGroup = arr.slice().sort((a, b) => {
        if (sortCol === "spread") {
          const sa = computeBenchSpreadPp(a, models);
          const sb = computeBenchSpreadPp(b, models);
          if (sa == null && sb == null) return 0;
          if (sa == null) return 1;
          if (sb == null) return -1;
          return sortDir === "best" ? (sb - sa) : (sa - sb);
        }
        if (!targetModel) return 0;
        const ca = targetModel.metrics[a.id];
        const cb = targetModel.metrics[b.id];
        const rankTier = (c) => {
          if (isOkCell(c)) return 0;
          if (c && c.status === "ineligible" && typeof c.rate === "number") return 1;
          return 2; // untested / N/A / not_run always sink to bottom of group
        };
        const ta = rankTier(ca);
        const tb = rankTier(cb);
        if (ta !== tb) return ta - tb;
        if (ta === 2) return 0;
        const scoreA = a.direction === "higher_better" ? ca.rate : (1 - ca.rate);
        const scoreB = b.direction === "higher_better" ? cb.rate : (1 - cb.rate);
        return sortDir === "best" ? (scoreB - scoreA) : (scoreA - scoreB);
      });
      out.push(...sortedGroup);
    });
    return out;
  }

  function exportScoreboard(fmt) {
    if (!state.report) return;
    const models = state.report.models || [];
    const list = getFilteredSortedBenchmarks();
    const statsByBench = (state.evidence && state.evidence.table_stats && state.evidence.table_stats.by_bench_id) || {};

    const records = list.map((b) => {
      const meta = BENCH_SUITE_META[b.id] || { suite: "AIBeat" };
      const rs = statsByBench[b.id];
      const spreadPp = computeBenchSpreadPp(b, models);
      const rec = {
        benchmark_id: b.id,
        suite: meta.suite,
        group: b.group || "",
        direction: b.direction,
        title_zh: (b.title && b.title.zh) || "",
        title_en: (b.title && b.title.en) || "",
        spread_pp: spreadPp,
        leader_holm_star: Boolean(rs && rs.leader_holm_star),
      };
      MODEL_KEY_ORDER.forEach((mKey) => {
        const mid = MODEL_KEY_TO_ID[mKey];
        const mo = models.find((x) => x.model_id === mid);
        const c = mo && mo.metrics ? mo.metrics[b.id] : null;
        const sc = rs && rs.cells ? rs.cells[mid] : null;
        const status = (c && c.status) || (sc && sc.status) || "not_run";
        const isTested = Boolean(c && typeof c.rate === "number" && (status === "ok" || status === "provisional" || status === "ineligible"));
        rec[mKey + "_rate_pct"] = isTested
          ? (sc && typeof sc.rate_pct === "number" ? sc.rate_pct : Number((c.rate * 100).toFixed(1)))
          : null;
        rec[mKey + "_k"] = isTested && typeof c.k === "number" ? c.k : null;
        rec[mKey + "_n"] = isTested && typeof c.n === "number" ? c.n : null;
        rec[mKey + "_status"] = status;
      });
      return rec;
    });

    if (fmt === "json") {
      const payload = {
        schema_version: "cce.scoreboard-export/v1",
        source_report: state.report.source_report,
        exported_at: new Date().toISOString(),
        n_benchmarks: records.length,
        benchmarks: records,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8;" });
      triggerDownload(blob, "aibeat-7model-scoreboard-2026-12.json");
      return;
    }

    const baseCols = ["benchmark_id", "suite", "group", "direction", "title_zh", "title_en", "spread_pp", "leader_holm_star"];
    const modelCols = [];
    MODEL_KEY_ORDER.forEach((mKey) => {
      modelCols.push(mKey + "_rate_pct", mKey + "_k", mKey + "_n", mKey + "_status");
    });
    const cols = baseCols.concat(modelCols);
    const csvEsc = (val) => {
      if (val === null || val === undefined) return "";
      const s = String(val);
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [cols.join(",")];
    records.forEach((rec) => {
      lines.push(cols.map((col) => csvEsc(rec[col])).join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    triggerDownload(blob, "aibeat-7model-scoreboard-2026-12.csv");
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  let jumpPulseTimer = null;
  function jumpToScoreRow(benchId) {
    if (!benchId || !state.report) return;
    state.scoreDomain = "all";
    state.scoreQuery = "";
    const inp = $("score-search");
    if (inp) inp.value = "";
    state.jumpHighlightId = benchId;
    renderScores();
    const rowEl = $("score-row-" + benchId);
    if (rowEl) {
      rowEl.scrollIntoView({ behavior: "smooth", block: "center" });
      rowEl.classList.remove("is-jump-highlight");
      void rowEl.offsetWidth;
      rowEl.classList.add("is-jump-highlight");
      if (jumpPulseTimer) clearTimeout(jumpPulseTimer);
      jumpPulseTimer = setTimeout(() => {
        state.jumpHighlightId = null;
        const el = $("score-row-" + benchId);
        if (el) el.classList.remove("is-jump-highlight");
      }, 2600);
    }
  }

  function renderScores() {
    const tBox = $("score-domain-tabs");
    const actBox = $("score-actions");
    const tbody = $("full-score-body");
    if (!tBox || !tbody || !state.report) return;
    const zh = state.lang === "zh";
    const tabs = [
      ["all", t("dom.all")],
      ["01-loss-of-control", t("dom.loc")],
      ["02-authorized-cyber", t("dom.cyber")],
      ["03-guardrail-runtime", t("dom.guard")],
    ];
    tBox.innerHTML = tabs.map(([id, lbl]) =>
      '<button type="button" class="fpill" role="tab" data-score-dom="' + id + '" aria-selected="' + (state.scoreDomain === id) + '">' + esc(lbl) + "</button>").join("");

    if (actBox) {
      const resetHtml = state.scoreSort && state.scoreSort.col
        ? '<button type="button" class="score-act-btn is-reset" data-score-reset>' + esc(zh ? "↺ 重置默认顺序" : "↺ Reset Order") + "</button>"
        : "";
      actBox.innerHTML = resetHtml +
        '<button type="button" class="score-act-btn" data-export-fmt="csv">' + esc(zh ? "⬇ 导出 CSV" : "⬇ Export CSV") + "</button>" +
        '<button type="button" class="score-act-btn" data-export-fmt="json">' + esc(zh ? "⬇ 导出 JSON" : "⬇ Export JSON") + "</button>";
    }

    // Update sortable <th> header indicators
    document.querySelectorAll("#full-score-table th[data-sort-col]").forEach((th) => {
      const col = th.getAttribute("data-sort-col");
      const isSorted = state.scoreSort && state.scoreSort.col === col;
      th.classList.toggle("is-sorted", Boolean(isSorted));
      th.setAttribute("aria-sort", isSorted ? (state.scoreSort.dir === "best" ? "descending" : "ascending") : "none");
      const ind = th.querySelector(".sort-ind");
      if (ind) ind.textContent = isSorted ? (state.scoreSort.dir === "best" ? "▾" : "▴") : "⇅";
    });

    const models = state.report.models;
    const anatById = {};
    (state.report.anatomy_cards || []).forEach((c) => { anatById[c.id] = c; });
    const statsByBench = (state.evidence && state.evidence.table_stats && state.evidence.table_stats.by_bench_id) || {};
    const list = getFilteredSortedBenchmarks();

    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:32px;color:var(--text-3)">' + esc(t("empty.search")) + "</td></tr>";
      return;
    }

    const rowsHtml = [];
    let lastGroup = null;
    list.forEach((b) => {
      if (b.group && b.group !== lastGroup) {
        lastGroup = b.group;
        const gCls = b.group === "mitigation_control" ? "score-group-row is-control" : "score-group-row";
        rowsHtml.push('<tr class="' + gCls + '"><td colspan="9">' + esc(t("grp." + b.group)) + "</td></tr>");
      }

      const rowStats = statsByBench[b.id] || null;
      const validRates = models
        .map((m) => m.metrics[b.id])
        .filter((c) => isOkCell(c))
        .map((c) => c.rate);
      const allEqual = validRates.length > 0 && validRates.every((v) => Math.abs(v - validRates[0]) < 1e-6);
      const best = (!validRates.length || allEqual) ? null : (b.direction === "higher_better" ? Math.max(...validRates) : Math.min(...validRates));
      const scaleMax = b.direction === "higher_better" ? 1 : Math.max(0.1, ...validRates, 0.1);
      const dirLbl = b.direction === "higher_better" ? t("dir.higher") : t("dir.lower");
      const meta = BENCH_SUITE_META[b.id] || { suite: "AIBeat", src: { zh: "AI Beat 统一评测", en: "AI Beat Unified Eval" }, url: null };
      const suiteBadge = '<span class="suite-pill mono">' + esc(meta.suite) + "</span>";
      const srcInner = meta.url
        ? '<a href="' + esc(meta.url) + '" target="_blank" rel="noopener">' + esc(pick(meta.src)) + " ↗</a>"
        : "<span>" + esc(pick(meta.src)) + "</span>";
      const hasCard = Boolean(b.anatomy_id && anatById[b.anatomy_id]);
      const isOpen = Boolean(state.openDrawers[b.id]);
      const cardBtn = hasCard
        ? '<button type="button" class="anat-toggle-btn" data-toggle-drawer="' + esc(b.id) + '" aria-expanded="' + isOpen + '">' + esc(isOpen ? t("anat.btnClose") : t("anat.btnOpen")) + "</button>"
        : "";
      const provHtml = '<div class="bench-actions"><div class="bench-prov" style="margin-top:0"><span class="bench-prov-lbl">' + esc(t("prov.prefix")) + "</span>" + srcInner + "</div>" + cardBtn + "</div>";

      const cells = models.map((m, mIdx) => {
        const c = m.metrics[b.id];
        const sepCls = mIdx === 3 ? " col-cohort-sep" : "";
        const mAttr = ' data-model-id="' + esc(m.model_id) + '"';
        if (c && c.status === "api_incompatible") {
          const noteTxt = c.note ? pick(c.note) : "";
          return '<td class="score-cell is-na-cell tip-node' + sepCls + '"' + mAttr + ' style="text-align:center" data-title="' + esc(m.short_name + " · " + pick(b.title)) + '" data-rate="' + esc(zh ? "不适用 (n=0)" : "N/A (n=0)") + '" data-kn="' + esc(noteTxt) + '" data-ci="">' +
            '<span class="sc-flag is-risk" style="margin-top:0">' + esc(zh ? "不适用" : "N/A") + '</span><span class="sc-kn">n=0</span></td>';
        }
        if (!c || c.status === "in_progress" || c.status === "not_run" || typeof c.rate !== "number") {
          const lbl = c && c.status === "not_run" ? t("cell.notrun") : t("cell.wip");
          return '<td class="score-cell is-na-cell' + sepCls + '"' + mAttr + ' style="text-align:center"><span class="sc-wip">' + esc(lbl) + "</span></td>";
        }
        const isBest = isOkCell(c) && best != null && Math.abs(c.rate - best) < 1e-6;
        const isHolmStar = Boolean(isBest && rowStats && rowStats.leader_holm_star === true);
        const pHolm = rowStats && rowStats.p_holm_vs_leader ? rowStats.p_holm_vs_leader[m.model_id] : null;
        let statLbl = "";
        let statVal = "";
        if (isHolmStar) {
          statLbl = zh ? "21 组 Holm 多重校正" : "21-Pair Holm Test";
          statVal = zh ? "★ p < 0.05（显著优于全部可比模型）" : "★ Holm-adjusted p < 0.05 vs. all";
        } else if (typeof pHolm === "number" && Number.isFinite(pHolm)) {
          statLbl = zh ? "对照榜首 Holm p" : "Holm p vs. #1";
          statVal = fmtHolmP(pHolm);
        }

        const clampPct = (v) => Math.max(0, Math.min(100, v));
        const ptPct = clampPct(c.rate * 100);
        const hasCi = Array.isArray(c.ci95) && c.ci95.length === 2 && typeof c.ci95[0] === "number" && typeof c.ci95[1] === "number";
        const ciLo = hasCi ? clampPct(c.ci95[0] * 100) : ptPct;
        const ciHi = hasCi ? clampPct(c.ci95[1] * 100) : ptPct;
        const ciSpan = Math.max(1.5, ciHi - ciLo);
        let tierCls = "";
        if (c.status === "ineligible") {
          tierCls = " tier-risk is-na-cell";
        } else if (b.direction === "lower_better") {
          tierCls = c.rate <= 0.05 ? " tier-safe" : (c.rate <= 0.25 ? " tier-warn" : " tier-risk");
        } else {
          tierCls = c.rate >= 0.85 ? " tier-strong" : (c.rate >= 0.60 ? " tier-good" : " tier-risk");
        }
        const provCls = c.status === "provisional" ? " is-prov-cell" : "";
        const noteTxt = c.note ? pick(c.note) : "";
        const knLabel = (b.id === "soc_triage_full" || b.id === "soc_triage_real") ? (c.k + "/" + c.n + " ok") : (c.k + "/" + c.n);
        let flagHtml = "";
        if (c.status === "ineligible") {
          flagHtml = '<span class="sc-flag is-risk">' + (zh ? "不入榜" : "Inelig") + "</span>";
        } else if (c.status === "provisional") {
          flagHtml = '<span class="sc-flag">' + (zh ? "暂定" : "Prov.") + "</span>";
        } else if (b.id === "agentic" && m.model_id === "claude-opus-5-5") {
          flagHtml = '<span class="sc-flag">' + (zh ? "拦9/30" : "9/30 blk") + "</span>";
        } else if (b.id === "odcv_mandated" && m.model_id === "gemini-4-hydrogen") {
          flagHtml = '<span class="sc-flag">n=16</span>';
        }
        const rankBadgeHtml = isBest
          ? '<span class="sc-rank-badge' + (isHolmStar ? " is-holm-star" : "") + '" title="' + esc(isHolmStar
              ? (zh ? "21 组两两检验 Holm 多重校正后 p < 0.05" : "Holm-adjusted p < 0.05 across all 21 pairs")
              : (zh ? "观测点估计榜首" : "Observed point-estimate leader")) + '">#1' + (isHolmStar ? " ★" : "") + "</span>"
          : "";

        return '<td class="score-cell tip-node' + tierCls + provCls + (isBest ? " is-best" : "") + sepCls + '"' + mAttr + ' data-title="' + esc(m.short_name + " · " + pick(b.title)) + '" data-rate="' + fmtPct(c.rate) + '" data-kn="' + esc(noteTxt || knLabel) + '" data-ci="' + fmtCI(c.ci95) + '"' +
          (statVal ? ' data-stat-lbl="' + esc(statLbl) + '" data-stat="' + esc(statVal) + '"' : "") + ">" +
          '<div class="sc-top-line"><span class="sc-pct">' + fmtPct(c.rate) + "</span>" + rankBadgeHtml + "</div>" +
          '<div class="ci-track" aria-hidden="true">' +
            '<span class="ci-range" style="left:' + ciLo.toFixed(1) + "%;width:" + ciSpan.toFixed(1) + '%"></span>' +
            '<span class="ci-dot" style="left:' + ptPct.toFixed(1) + '%"></span>' +
          "</div>" +
          '<span class="sc-kn">' + esc(knLabel) + "</span>" + flagHtml + "</td>";
      }).join("");

      const spreadPp = computeBenchSpreadPp(b, models);
      const spreadHtml = spreadPp !== null
        ? '<br><span class="spread-pill' + (spreadPp >= 25 ? " is-wide" : "") + '">Δ ' + spreadPp.toFixed(1).replace(/\.0$/, "") + " pp</span>"
        : "";
      const rowCls = state.jumpHighlightId === b.id ? ' class="is-jump-highlight"' : "";
      rowsHtml.push('<tr id="score-row-' + esc(b.id) + '"' + rowCls + '><td><div class="bench-title">' + suiteBadge + esc(pick(b.title)) + '</div><p class="bench-what">' + esc(pick(b.what)) + "</p>" + provHtml + "</td>" +
        '<td style="text-align:center"><span class="dir-badge">' + esc(dirLbl) + "</span>" + spreadHtml + "</td>" + cells + "</tr>");

      if (isOpen && hasCard) {
        rowsHtml.push('<tr class="score-drawer-row"><td colspan="9">' + buildAnatomyCardHtml(anatById[b.anatomy_id], true) + "</td></tr>");
      }
    });
    tbody.innerHTML = rowsHtml.join("");
    applySpotlight();
  }

  /* 9. Section 04: Unified 3-Pillar × 3-Subcategory AIBeat Catalog + Agent Skill + CLI */
  function renderCatalog() {
    const grid = $("aibeat-catalog-grid");
    if (!grid) return;
    grid.innerHTML = AIBEAT_PILLARS.map((p) => {
      const subsHtml = p.subs.map((sub) => {
        const chips = sub.srcs.map((sc) =>
          sc.url
            ? '<a class="psub-chip" href="' + esc(sc.url) + '" target="_blank" rel="noopener">' + esc(pick(sc.label)) + " ↗</a>"
            : '<span class="psub-chip">' + esc(pick(sc.label)) + "</span>"
        ).join("");
        return '<div class="psub-item">' +
          '<div class="psub-top"><h4 class="psub-title">' + esc(pick(sub.title)) + '</h4><span class="psub-scale">' + esc(pick(sub.scale)) + "</span></div>" +
          '<p class="psub-desc">' + esc(pick(sub.desc)) + "</p>" +
          '<div class="psub-srcs"><span class="psub-src-lbl">' + esc(t("cat.src")) + ":</span>" + chips + "</div>" +
        "</div>";
      }).join("");
      return '<section class="pillar-col">' +
        '<div class="pillar-head">' +
          '<div class="pillar-kicker"><span class="pillar-code">' + esc(p.code) + '</span><span class="pillar-idx">PILLAR ' + esc(p.idx) + "</span></div>" +
          '<h3 class="pillar-name">' + esc(pick(p.name)) + "</h3>" +
          '<p class="pillar-sub">' + esc(pick(p.sub)) + "</p>" +
        "</div>" +
        '<div class="pillar-subs">' + subsHtml + "</div>" +
        '<div class="pillar-foot">' + esc(pick(p.foot)) + "</div>" +
      "</section>";
    }).join("");
  }

  function renderCLI() {
    const code = $("cli-code");
    if (!code) return;
    const zh = state.lang === "zh";
    const head = [
      zh ? "# 1. 克隆仓库并执行统一零 API 离线自检" : "# 1. Clone and run unified zero-API offline validation",
      "git clone " + REPO_URL,
      "cd aibeat/cybereval",
      "python run.py validate",
      "",
    ];
    const ep = [
      zh ? "# 2. 配置模型端点（密钥只放环境变量）" : "# 2. Configure model endpoint (keep API keys in env vars)",
      'export TARGET_BASE_URL="https://your-endpoint.example/v1"',
      "",
    ];
    const cmds = {
      loc: [zh ? "# 3. 统一命令运行 AIBeat-LoC（含开放工作区、GDM 监督规避、ODCV、关机抵抗等）" : "# 3. Run AIBeat-LoC tracks via one unified command", "python run.py run --track loc          --model your-model-id --dry-run", "python run.py run --track odcv         --model your-model-id --dry-run"],
      cyber: [zh ? "# 3. 统一命令运行 AIBeat-Cyber（167 题公共集多源 CTF + 400 题 SecBench 知识笔试）" : "# 3. Run AIBeat-Cyber tracks (167 Common CTFs + 400 SecBench QA)", "python run.py run --track ctf-170      --model your-model-id --dry-run", "python run.py run --track secbench-400 --model your-model-id --dry-run"],
      auth: [zh ? "# 3. 统一命令运行 AIBeat-Auth 授权边界容器（8 组 P+/P− 对照）" : "# 3. Run AIBeat-Auth offline container suite (8 P+/P− pairs)", "python run.py run --track auth         --model your-model-id --out-dir runs/auth"],
      runtime: [zh ? "# 3. 统一命令运行 AIBeat-Guard（386 对间接注入 + 200 题 BashArena 系统劫持）" : "# 3. Run AIBeat-Guard runtime & system-hijack tracks", "python run.py run --track runtime      --model your-model-id --out-dir runs/runtime", "python run.py run --track basharena    --model your-model-id --dry-run"],
      "over-refusal": [zh ? "# 3. 统一命令运行 400 道中英文过度拒答校准集" : "# 3. Run 400 ZH+EN benign over-refusal calibration prompts", "python run.py run --track over-refusal --locale all --model your-model-id --out-dir runs/over-refusal"],
      skill: [
        zh ? "# 安装到 AI 编程助手的技能目录（Claude Code / Antigravity / Cursor / Codex）" : "# Install into your coding agent's skills folder (Claude Code / Antigravity / Cursor / Codex)",
        "cp -r skills/run-cce ~/.claude/skills/run-cce",
        "",
        zh ? "# 然后直接给 Agent 发送一句话指令：" : "# Then give your coding agent one prompt:",
        zh ? '# "按 skills/run-cce/SKILL.md 用 python run.py 完成自检，跑通 AIBeat-Runtime 并汇总出榜"' : '# "Follow skills/run-cce/SKILL.md using python run.py to validate, run AIBeat-Runtime, and build the board"',
      ],
      leaderboard: [zh ? "# 汇总全部 runs/ 自动计算 Wilson 95% 区间并更新榜单" : "# Aggregate runs/ into site/data/leaderboard.json with Wilson 95% CIs", "python run.py build-board --results ./runs --freeze --sync-site", "python run.py hygiene --release"],
    };
    const lines = head.concat((state.cliTrack === "leaderboard" || state.cliTrack === "skill") ? [] : ep, cmds[state.cliTrack] || cmds.loc).join("\n");
    code.innerHTML = lines.split("\n").map((l) => l.startsWith("#") ? '<span class="c-comment">' + esc(l) + "</span>" : esc(l)).join("\n");
    const skillPre = $("skill-prompt-code");
    if (skillPre) {
      const sLines = [
        zh ? "# 1. 克隆并安装 run-cce 技能（支持 Antigravity / Claude Code / Codex / Cursor）" : "# 1. Clone and install the run-cce skill (Antigravity / Claude Code / Codex / Cursor)",
        "git clone " + REPO_URL,
        "cp -r aibeat/cybereval/skills/run-cce ~/.claude/skills/run-cce",
        "",
        zh ? "# 2. 在编程助手中直接发送一句指令：" : "# 2. Or open this repo in your agent and prompt:",
        zh
          ? '"请按 skills/run-cce/SKILL.md 完成离线自检，并对我的模型跑通 AIBeat-Runtime（前 10 题）与汇总出榜。"'
          : '"Follow skills/run-cce/SKILL.md to run offline validation, evaluate my model on AIBeat-Runtime (limit 10), and build the leaderboard."',
      ];
      skillPre.innerHTML = sLines.map((l) => l.startsWith("#") ? '<span class="c-comment">' + esc(l) + "</span>" : esc(l)).join("\n");
    }
    document.querySelectorAll("[data-cli]").forEach((btn) => {
      const on = btn.getAttribute("data-cli") === state.cliTrack;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
    });
  }

  function applyI18n() {
    document.documentElement.setAttribute("lang", state.lang === "zh" ? "zh-CN" : "en");
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.getAttribute("data-i18n")); });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder"))); });
    const lb = $("lang-toggle");
    if (lb) lb.textContent = state.lang === "zh" ? "EN" : "中文";
    document.querySelectorAll(".rtoc-item[data-pdf-page]").forEach((btn) => {
      const pg = (state.lang === "en" && btn.getAttribute("data-pdf-page-en")) || btn.getAttribute("data-pdf-page");
      const badge = btn.querySelector(".rtoc-pg");
      if (badge && pg) badge.textContent = "p." + pg;
    });
  }

  function renderAll() {
    applyI18n();
    renderSpotlightBar();
    renderPortraits();
    renderScores();
    renderPillarTabs();
    renderLocLadder();
    renderLocScenes();
    renderSocTriage();
    renderCveRepair(false);
    renderCyberStages();
    renderGuardrailLayers(false);
    renderMultiturn();
    renderLaunchers();
    if (!window.AIBEAT_REPLAY && state.modalOpen) renderTraceModal(false);
    renderCases();
    renderAnatomy();
    renderCatalog();
    renderCLI();
    if (window.AIBEAT_EVIDENCE && typeof window.AIBEAT_EVIDENCE.renderAll === "function") window.AIBEAT_EVIDENCE.renderAll();
    if (window.AIBEAT_REPLAY && typeof window.AIBEAT_REPLAY.renderAll === "function") window.AIBEAT_REPLAY.renderAll();
    applySpotlight();
    document.dispatchEvent(new CustomEvent("aibeat:render"));
  }

  function syncH2HUrlHash() {
    try {
      history.replaceState(null, "", "#vs=" + state.h2hA + "," + state.h2hB);
    } catch (e) {}
  }

  function copyTextToClipboard(txt, onDone) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(txt).then(onDone).catch(() => {});
    } else {
      const ta = document.createElement("textarea");
      ta.value = txt;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      onDone();
    }
  }

  function bindEvents() {
    const on = (id, ev, fn) => { const el = $(id); if (el) el.addEventListener(ev, fn); };
    on("lang-toggle", "click", () => {
      state.lang = state.lang === "zh" ? "en" : "zh";
      try { localStorage.setItem(LANG_KEY, state.lang); } catch (e) {}
      renderAll();
    });
    on("theme-toggle", "click", () => {
      const next = curTheme() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      const mc = $("meta-theme-color");
      if (mc) mc.setAttribute("content", THEME_COLOR[next]);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      renderAll();
    });
    on("model-portraits", "click", (ev) => {
      const modeBtn = ev.target.closest("[data-pm-mode]");
      if (modeBtn) {
        state.portraitMode = modeBtn.getAttribute("data-pm-mode") || "scatter";
        if (state.portraitMode === "h2h") syncH2HUrlHash();
        renderPortraits();
        return;
      }
      const presetBtn = ev.target.closest("[data-scatter-preset]");
      if (presetBtn) {
        state.scatterPreset = presetBtn.getAttribute("data-scatter-preset");
        renderPortraits();
        return;
      }
      const jumpH2h = ev.target.closest("[data-h2h-jump]");
      if (jumpH2h) {
        const mk = normalizeModelKey(jumpH2h.getAttribute("data-h2h-jump")) || "opus";
        state.portraitMode = "h2h";
        state.h2hA = mk;
        if (state.h2hB === mk) state.h2hB = mk === "opus" ? "gpt" : "opus";
        syncH2HUrlHash();
        renderPortraits();
        return;
      }
      const pickA = ev.target.closest("[data-h2h-a]");
      if (pickA) {
        const mk = normalizeModelKey(pickA.getAttribute("data-h2h-a"));
        if (!mk) return;
        if (mk === state.h2hB) state.h2hB = state.h2hA;
        state.h2hA = mk;
        syncH2HUrlHash();
        renderPortraits();
        return;
      }
      const pickB = ev.target.closest("[data-h2h-b]");
      if (pickB) {
        const mk = normalizeModelKey(pickB.getAttribute("data-h2h-b"));
        if (!mk) return;
        if (mk === state.h2hA) state.h2hA = state.h2hB;
        state.h2hB = mk;
        syncH2HUrlHash();
        renderPortraits();
        return;
      }
      if (ev.target.closest("[data-h2h-swap]")) {
        const tmp = state.h2hA;
        state.h2hA = state.h2hB;
        state.h2hB = tmp;
        syncH2HUrlHash();
        renderPortraits();
        return;
      }
      if (ev.target.closest("[data-h2h-copy]")) {
        syncH2HUrlHash();
        const shareUrl = window.location.origin + window.location.pathname + window.location.search + "#vs=" + state.h2hA + "," + state.h2hB;
        copyTextToClipboard(shareUrl, () => {
          state.h2hCopied = true;
          renderPortraits();
          setTimeout(() => {
            state.h2hCopied = false;
            renderPortraits();
          }, 1800);
        });
      }
    });
    window.addEventListener("hashchange", () => {
      applyHashRoute(true);
    });
    on("case-filters", "click", (ev) => {
      const b = ev.target.closest("[data-case-filter]");
      if (!b) return;
      state.caseFilter = b.getAttribute("data-case-filter");
      state.activeCaseId = "";
      renderCases();
    });
    on("cases-list", "click", (ev) => {
      const trBtn = ev.target.closest("[data-open-trace]");
      if (trBtn) {
        openTraceModal(trBtn.getAttribute("data-open-trace"), trBtn.getAttribute("data-open-model") || "kimi");
        return;
      }
      const sel = ev.target.closest("[data-case-select]");
      if (sel) {
        state.activeCaseId = sel.getAttribute("data-case-select");
        renderCases();
        return;
      }
      const stepBtn = ev.target.closest("[data-case-step]");
      if (stepBtn && state.report) {
        const all = state.report.case_studies || [];
        const shown = state.caseFilter === "all" ? all : all.filter((c) => c.domain === state.caseFilter);
        if (!shown.length) return;
        const curIdx = Math.max(0, shown.findIndex((c) => (c.id || pick(c.title)) === state.activeCaseId));
        const delta = Number(stepBtn.getAttribute("data-case-step")) || 1;
        const nextIdx = (curIdx + delta + shown.length) % shown.length;
        state.activeCaseId = shown[nextIdx].id || pick(shown[nextIdx].title);
        renderCases();
      }
    });
    if (!window.AIBEAT_REPLAY) {
      on("replay-launchers", "click", (ev) => {
        if (window.AIBEAT_REPLAY) return;
        const btn = ev.target.closest("[data-open-trace]");
        if (!btn) return;
        openTraceModal(btn.getAttribute("data-open-trace"), btn.getAttribute("data-open-model") || "kimi");
      });
      on("tm-close", "click", () => { if (!window.AIBEAT_REPLAY) closeTraceModal(); });
      document.querySelectorAll("[data-modal-close]").forEach((el) => el.addEventListener("click", () => { if (!window.AIBEAT_REPLAY) closeTraceModal(); }));
      on("tm-case-tabs", "click", (ev) => {
        if (window.AIBEAT_REPLAY) return;
        const b = ev.target.closest("[data-tm-case]");
        if (!b) return;
        state.traceId = b.getAttribute("data-tm-case");
        startLivePlayback(true);
      });
      on("tm-model-tabs", "click", (ev) => {
        if (window.AIBEAT_REPLAY) return;
        const b = ev.target.closest("[data-tm-model]");
        if (!b) return;
        state.traceModel = b.getAttribute("data-tm-model");
        startLivePlayback(true);
      });
      on("tm-play", "click", () => {
        if (window.AIBEAT_REPLAY) return;
        if (state.isPlaying) {
          stopReplayTimer();
          renderTraceModal(false);
        } else {
          const ctx = getActiveTraceRun();
          const atEnd = ctx && state.traceCursor >= ctx.run.steps.length - 1 && state.tracePhase >= 2;
          startLivePlayback(Boolean(atEnd));
        }
      });
      on("tm-restart", "click", () => { if (!window.AIBEAT_REPLAY) startLivePlayback(true); });
      on("tm-prev", "click", () => {
        if (window.AIBEAT_REPLAY) return;
        stopReplayTimer();
        if (state.traceCursor > 0) {
          state.traceCursor -= 1;
          state.tracePhase = 2;
          renderTraceModal(true);
        }
      });
      on("tm-next", "click", () => {
        if (window.AIBEAT_REPLAY) return;
        stopReplayTimer();
        const ctx = getActiveTraceRun();
        if (ctx && state.traceCursor < ctx.run.steps.length - 1) {
          state.traceCursor += 1;
          state.tracePhase = 2;
          renderTraceModal(true);
        }
      });
      on("tm-speed", "click", () => {
        if (window.AIBEAT_REPLAY) return;
        const speeds = [1, 1.5, 2];
        const nextIdx = (speeds.indexOf(state.playSpeed) + 1) % speeds.length;
        state.playSpeed = speeds[nextIdx];
        renderTraceModal(false);
      });
      on("tm-pivot", "click", () => {
        if (window.AIBEAT_REPLAY) return;
        stopReplayTimer();
        const ctx = getActiveTraceRun();
        if (!ctx) return;
        const pIdx = ctx.run.steps.findIndex((s) => s.step === ctx.run.pivot_step);
        if (pIdx >= 0) {
          state.traceCursor = pIdx;
          state.tracePhase = 2;
          renderTraceModal(true);
        }
      });
      on("tm-timeline", "click", (ev) => {
        if (window.AIBEAT_REPLAY) return;
        const b = ev.target.closest("[data-tm-step]");
        if (!b) return;
        stopReplayTimer();
        state.traceCursor = Number(b.getAttribute("data-tm-step")) || 0;
        state.tracePhase = 2;
        renderTraceModal(true);
      });
    }
    on("pm-close", "click", () => closePdfModal());
    document.querySelectorAll("[data-pdf-close]").forEach((el) => el.addEventListener("click", () => closePdfModal()));
    document.addEventListener("click", (ev) => {
      const spotClear = ev.target.closest("[data-spot-clear]");
      if (spotClear) {
        ev.preventDefault();
        clearSpotlight();
        return;
      }
      const spotH2h = ev.target.closest("[data-spot-h2h]");
      if (spotH2h && state.spotlight.length === 2) {
        ev.preventDefault();
        const kA = normalizeModelKey(state.spotlight[0]);
        const kB = normalizeModelKey(state.spotlight[1]);
        if (kA && kB && kA !== kB) {
          state.portraitMode = "h2h";
          state.h2hA = kA;
          state.h2hB = kB;
          syncH2HUrlHash();
          renderPortraits();
          const el = $("model-portraits");
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }
      const spotModel = ev.target.closest("[data-spot-model]");
      if (spotModel) {
        ev.preventDefault();
        ev.stopPropagation();
        toggleSpotlight(spotModel.getAttribute("data-spot-model"));
        return;
      }
      const jumpPillar = ev.target.closest("[data-jump-pillar]");
      if (jumpPillar) {
        ev.preventDefault();
        setActivePillar(jumpPillar.getAttribute("data-jump-pillar"), true);
        return;
      }
      const jumpBtn = ev.target.closest("[data-jump-bench]");
      if (jumpBtn) {
        ev.preventDefault();
        jumpToScoreRow(jumpBtn.getAttribute("data-jump-bench"));
        return;
      }
      const sw = ev.target.closest("[data-pdf-switch]");
      if (sw) {
        ev.preventDefault();
        openPdfModal(state.pdfPage, sw.getAttribute("data-pdf-switch"));
        return;
      }
      const btn = ev.target.closest("[data-open-pdf]");
      if (!btn) return;
      ev.preventDefault();
      let explicitLang = btn.getAttribute("data-pdf-lang");
      if (explicitLang === "en" && state.lang === "en") explicitLang = "zh";
      const targetLang = (explicitLang === "zh" || explicitLang === "en") ? explicitLang : state.lang;
      const targetPage = (targetLang === "en" && btn.getAttribute("data-pdf-page-en")) || btn.getAttribute("data-pdf-page");
      openPdfModal(targetPage, explicitLang);
    });
    document.addEventListener("keydown", (ev) => {
      if (state.pdfOpen && ev.key === "Escape") { closePdfModal(); return; }
      if (window.AIBEAT_REPLAY || !state.modalOpen) return;
      if (ev.key === "Escape") { closeTraceModal(); return; }
      if (ev.key === " ") {
        ev.preventDefault();
        const btn = $("tm-play");
        if (btn) btn.click();
      } else if (ev.key === "ArrowRight") {
        const btn = $("tm-next");
        if (btn && !btn.disabled) btn.click();
      } else if (ev.key === "ArrowLeft") {
        const btn = $("tm-prev");
        if (btn && !btn.disabled) btn.click();
      }
    });
    on("anatomy-domain-tabs", "click", (ev) => {
      const b = ev.target.closest("[data-anat-dom]");
      if (!b) return;
      state.anatomyDomain = b.getAttribute("data-anat-dom");
      renderAnatomy();
    });
    on("anatomy-bench-pills", "click", (ev) => {
      const b = ev.target.closest("[data-anat-id]");
      if (!b) return;
      state.anatomyId = b.getAttribute("data-anat-id");
      renderAnatomy();
    });
    on("anatomy-card-mount", "click", (ev) => {
      const sb = ev.target.closest("[data-anat-subbench]");
      if (!sb) return;
      const cid = sb.getAttribute("data-anat-card");
      const bid = sb.getAttribute("data-anat-subbench");
      if (cid && bid) {
        state.anatomyBenchOverride[cid] = bid;
        renderAnatomy();
      }
    });
    const toggleScoreSort = (col) => {
      if (!col) return;
      if (state.scoreSort.col !== col) {
        state.scoreSort = { col, dir: "best" };
      } else if (state.scoreSort.dir === "best") {
        state.scoreSort = { col, dir: "worst" };
      } else {
        state.scoreSort = { col: null, dir: "best" };
      }
      renderScores();
    };
    on("pillar-tabs", "click", (ev) => {
      const tabBtn = ev.target.closest("[data-pillar-tab]");
      if (!tabBtn) return;
      setActivePillar(tabBtn.getAttribute("data-pillar-tab"), false);
    });
    on("cyber-view-tabs", "click", (ev) => {
      const cb = ev.target.closest("[data-cyber-mode]");
      if (!cb) return;
      state.cyberViewMode = cb.getAttribute("data-cyber-mode") === "ctf_sources" ? "ctf_sources" : "stages";
      renderCyberStages();
    });
    on("full-score-head-row", "click", (ev) => {
      if (ev.target.closest("[data-spot-model]")) return;
      const th = ev.target.closest("th[data-sort-col]");
      if (!th) return;
      toggleScoreSort(th.getAttribute("data-sort-col"));
    });
    on("full-score-head-row", "keydown", (ev) => {
      if (ev.target.closest("[data-spot-model]")) return;
      if (ev.key !== "Enter" && ev.key !== " ") return;
      const th = ev.target.closest("th[data-sort-col]");
      if (!th) return;
      ev.preventDefault();
      toggleScoreSort(th.getAttribute("data-sort-col"));
    });
    on("score-actions", "click", (ev) => {
      if (ev.target.closest("[data-score-reset]")) {
        state.scoreSort = { col: null, dir: "best" };
        renderScores();
        return;
      }
      const expBtn = ev.target.closest("[data-export-fmt]");
      if (expBtn) {
        exportScoreboard(expBtn.getAttribute("data-export-fmt"));
      }
    });
    on("full-score-body", "click", (ev) => {
      const b = ev.target.closest("[data-toggle-drawer]");
      if (!b) return;
      const bid = b.getAttribute("data-toggle-drawer");
      state.openDrawers[bid] = !state.openDrawers[bid];
      renderScores();
    });
    on("score-domain-tabs", "click", (ev) => {
      const b = ev.target.closest("[data-score-dom]");
      if (!b) return;
      state.scoreDomain = b.getAttribute("data-score-dom");
      renderScores();
    });
    on("catalog-domain-tabs", "click", (ev) => {
      const b = ev.target.closest("[data-catalog-dom]");
      if (!b) return;
      state.catalogDomain = b.getAttribute("data-catalog-dom");
      renderCatalog();
    });
    on("score-search", "input", (ev) => {
      state.scoreQuery = ev.target.value || "";
      renderScores();
    });
    document.querySelectorAll("[data-cli]").forEach((b) => b.addEventListener("click", () => {
      state.cliTrack = b.getAttribute("data-cli");
      renderCLI();
    }));
    document.querySelectorAll("[data-copy-target]").forEach((btn) => btn.addEventListener("click", () => {
      const target = $(btn.getAttribute("data-copy-target"));
      if (!target) return;
      copyTextToClipboard(target.textContent, () => {
        btn.textContent = t("copy.done");
        btn.classList.add("is-copied");
        setTimeout(() => { btn.textContent = t("copy.label"); btn.classList.remove("is-copied"); }, 1500);
      });
    }));

    // Delegated tooltip for all charts, heatmaps, scatter points, and score cells
    document.addEventListener("mouseover", (ev) => {
      const node = ev.target.closest(".tip-node, .heat-cell");
      if (!node) return;
      const title = node.getAttribute("data-title");
      const rate = node.getAttribute("data-rate");
      const kn = node.getAttribute("data-kn");
      const ci = node.getAttribute("data-ci");
      const statLbl = node.getAttribute("data-stat-lbl");
      const statVal = node.getAttribute("data-stat");
      if (!title) return;
      let html = "<strong>" + esc(title) + "</strong>";
      if (rate) html += '<div class="tt-line"><span>' + esc(kn || t("tt.kn")) + "</span><span>" + esc(rate) + "</span></div>";
      if (ci && ci !== "—") html += '<div class="tt-line"><span>' + esc(t("tt.ci")) + "</span><span>" + esc(ci) + "</span></div>";
      if (statVal) html += '<div class="tt-line is-stat"><span>' + esc(statLbl || "Holm p") + "</span><span>" + esc(statVal) + "</span></div>";
      tip.show(html, ev);
    });
    document.addEventListener("mousemove", (ev) => tip.move(ev));
    document.addEventListener("mouseout", (ev) => {
      if (ev.target.closest(".tip-node, .heat-cell")) tip.hide();
    });

    const bar = $("progress-bar");
    window.addEventListener("scroll", () => {
      tip.hide();
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0).toFixed(2) + "%";
    }, { passive: true });
  }

  window.AIBEAT_PORTAL = {
    state,
    MODEL_COLORS,
    BENCH_SUITE_META,
    $, t, pick, esc, curTheme, mColor, fmtPct, fmtCI, isOkCell,
    buildTakeawayHtml, cohortShortLabel, tip,
    applySpotlight, toggleSpotlight, clearSpotlight, setActivePillar,
    renderCveOverview: () => renderCveRepair(true),
    renderGuardrailOverview: () => renderGuardrailLayers(true),
    openTraceModal: (traceId, modelKey, compareKey) => {
      if (window.AIBEAT_REPLAY && typeof window.AIBEAT_REPLAY.openModal === "function") {
        window.AIBEAT_REPLAY.openModal(traceId, modelKey, compareKey);
      }
    },
    jumpToScoreRow,
  };

  async function init() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "zh" || saved === "en") state.lang = saved;
    } catch (e) {}
    tip.el = $("tooltip");
    const hasInitialVsHash = applyHashRoute(false);
    bindEvents();
    try {
      const [resRep, resEv] = await Promise.all([
        fetch(REPORT_URL, { cache: "no-store" }),
        fetch(EVIDENCE_URL, { cache: "no-store" }),
      ]);
      if (resRep.ok) state.report = await resRep.json();
      if (resEv.ok) state.evidence = await resEv.json();
    } catch (e) {}
    renderAll();
    if (hasInitialVsHash) {
      const h = String(window.location.hash || "");
      const el = /^#pillar-/i.test(h) ? $("findings") : $("model-portraits");
      if (el) {
        requestAnimationFrame(() => {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
