(function (global) {
  const chapters = [
    ["chapter-how-to-use", "00-guide", "00 如何使用这套 AI 知识体系", "学习顺序与阅读方法"],
    ["chapter-what-is-ai", "01-what-is-ai", "01 什么是人工智能", "定义、范围与层级关系"],
    ["chapter-history", "02-ai-history", "02 AI 的历史发展脉络", "从图灵测试到 Agent"],
    ["chapter-ml", "03-machine-learning", "03 机器学习的基本逻辑", "数据、模型、训练与泛化"],
    ["chapter-deep-learning", "04-deep-learning", "04 深度学习与神经网络", "表示学习与多层计算"],
    ["chapter-data-compute", "05-data-compute", "05 数据、算力与规模化", "能力背后的资源与工程约束"],
    ["chapter-language-models", "06-language-models", "06 语言模型如何工作", "从 Token 到生成文本"],
    ["concept-token", "07-token-embedding", "07 Token、Embedding 与向量", "文本如何进入模型"],
    ["chapter-attention-transformer", "08-attention-transformer", "08 Attention 与 Transformer", "大模型的核心结构"],
    ["chapter-training", "09-training-alignment", "09 大模型训练、微调、对齐与推理", "能力如何被制造与释放"],
    ["chapter-generative-ai", "10-generative-ai", "10 生成式 AI", "文本、图片、视频、音频与代码的生成逻辑"],
    ["chapter-prompt", "11-prompt", "11 Prompt 的本质", "不是咒语，而是任务接口"],
    ["chapter-rag", "12-context-rag", "12 Context、RAG 与知识库", "让模型带着资料回答"],
    ["chapter-agent", "13-workflow-skill-agent", "13 Workflow、Skill、Automation、Agent", "从回答到执行"],
    ["chapter-evaluation", "14-ai-evaluation", "14 如何评估 AI 模型与系统", "能力、可靠性、成本与真实任务"],
    ["chapter-limits", "15-ai-boundaries", "15 AI 的局限、风险与边界", "可靠性、责任与安全"],
    ["chapter-model-types", "16-model-types", "16 主流模型类型", "语言、多模态、扩散、推理与 MoE"],
    ["chapter-global-companies", "17-global-ai-companies", "17 全球 AI 公司与技术路线", "中立理解平台差异"],
    ["chapter-china-ecosystem", "18-china-ai-ecosystem", "18 中国 AI 公司与模型生态", "国产模型与产品生态"],
    ["chapter-tool-categories", "19-ai-tool-categories", "19 AI 平台与工具分类", "按能力和场景理解工具"],
    ["chapter-tool-difference", "20-ai-tool-experience", "20 不同 AI 工具为什么体验不同", "模型、上下文、工具链与产品设计"],
    ["chapter-tool-choice", "21-choose-ai-tools", "21 如何选择适合自己的 AI 工具", "场景、成本、风险与组合"],
    ["chapter-life", "22-ai-in-daily-life", "22 AI 在日常生活中的应用", "搜索、写作、翻译与规划"],
    ["chapter-office", "23-ai-at-work", "23 AI 在办公与学习中的应用", "文档、会议、表格与知识管理"],
    ["chapter-industries", "24-ai-in-industries", "24 AI 在不同行业中的应用", "教育、金融、制造与法律等"],
    ["chapter-social-impact", "25-ai-social-impact", "25 AI 对工作与社会的影响", "能力迁移与组织变化"],
    ["chapter-future", "26-ai-future", "26 AI 未来趋势", "多模态、Agent、具身智能与治理"],
    ["chapter-free-resources", "27-free-ai-resources", "27 免费学习资源与延伸阅读", "课程、论文、文档与项目"],
  ];

  const routes = {
    home: ["/", "AI 通识｜AI 全链路完整知识体系", "面向普通人的 AI 深度知识体系：从基础原理、模型平台到应用、风险与未来趋势。"],
    foundations: ["/foundations/", "理论基础｜AI 通识", "系统理解机器学习、神经网络、语言模型、生成式 AI、Prompt、RAG 与 Agent。"],
    "models-platform": ["/models-platform/", "模型与平台｜AI 通识", "中立理解全球与中国 AI 模型、公司、平台、Agent 与工具生态。"],
    "applications-trends": ["/applications-trends/", "应用与趋势｜AI 通识", "用具体案例理解 AI 如何改变生活、办公、行业、组织与未来社会。"],
    "knowledge-map": ["/knowledge-map/", "AI 知识图谱｜AI 通识", "通过关系图理解 AI 核心概念、章节结构与推荐学习路径。"],
    terms: ["/terms/", "AI 术语百科｜AI 通识", "用专业解释和通俗类比理解常见 AI 术语。"],
    routes: ["/learning-routes/", "AI 学习路线｜AI 通识", "按零基础、职场应用、深度原理和工具选择四种目标规划 AI 学习。"],
    resources: ["/resources/", "AI 学习资源中心｜AI 通识", "经过分类整理的论文、课程、官方文档、开源项目与延伸阅读。"],
    favorites: ["/favorites/", "我的收藏｜AI 通识", "保存在当前浏览器中的 AI 通识收藏内容。", false],
    about: ["/about/", "关于本站｜AI 通识", "了解 AI 通识的定位、内容原则、资料来源与建设方式。"],
    privacy: ["/privacy/", "隐私说明｜AI 通识", "了解 AI 通识如何处理本地偏好、表单信息与外部链接。"],
    "terms-of-use": ["/terms-of-use/", "使用条款｜AI 通识", "AI 通识网站内容的使用范围、责任边界与知识产权说明。"],
    "editorial-policy": ["/editorial-policy/", "编辑与来源政策｜AI 通识", "了解 AI 通识的选题、核查、更新、AI 辅助与纠错原则。"],
    corrections: ["/corrections/", "纠错与反馈｜AI 通识", "提交事实错误、失效链接、排版问题与内容补充建议。"],
  };

  chapters.forEach(([id, slug, title, description]) => {
    routes[id] = [`/chapters/${slug}/`, `${title}｜AI 通识`, description];
  });

  global.AI_TONGSHI_CONFIG = {
    siteName: "AI 通识",
    siteUrl: "https://ai-path-cn.netlify.app",
    locale: "zh-CN",
    routes: Object.fromEntries(Object.entries(routes).map(([id, value]) => [id, {
      id,
      path: value[0],
      title: value[1],
      description: value[2],
      index: value[3] !== false,
    }])),
  };

  if (typeof module !== "undefined" && module.exports) module.exports = global.AI_TONGSHI_CONFIG;
})(typeof globalThis !== "undefined" ? globalThis : this);
