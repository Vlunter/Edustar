/**
 * RAG 知识库模块统一导出
 *
 * 模块架构：
 * embedding.ts  → 文本向量化（TF-IDF / Local / Cloud）
 * pdf-parser.ts → 教材 PDF 解析与分块
 * vector-store.ts → 向量存储与相似度检索
 * knowledge-base.ts → RAG 检索服务（四层策略）
 */

// 核心服务
export { ragService, type KnowledgeChunk, type RAGConfig } from './knowledge-base'
export { embeddingService } from './embedding'
export { vectorStore, type VectorRecord, type SearchResult } from './vector-store'
export { pdfParser, type ParsedDocument, type PdfParseConfig } from './pdf-parser'

// 类型导出
export type { EmbeddingConfig } from './embedding'
export type { VectorStoreConfig } from './vector-store'
