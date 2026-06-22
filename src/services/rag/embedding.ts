/**
 * Embedding 向量嵌入服务
 *
 * 支持多种 Embedding 模型：
 * 1. 本地模型：使用 Transformers.js 在浏览器端运行 bge-small-zh（~22MB）
 * 2. 云端 API：调用 OpenAI / DeepSeek / 其他支持 embedding 的 API
 * 3. TF-IDF 降级方案：当模型不可用时使用词频-逆文档频率作为 fallback
 *
 * 输出：文本 → 浮点数向量 (dim: 384 / 768 / 1024)
 */

export interface EmbeddingConfig {
  /** 模式：local(浏览器本地) / cloud(API) / tfidf(降级) */
  mode: 'local' | 'cloud' | 'tfidf'
  /** 云端 API 配置 */
  cloudEndpoint?: string
  cloudModel?: string    // 如 text-embedding-ada-002, bge-large-zh-v1.5
  apiKey?: string
  /** 向量维度 */
  dimension?: number      // 默认 384 (bge-small-zh)
}

/** 嵌入结果 */
export interface EmbeddingResult {
  vector: number[]       // 向量
  text: string           // 原始文本
  dimension: number      // 维度
  model: string          // 使用的模型名
}

class EmbeddingService {
  private config: EmbeddingConfig = { mode: 'tfidf', dimension: 384 }
  private pipeline: any = null        // Transformers.js pipeline
  private tfidfVocab: Map<string, number> = new Map()
  private tfidfIdf: Map<string, number> = new Map()
  private initialized = false

  /**
   * 初始化 Embedding 引擎
   */
  async init(config?: Partial<EmbeddingConfig>): Promise<void> {
    if (config) this.config = { ...this.config, ...config }

    try {
      if (this.config.mode === 'local') {
        // 动态加载 Transformers.js
        const { pipeline } = await import('@xenova/transformers')
        console.log('[Embedding] 正在加载本地模型...')
        this.pipeline = await pipeline(
          'feature-extraction',
          'Xenova/bge-small-zh-v1.5',   // 22MB, 384维，中文效果好
          { quantized: true }            // 使用量化版本减小体积
        )
        console.log('[Embedding] 本地模型加载完成: bge-small-zh-v1.5')
        this.initialized = true

      } else if (this.config.mode === 'cloud') {
        // 验证云端配置
        if (!this.config.cloudEndpoint || !this.config.apiKey) {
          throw new Error('云端模式需要配置 endpoint 和 apiKey')
        }
        console.log(`[Embedding] 云端模式已配置: ${this.config.cloudModel || 'default'}`)
        this.initialized = true

      } else {
        // TF-IDF 模式：构建词汇表
        this.buildTfidfVocab()
        console.log('[Embedding] TF-IDF 降级模式已就绪')
        this.initialized = true
      }
    } catch (error) {
      console.warn('[Embedding] 初始化失败，回退到 TF-IDF:', error)
      this.config.mode = 'tfidf'
      this.buildTfidfVocab()
      this.initialized = true
    }
  }

  /**
   * 将单条文本转换为向量
   */
  async embed(text: string): Promise<number[]> {
    if (!this.initialized) await this.init()

    const cleanText = text.replace(/\s+/g, ' ').trim()
    if (!cleanText) return new Array(this.config.dimension || 384).fill(0)

    switch (this.config.mode) {
      case 'local':
        return await this.embedLocal(cleanText)
      case 'cloud':
        return await this.embedCloud(cleanText)
      case 'tfidf':
      default:
        return this.embedTfidf(cleanText)
    }
  }

  /**
   * 批量嵌入
   */
  async embedBatch(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map(t => this.embed(t)))
  }

  // ========== 本地模型 (Transformers.js / ONNX Runtime) ==========

  private async embedLocal(text: string): Promise<number[]> {
    if (!this.pipeline) throw new Error('本地模型未初始化')

    const output = await this.pipeline(text, { pooling: 'mean', normalize: true })
    // 输出格式: { data: Float32Array }
    const vec = Array.from(output.data) as number[]
    return this.normalize(vec)
  }

  // ========== 云端 API ==========

  private async embedCloud(text: string): Promise<number[]> {
    const response = await fetch(this.config.cloudEndpoint!, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`
      },
      body: JSON.stringify({
        model: this.config.cloudModel || 'bge-large-zh-v1.5',
        input: text
      })
    })

    if (!response.ok) throw new Error(`Embedding API 错误: ${response.status}`)

    const data = await response.json()
    // OpenAI 格式: data[0].embedding
    // 其他格式可能不同
    const vec = data.data?.[0]?.embedding || data.embedding || data.vector || []
    return this.normalize(vec)
  }

  // ========== TF-IDF 降级方案 ==========

  /**
   * 构建 TF-IDF 词汇表（基于常见中文教育词汇）
   */
  private buildTfidfVocab(): void {
    // 教育领域高频词汇（用于降级模式的向量化）
    const eduTerms = [
      // 数学
      '函数', '导数', '极限', '积分', '微分', '向量', '矩阵', '概率', '统计',
      '排列', '组合', '三角函数', '对数', '指数', '不等式', '方程', '数列',
      '立体几何', '解析几何', '圆锥曲线', '椭圆', '双曲线', '抛物线',
      // 物理
      '力学', '运动学', '牛顿定律', '能量', '动量', '守恒', '电场', '磁场',
      '电磁感应', '电路', '欧姆定律', '光学', '波动', '原子物理', '热学',
      // 化学
      '化学反应', '氧化还原', '离子', '摩尔', '化学平衡', '有机化学',
      '烃类', '官能团', '聚合反应', '电解质', '溶液', '元素周期表',
      // 语文
      '文言文', '古诗', '阅读理解', '作文', '修辞手法', '意象', '主旨',
      '论证方法', '说明文', '记叙文', '议论文', '散文', '小说',
      // 英语
      '语法', '时态', '从句', '虚拟语气', '非谓语动词', '完形填空',
      '阅读理解', '书面表达', '词汇', '翻译', '长难句',
      // 通用
      '定义', '定理', '公式', '证明', '计算', '分析', '比较', '总结',
      '应用', '判断', '推理', '归纳', '演绎', '类比', '抽象', '具体'
    ]

    eduTerms.forEach((term, i) => {
      this.tfidfVocab.set(term, i)
      // IDF: log(N/df)，这里简化为固定值
      this.tfidfIdf.set(term, Math.log(eduTerms.length / (i + 1)))
    })
  }

  private embedTfidf(text: string): number[] {
    const dim = this.config.dimension || 384
    const vec = new Array(dim).fill(0)

    // 计算 TF
    const tokens = this.tokenize(text)
    const tfMap = new Map<string, number>()
    for (const token of tokens) {
      tfMap.set(token, (tfMap.get(token) || 0) + 1)
    }

    // TF-IDF 加权 → 映射到向量空间
    let idx = 0
    for (const [token, tf] of tfMap.entries()) {
      if (this.tfidfIdf.has(token)) {
        const idf = this.tfidfIdf.get(token)!
        const value = tf * idf
        // 使用哈希映射到固定维度
        const hashIdx = this.hashString(token) % dim
        vec[hashIdx] += value
        idx++
      }
    }

    // 对未命中的 token 也做简单哈希分布
    for (const token of tokens) {
      if (!this.tfidfIdf.has(token)) {
        const hashIdx = this.hashString(token) % dim
        vec[hashIdx] += 0.1
      }
    }

    return this.normalize(vec)
  }

  /** 简单分词（按字符和常见词语） */
  private tokenize(text: string): string[] {
    const tokens: string[] = []
    // 先匹配已知词汇
    for (const term of this.tfidfVocab.keys()) {
      if (text.includes(term)) {
        tokens.push(term)
      }
    }
    // 补充单字
    for (const char of text) {
      if (/[\u4e00-\u9fa5]/.test(char)) {
        tokens.push(char)
      }
    }
    return tokens
  }

  /** 字符串哈希 */
  private hashString(str: string): number {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i)
      hash |= 0
    }
    return Math.abs(hash)
  }

  // ========== 工具方法 ==========

  /** L2 归一化 */
  private normalize(vec: number[]): number[] {
    const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0))
    if (norm === 0) return vec
    return vec.map(v => v / norm)
  }

  /**
   * 计算余弦相似度
   */
  static cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) throw new Error('向量维度不匹配')

    let dotProduct = 0
    let normA = 0
    let normB = 0

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i]
      normA += a[i] * a[i]
      normB += b[i] * b[i]
    }

    const denominator = Math.sqrt(normA) * Math.sqrt(normB)
    return denominator === 0 ? 0 : dotProduct / denominator
  }

  /** 获取当前状态信息 */
  getStatus() {
    return {
      mode: this.config.mode,
      dimension: this.config.dimension,
      initialized: this.initialized,
      vocabSize: this.tfidfVocab.size,
      hasLocalPipeline: !!this.pipeline
    }
  }
}

/** 全局单例 */
export const embeddingService = new EmbeddingService()
