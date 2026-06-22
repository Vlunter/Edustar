/**
 * RAG 知识库服务 (Phase 3 升级版)
 *
 * 架构：
 * 教材 PDF → PdfParser 解析 → 文本分块 → Embedding 向量化
 *   → VectorStore 存储(内存+localStorage) → 余弦相似度检索
 *
 * 三层检索策略：
 * Layer 1: 向量语义搜索（Embedding + Cosine Similarity）→ 最准确
 * Layer 2: 关键词匹配（TF-IDF 加权）→ 降级方案
 * Layer 3: 模拟数据兜底 → 首次使用时
 */

import { embeddingService } from './embedding'
import { pdfParser } from './pdf-parser'
import { vectorStore, type SearchResult } from './vector-store'
import type { SourceRef } from '../ai/types'

/** 知识块结构 */
export interface KnowledgeChunk {
  id: string
  metadata: {
    subject: string           // 学科
    grade?: string            // 年级
    publisher: string         // 版本 (人教A版/北师大版...)
    chapter: string           // 章节
    section: string           // 小节
    knowledgePoint: string    // 知识点
    examRequirement?: string  // 考纲要求等级
    difficulty?: string       // 难度
    tags?: string[]           // 标签
  }
  content: string             // 正文内容
  originalText?: string       // 原文保留
  pageRef: string             // 页码引用
  vector?: number[]           // embedding向量
}

/** RAG 配置 */
export interface RAGConfig {
  /** 检索模式 */
  mode: 'vector' | 'keyword' | 'hybrid' | 'mock'
  /** 默认返回条数 */
  defaultTopK?: number        // 默认 3
  /** 相似度阈值 */
  similarityThreshold?: number  // 默认 0.3
  /** 是否自动加载教材数据 */
  autoLoadTextbooks?: boolean  // 默认 true
}

/** 内置模拟知识库数据（首次使用/降级时使用） */
const MOCK_KNOWLEDGE_BASE: KnowledgeChunk[] = [
  // ===== 数学 - 导数 =====
  {
    id: 'math_deriv_001',
    metadata: {
      subject: '数学', grade: '高二', publisher: '人教A版',
      chapter: '第五章 导数及其应用', section: '5.1 变化率与导数',
      knowledgePoint: '导数的几何意义',
      examRequirement: '掌握', difficulty: '中等'
    },
    content: `函数 y=f(x) 在点 x₀ 处的导数 f'(x₀) 的几何意义是曲线 y=f(x) 在点 (x₀, f(x₀)) 处的切线斜率。

即：f'(x₀) = k_切线

物理意义：若 s(t) 表示位移函数，则 s'(t₀) 表示物体在 t₀ 时刻的瞬时速度。

基本公式：
- (x^n)' = n·x^(n-1)
- (sin x)' = cos x
- (cos x)' = -sin x
- (e^x)' = e^x
- (ln x)' = 1/x`,
    pageRef: '选择性必修二 P12-P15'
  },
  {
    id: 'math_calc_002',
    metadata: {
      subject: '数学', grade: '高二', publisher: '人教A版',
      chapter: '第三章 导数及其应用', section: '3.2 导数的计算',
      knowledgePoint: '复合函数求导法则（链式法则）',
      examRequirement: '掌握', difficulty: '核心'
    },
    content: `【复合函数求导 — 链式法则】

若 y = f(g(x))，则 y' = f'(g(x)) · g'(x)

口诀："外层导 × 内层导"

常见复合结构：
1. y = sin(2x+1) → y' = cos(2x+1) · 2
2. y = ln(x²+1) → y' = [1/(x²+1)] · 2x = 2x/(x²+1)
3. y = e^(3x) → y' = e^(3x) · 3 = 3e^(3x)
4. y = √(1-x²) → y' = [1/(2√(1-x²))] · (-2x) = -x/√(1-x²)

多层嵌套：从外到内逐层求导再相乘
例：y = sin²(ln x) → y' = 2sin(ln x)·cos(ln x)·(1/x)`,
    pageRef: '选择性必修二 P78-P82'
  },
  // ===== 物理 - 牛顿定律 =====
  {
    id: 'phys_newton_001',
    metadata: {
      subject: '物理', grade: '高一', publisher: '人教版',
      chapter: '第四章 运动和力', section: '4.3 牛顿第二定律',
      knowledgePoint: '牛顿第二定律 F=ma 及应用',
      examRequirement: '运用', difficulty: '核心'
    },
    content: `牛顿第二定律：物体的加速度与所受合外力成正比，与质量成反比。

表达式：F_合 = ma

关键要点：
1. F_合 是合外力，不是单个力
2. a 与 F_合 方向相同（矢量性）
3. m 是惯性质量，反映改变运动状态的难易程度
4. 适用范围：惯性参考系、宏观低速物体

典型题型解法：
【连接体问题】整体法求加速度 a = F总/m总，隔离法求内力
【传送带问题】判断相对运动方向 → 确定摩擦力方向 → 分段分析
【斜面问题】建立沿斜面和垂直斜面的坐标系`,
    pageRef: '必修一 P78-P82'
  },
  {
    id: 'phys_mech_002',
    metadata: {
      subject: '物理', grade: '高一', publisher: '人教版',
      chapter: '第三章 相互作用——力', section: '3.5 共点力的平衡',
      knowledgePoint: '受力分析与正交分解法',
      examRequirement: '掌握', difficulty: '重点'
    },
    content: `【受力分析标准步骤】

Step 1: 确定研究对象（隔离法/整体法）
Step 2: 按顺序画受力图：
  ① 重力 G=mg（竖直向下）
  ② 弹力（接触面垂直、绳沿绳方向）
  ③ 摩擦力 f=μN（与相对运动/趋势方向相反）
  ④ 其他已知外力
Step 3: 建立坐标系（通常取 a 方向或沿斜面）
Step 4: 正交分解各力
Step 5: 列方程 ΣFx=max, ΣFy=may

易错提醒：
- 不要漏掉重力！
- 静摩擦力方向用"假设法"判断
- 坐标系选择影响计算复杂度`,
    pageRef: '必修一 P52-P56'
  },
  // ===== 化学 - 化学平衡 =====
  {
    id: 'chem_equil_001',
    metadata: {
      subject: '化学', grade: '高二', publisher: '人教版',
      chapter: '第二章 化学反应速率与平衡', section: '2.2 化学平衡',
      knowledgePoint: '化学平衡状态判断与移动',
      examRequirement: '掌握', difficulty: '较难'
    },
    content: `化学平衡状态特征口诀："逆等动定变"

逆 — 可逆反应
等 — v正 = v逆 ≠ 0
动 — 动态平衡（反应未停止）
定 — 各组分浓度/百分含量保持不变
变 — 条件改变则平衡移动

勒夏特列原理速查表：
┌─────────────┬──────────────────┬──────────────┐
│ 改变条件     │ 平衡移动方向       │ 各量变化     │
├─────────────┼──────────────────┼──────────────┤
│ ↑反应物浓度  │ 正向移动          │ 生成物↑      │
│ ↓生成物浓度  │ 正向移动          │ 反应物↓      │
│ ↑温度       │ 吸热方向          │ ΔH符号决定   │
│ ↑压强(气)   │ 分子数减少方向     │ 同向变化     │
│ 加催化剂     │ 不移动            │ 速率↑        │
└─────────────┴──────────────────┴──────────────┘

等效平衡判断：恒温恒容——完全等同；恒温恒压——比例相同`,
    pageRef: '选择性必修一 P30-P35'
  },
  // ===== 生物 - 遗传 =====
  {
    id: 'bio_genetics_001',
    metadata: {
      subject: '生物', grade: '高一', publisher: '人教版',
      chapter: '第一章 遗传因子的发现', section: '1.1 孟德尔的豌豆杂交实验',
      knowledgePoint: '基因分离定律与自由组合定律',
      examRequirement: '运用', difficulty: '核心'
    },
    content: `【孟德尔两大遗传定律】

★ 定律一：分离定律
内容：等位基因随同源染色体分开而分离
实质：F₁形成配子时，等位基因分离
比例：F₂表型比 3:1，基因型比 1:2:1
验证：测交法（F₁×隐性纯合子 → 1:1）

★ 定律二：自由组合定律
内容：非同源染色体上的非等位基因自由组合
条件：两对及以上的独立遗传性状
F₂比例：9:3:3:1（双显:一隐一显:一显一隐:双隐）

解题方法：
① 拆分法：将多对基因拆成单对分别计算，再用乘法原理
② 棋盘法：适合两对基因的简单情况
③ 特殊比例变形（如 9:7, 15:1 等）的识别`,
    pageRef: '必修二 P8-P15'
  },
  // ===== 语文 - 古诗鉴赏 =====
  {
    id: 'chinese_poetry_001',
    metadata: {
      subject: '语文', grade: '高一~高三', publisher: '人教版',
      chapter: '古代诗歌散文欣赏', section: '诗歌意象与情感',
      knowledgePoint: '常见意象寓意及答题模板',
      examRequirement: '理解', difficulty: '中等'
    },
    content: `【高考古诗高频意象速查】

🌙 月亮 → 思乡怀亲、离愁别绪
🌿 柳树 → 送别留恋（"折柳"典故）
🕊️ 鸿雁/锦书 → 书信、思念
🌸 菊花 → 隐逸高洁（陶渊明意象）
🦉 杜鹃/子规 → 哀怨悲苦（望帝化鹃传说）
☀️ 夕阳 → 衰老、惜时、惆怅
💧 流水/江水 → 时光流逝、愁绪绵绵
🍂 落叶/秋风 → 凋零、失意、悲秋
🎵 羌笛/胡笳 → 边塞思乡、征人愁苦

【六步答题模板】
① 描绘了什么画面（景）
② 用了什么手法（法：修辞/表现手法/抒情方式）
③ 抒发了什么情感（情：具体到词语）
④ 结合诗句分析（引+析）
⑤ 结构上有什么作用（承上启下/铺垫/照应）
⑥ 总结主旨/思想感情`,
    pageRef: '古代诗歌散文欣赏 P5-P18'
  },
  // ===== 英语 - 长难句 =====
  {
    id: 'eng_sentence_001',
    metadata: {
      subject: '英语', grade: '高一~高三', publisher: '人教版',
      chapter: '语法专题', section: '长难句分析与从句',
      knowledgePoint: '三大从句识别与拆解',
      examRequirement: '掌握', difficulty: '中等'
    },
    content: `【英语长难句三步分析法】

━━━ Step 1: 找主干 ━━━
谓语动词是灵魂！先找动词 → 再找主语和宾语
注意：-ing/-ed/to do 可能是修饰成分而非谓语

━━━ Step 2: 剥修饰 ━━━
三种主要修饰结构：
• 从句：that/which/who/where/when/how 引导
• 介词短语：in/on/at/of/with/by...
• 非谓语：doing(主动)/done(被动)/to do(目的)

━━━ Step 3: 还原翻译 ━━━
按中文习惯调整语序：先状后谓，先主后从

━━━ 从句速查表 ━━━
类型         引导词              功能位置
─────────────────────────────────────────
名词性从句   what/that/if/whether 主/宾/表/同位
定语从句     which/that/who/as   修饰名词后
状语从句     when/because/if/though  修饰动词/句子`,
    pageRef: '语法专项 P42-P50'
  },
  // ===== 通技 - 结构稳定性 =====
  {
    id: 'tech_structure_001',
    metadata: {
      subject: '通用技术', grade: '高中', publisher: '苏教版',
      chapter: '第二章 结构与设计', section: '2.2 结构的稳定性',
      knowledgePoint: '影响结构稳定性的因素及应用',
      examRequirement: '掌握', difficulty: '基础'
    },
    content: `【结构稳定性三要素】

1️⃣ 重心位置
• 重心越低越稳定
• 必须落在支撑面范围内
• 例：不倒翁（极低重心 + 大底座）

2️⃣ 支撑面大小
• 支撑面 = 支撑点围成的区域（非接触面积！）
• 底面积越大越稳定
• 例：金字塔底大顶小

3️⃣ 结构形状
• 三角形最稳定（刚性结构，边长确定形状唯一）
• 四边形不稳定（可变形为平行四边形）
• 例：自行车架、塔吊均采用三角形桁架

⬆️ 提高稳定性的实用方法：
降低重心 + 增大支撑面 + 采用三角形结构`,
    pageRef: '技术与设计2 P25-P30'
  }
]

class RAGService {
  private config: RAGConfig = {
    mode: 'hybrid',
    defaultTopK: 3,
    similarityThreshold: 0.25,
    autoLoadTextbooks: true
  }
  private initialized = false

  /**
   * 初始化 RAG 系统
   * 自动加载 Embedding 引擎 + 向量数据库 + 教材数据
   */
  async init(config?: Partial<RAGConfig>): Promise<void> {
    if (config) this.config = { ...this.config, ...config }

    try {
      // 1. 初始化 Embedding 服务
      console.log('[RAG] 初始化 Embedding 引擎...')
      await embeddingService.init({ mode: 'tfidf' })  // 先用 TF-IDF（轻量）

      // 2. 初始化向量数据库
      console.log('[RAG] 初始化向量数据库...')
      await vectorStore.init()

      // 3. 加载教材数据
      if (this.config.autoLoadTextbooks && vectorStore.size === 0) {
        console.log('[RAG] 加载内置教材数据...')
        await this.loadBuiltinTextbooks()
      }

      this.initialized = true
      console.log(`[RAG] 初始化完成 | 模式=${this.config.mode} | 数据=${vectorStore.size}条`)

    } catch (error) {
      console.warn('[RAG] 初始化失败，回退到关键词模式:', error)
      this.config.mode = 'keyword'
      this.initialized = true
    }
  }

  /**
   * 加载内置模拟教材数据到向量库
   */
  private async loadBuiltinTextbooks(): Promise<void> {
    try {
      const ids = await vectorStore.addBatch(MOCK_KNOWLEDGE_BASE)
      console.log(`[RAG] 已加载 ${ids.length} 条教材知识`)
    } catch (error) {
      console.warn('[RAG] 教材数据向量化失败:', error)
    }
  }

  /**
   * 从 PDF 文件导入教材
   */
  async importPdf(file: File, meta?: { subject?: string; title?: string }): Promise<number> {
    await pdfParser.initPdfjs()
    const result = await pdfParser.parse(file, meta)
    const ids = await vectorStore.addBatch(result.chunks)
    console.log(`[RAG] 导入PDF "${file.name}"，新增 ${ids.length} 条知识`)
    return ids.length
  }

  /**
   * 核心检索接口
   * @param query 学生的问题
   * @param topK 返回条数
   * @returns 上下文文本 + 来源引用列表
   */
  async retrieve(query: string, topK?: number): Promise<{
    context: string
    sources: SourceRef[]
    method: string  // 使用了哪种检索方式
  }> {
    if (!this.initialized) await this.init()
    const k = topK || this.config.defaultTopK!

    try {
      switch (this.config.mode) {
        case 'vector':
          return await this.vectorSearch(query, k)
        case 'keyword':
          return this.keywordSearch(query, k)
        case 'hybrid':
          return await this.hybridSearch(query, k)
        case 'mock':
        default:
          return this.mockSearch(query, k)
      }
    } catch (error) {
      console.warn('[RAG] 检索失败，回退到 mock:', error)
      return this.mockSearch(query, k)
    }
  }

  // ========== Layer 1: 向量语义搜索 ==========

  private async vectorSearch(query: string, topK: number): Promise<{
    context: string; sources: SourceRef[]; method: string
  }> {
    // 先重建可能缺失的向量
    await vectorStore.rebuildVectors()

    const results = await vectorStore.search(query, topK)
    return this.formatResults(results, 'vector')
  }

  // ========== Layer 2: 关键词匹配 ==========

  private keywordSearch(query: string, topK: number): {
    context: string; sources: SourceRef[]; method: string
  } {
    const keywords = this.extractKeywords(query.toLowerCase())
    const allChunks = vectorStore.getAll().map(r => r.chunk)

    if (allChunks.length === 0) {
      return this.mockKeywordSearch(query, topK)
    }

    const scored = allChunks.map(chunk => ({
      chunk,
      score: this.calculateKeywordScore(keywords, chunk)
    }))

    const topChunks = scored
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map(s => s.chunk)

    return this.formatChunks(topChunks.map((c, i) => ({
      record: { id: c.id, chunk: c, vector: [], createdAt: 0 },
      score: scored.find(sc => sc.chunk.id === c.id)?.score || 0,
      rank: i + 1
    })), 'keyword')
  }

  private mockKeywordSearch(query: string, topK: number): {
    context: string; sources: SourceRef[]; method: string
  } {
    const keywords = this.extractKeywords(query.toLowerCase())
    const scored = MOCK_KNOWLEDGE_BASE.map(chunk => ({
      chunk,
      score: this.calculateKeywordScore(keywords, chunk)
    }))
    const topChunks = scored
      .filter(s => s.score > 0).sort((a, b) => b.score - a.score).slice(0, topK).map(s => s.chunk)

    return this.formatChunks(topChunks.map((c, i) => ({
      record: { id: c.id, chunk: c, vector: [], createdAt: 0 },
      score: scored.find(sc => sc.chunk.id === c.id)?.score || 0,
      rank: i + 1
    })), 'keyword-mock')
  }

  // ========== Layer 3: 混合搜索（向量+关键词加权）==========

  private async hybridSearch(query: string, topK: number): Promise<{
    context: string; sources: SourceRef[]; method: string
  }> {
    await vectorStore.rebuildVectors()

    // 并行执行两种搜索
    const [vectorResults, keywordScoreMap] = await Promise.all([
      vectorStore.search(query, topK * 2),  // 多取一些用于融合
      this.getKeywordScores(query)
    ])

    // 融合打分：向量 60% + 关键词 40%
    const fused = new Map<string, { record: SearchResult['record']; combinedScore: number }>()

    for (const vr of vectorResults) {
      const kwScore = keywordScoreMap.get(vr.record.id) || 0
      const normalizedKw = Math.min(kwScore / 10, 1)  // 归一化到 0-1
      const combined = vr.score * 0.6 + normalizedKw * 0.4
      fused.set(vr.record.id, { record: vr.record, combinedScore: combined })
    }

    // 排序并截取 topK
    const sorted = [...fused.values()]
      .sort((a, b) => b.combinedScore - a.combinedScore)
      .slice(0, topK)

    const results: SearchResult[] = sorted.map((item, i) => ({
      record: item.record,
      score: item.combinedScore,
      rank: i + 1
    }))

    return this.formatResults(results, 'hybrid')
  }

  private async getKeywordScores(query: string): Promise<Map<string, number>> {
    const keywords = this.extractKeywords(query.toLowerCase())
    const map = new Map<string, number>()

    for (const record of vectorStore.getAll()) {
      map.set(record.id, this.calculateKeywordScore(keywords, record.chunk))
    }

    return map
  }

  // ========== Mock 兜底 ==========

  private mockSearch(_query: string, topK: number): {
    context: string; sources: SourceRef[]; method: string
  } {
    // 随机返回几条作为兜底
    const shuffled = [...MOCK_KNOWLEDGE_BASE].sort(() => Math.random() - 0.5)
    const selected = shuffled.slice(0, topK)

    return this.formatChunks(selected.map((c, i) => ({
      record: { id: c.id, chunk: c, vector: [], createdAt: 0 },
      score: 0.75,
      rank: i + 1
    })), 'mock')
  }

  // ========== 结果格式化 ==========

  private formatResults(results: SearchResult[], method: string): {
    context: string; sources: SourceRef[]; method: string
  } {
    let context = ''
    const sources: SourceRef[] = []

    for (const r of results) {
      const chunk = r.record.chunk
      context += `【${chunk.metadata.subject} · ${chunk.metadata.knowledgePoint}】\n`
      context += `${chunk.content}\n\n`

      sources.push({
        id: chunk.id,
        title: `${chunk.metadata.publisher}${chunk.metadata.chapter}`,
        shortRef: `${chunk.metadata.subject}·${chunk.pageRef.split(' ')[0]}`,
        fullRef: `${chunk.metadata.publisher} ${chunk.metadata.chapter} (${chunk.pageRef})`,
        excerpt: chunk.content.substring(0, 120) + '...',
        relevance: Math.round(r.score * 100) / 100
      })
    }

    return { context, sources, method }
  }

  private formatChunks(results: SearchResult[], method: string): {
    context: string; sources: SourceRef[]; method: string
  } {
    return this.formatResults(results, method)
  }

  // ========== 工具方法 ==========

  private extractKeywords(text: string): string[] {
    const stopWords = ['的', '了', '是', '我', '你', '他', '她', '它', '这', '那',
      '什么', '怎么', '如何', '为什么', '哪', '吗', '呢', '啊', '吧', '嘛',
      '可以', '能', '会', '要', '在', '有', '和', '或', '但', '而', '也']

    return text
      .replace(/[？?！!，,。.；;：:\s]+/g, ' ')
      .split(' ')
      .filter(w => w.length > 1 && !stopWords.includes(w))
  }

  private calculateKeywordScore(keywords: string[], chunk: KnowledgeChunk): number {
    let score = 0
    const text = (
      chunk.content + ' ' +
      chunk.metadata.knowledgePoint + ' ' +
      (chunk.metadata.chapter || '') + ' ' +
      (chunk.metadata.section || '') +
      (chunk.metadata.tags?.join(' ') || '')
    ).toLowerCase()

    for (const kw of keywords) {
      if (text.includes(kw)) {
        score++
        if (chunk.metadata.knowledgePoint.toLowerCase().includes(kw)) score += 3
        if ((chunk.metadata.tags || []).some(t => t.includes(kw))) score += 2
      }
    }
    return score
  }

  // ========== 公共 API ==========

  /** 获取统计信息 */
  getStats(): {
    mode: string
    totalChunks: number
    subjects: string[]
    initialized: boolean
    embeddingStatus: ReturnType<typeof embeddingService.getStatus>
  } {
    return {
      mode: this.config.mode,
      totalChunks: vectorStore.size || MOCK_KNOWLEDGE_BASE.length,
      subjects: [
        ...new Set([
          ...vectorStore.getAll().map(r => r.chunk.metadata.subject),
          ...MOCK_KNOWLEDGE_BASE.map(c => c.metadata.subject)
        ])
      ],
      initialized: this.initialized,
      embeddingStatus: embeddingService.getStatus()
    }
  }

  /** 切换检索模式 */
  setMode(mode: RAGConfig['mode']) {
    this.config.mode = mode
    console.log(`[RAG] 切换模式 → ${mode}`)
  }
}

// 导出全局单例
export const ragService = new RAGService()
