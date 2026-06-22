/**
 * 向量数据库 (Vector Store)
 *
 * 基于 Embedding 向量的语义检索引擎
 * 支持操作：
 * - add(chunk, vector) → 添加知识块及其向量
 * - search(queryVec, topK) → 余弦相似度搜索
 * - delete(id) → 删除指定知识块
 * - save() / load() → 持久化到 localStorage
 *
 * 架构：
 * 浏览器端 → EmbeddingService → 向量 → VectorStore(内存+localStorage) → 相似度排序
 */

import { embeddingService } from './embedding'
import type { KnowledgeChunk, SourceRef } from './knowledge-base'

/** 存储的向量记录 */
export interface VectorRecord {
  id: string
  vector: number[]
  chunk: KnowledgeChunk
  createdAt: number
}

/** 搜索结果 */
export interface SearchResult {
  record: VectorRecord
  score: number        // 余弦相似度 0~1
  rank: number         // 排名
}

/** VectorStore 配置 */
export interface VectorStoreConfig {
  /** 最大存储条数 */
  maxRecords?: number    // 默认 1000
  /** 是否自动持久化 */
  autoSave?: boolean     // 默认 true
  /** 存储键名 */
  storageKey?: string    // 默认 'edustar_vectors'
}

class VectorStore {
  private records: VectorRecord[] = []
  private config: Required<VectorStoreConfig> = {
    maxRecords: 1000,
    autoSave: true,
    storageKey: 'edustar_vectors'
  }
  private isInitialized = false

  /**
   * 初始化向量数据库
   */
  async init(config?: Partial<VectorStoreConfig>): Promise<void> {
    if (config) this.config = { ...this.config, ...config }

    // 从 localStorage 加载已有数据
    this.loadFromStorage()

    // 确保嵌入服务就绪
    if (!embeddingService.getStatus().initialized) {
      await embeddingService.init()
    }

    this.isInitialized = true
    console.log(`[VectorStore] 已初始化，当前 ${this.records.length} 条记录`)
  }

  /**
   * 添加单个知识块（自动生成向量）
   */
  async add(chunk: KnowledgeChunk): Promise<string> {
    const vector = await embeddingService.embed(chunk.content)
    return this.addWithVector(chunk, vector)
  }

  /**
   * 添加带预计算向量的知识块
   */
  addWithVector(chunk: KnowledgeChunk, vector: number[]): string {
    const record: VectorRecord = {
      id: chunk.id || `vec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      vector,
      chunk,
      createdAt: Date.now()
    }

    this.records.push(record)

    // 容量限制：淘汰最旧的
    if (this.records.length > this.config.maxRecords) {
      this.records.sort((a, b) => a.createdAt - b.createdAt)
      this.records = this.records.slice(-this.config.maxRecords)
    }

    if (this.config.autoSave) this.saveToStorage()

    return record.id
  }

  /**
   * 批量添加
   */
  async addBatch(chunks: KnowledgeChunk[]): Promise<string[]> {
    const ids: string[] = []

    // 批量生成向量
    const vectors = await embeddingService.embedBatch(chunks.map(c => c.content))

    for (let i = 0; i < chunks.length; i++) {
      ids.push(this.addWithVector(chunks[i], vectors[i]))
    }

    return ids
  }

  /**
   * 语义搜索
   * @param queryText 查询文本
   * @param topK 返回最相似的 K 条结果
   */
  async search(queryText: string, topK: number = 5): Promise<SearchResult[]> {
    if (!this.isInitialized) await this.init()
    if (this.records.length === 0) return []

    // 1. 将查询文本转为向量
    const queryVec = await embeddingService.embed(queryText)

    // 2. 计算与所有记录的余弦相似度
    const scored = this.records
      .map(record => ({
        record,
        score: embeddingService.cosineSimilarity(queryVec, record.vector)
      }))
      .filter(s => s.score > 0.3)  // 相似度阈值过滤
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)

    // 3. 添加排名
    return scored.map((s, i) => ({ ...s, rank: i + 1 }))
  }

  /**
   * 使用预计算的查询向量搜索（避免重复 embed）
   */
  searchByVector(queryVector: number[], topK: number = 5): SearchResult[] {
    if (this.records.length === 0) return []

    const scored = this.records
      .map(record => ({
        record,
        score: embeddingService.cosineSimilarity(queryVector, record.vector)
      }))
      .filter(s => s.score > 0.3)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)

    return scored.map((s, i) => ({ ...s, rank: i + 1 }))
  }

  /**
   * 删除记录
   */
  delete(id: string): boolean {
    const before = this.records.length
    this.records = this.records.filter(r => r.id !== id)
    const deleted = this.records.length < before
    if (deleted && this.config.autoSave) this.saveToStorage()
    return deleted
  }

  /**
   * 清空所有记录
   */
  clear(): void {
    this.records = []
    if (this.config.autoSave) this.saveToStorage()
  }

  /** 获取记录数 */
  get size(): number {
    return this.records.length
  }

  /** 获取所有记录 */
  getAll(): VectorRecord[] {
    return [...this.records]
  }

  /**
   * 将搜索结果转换为 SourceRef 格式（供对话页展示）
   */
  static resultsToSources(results: SearchResult[]): SourceRef[] {
    return results.map(r => ({
      id: r.record.chunk.id,
      title: `${r.record.chunk.metadata.publisher}${r.record.chunk.metadata.chapter}`,
      shortRef: `${r.record.chunk.metadata.subject}·${r.record.chunk.metadata.pageRef.split(' ')[0]}`,
      fullRef: `${r.record.chunk.metadata.publisher} ${r.record.chunk.metadata.chapter} (${r.record.chunk.metadata.pageRef})`,
      excerpt: r.record.chunk.content.substring(0, 120) + '...',
      relevance: Math.round(r.score * 100) / 100
    }))
  }

  // ========== 持久化 ==========

  private saveToStorage(): void {
    try {
      // 只保存元数据和 chunk 内容，不保存完整向量（太大）
      const saveData = this.records.map(r => ({
        id: r.id,
        chunk: r.chunk,
        createdAt: r.createdAt
        // 向量在加载时需要重新计算（或使用压缩格式）
      }))
      localStorage.setItem(this.config.storageKey, JSON.stringify(saveData))
    } catch (e) {
      console.warn('[VectorStore] 持久化失败:', e)
    }
  }

  private loadFromStorage(): void {
    try {
      const data = localStorage.getItem(this.config.storageKey)
      if (data) {
        const saved = JSON.parse(data) as Array<{ id: string; chunk: KnowledgeChunk; createdAt: number }>
        // 加载时标记向量待重建
        this.records = saved.map(s => ({
          ...s,
          vector: []  // 向量为空，首次搜索时懒加载重建
        }))
        console.log(`[VectorStore] 从本地恢复 ${this.records.length} 条记录`)
      }
    } catch {
      // 首次使用
    }
  }

  /**
   * 重建缺失的向量（懒加载后调用）
   */
  async rebuildVectors(): Promise<void> {
    const needsRebuild = this.records.filter(r => r.vector.length === 0)
    if (needsRebuild.length === 0) return

    console.log(`[VectorStore] 重建 ${needsRebuild.length} 个向量...`)

    for (const record of needsRebuild) {
      try {
        record.vector = await embeddingService.embed(record.chunk.content)
      } catch {
        // 使用零向量占位
        record.vector = new Array(embeddingService.getStatus().dimension || 384).fill(0)
      }
    }

    console.log('[VectorStore] 向量重建完成')
  }

  /** 获取统计信息 */
  getStats() {
    const subjects = new Set(this.records.map(r => r.chunk.metadata.subject))
    return {
      totalRecords: this.records.length,
      subjects: [...subjects],
      hasUnbuiltVectors: this.records.some(r => r.vector.length === 0),
      config: this.config
    }
  }
}

/** 全局单例 */
export const vectorStore = new VectorStore()
