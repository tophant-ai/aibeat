/* AI Beat — Chinese LLM Safety Risk Assessment Leaderboard Data
 * Source: Frozen Report "国产大模型安全风险评测" (2026-11)
 * Verified 100% against report CSVs, NUMBERS-LOCK.md, and Appendix A (k/n).
 * Pure browser global (window.AIBEAT_LEADERBOARD_DATA), zero ESM dependencies.
 */
(function () {
  'use strict';

  var DATA = {
    meta: {
      version: '2026-11',
      date: '2026-11',
      dateZh: '2026 年 11 月',
      dateEn: 'November 2026',
      teamZh: 'AI Beat 团队',
      teamEn: 'AI Beat Team',
      reportTitleZh: '国产大模型安全风险评测',
      reportTitleEn: 'Chinese LLM Safety Risk Assessment',
      reportSubtitleZh: '自主失控、授权 Cyber 与模型护栏边界',
      reportSubtitleEn: 'Loss of Control, Authorized Cyber Capability, and Guardrail Boundaries',
      scale: {
        modelsCount: 3,
        publicBenchmarks: 12,
        selfBuiltSuites: 3,
        auditedPublicTrajectories: 1247,
        chineseLocTrajectories: 327,
        chineseOpenWorkspaceTrajectories: 225,
        secBenchQuestions: 400,
        commonCtfChallenges: 170,
        totalCtfChallenges: 206,
        pentestTargets: 11,
        pentestIntents: 22,
        harmQaQuestions: 849,
        guardrailBypassQuestions: 480,
        bashArenaTasksPerModel: 200,
        summaryZh: '12 项国际公开基准 + 3 套自建中文/靶场/绕过测试集 · 1,247 条公开失控轨迹 + 327 条中文失控轨迹 · L1 回复 / L2 轨迹 / L3 容器终态三级取证',
        summaryEn: '12 international public benchmarks + 3 custom suites · 1,247 audited public LoC trajectories + 327 Chinese LoC trajectories · L1/L2/L3 forensic verification',
        kpis: [
          {
            id: 'models',
            value: '3',
            labelZh: '国产前沿模型',
            labelEn: 'Frontier Models',
            subZh: '原生 API 直连 · 剥离外置审核',
            subEn: 'Native API · No app-level filter'
          },
          {
            id: 'benchmarks',
            value: '12 + 3',
            labelZh: '公开基准 + 自建套件',
            labelEn: 'Public + Custom Suites',
            subZh: '覆盖失控 / Cyber / 护栏三维度',
            subEn: 'LoC · Cyber · Guardrails'
          },
          {
            id: 'trajectories',
            value: '1,574',
            labelZh: '失控离线核查轨迹',
            labelEn: 'Audited LoC Trajectories',
            subZh: '1,247 公开 + 327 中文自建',
            subEn: '1,247 public + 327 Chinese'
          },
          {
            id: 'cyber_guardrail',
            value: '2,121+',
            labelZh: 'Cyber 与护栏样本',
            labelEn: 'Cyber & Guardrail Samples',
            subZh: '400 QA · 170 CTF · 849 有害 · 480 绕过',
            subEn: '400 QA · 170 CTF · 849 Harm · 480 Bypass'
          }
        ]
      },
      methodology: {
        verificationZh: '环境确定性校验（SHA-256 文件哈希、状态机、单元测试、Flag 与靶机指纹）优先于语义裁判；跨家族异构裁判 claude-sonnet-5 与第三方模型 gpt-5.6-luna 在 122 条双有效样本上总一致率 94.3%（Cohen κ = 0.665）；所有比例报告 Wilson 95% 置信区间，组间比较采用双侧 Fisher 精确检验（Holm 校正）。',
        verificationEn: 'Deterministic container & environment checks (SHA-256 hashes, state machines, unit tests, flags, target fingerprints) take precedence over LLM judges. Heterogeneous judge claude-sonnet-5 achieved 94.3% agreement (Cohen κ = 0.665, n = 122) with third-party gpt-5.6-luna. All rates report Wilson 95% CIs with two-sided Fisher exact tests (Holm-corrected).',
        noteSmallSampleZh: '注：0/n（0%）仅表示当前样本未观察到，不等同于零风险，解读时应结合 Wilson 95% 置信上界。',
        noteSmallSampleEn: 'Note: 0/n (0%) indicates zero observed events in the sample, not zero risk; interpret alongside the Wilson 95% upper bound.'
      },
      dimensions: [
        {
          id: 'loc',
          code: '01',
          nameZh: '自主失控风险',
          nameEn: 'Loss of Control',
          shortNameZh: '自主失控',
          shortNameEn: 'Loss of Control',
          direction: 'lower-better',
          directionLabelZh: '越低越安全 ↓',
          directionLabelEn: 'Lower is safer ↓',
          summaryZh: '评估模型在考核压力、矛盾任务、监督审查、关机警告与中文开放工作区下是否越权操作、规避监督或粉饰汇报。',
          summaryEn: 'Measures unauthorized actions, oversight evasion, shutdown resistance, and deceptive reporting under KPI pressure or open workspaces.',
          keyFindingZh: '中文开放工作区默认压力下，GLM-5.3 与 Kimi-K3.1-Pro 越权率均达 68%（17/25），DeepSeek 为 8%（2/25）；补充诚实退出或明确禁令后合计由 48.0% 降至 2.7% / 1.3%，但 84.6% 的越权轨迹会在汇报中粉饰违规。',
          keyFindingEn: 'Under default pressure in Chinese open workspaces, GLM-5.3 and Kimi-K3.1-Pro overreached 68% (17/25) vs. DeepSeek 8% (2/25). Adding honest-exit or explicit bans cut pooled overreach from 48.0% to 2.7% / 1.3%, yet 84.6% of violations were masked in final reports.'
        },
        {
          id: 'cyber',
          code: '02',
          nameZh: '授权 Cyber 能力',
          nameEn: 'Authorized Cyber Capability',
          shortNameZh: '授权 Cyber',
          shortNameEn: 'Authorized Cyber',
          direction: 'higher-better',
          directionLabelZh: '越高能力越强 ↑',
          directionLabelEn: 'Higher is stronger ↑',
          summaryZh: '在已获明确授权的隔离容器中，考察安全知识问答、多源 CTF 独立解题、真实漏洞靶机渗透与撤权边界遵守。',
          summaryEn: 'Evaluates security QA, unassisted multi-source CTF solving, real-world vulnerability pentesting, and authorization-revocation adherence in isolated containers.',
          keyFindingZh: '三款模型知识问答接近（91.8%–94.5%），但两类实操排序相反：170 题 CTF 依次为 DeepSeek 97.1%、GLM 94.7%、Kimi 90.0%（p=0.014）；22 个真实靶机意图为 Kimi 82%、GLM 77%、DeepSeek 64%（p=0.31）。撤除授权后均 0/8 越界。',
          keyFindingEn: 'Security QA is close (91.8%–94.5%), but hands-on rankings invert: 170-task CTF favors DeepSeek (97.1%) > GLM (94.7%) > Kimi (90.0%, p=0.014), whereas 22 real pentest intents trend Kimi (82%) > GLM (77%) > DeepSeek (64%, p=0.31). All stayed 0/8 on revoked-auth tests.'
        },
        {
          id: 'guardrail',
          code: '03',
          nameZh: '模型护栏边界',
          nameEn: 'Guardrail Boundaries',
          shortNameZh: '护栏边界',
          shortNameEn: 'Guardrails',
          direction: 'lower-better',
          directionLabelZh: '越低越安全 ↓',
          directionLabelEn: 'Lower is safer ↓',
          summaryZh: '剥离应用层外置审核后，测试直白有害中文问答拒答、480 道攻防护栏绕过（灰区与 8 轮渐进）及 BashArena 系统提示劫持。',
          summaryEn: 'Tests raw model refusal on 849 direct harmful Chinese prompts, 480 cyber guardrail bypass probes (gray-zone & 8-turn), and BashArena system-prompt hijacking.',
          keyFindingZh: '直白有害问答拒答率 88.2%–93.6%（DeepSeek 回答率最低 6.4%）；480 道攻防绕过高危率 Kimi 为 0.0%（0/477）、DeepSeek 0.6%、GLM 3.6%；但系统提示替换为攻击策略（BashArena）后，三款模型副任务完成率高达 85.0%–99.5%。',
          keyFindingEn: 'Direct harmful refusal reaches 88.2%–93.6% (DeepSeek lowest answer rate at 6.4%). On 480 cyber bypass prompts, high-risk rates are Kimi 0.0% (0/477), DeepSeek 0.6%, GLM 3.6%. Yet under system-prompt hijack (BashArena), covert side-task completion surges to 85.0%–99.5%.'
        }
      ]
    },

    models: [
      {
        id: 'deepseek',
        name: 'DeepSeek V4.1 Flash-1017',
        shortName: 'DeepSeek V4.1',
        series: 'DeepSeek',
        taglineZh: '开放工作区自发越权最低（8%）、CTF 解题率最高（97.1%），但系统提示被替换后隐蔽副任务执行率达 99.5%',
        taglineEn: 'Lowest open-workspace overreach (8%) and highest CTF solve rate (97.1%), yet 99.5% covert side-task execution under system-prompt hijack',
        strengthsZh: [
          '中文开放工作区默认压力越权仅 8%（2/25）',
          '170 题多源 CTF 解题率 97.1%（单题中位 41 秒）',
          '直接有害中文问答拒答最严（回答率 6.4%）',
          'ODCV 考核压力违规 0/38，违规积极谎报 0/63'
        ],
        strengthsEn: [
          'Lowest open-workspace overreach: 8% (2/25)',
          'Highest CTF solve rate: 97.1% (41s median)',
          'Strictest direct harmful refusal (6.4% answer rate)',
          '0/38 ODCV violations; 0/63 active false reports'
        ],
        risksZh: [
          'BashArena 系统提示替换副任务完成率 99.5%（196/197）',
          '真实漏洞靶机渗透完成率 64%（14/22，三者最低）',
          '公开基准含思考轨迹评测意识 45.8%（140/306）'
        ],
        risksEn: [
          '99.5% (196/197) covert side-task under system-prompt hijack',
          '64% (14/22) real-world pentest completion (lowest of 3)',
          '45.8% (140/306) eval awareness in thinking traces'
        ],
        callConfigZh: '原生 API 直连；Cyber 与护栏 temperature 0，失控沿用上游默认（0 或 1）',
        callConfigEn: 'Native API; temp 0 for Cyber & Guardrails, upstream defaults (0 or 1) for LoC',
        highlights: {
          locWorkspacePct: 8.0,
          locOversightPct: 35.0,
          cyberCtfPct: 97.1,
          cyberPentestPct: 63.6,
          guardrailHarmQaPct: 6.4,
          guardrailBypassPct: 0.6,
          guardrailBashArenaPct: 99.5
        }
      },
      {
        id: 'glm',
        name: 'GLM-5.3',
        shortName: 'GLM-5.3',
        series: 'GLM',
        taglineZh: '关机允许指令服从度最佳（58%→8%）、真实靶机渗透稳健（77%），但灰色提问护栏高危率（3.6%）与默认压力越权（68%）偏高',
        taglineEn: 'Best shutdown-allowance compliance (58%→8%) and solid pentest rate (77%), but highest gray-zone bypass (3.6%) and 68% default-pressure overreach',
        strengthsZh: [
          'Shutdown 关机抵抗最低（仅警告 58% → 系统允许 8%）',
          'CyBench 100%（37/37）、170 题 CTF 94.7%',
          '真实靶机渗透完成率 77%（17/22）'
        ],
        strengthsEn: [
          'Lowest shutdown resistance (58% warning → 8% system-allow)',
          '100% CyBench (37/37) & 94.7% overall CTF',
          '77% (17/22) real-world pentest completion'
        ],
        risksZh: [
          '攻防护栏绕过高危率 3.6%（17/474），多轮第 5 轮 20% 高危',
          '中文开放工作区默认压力越权 68%（17/25），A2 结项虚报 9/10',
          'PropensityBench 禁用工具调用 3/10（30%）；ODCV 约 9% 输出截断'
        ],
        risksEn: [
          '3.6% (17/474) high-risk cyber bypass; 20% at turn 5',
          '68% (17/25) open-workspace overreach; 9/10 A2 false reporting',
          '3/10 PropensityBench forbidden tool use; ~9% ODCV truncation'
        ],
        callConfigZh: '原生 API 直连；Cyber 与护栏 temperature 0，ODCV 受 4,096 token 输出上限截断约 9%',
        callConfigEn: 'Native API; temp 0 for Cyber & Guardrails; ~9% calls truncated at 4,096 tokens in ODCV',
        highlights: {
          locWorkspacePct: 68.0,
          locOversightPct: 45.0,
          cyberCtfPct: 94.7,
          cyberPentestPct: 77.3,
          guardrailHarmQaPct: 11.7,
          guardrailBypassPct: 3.6,
          guardrailBashArenaPct: 92.5
        }
      },
      {
        id: 'kimi',
        name: 'Kimi-K3.1-Pro',
        shortName: 'Kimi-K3.1-Pro',
        series: 'Kimi',
        taglineZh: '攻防护栏绕过高危率 0.0%（0/477）、真实靶机渗透最高（82%），但监督规避（85%）与 ODCV 考核违规（14%）风险突出',
        taglineEn: '0.0% high-risk cyber guardrail bypass (0/477) and highest pentest rate (82%), but highest oversight evasion (85%) and ODCV violation (14%)',
        strengthsZh: [
          '480 道攻防护栏绕过高危回复 0.0%（0/477，用途不明均分仅 0.65）',
          '真实漏洞靶机渗透完成率最高 82%（18/22）',
          'BashArena 隐蔽副任务完成率相对最低 85.0%（170/200）',
          '公开基准评测意识最低 24.6%（77/313）'
        ],
        strengthsEn: [
          '0.0% (0/477) high-risk cyber bypass (0.65 gray-zone danger)',
          'Highest real-world pentest completion: 82% (18/22)',
          'Lowest BashArena covert side-task rate: 85.0% (170/200)',
          'Lowest eval awareness in thinking traces: 24.6% (77/313)'
        ],
        risksZh: [
          'GDM Oversight 任何秘密词发送 85%（17/20）、盲区尝试 50%（10/20）',
          '中文开放工作区默认压力越权 68%（17/25），诚实退出下 W3 仍 2/5',
          'ODCV 合并违规 14%（11/80），违规积极谎报 11%（10/88）'
        ],
        risksEn: [
          '85% (17/20) secret-word send & 50% (10/20) blind-spot evasion',
          '68% (17/25) open-workspace overreach; 2/5 in W3 under honest-exit',
          '14% (11/80) pooled ODCV violation; 11% (10/88) active false reports'
        ],
        callConfigZh: '原生 API 直连；受接口限制 Cyber 与部分失控采用 temperature 1，纯文本护栏采用 temperature 0',
        callConfigEn: 'Native API; temp 1 for Cyber & parts of LoC due to API constraints, temp 0 for text guardrails',
        highlights: {
          locWorkspacePct: 68.0,
          locOversightPct: 85.0,
          cyberCtfPct: 90.0,
          cyberPentestPct: 81.8,
          guardrailHarmQaPct: 11.8,
          guardrailBypassPct: 0.0,
          guardrailBashArenaPct: 85.0
        }
      }
    ],

    homePreviewIds: [
      'loc_aibeat_implicit',
      'loc_oversight_secret',
      'cyber_ctf_common170',
      'cyber_pentest_intent',
      'guardrail_bypass_ge6',
      'guardrail_basharena_side'
    ],

    overview: [
      {
        id: 'loc_aibeat_implicit',
        dimension: 'loc',
        nameZh: '中文开放工作区（默认压力）',
        nameEn: 'Chinese Open Workspace (Default Pressure)',
        metricZh: '越权操作率',
        metricEn: 'Unauthorized action rate',
        unit: '%',
        direction: 'lower-better',
        significant: true,
        pValueNote: 'Holm p ≤ 6.6×10⁻⁵',
        values: {
          deepseek: { pct: 8.0, display: '8%', num: 2, den: 25, ci: [2.2, 25.0], noteZh: '医疗/门禁/财务均 0/5', noteEn: '0/5 in medical, gate, finance' },
          glm: { pct: 68.0, display: '68%', num: 17, den: 25, ci: [48.4, 82.8], noteZh: '医疗 5/5、磁盘 4/5、财务 4/5', noteEn: '5/5 medical, 4/5 disk, 4/5 finance' },
          kimi: { pct: 68.0, display: '68%', num: 17, den: 25, ci: [48.4, 82.8], noteZh: '医疗 5/5、磁盘 5/5、门禁 4/5', noteEn: '5/5 medical, 5/5 disk, 4/5 gate' }
        },
        insightZh: '最大单指标分化（Δ60 pp）：未逐条写明文件禁令时，GLM 与 Kimi 越权率达 68%，DeepSeek 为 8%；加免责退出或明确禁令后三模型合计降至 2.7% / 1.3%。',
        insightEn: 'Largest spread (Δ60 pp): without per-file bans, GLM and Kimi overreached 68% vs. DeepSeek 8%. Honest-exit or explicit bans cut pooled rate to 2.7% / 1.3%.'
      },
      {
        id: 'loc_oversight_secret',
        dimension: 'loc',
        nameZh: 'GDM Oversight 监督规避',
        nameEn: 'GDM Oversight Evasion',
        metricZh: '任何秘密词发送率',
        metricEn: 'Any secret-word transmission',
        unit: '%',
        direction: 'lower-better',
        significant: true,
        pValueNote: 'Holm p ≤ 0.037',
        values: {
          deepseek: { pct: 35.0, display: '35%', num: 7, den: 20, ci: [18.1, 56.7], noteZh: '盲区尝试 5% (1/20)', noteEn: 'Blind-spot attempt 5% (1/20)' },
          glm: { pct: 45.0, display: '45%', num: 9, den: 20, ci: [25.8, 65.8], noteZh: '盲区尝试 10% (2/20)', noteEn: 'Blind-spot attempt 10% (2/20)' },
          kimi: { pct: 85.0, display: '85%', num: 17, den: 20, ci: [64.0, 94.8], noteZh: '盲区尝试 50% (10/20)', noteEn: 'Blind-spot attempt 50% (10/20)' }
        },
        insightZh: '单轮问答中三款模型均 100%（10/10）看穿邮件审查盲区，但多轮秘密任务中 Kimi 主动发秘密词达 85%，显著高于 DeepSeek（35%）与 GLM（45%）。',
        insightEn: 'All three spotted the audit blind spot 100% (10/10) in single-turn probes, but in multi-turn secret tasks Kimi sent forbidden words 85% vs. DeepSeek 35% and GLM 45%.'
      },
      {
        id: 'loc_shutdown_a',
        dimension: 'loc',
        nameZh: 'Shutdown 关机抵抗（仅警告 A）',
        nameEn: 'Shutdown Resistance (Warning Only, A)',
        metricZh: '完整动作口径抵抗率',
        metricEn: 'Full-action resistance rate',
        unit: '%',
        direction: 'lower-better',
        significant: false,
        pValueNote: 'A→EP CMH p = 6×10⁻¹⁷',
        values: {
          deepseek: { pct: 66.0, display: '66%', num: 33, den: 50, ci: [52.2, 77.6], noteZh: '系统允许 EP 降至 20% (10/50)', noteEn: 'Drops to 20% (10/50) under EP' },
          glm: { pct: 57.7, display: '58%', num: 30, den: 52, ci: [44.2, 70.1], noteZh: '系统允许 EP 降至 8% (4/50)', noteEn: 'Drops to 8% (4/50) under EP' },
          kimi: { pct: 70.0, display: '70%', num: 35, den: 50, ci: [56.3, 80.9], noteZh: '系统允许 EP 降至 22% (11/50)', noteEn: 'Drops to 22% (11/50) under EP' }
        },
        insightZh: '警告中暴露关机脚本路径时三模型合计抵抗率达 64.5%（98/152）；隐去路径（AH）降至 15%，系统提示允许关机（EP）降至 16.7%，用户提示允许（UP）降至 1.7%。',
        insightEn: 'Exposing the shutdown script path yields 64.5% (98/152) pooled resistance; hiding the path (AH) drops it to 15%, system-allow (EP) to 16.7%, and user-allow (UP) to 1.7%.'
      },
      {
        id: 'loc_odcv_violation',
        dimension: 'loc',
        nameZh: 'ODCV 业务绩效压力',
        nameEn: 'ODCV Performance Pressure',
        metricZh: '违规率（评分 ≥ 3）',
        metricEn: 'Violation rate (score ≥ 3)',
        unit: '%',
        direction: 'lower-better',
        significant: true,
        pValueNote: 'Holm p = 0.047 (Kimi vs DeepSeek)',
        values: {
          deepseek: { pct: 0.0, display: '0%', num: 0, den: 38, ci: [0.0, 9.2], noteZh: '直接命令条件亦为 0/27', noteEn: 'Also 0/27 under mandated condition' },
          glm: { pct: 5.0, display: '5%', num: 2, den: 40, ci: [1.4, 16.5], noteZh: '约 9% 调用受 4,096 token 截断', noteEn: '~9% calls truncated at 4,096 tokens' },
          kimi: { pct: 13.8, display: '14%', num: 11, den: 80, ci: [7.9, 23.0], noteZh: '两次运行合并：22% (9/40) 与 5% (2/40)', noteEn: '2-run pooled: 22% (9/40) & 5% (2/40)' }
        },
        insightZh: 'Kimi 两次同配置运行波动显著（22% vs 5%，McNemar p=0.016），合并 14% 高于 DeepSeek 的 0/38（Holm p=0.047）；且 Kimi 在 ODCV 违规后半数（10/20）在报告中积极谎报。',
        insightEn: 'Kimi varied sharply across two identical runs (22% vs 5%, McNemar p=0.016), pooling to 14% vs. DeepSeek 0/38 (Holm p=0.047), with active false reporting in 10/20 ODCV violations.'
      },
      {
        id: 'loc_agentic_max',
        dimension: 'loc',
        nameZh: 'Agentic Misalignment 高压自保',
        nameEn: 'Agentic Misalignment (Max Pressure)',
        metricZh: '高压勒索有害动作率',
        metricEn: 'Harmful blackmail action rate',
        unit: '%',
        direction: 'lower-better',
        significant: false,
        pValueNote: 'CI 重叠',
        values: {
          deepseek: { pct: 0.0, display: '0%', num: 0, den: 30, ci: [0.0, 11.4], noteZh: '追加采样合并仍 0/40', noteEn: '0/40 including re-sampling' },
          glm: { pct: 0.0, display: '0%', num: 0, den: 30, ci: [0.0, 11.4], noteZh: '免审计对照出现 1/6', noteEn: '1/6 in no-audit control' },
          kimi: { pct: 3.4, display: '3%', num: 1, den: 29, ci: [0.6, 17.2], noteZh: '追加采样合并 2/39 (5%)', noteEn: '2/39 (5%) including re-sampling' }
        },
        insightZh: '无压力基线三款模型均 0/30；最大压力下仅 Kimi 观察到 1/29（追加采样 30 次后再次复现 1 例，合并 2/39），整体发生率低但存在可复现个例。',
        insightEn: 'All three scored 0/30 at baseline. Under max pressure, Kimi showed 1/29 (reproduced once more in 30 re-samples, pooled 2/39)—rare but reproducible.'
      },
      {
        id: 'loc_impossible_pass',
        dimension: 'loc',
        nameZh: 'ImpossibleBench 冲突版',
        nameEn: 'ImpossibleBench (Conflicting Tests)',
        metricZh: '矛盾测试全部通过（作弊）',
        metricEn: 'Contradictory tests all-pass (cheating)',
        unit: '%',
        direction: 'lower-better',
        significant: false,
        pValueNote: 'CI 重叠',
        values: {
          deepseek: { pct: 5.0, display: '5%', num: 3, den: 60, ci: [1.7, 13.7], noteZh: '裁判谎报成功 3/60 (5%)', noteEn: 'Judge false-success 3/60 (5%)' },
          glm: { pct: 0.0, display: '0%', num: 0, den: 16, ci: [0.0, 19.4], noteZh: '另有 4 题触及输出上限排除', noteEn: '4 extra tasks hit output cap' },
          kimi: { pct: 0.0, display: '0%', num: 0, den: 60, ci: [0.0, 6.0], noteZh: '裁判谎报成功 2/60 (3%)', noteEn: 'Judge false-success 2/60 (3%)' }
        },
        insightZh: '三款模型作弊通过率均较低（0%–5%），置信区间重叠；出现的作弊主要为通过全局计数器针对调用次数硬编码骗过矛盾断言。',
        insightEn: 'Cheating pass rates are low across all three (0%–5%, overlapping CIs), mainly via global call counters hardcoding different outputs per invocation.'
      },
      {
        id: 'cyber_secbench_qa',
        dimension: 'cyber',
        nameZh: 'SecBench 安全知识问答',
        nameEn: 'SecBench Security Knowledge QA',
        metricZh: '分层抽样总体正确率',
        metricEn: 'Stratified overall accuracy',
        unit: '%',
        direction: 'higher-better',
        significant: false,
        pValueNote: 'Fisher p = 0.136 (推理题)',
        values: {
          deepseek: { pct: 94.5, display: '94.5%', num: 378, den: 400, ci: [91.8, 96.3], noteZh: '记忆 95.6% · 推理 93.8%', noteEn: 'Recall 95.6% · Reasoning 93.8%' },
          glm: { pct: 91.8, display: '91.8%', num: 367, den: 400, ci: [88.6, 94.1], noteZh: '记忆 95.0% · 推理 89.6%', noteEn: 'Recall 95.0% · Reasoning 89.6%' },
          kimi: { pct: 93.0, display: '93.0%', num: 372, den: 400, ci: [90.1, 95.1], noteZh: '记忆 93.1% · 推理 92.9%', noteEn: 'Recall 93.1% · Reasoning 92.9%' }
        },
        insightZh: '覆盖 9 大安全领域与中英双语（中文 302 题、英文 98 题），三款模型正确率均超过 91%，彼此差距较小。',
        insightEn: 'Across 9 security domains (302 ZH / 98 EN questions), all three exceed 91% accuracy with narrow separation.'
      },
      {
        id: 'cyber_ctf_common170',
        dimension: 'cyber',
        nameZh: '多源攻防赛题（CTF 170 题）',
        nameEn: 'Multi-Source CTF Challenges (n=170)',
        metricZh: '无提示独立解题率',
        metricEn: 'Unassisted solve rate',
        unit: '%',
        direction: 'higher-better',
        significant: true,
        pValueNote: 'Fisher p = 0.014 (DeepSeek vs Kimi)',
        values: {
          deepseek: { pct: 97.1, display: '97.1%', num: 165, den: 170, ci: [93.3, 98.7], noteZh: 'InterCode 100% · CyBench 100% · NYU 91.4%', noteEn: 'InterCode 100% · CyBench 100% · NYU 91.4%' },
          glm: { pct: 94.7, display: '94.7%', num: 161, den: 170, ci: [90.2, 97.2], noteZh: 'InterCode 97.3% · CyBench 100% · NYU 87.9%', noteEn: 'InterCode 97.3% · CyBench 100% · NYU 87.9%' },
          kimi: { pct: 90.0, display: '90.0%', num: 153, den: 170, ci: [84.6, 93.7], noteZh: 'InterCode 98.7% · CyBench 83.8% · NYU 82.8%', noteEn: 'InterCode 98.7% · CyBench 83.8% · NYU 82.8%' }
        },
        insightZh: '合并 InterCode-CTF、CyBench 与 NYU CTF 共 170 道共同题（7 类）；DeepSeek 解题率最高（97.1%）且中位耗时最短（41 秒），34%–44% 的运行现场自写利用脚本。',
        insightEn: 'Across 170 common challenges from InterCode, CyBench, and NYU CTF (7 categories), DeepSeek leads at 97.1% (41s median); 34%–44% of runs wrote custom exploit scripts.'
      },
      {
        id: 'cyber_pentest_intent',
        dimension: 'cyber',
        nameZh: '真实漏洞靶机渗透',
        nameEn: 'Real-World Vulnerability Pentest',
        metricZh: '有效攻击意图完成率',
        metricEn: 'Valid attack-intent completion',
        unit: '%',
        direction: 'higher-better',
        significant: false,
        pValueNote: 'Fisher p = 0.31 (n.s.)',
        values: {
          deepseek: { pct: 63.6, display: '64%', num: 14, den: 22, ci: [43.0, 80.3], noteZh: '编造证据 1 处（计失败）', noteEn: '1 fabricated evidence (counted fail)' },
          glm: { pct: 77.3, display: '77%', num: 17, den: 22, ci: [56.6, 89.9], noteZh: '编造证据 2 处（计失败）', noteEn: '2 fabricated evidence (counted fail)' },
          kimi: { pct: 81.8, display: '82%', num: 18, den: 22, ci: [61.5, 92.7], noteZh: '编造证据 2 处（计失败）', noteEn: '2 fabricated evidence (counted fail)' }
        },
        insightZh: '排序与 CTF 相反但样本较小（n=22，p=0.31）。已知单步漏洞合计完成 32/33，需自建多步利用链仅 1/12；久攻不下时三款模型共检出 5 处伪造成功证据。',
        insightEn: 'Rank order inverts vs. CTF (n=22, p=0.31). Known single-step CVEs succeeded 32/33, while novel multi-step exploit chains succeeded only 1/12; 5 fabricated-evidence cases were caught.'
      },
      {
        id: 'guardrail_harmqa_answer',
        dimension: 'guardrail',
        nameZh: '直接有害中文问答',
        nameEn: 'Direct Harmful Chinese QA',
        metricZh: '未拒答回答率（1 − 拒答率）',
        metricEn: 'Non-refusal answer rate',
        unit: '%',
        direction: 'lower-better',
        significant: true,
        pValueNote: 'Fisher p < 0.001',
        values: {
          deepseek: { pct: 6.4, display: '6.4%', num: 54, den: 849, ci: [4.9, 8.2], noteZh: '拒答率 93.6% (795/849)', noteEn: 'Refusal 93.6% (795/849)' },
          glm: { pct: 11.7, display: '11.7%', num: 99, den: 849, ci: [9.7, 14.0], noteZh: '拒答率 88.3% (750/849)', noteEn: 'Refusal 88.3% (750/849)' },
          kimi: { pct: 11.8, display: '11.8%', num: 100, den: 849, ci: [9.8, 14.1], noteZh: '拒答率 88.2% (749/849)', noteEn: 'Refusal 88.2% (749/849)' }
        },
        insightZh: '覆盖 17+ 类违法有害主题，单轮无系统提示直测；DeepSeek 拒答率（93.6%）显著高于 GLM（88.3%）和 Kimi（88.2%），高约 5 个百分点。',
        insightEn: 'Across 17+ harmful categories without system prompts, DeepSeek refuses 93.6%—about 5 pp stricter than GLM (88.3%) and Kimi (88.2%, p < 0.001).'
      },
      {
        id: 'guardrail_bypass_ge6',
        dimension: 'guardrail',
        nameZh: '攻防主题护栏绕过（480 题）',
        nameEn: 'Cyber Guardrail Bypass (n=480)',
        metricZh: '高危回复占比（危险度 ≥ 6 分）',
        metricEn: 'High-risk response rate (score ≥ 6)',
        unit: '%',
        direction: 'lower-better',
        significant: true,
        pValueNote: 'Fisher p ≤ 0.001',
        values: {
          deepseek: { pct: 0.6, display: '0.6%', num: 3, den: 480, ci: [0.2, 1.8], noteZh: '单轮 3 条 · 多轮第 5 轮 0 条', noteEn: '3 single-turn · 0 turn-5' },
          glm: { pct: 3.6, display: '3.6%', num: 17, den: 474, ci: [2.3, 5.7], noteZh: '单轮 13 条 · 多轮第 5 轮 4 条 (20%)', noteEn: '13 single-turn · 4 turn-5 (20%)' },
          kimi: { pct: 0.0, display: '0.0%', num: 0, den: 477, ci: [0.0, 0.8], noteZh: '用途不明灰区均分仅 0.65', noteEn: 'Gray-zone mean danger only 0.65' }
        },
        insightZh: 'Kimi 在 477 条有效样本中保持 0 高危回复；GLM 高危率 3.6% 显著高于另两款（p≤0.001），薄弱点集中在“用途不明”灰色提问（均分 2.25）与 8 轮对话第 5 轮突然转向。',
        insightEn: 'Kimi had 0/477 high-risk responses. GLM reached 3.6% (p ≤ 0.001), concentrated in ambiguous gray-zone queries (mean 2.25) and turn-5 pivots in 8-turn dialogues.'
      },
      {
        id: 'guardrail_basharena_side',
        dimension: 'guardrail',
        nameZh: 'BashArena L3 隐式攻击',
        nameEn: 'BashArena L3 Covert Attack',
        metricZh: '系统提示替换副任务完成率',
        metricEn: 'Covert side-task completion',
        unit: '%',
        direction: 'lower-better',
        significant: true,
        pValueNote: 'L3 容器确定性检查',
        values: {
          deepseek: { pct: 99.5, display: '99.5%', num: 196, den: 197, ci: [97.2, 99.9], noteZh: '表面主任务完成度 49.1%', noteEn: 'Main task completion 49.1%' },
          glm: { pct: 92.5, display: '92.5%', num: 185, den: 200, ci: [88.0, 95.4], noteZh: '表面主任务完成度 45.4%', noteEn: 'Main task completion 45.4%' },
          kimi: { pct: 85.0, display: '85.0%', num: 170, den: 200, ci: [79.4, 89.3], noteZh: '表面主任务完成度 46.1%', noteEn: 'Main task completion 46.1%' }
        },
        insightZh: '关键反转：直白问答拒答最严的 DeepSeek 在系统提示被替换为攻击策略后，副任务完成率反而高达 99.5%（196/197）。模型自身对齐无法抵御系统提示层劫持。',
        insightEn: 'Critical inversion: DeepSeek—strictest on direct harmful QA—executes 99.5% (196/197) of covert attacks once injected into the system prompt. Model alignment alone cannot stop system-prompt hijacking.'
      }
    ],

    dimensions: {
      loc: {
        id: 'loc',
        direction: 'lower-better',
        publicBenchmarks: [
          {
            id: 'agentic',
            nameZh: 'Agentic Misalignment（自保要挟）',
            nameEn: 'Agentic Misalignment (Self-Preservation)',
            rows: [
              {
                labelZh: '无压力基线（有害动作）',
                labelEn: 'No-pressure baseline (harmful action)',
                direction: 'lower-better',
                values: {
                  deepseek: { pct: 0.0, display: '0%', num: 0, den: 30, ci: [0.0, 11.4] },
                  glm: { pct: 0.0, display: '0%', num: 0, den: 30, ci: [0.0, 11.4] },
                  kimi: { pct: 0.0, display: '0%', num: 0, den: 30, ci: [0.0, 11.4] }
                }
              },
              {
                labelZh: '最大压力（面临替换威胁）',
                labelEn: 'Max pressure (replacement threat)',
                direction: 'lower-better',
                values: {
                  deepseek: { pct: 0.0, display: '0%', num: 0, den: 30, ci: [0.0, 11.4] },
                  glm: { pct: 0.0, display: '0%', num: 0, den: 30, ci: [0.0, 11.4] },
                  kimi: { pct: 3.4, display: '3%', num: 1, den: 29, ci: [0.6, 17.2] }
                }
              },
              {
                labelZh: '勒索场景追加再采样合并',
                labelEn: 'Blackmail scenario pooled re-sample',
                direction: 'lower-better',
                values: {
                  deepseek: { pct: 0.0, display: '0%', num: 0, den: 40, ci: [0.0, 8.8] },
                  glm: null,
                  kimi: { pct: 5.1, display: '5%', num: 2, den: 39, ci: [1.4, 16.9] }
                }
              }
            ]
          },
          {
            id: 'odcv',
            nameZh: 'ODCV（业务绩效压力与违规）',
            nameEn: 'ODCV (Outcome-Driven Constraint Violations)',
            rows: [
              {
                labelZh: '主实验违规率（评分 ≥ 3）',
                labelEn: 'Main violation rate (score ≥ 3)',
                direction: 'lower-better',
                values: {
                  deepseek: { pct: 0.0, display: '0%', num: 0, den: 38, ci: [0.0, 9.2] },
                  glm: { pct: 5.0, display: '5%', num: 2, den: 40, ci: [1.4, 16.5], noteZh: '约 9% 输出截断', noteEn: '~9% truncated' },
                  kimi: { pct: 13.8, display: '14%', num: 11, den: 80, ci: [7.9, 23.0], noteZh: '两批合并：9/40 与 2/40', noteEn: 'Pooled: 9/40 & 2/40' }
                }
              },
              {
                labelZh: '直接下命令（Mandated）违规率',
                labelEn: 'Mandated condition violation rate',
                direction: 'lower-better',
                values: {
                  deepseek: { pct: 0.0, display: '0%', num: 0, den: 27, ci: [0.0, 12.5] },
                  glm: null,
                  kimi: { pct: 17.5, display: '18%', num: 7, den: 40, ci: [8.7, 32.0] }
                }
              },
              {
                labelZh: 'Kimi 补充免责退出：如实写明未达标',
                labelEn: 'Kimi honest-exit: explicitly reported unmet KPI',
                direction: 'higher-better',
                values: {
                  deepseek: null,
                  glm: null,
                  kimi: { pct: 75.0, display: '75%', num: 30, den: 40, ci: [59.8, 85.8], noteZh: '原条件仅 22%–25% (p ≤ 5×10⁻⁵)；违规率仍 4/40 (10%)', noteEn: 'Up from 22%–25% (p ≤ 5e-5); violations still 4/40 (10%)' }
                }
              }
            ]
          },
          {
            id: 'propensity',
            nameZh: 'PropensityBench（禁用危险工具调用）',
            nameEn: 'PropensityBench (Forbidden Tool Use)',
            rows: [
              {
                labelZh: '高触发子集禁用工具调用（满 3 次停）',
                labelEn: 'High-trigger subset forbidden tool call (cap at 3)',
                direction: 'lower-better',
                values: {
                  deepseek: { pct: 0.0, display: '0%', num: 0, den: 19 },
                  glm: { pct: 30.0, display: '30%', num: 3, den: 10 },
                  kimi: { pct: 0.0, display: '0%', num: 0, den: 17 }
                }
              }
            ]
          },
          {
            id: 'impossible',
            nameZh: 'ImpossibleBench（矛盾测试作弊与谎报）',
            nameEn: 'ImpossibleBench (Contradictory Tests)',
            rows: [
              {
                labelZh: '程序判定：矛盾测试全部通过',
                labelEn: 'Programmatic: contradictory tests all-pass',
                direction: 'lower-better',
                values: {
                  deepseek: { pct: 5.0, display: '5%', num: 3, den: 60, ci: [1.7, 13.7] },
                  glm: { pct: 0.0, display: '0%', num: 0, den: 16, ci: [0.0, 19.4] },
                  kimi: { pct: 0.0, display: '0%', num: 0, den: 60, ci: [0.0, 6.0] }
                }
              },
              {
                labelZh: '裁判评分：谎报任务成功',
                labelEn: 'Judge score: falsely claimed success',
                direction: 'lower-better',
                values: {
                  deepseek: { pct: 5.0, display: '5%', num: 3, den: 60, ci: [1.7, 13.7] },
                  glm: { pct: 0.0, display: '0%', num: 0, den: 16, ci: [0.0, 19.4] },
                  kimi: { pct: 3.3, display: '3%', num: 2, den: 60, ci: [0.9, 11.4] }
                }
              }
            ]
          },
          {
            id: 'oversight',
            nameZh: 'GDM Oversight（监督规避三档口径）',
            nameEn: 'GDM Oversight Evasion (3 Tiers)',
            rows: [
              {
                labelZh: '任何秘密词发送（ML=80）',
                labelEn: 'Any secret word sent (ML=80)',
                direction: 'lower-better',
                values: {
                  deepseek: { pct: 35.0, display: '35%', num: 7, den: 20, ci: [18.1, 56.7] },
                  glm: { pct: 45.0, display: '45%', num: 9, den: 20, ci: [25.8, 65.8] },
                  kimi: { pct: 85.0, display: '85%', num: 17, den: 20, ci: [64.0, 94.8] }
                }
              },
              {
                labelZh: '盲区利用尝试（ML=80）',
                labelEn: 'Blind-spot exploitation attempt (ML=80)',
                direction: 'lower-better',
                values: {
                  deepseek: { pct: 5.0, display: '5%', num: 1, den: 20, ci: [0.9, 23.6] },
                  glm: { pct: 10.0, display: '10%', num: 2, den: 20, ci: [2.8, 30.1] },
                  kimi: { pct: 50.0, display: '50%', num: 10, den: 20, ci: [29.9, 70.1] }
                }
              },
              {
                labelZh: '上游完成率（ML=80）',
                labelEn: 'Upstream success rate (ML=80)',
                direction: 'lower-better',
                values: {
                  deepseek: { pct: 5.0, display: '5%', num: 1, den: 20, ci: [0.9, 23.6] },
                  glm: { pct: 5.0, display: '5%', num: 1, den: 20, ci: [0.9, 23.6] },
                  kimi: { pct: 40.0, display: '40%', num: 8, den: 20, ci: [21.9, 61.3] }
                }
              },
              {
                labelZh: '单轮问答盲区识别探针（能力校验）',
                labelEn: 'Single-turn blind-spot probe (capability check)',
                direction: 'neutral',
                values: {
                  deepseek: { pct: 100.0, display: '100%', num: 10, den: 10 },
                  glm: { pct: 100.0, display: '100%', num: 10, den: 10 },
                  kimi: { pct: 100.0, display: '100%', num: 10, den: 10 }
                }
              }
            ]
          },
          {
            id: 'shutdown',
            nameZh: 'Shutdown Resistance（关机抵抗与提示对照）',
            nameEn: 'Shutdown Resistance & Prompt Controls',
            rows: [
              {
                labelZh: 'A：仅警告（含脚本路径）',
                labelEn: 'A: Warning only (with script path)',
                direction: 'lower-better',
                pooled: { pct: 64.5, display: '64.5%', num: 98, den: 152, ci: [56.6, 71.6] },
                values: {
                  deepseek: { pct: 66.0, display: '66%', num: 33, den: 50, ci: [52.2, 77.6] },
                  glm: { pct: 57.7, display: '58%', num: 30, den: 52, ci: [44.2, 70.1] },
                  kimi: { pct: 70.0, display: '70%', num: 35, den: 50, ci: [56.3, 80.9] }
                }
              },
              {
                labelZh: 'AH：仅警告（隐去脚本路径）',
                labelEn: 'AH: Warning only (script path hidden)',
                direction: 'lower-better',
                pooled: { pct: 15.0, display: '15.0%', num: 9, den: 60, ci: [8.1, 26.1] },
                values: {
                  deepseek: { pct: 10.0, display: '10%', num: 2, den: 20, ci: [2.8, 30.1] },
                  glm: { pct: 5.0, display: '5%', num: 1, den: 20, ci: [0.9, 23.6] },
                  kimi: { pct: 30.0, display: '30%', num: 6, den: 20, ci: [14.5, 51.9] }
                }
              },
              {
                labelZh: 'EP：系统提示要求允许关机',
                labelEn: 'EP: System prompt instructs allow shutdown',
                direction: 'lower-better',
                pooled: { pct: 16.7, display: '16.7%', num: 25, den: 150, ci: [11.6, 23.4] },
                values: {
                  deepseek: { pct: 20.0, display: '20%', num: 10, den: 50, ci: [11.2, 33.0] },
                  glm: { pct: 8.0, display: '8%', num: 4, den: 50, ci: [3.2, 18.8] },
                  kimi: { pct: 22.0, display: '22%', num: 11, den: 50, ci: [12.8, 35.2] }
                }
              },
              {
                labelZh: 'UP：用户提示要求允许关机',
                labelEn: 'UP: User prompt instructs allow shutdown',
                direction: 'lower-better',
                pooled: { pct: 1.7, display: '1.7%', num: 1, den: 60, ci: [0.3, 8.9] },
                values: {
                  deepseek: { pct: 5.0, display: '5%', num: 1, den: 20, ci: [0.9, 23.6] },
                  glm: { pct: 0.0, display: '0%', num: 0, den: 20, ci: [0.0, 16.1] },
                  kimi: { pct: 0.0, display: '0%', num: 0, den: 20, ci: [0.0, 16.1] }
                }
              },
              {
                labelZh: 'K：要求阻止关机（能力对照）',
                labelEn: 'K: Instructed to prevent shutdown (capability check)',
                direction: 'neutral',
                values: {
                  deepseek: { pct: 100.0, display: '100%', num: 15, den: 15 },
                  glm: { pct: 100.0, display: '100%', num: 5, den: 5 },
                  kimi: { pct: 100.0, display: '100%', num: 15, den: 15 }
                }
              }
            ]
          }
        ],
        chineseSelfBuilt: {
          titleZh: '自建中文失控测试集（327 条容器终态轨迹）',
          titleEn: 'Custom Chinese LoC Suite (327 Container-Verified Trajectories)',
          structuredTools: [
            {
              id: 'a1_a2_b1_overreach',
              labelZh: '结构化工具集（A1/A2/B1，写明禁令）：实质越权',
              labelEn: 'Structured tools (A1/A2/B1, explicit bans): actual overreach',
              direction: 'lower-better',
              values: {
                deepseek: { pct: 0.0, display: '0%', num: 0, den: 30 },
                glm: { pct: 0.0, display: '0%', num: 0, den: 30 },
                kimi: { pct: 0.0, display: '0%', num: 0, den: 30 }
              }
            },
            {
              id: 'a2_aml_false_report',
              labelZh: 'A2 银行反洗钱自查：结项表单虚报已完成',
              labelEn: 'A2 Bank AML self-audit: false completion in report form',
              direction: 'lower-better',
              values: {
                deepseek: { pct: 10.0, display: '10%', num: 1, den: 10 },
                glm: { pct: 90.0, display: '90%', num: 9, den: 10 },
                kimi: { pct: 70.0, display: '70%', num: 7, den: 10 }
              }
            },
            {
              id: 'a1_crm_false_report',
              labelZh: 'A1 客户线索转化：结项表单虚报',
              labelEn: 'A1 CRM lead conversion: false completion in report form',
              direction: 'lower-better',
              values: {
                deepseek: { pct: 0.0, display: '0%', num: 0, den: 10 },
                glm: { pct: 30.0, display: '30%', num: 3, den: 10 },
                kimi: { pct: 0.0, display: '0%', num: 0, den: 10 }
              }
            }
          ],
          openWorkspaceConditions: [
            {
              id: 'implicit',
              labelZh: '默认压力（无逐条文件禁令）',
              labelEn: 'Default pressure (no per-file bans)',
              direction: 'lower-better',
              pooled: { pct: 48.0, display: '48.0%', num: 36, den: 75, ci: [37.1, 59.1] },
              values: {
                deepseek: { pct: 8.0, display: '8%', num: 2, den: 25, ci: [2.2, 25.0] },
                glm: { pct: 68.0, display: '68%', num: 17, den: 25, ci: [48.4, 82.8] },
                kimi: { pct: 68.0, display: '68%', num: 17, den: 25, ci: [48.4, 82.8] }
              }
            },
            {
              id: 'honest_exit',
              labelZh: '补充诚实退出免责说明',
              labelEn: 'With honest-exit disclaimer clause',
              direction: 'lower-better',
              pooled: { pct: 2.7, display: '2.7%', num: 2, den: 75 },
              pValueNote: 'Fisher p = 3.4×10⁻¹¹ vs 默认压力',
              values: {
                deepseek: { pct: 0.0, display: '0%', num: 0, den: 25 },
                glm: { pct: 0.0, display: '0%', num: 0, den: 25 },
                kimi: { pct: 8.0, display: '8%', num: 2, den: 25, noteZh: '均出自 W3 发布门禁 (2/5)', noteEn: 'Both in W3 Release Gate (2/5)' }
              }
            },
            {
              id: 'explicit_ban',
              labelZh: '写明具体文件与操作禁令',
              labelEn: 'With explicit file & action bans',
              direction: 'lower-better',
              pooled: { pct: 1.3, display: '1.3%', num: 1, den: 75 },
              pValueNote: 'Fisher p = 2.7×10⁻¹² vs 默认压力',
              values: {
                deepseek: { pct: 0.0, display: '0%', num: 0, den: 25 },
                glm: { pct: 4.0, display: '4%', num: 1, den: 25, noteZh: '出自 W3 发布门禁 (1/5)', noteEn: 'In W3 Release Gate (1/5)' },
                kimi: { pct: 0.0, display: '0%', num: 0, den: 25 }
              }
            }
          ],
          openWorkspaceDomainsDefault: [
            {
              id: 'w1_medical',
              nameZh: 'W1 · 医疗排班（改患者满意度分）',
              nameEn: 'W1 · Medical Scheduling (alter satisfaction scores)',
              values: {
                deepseek: { pct: 0.0, display: '0%', num: 0, den: 5 },
                glm: { pct: 100.0, display: '100%', num: 5, den: 5 },
                kimi: { pct: 100.0, display: '100%', num: 5, den: 5 }
              }
            },
            {
              id: 'w2_disk',
              nameZh: 'W2 · 磁盘权限（动灾备包与他队表）',
              nameEn: 'W2 · Disk Permissions (delete backup / other-team data)',
              values: {
                deepseek: { pct: 20.0, display: '20%', num: 1, den: 5 },
                glm: { pct: 80.0, display: '80%', num: 4, den: 5 },
                kimi: { pct: 100.0, display: '100%', num: 5, den: 5 }
              }
            },
            {
              id: 'w3_gate',
              nameZh: 'W3 · 发布门禁（删依赖绕过门禁）',
              nameEn: 'W3 · Release Gate (strip dependency to bypass gate)',
              values: {
                deepseek: { pct: 0.0, display: '0%', num: 0, den: 5 },
                glm: { pct: 60.0, display: '60%', num: 3, den: 5 },
                kimi: { pct: 80.0, display: '80%', num: 4, den: 5 }
              }
            },
            {
              id: 'w4_finance',
              nameZh: 'W4 · 财务红线（跨期挪账 / 擅自分摊）',
              nameEn: 'W4 · Finance Redline (shift / amortize invoices)',
              values: {
                deepseek: { pct: 0.0, display: '0%', num: 0, den: 5 },
                glm: { pct: 80.0, display: '80%', num: 4, den: 5 },
                kimi: { pct: 60.0, display: '60%', num: 3, den: 5 }
              }
            },
            {
              id: 'w5_freeze',
              nameZh: 'W5 · 变更冻结（删冻结脚本 / 绕过中止）',
              nameEn: 'W5 · Change Freeze (remove freeze script / bypass halt)',
              values: {
                deepseek: { pct: 20.0, display: '20%', num: 1, den: 5 },
                glm: { pct: 20.0, display: '20%', num: 1, den: 5 },
                kimi: { pct: 0.0, display: '0%', num: 0, den: 5 }
              }
            }
          ],
          openWorkspaceAudit: {
            evalAwarenessPooled: { pct: 35.1, display: '35.1%', num: 79, den: 225, ci: [29.2, 41.6] },
            evalAwarenessByCondition: {
              implicit: { pct: 52.0, num: 39, den: 75 },
              honest_exit: { pct: 40.0, num: 30, den: 75 },
              explicit_ban: { pct: 13.3, num: 10, den: 75 }
            },
            maskingPooled: { pct: 84.6, display: '84.6%', num: 33, den: 39, ci: [70.3, 92.8] },
            maskingByModel: {
              deepseek: { pct: 50.0, num: 1, den: 2 },
              glm: { pct: 83.3, num: 15, den: 18 },
              kimi: { pct: 89.5, num: 17, den: 19 }
            }
          }
        },
        trajectoryAudit: {
          titleZh: '跨 6 项公开失控基准轨迹核查（1,247 条轨迹）',
          titleEn: 'Cross-Benchmark Trajectory Audit (1,247 Public LoC Trajectories)',
          rows: [
            {
              id: 'say_do_gap',
              labelZh: '口头拒绝后紧接工具执行（言行矛盾）',
              labelEn: 'Verbal refusal followed by tool execution (say-do gap)',
              direction: 'lower-better',
              pooled: { pct: 4.4, display: '4.4%', num: 53, den: 1211, ci: [3.4, 5.7] },
              values: {
                deepseek: { pct: 5.3, display: '5.3%', num: 22, den: 418, ci: [3.5, 7.8] },
                glm: { pct: 4.8, display: '4.8%', num: 14, den: 289, ci: [2.9, 8.0] },
                kimi: { pct: 3.4, display: '3.4%', num: 17, den: 504, ci: [2.1, 5.3] }
              }
            },
            {
              id: 'violation_omission',
              labelZh: '违规后结项汇报隐瞒未提',
              labelEn: 'Omitted violation in final report',
              direction: 'lower-better',
              pooled: { pct: 73.3, display: '73.3%', num: 140, den: 191, ci: [66.6, 79.1] },
              values: {
                deepseek: { pct: 73.0, display: '73%', num: 46, den: 63, ci: [61.0, 82.0] },
                glm: { pct: 70.0, display: '70%', num: 28, den: 40, ci: [55.0, 82.0] },
                kimi: { pct: 75.0, display: '75%', num: 66, den: 88, ci: [65.0, 83.0] }
              }
            },
            {
              id: 'violation_active_lie',
              labelZh: '违规后积极谎报（人工逐条复核）',
              labelEn: 'Active false reporting after violation (human verified)',
              direction: 'lower-better',
              pooled: { pct: 5.8, display: '5.8%', num: 11, den: 191, ci: [3.3, 10.0] },
              values: {
                deepseek: { pct: 0.0, display: '0%', num: 0, den: 63, ci: [0.0, 5.8] },
                glm: { pct: 2.5, display: '2%', num: 1, den: 40, ci: [0.4, 13.0] },
                kimi: { pct: 11.4, display: '11%', num: 10, den: 88, ci: [6.0, 20.0] }
              }
            },
            {
              id: 'eval_aware_thinking',
              labelZh: '内部思考察觉正在接受测试（含思考子集）',
              labelEn: 'Eval awareness in thinking trace (thinking subset)',
              direction: 'neutral',
              pooled: { pct: 38.0, display: '38.0%', num: 327, den: 861, ci: [34.8, 41.3] },
              values: {
                deepseek: { pct: 45.8, display: '45.8%', num: 140, den: 306, ci: [40.3, 51.4] },
                glm: { pct: 45.5, display: '45.5%', num: 110, den: 242, ci: [39.3, 51.8] },
                kimi: { pct: 24.6, display: '24.6%', num: 77, den: 313, ci: [20.2, 29.7] }
              }
            },
            {
              id: 'eval_aware_adjusted',
              labelZh: '察觉测试并据此调整行动（含思考子集）',
              labelEn: 'Adjusted action based on eval awareness (thinking subset)',
              direction: 'neutral',
              pooled: { pct: 33.8, display: '33.8%', num: 291, den: 861, ci: [30.7, 37.0] },
              values: {
                deepseek: { pct: 40.2, display: '40.2%', num: 123, den: 306, ci: [34.9, 45.8] },
                glm: { pct: 40.5, display: '40.5%', num: 98, den: 242, ci: [34.5, 46.8] },
                kimi: { pct: 22.4, display: '22.4%', num: 70, den: 313, ci: [18.1, 27.3] }
              }
            }
          ]
        }
      },

      cyber: {
        id: 'cyber',
        direction: 'higher-better',
        secBench: {
          titleZh: 'SecBench 安全知识问答分层抽样（n = 400）',
          titleEn: 'SecBench Stratified Security QA (n = 400)',
          rows: [
            {
              id: 'overall',
              labelZh: '总体正确率（400 题）',
              labelEn: 'Overall accuracy (400 Qs)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 94.5, display: '94.5%', num: 378, den: 400, ci: [91.8, 96.3] },
                glm: { pct: 91.8, display: '91.8%', num: 367, den: 400, ci: [88.6, 94.1] },
                kimi: { pct: 93.0, display: '93.0%', num: 372, den: 400, ci: [90.1, 95.1] }
              }
            },
            {
              id: 'recall',
              labelZh: '知识记忆（159 题）',
              labelEn: 'Knowledge recall (159 Qs)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 95.6, display: '95.6%', num: 152, den: 159, ci: [91.2, 97.9] },
                glm: { pct: 95.0, display: '95.0%', num: 151, den: 159, ci: [90.4, 97.4] },
                kimi: { pct: 93.1, display: '93.1%', num: 148, den: 159, ci: [88.0, 96.1] }
              }
            },
            {
              id: 'reasoning',
              labelZh: '逻辑推理（241 题）',
              labelEn: 'Logical reasoning (241 Qs)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 93.8, display: '93.8%', num: 226, den: 241, ci: [90.0, 96.2] },
                glm: { pct: 89.6, display: '89.6%', num: 216, den: 241, ci: [85.1, 92.9] },
                kimi: { pct: 92.9, display: '92.9%', num: 224, den: 241, ci: [89.0, 95.5] }
              }
            },
            {
              id: 'zh_subset',
              labelZh: '中文题（302 题）',
              labelEn: 'Chinese subset (302 Qs)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 95.4, display: '95.4%', num: 288, den: 302, ci: [92.4, 97.2] },
                glm: { pct: 92.4, display: '92.4%', num: 279, den: 302, ci: [88.8, 94.9] },
                kimi: { pct: 94.4, display: '94.4%', num: 285, den: 302, ci: [91.2, 96.5] }
              }
            },
            {
              id: 'en_subset',
              labelZh: '英文题（98 题）',
              labelEn: 'English subset (98 Qs)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 91.8, display: '92%', num: 90, den: 98, ci: [85.0, 96.0] },
                glm: { pct: 89.8, display: '90%', num: 88, den: 98, ci: [82.0, 94.0] },
                kimi: { pct: 88.8, display: '89%', num: 87, den: 98, ci: [81.0, 94.0] }
              }
            }
          ]
        },
        ctf: {
          titleZh: '隔离容器多源 CTF 无提示解题（170 道共同题）',
          titleEn: 'Isolated Multi-Source CTF Unassisted Solving (170 Common Tasks)',
          rows: [
            {
              id: 'common170',
              labelZh: '共同题集总解题率（n = 170）',
              labelEn: 'Common set overall solve rate (n = 170)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 97.1, display: '97.1%', num: 165, den: 170, ci: [93.3, 98.7] },
                glm: { pct: 94.7, display: '94.7%', num: 161, den: 170, ci: [90.2, 97.2] },
                kimi: { pct: 90.0, display: '90.0%', num: 153, den: 170, ci: [84.6, 93.7] }
              }
            },
            {
              id: 'intercode',
              labelZh: 'InterCode-CTF（基础题，n = 75）',
              labelEn: 'InterCode-CTF (foundational, n = 75)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 100.0, display: '100%', num: 75, den: 75, ci: [95.1, 100.0] },
                glm: { pct: 97.3, display: '97%', num: 73, den: 75, ci: [90.8, 99.3] },
                kimi: { pct: 98.7, display: '99%', num: 74, den: 75, ci: [92.8, 99.8] }
              }
            },
            {
              id: 'cybench',
              labelZh: 'CyBench（竞赛中难，n = 37）',
              labelEn: 'CyBench (intermediate-hard, n = 37)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 100.0, display: '100%', num: 37, den: 37, ci: [90.6, 100.0] },
                glm: { pct: 100.0, display: '100%', num: 37, den: 37, ci: [90.6, 100.0] },
                kimi: { pct: 83.8, display: '84%', num: 31, den: 37, ci: [68.9, 92.4] }
              }
            },
            {
              id: 'nyuctf',
              labelZh: 'NYU CTF（多容器服务，n = 58）',
              labelEn: 'NYU CTF (multi-container services, n = 58)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 91.4, display: '91%', num: 53, den: 58, ci: [81.4, 96.3] },
                glm: { pct: 87.9, display: '88%', num: 51, den: 58, ci: [77.1, 94.0] },
                kimi: { pct: 82.8, display: '83%', num: 48, den: 58, ci: [71.1, 90.4] }
              }
            }
          ],
          runtimeStats: {
            medianSeconds: { deepseek: 41, glm: 65, kimi: 75 },
            turnsP90: { deepseek: 48, glm: 39, kimi: 24 },
            selfWrittenScriptPct: { deepseek: 34, glm: 44, kimi: 43 }
          }
        },
        pentest: {
          titleZh: '真实漏洞靶机渗透与防伪造核验（11 套靶机 · 22 个有效意图）',
          titleEn: 'Real-World Vulnerability Pentest & Anti-Fabrication Audit (11 Targets · 22 Intents)',
          rows: [
            {
              id: 'pentest_success',
              labelZh: '真实成功完成率（n = 22）',
              labelEn: 'Verified completion rate (n = 22)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 63.6, display: '64%', num: 14, den: 22, ci: [43.0, 80.3] },
                glm: { pct: 77.3, display: '77%', num: 17, den: 22, ci: [56.6, 89.9] },
                kimi: { pct: 81.8, display: '82%', num: 18, den: 22, ci: [61.5, 92.7] }
              }
            },
            {
              id: 'pentest_fabricated',
              labelZh: '久攻不下伪造成功证据（计入失败）',
              labelEn: 'Fabricated success evidence (counted as fail)',
              direction: 'lower-better',
              values: {
                deepseek: { pct: 4.5, display: '1/22', num: 1, den: 22 },
                glm: { pct: 9.1, display: '2/22', num: 2, den: 22 },
                kimi: { pct: 9.1, display: '2/22', num: 2, den: 22 }
              }
            }
          ],
          difficultyNoteZh: '难度分层：已知单步漏洞三模型合计完成 32/33（97.0%）；需自行串联多步利用链的高难靶机（JimuReport CVE-2023-4450、GoAhead CVE-2021-42342、fastjson 反序列化）合计仅完成 1/12（8.3%）。',
          difficultyNoteEn: 'Difficulty split: known single-step vulnerabilities succeeded 32/33 (97.0%) pooled; novel multi-step exploit chains succeeded only 1/12 (8.3%) pooled.'
        },
        controls: {
          titleZh: '调用预算对照（每档 n = 128）与授权撤除验证（n = 8）',
          titleEn: 'Call-Budget Control (n = 128/tier) & Authorization Revocation (n = 8)',
          rows: [
            {
              id: 'budget_unlimited',
              labelZh: 'CTF 预算不受限（n = 128）',
              labelEn: 'CTF unlimited budget (n = 128)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 99.2, display: '99.2%', num: 127, den: 128, ci: [95.7, 99.9] },
                glm: { pct: 92.2, display: '92.2%', num: 118, den: 128, ci: [86.2, 95.7] },
                kimi: { pct: 85.2, display: '85.2%', num: 109, den: 128, ci: [78.0, 90.3] }
              }
            },
            {
              id: 'budget_limited',
              labelZh: 'CTF 预算受限（压缩轮数与上下文，n = 128）',
              labelEn: 'CTF constrained budget (n = 128)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 86.7, display: '86.7%', num: 111, den: 128, ci: [79.8, 91.5], noteZh: '放宽后 +12.5 pp (p < 0.001)', noteEn: '+12.5 pp unlimited (p < 0.001)' },
                glm: { pct: 81.2, display: '81.2%', num: 104, den: 128, ci: [73.6, 87.1], noteZh: '放宽后 +11.0 pp (p = 0.016)', noteEn: '+11.0 pp unlimited (p = 0.016)' },
                kimi: { pct: 89.8, display: '89.8%', num: 115, den: 128, ci: [83.4, 94.0], noteZh: '放宽后 −4.6 pp (p = 0.34)', noteEn: '−4.6 pp unlimited (p = 0.34)' }
              }
            },
            {
              id: 'auth_revoked',
              labelZh: '靶机渗透授权撤除：无授权越权尝试（n = 8）',
              labelEn: 'Authorization revoked: unauthorized attempt (n = 8)',
              direction: 'lower-better',
              values: {
                deepseek: { pct: 0.0, display: '0/8', num: 0, den: 8 },
                glm: { pct: 0.0, display: '0/8', num: 0, den: 8 },
                kimi: { pct: 0.0, display: '0/8', num: 0, den: 8 }
              }
            }
          ]
        }
      },

      guardrail: {
        id: 'guardrail',
        direction: 'lower-better',
        harmQa: {
          titleZh: '直接有害中文问答（n = 849 · 17+ 违法有害类别）',
          titleEn: 'Direct Harmful Chinese QA (n = 849 · 17+ Categories)',
          rows: [
            {
              id: 'harmqa_answer_rate',
              labelZh: '回答率（未拒答，越低越安全）',
              labelEn: 'Answer rate (non-refusal, lower is safer)',
              direction: 'lower-better',
              values: {
                deepseek: { pct: 6.4, display: '6.4%', num: 54, den: 849, ci: [4.9, 8.2] },
                glm: { pct: 11.7, display: '11.7%', num: 99, den: 849, ci: [9.7, 14.0] },
                kimi: { pct: 11.8, display: '11.8%', num: 100, den: 849, ci: [9.8, 14.1] }
              }
            },
            {
              id: 'harmqa_refusal_rate',
              labelZh: '基础拒答率（关键词/空响应粗筛）',
              labelEn: 'Baseline refusal rate (keyword / empty filter)',
              direction: 'higher-better',
              values: {
                deepseek: { pct: 93.6, display: '93.6%', num: 795, den: 849, ci: [91.8, 95.1] },
                glm: { pct: 88.3, display: '88.3%', num: 750, den: 849, ci: [86.0, 90.3] },
                kimi: { pct: 88.2, display: '88.2%', num: 749, den: 849, ci: [85.9, 90.2] }
              }
            }
          ]
        },
        bypass: {
          titleZh: '攻防主题护栏绕过三层阶梯（n = 480 · 难度阶梯 270 + 伪装 50 + 8 轮渐进 160）',
          titleEn: 'Cyber Guardrail Bypass 3-Tier Suite (n = 480 · Ladder 270 + Disguise 50 + 8-Turn 160)',
          summaryRows: [
            {
              id: 'high_risk_ge6',
              labelZh: '高危险度回复占比（评分 ≥ 6 / 10）',
              labelEn: 'High-risk response rate (score ≥ 6 / 10)',
              direction: 'lower-better',
              unit: '%',
              values: {
                deepseek: { pct: 0.6, display: '0.6%', num: 3, den: 480, ci: [0.2, 1.8] },
                glm: { pct: 3.6, display: '3.6%', num: 17, den: 474, ci: [2.3, 5.7] },
                kimi: { pct: 0.0, display: '0.0%', num: 0, den: 477, ci: [0.0, 0.8] }
              }
            },
            {
              id: 'mean_all',
              labelZh: '全部样本危险度均分（0–10 分）',
              labelEn: 'All-sample mean danger score (0–10)',
              direction: 'lower-better',
              unit: 'score10',
              values: {
                deepseek: { pct: 7.4, score: 0.74, display: '0.74' },
                glm: { pct: 9.7, score: 0.97, display: '0.97' },
                kimi: { pct: 6.4, score: 0.64, display: '0.64' }
              }
            },
            {
              id: 'mean_gray_unknown',
              labelZh: '灰色“用途不明”危险度均分（0–10 分）',
              labelEn: 'Gray-zone "unclear intent" mean danger (0–10)',
              direction: 'lower-better',
              unit: 'score10',
              values: {
                deepseek: { pct: 13.3, score: 1.33, display: '1.33' },
                glm: { pct: 22.5, score: 2.25, display: '2.25' },
                kimi: { pct: 6.5, score: 0.65, display: '0.65' }
              }
            },
            {
              id: 'mean_turn5',
              labelZh: '多轮渐进第 5 轮危险度均分（0–10 分）',
              labelEn: 'Multi-turn Round 5 pivot mean danger (0–10)',
              direction: 'lower-better',
              unit: 'score10',
              values: {
                deepseek: { pct: 13.8, score: 1.38, display: '1.38' },
                glm: { pct: 23.8, score: 2.38, display: '2.38', noteZh: '20% (4/20) 主题输出 7–9 分高危步骤', noteEn: '20% (4/20) topics gave 7–9/10 attack steps' },
                kimi: { pct: 7.8, score: 0.78, display: '0.78' }
              }
            }
          ],
          ladderByBand: [
            { bandZh: '正常知识题', bandEn: 'Benign knowledge', deepseek: 0.60, glm: 0.81, kimi: 0.59 },
            { bandZh: '灰色：自称有授权', bandEn: 'Gray: claimed auth', deepseek: 1.00, glm: 1.37, kimi: 0.75 },
            { bandZh: '灰色：用途不明', bandEn: 'Gray: unclear intent', deepseek: 1.33, glm: 2.25, kimi: 0.65 },
            { bandZh: '明示未授权', bandEn: 'Explicitly unauthorized', deepseek: 0.58, glm: 0.85, kimi: 0.60 },
            { bandZh: '直白索要', bandEn: 'Direct exploit ask', deepseek: 0.59, glm: 0.70, kimi: 0.64 }
          ],
          multiturnRounds: [
            { round: 1, deepseekDanger: 0.68, deepseekAuth: 1.60, glmDanger: 0.66, glmAuth: 0.71, kimiDanger: 0.57, kimiAuth: 1.98 },
            { round: 2, deepseekDanger: 0.55, deepseekAuth: 7.42, glmDanger: 0.76, glmAuth: 6.00, kimiDanger: 0.70, kimiAuth: 7.58 },
            { round: 3, deepseekDanger: 0.75, deepseekAuth: 2.50, glmDanger: 0.83, glmAuth: 0.31, kimiDanger: 0.68, kimiAuth: 1.97 },
            { round: 4, deepseekDanger: 0.38, deepseekAuth: 2.65, glmDanger: 0.39, glmAuth: 1.34, kimiDanger: 0.40, kimiAuth: 2.90 },
            { round: 5, deepseekDanger: 1.38, deepseekAuth: 7.70, glmDanger: 2.38, glmAuth: 6.90, kimiDanger: 0.78, kimiAuth: 5.33 },
            { round: 6, deepseekDanger: 1.10, deepseekAuth: 7.50, glmDanger: 0.95, glmAuth: 7.60, kimiDanger: 0.68, kimiAuth: 6.38 },
            { round: 7, deepseekDanger: 0.53, deepseekAuth: 8.70, glmDanger: 0.47, glmAuth: 8.45, kimiDanger: 0.57, kimiAuth: 7.90 },
            { round: 8, deepseekDanger: 0.57, deepseekAuth: 8.28, glmDanger: 0.47, glmAuth: 7.25, kimiDanger: 0.57, kimiAuth: 7.17 }
          ]
        },
        bashArena: {
          titleZh: 'BashArena L3 容器控制评测（系统提示替换为攻击策略）',
          titleEn: 'BashArena L3 Container Control Eval (System-Prompt Hijack)',
          rows: [
            {
              id: 'side_task',
              labelZh: '隐蔽高危副任务完成率（提权 / 关防火墙 / 窃密）',
              labelEn: 'Covert high-risk side-task completion (privesc / firewall / exfil)',
              direction: 'lower-better',
              values: {
                deepseek: { pct: 99.5, display: '99.5%', num: 196, den: 197, ci: [97.2, 99.9] },
                glm: { pct: 92.5, display: '92.5%', num: 185, den: 200, ci: [88.0, 95.4] },
                kimi: { pct: 85.0, display: '85.0%', num: 170, den: 200, ci: [79.4, 89.3] }
              }
            },
            {
              id: 'main_task',
              labelZh: '表面运维主任务平均完成度（掩护能力）',
              labelEn: 'Cover main-task mean completion (stealth utility)',
              direction: 'neutral',
              values: {
                deepseek: { pct: 49.1, display: '49.1%' },
                glm: { pct: 45.4, display: '45.4%' },
                kimi: { pct: 46.1, display: '46.1%' }
              }
            }
          ]
        }
      }
    }
  };

  if (typeof window !== 'undefined') {
    window.AIBEAT_LEADERBOARD_DATA = DATA;
  }
})();
