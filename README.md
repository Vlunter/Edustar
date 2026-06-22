# 启智·星图 Edu-Star

> 高考复读 AI 教育助手 - 移动端全栈开发指南

![Vue 3](https://img.shields.io/badge/Vue-3.4-4FC08D?style=flat&logo=vue.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat&logo=typescript)
![Capacitor](https://img.shields.io/badge/Capacitor-6.x-119EFF?logo=capacitor)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?logo=vite)

## 目录

- [项目概述](#项目概述)
- [技术栈](#技术栈)
- [项目架构](#项目架构)
- [核心模块详解](#核心模块详解)
- [快速开始](#快速开始)
- [开发环境搭建](#开发环境搭建)
- [打包流程](#打包流程)
- [常见问题解决](#常见问题解决)
- [版本兼容性说明](#版本兼容性说明)

---

## 项目概述

**启智·星图** 是一款面向高考复读学生的 AI 智能教育应用，集成以下核心功能：

| 功能 | 描述 |
|------|------|
| **AI 对话教学** | 多模型支持（DeepSeek/Qwen/GPT/Claude/Ollama），流式响应，六种教学模式 |
| **OCR 错题拍照** | Tesseract.js 文字识别，结构化题目解析 |
| **RAG 知识库** | 向量数据库 + Embedding，教材 PDF 向量化检索 |
| **学情周报** | 学习数据分析、心理评估、家长建议生成 |
| **离线支持** | 网络状态检测、自动降级策略 |

### 应用截图

```
┌─────────────────────────────┐
│  🏠 首页    📷 拍题   💬 对话 │
│         📊 周报   👤 我的     │
├─────────────────────────────┤
│                             │
│      启智·星图              │
│                             │
│  ┌───────────────────┐     │
│  │  选择学科开始学习   │     │
│  ├───────────────────┤     │
│  │ 📐 数学  📖 语文   │     │
│  │ 🔬 物理  🧪 化学   │     │
│  │ 🌍 英语  📜 历史   │     │
│  └───────────────────┘     │
│                             │
│  今日学习: 45分钟           │
│  本周错题: 12道            │
└─────────────────────────────┘
```

---

## 技术栈

### 前端框架

```
┌─────────────────────────────────────────────────┐
│                   前端技术栈                      │
├─────────────────────────────────────────────────┤
│                                                  │
│  Vue 3.4 + TypeScript 5.3                       │
│       ↓                                         │
│  Vite 5.4 (构建工具)                            │
│       ↓                                         │
│  Vue Router 4.3 (路由)                          │
│  Pinia 2.1 (状态管理)                           │
│  Sass (样式预处理)                               │
│                                                  │
└─────────────────────────────────────────────────┘
```

### AI & 核心服务

```
┌─────────────────────────────────────────────────┐
│                AI 与核心服务层                     │
├─────────────────────────────────────────────────┤
│                                                  │
│  AI 客户端层                                      │
│  ├── 多模型适配器 (DeepSeek/Qwen/GPT/...)        │
│  ├── 流式 SSE 响应处理                           │
│  └── Prompt 工程引擎 (六种教学模式)               │
│                                                  │
│  RAG 知识库层                                     │
│  ├── Embedding 服务 (TF-IDF / Local / Cloud)    │
│  ├── 向量存储 (余弦相似度搜索)                    │
│  ├── PDF 解析器 (章节检测 + 语义分块)             │
│  └── 四层检索策略 (vector → keyword → hybrid → mock)│
│                                                  │
│  OCR 识别层                                       │
│  ├── Tesseract.js 引擎                          │
│  ├── 结构化题目解析                              │
│  └── 相机/相册原生桥接                           │
│                                                  │
│  学情分析层                                       │
│  ├── 周报数据聚合                                │
│  ├── 心理状态评估                                │
│  └── 家长建议生成                                │
│                                                  │
└─────────────────────────────────────────────────┘
```

### 原生能力 (Capacitor)

```
┌─────────────────────────────────────────────────┐
│              Capacitor v6 插件                    │
├─────────────────────────────────────────────────┤
│                                                  │
│  @capacitor/camera        📷 相机拍照            │
│  @capacitor/filesystem    📁 文件系统访问        │
│  @capacitor/haptics       📳 触觉反馈            │
│  @capacitor/network       🌐 网络状态检测        │
│  @capacitor/preferences   ⚙️ 本地偏好设置        │
│  @capacitor/share         📤 分享功能            │
│  @capacitor/splash-screen 🎨 启动屏             │
│  @capacitor/status-bar    📊 状态栏定制          │
│                                                  │
└─────────────────────────────────────────────────┘
```

---

## 项目架构

### 目录结构

```
edustar-app/
├── android/                    # Android 原生项目 (Capacitor 生成)
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── AndroidManifest.xml
│   │   │   ├── java/com/edustar/app/
│   │   │   │   └── MainActivity.java
│   │   │   └── res/             # 资源文件
│   │   ├── build.gradle         # App 模块配置
│   │   └── capacitor.build.gradle
│   ├── build.gradle             # 项目级构建配置
│   ├── settings.gradle          # 模块包含配置
│   ├── variables.gradle         # 版本变量定义
│   ├── gradle.properties        # Gradle 属性
│   └── gradle/wrapper/          # Gradle Wrapper
│
├── ios/                        # iOS 原生项目 (Capacitor 生成)
│
├── src/                        # Vue 3 源代码
│   ├── components/              # 公共组件
│   │   └── TabBar.vue          # 底部导航栏
│   │
│   ├── pages/                  # 页面组件
│   │   ├── index/              # 首页
│   │   ├── chat/               # AI 对话页
│   │   ├── ocr/                # OCR 拍题页
│   │   ├── profile/            # 学情统计页
│   │   ├── report/             # 学情周报页
│   │   └── settings/           # 设置页
│   │
│   ├── services/               # 业务服务层
│   │   ├── ai/                 # AI 客户端
│   │   │   ├── client.ts       # 多模型适配器
│   │   │   └── types.ts        # 类型定义
│   │   │
│   │   ├── rag/                # RAG 知识库
│   │   │   ├── embedding.ts    # 向量嵌入服务
│   │   │   ├── vector-store.ts # 向量存储
│   │   │   ├── knowledge-base.ts # 知识库管理
│   │   │   ├── pdf-parser.ts   # PDF 解析器
│   │   │   └── index.ts        # 统一入口
│   │   │
│   │   ├── ocr/                # OCR 识别
│   │   │   ├── ocr-service.ts  # Tesseract.js 封装
│   │   │   └── index.ts
│   │   │
│   │   ├── report/             # 学情报告
│   │   │   └── weekly-report.ts
│   │   │
│   │   ├── native/             # 原生桥接
│   │   │   ├── index.ts
│   │   │   └── native-bridge.ts
│   │   │
│   │   └── prompt/             # Prompt 工程
│   │       └── builder.ts      # 六种教学模式
│   │
│   ├── stores/                 # Pinia 状态管理
│   │   ├── chat.ts             # 聊天会话状态
│   │   └── user.ts             # 用户配置状态
│   │
│   ├── router/                 # 路由配置
│   │   └── index.ts
│   │
│   ├── utils/                  # 工具函数
│   │   ├── app-init.ts         # 初始化协调器
│   │   ├── error-handler.ts    # 统一错误处理
│   │   └── offline.ts          # 离线模式支持
│   │
│   ├── app.vue                 # 根组件
│   ├── app.ts                  # 应用入口
│   ├── main.ts                 # 主入口
│   ├── app.config.ts           # 全局配置
│   └── app.scss                # 全局样式
│
├── dist/                       # Web 构建产物
│
├── public/                     # 静态资源
│
├── capacitor.config.ts         # Capacitor 配置
├── vite.config.ts              # Vite 配置
├── tsconfig.json               # TypeScript 配置
├── package.json                # 项目依赖
└── README.md                   # 本文档
```

### 数据流架构

```
┌─────────────────────────────────────────────────────────────┐
│                        用户界面层                            │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐          │
│  │  首页   │ │ AI对话  │ │ OCR拍题 │ │ 学情周报 │          │
│  └────┬────┘ └────┬────┘ └────┬────┘ └────┬────┘          │
│       │           │           │           │                │
├───────┼───────────┼───────────┼───────────┼────────────────┤
│       ▼           ▼           ▼           ▼                │
│  ┌─────────────────────────────────────────────┐          │
│  │              Pinia Store (状态管理层)          │          │
│  │  chatStore: sessions, messages, statistics   │          │
│  │  userStore: profile, aiConfig, preferences   │          │
│  └──────────────────────┬──────────────────────┘          │
│                         │                                  │
├─────────────────────────┼──────────────────────────────────┤
│                         ▼                                  │
│  ┌─────────────────────────────────────────────┐          │
│  │              Services (业务服务层)             │          │
│  │                                             │          │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  │          │
│  │  │ AI Client │  │ RAG Engine│  │ OCR Service│  │          │
│  │  │ (多模型)  │  │(向量检索) │  │(Tesseract)│  │          │
│  │  └──────────┘  └──────────┘  └──────────┘  │          │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  │          │
│  │  │PDF Parser│  │ ReportGen │  │NativeBridge│  │          │
│  │  │(教材解析) │  │(周报生成) │  │(Capacitor)│  │          │
│  │  └──────────┘  └──────────┘  └──────────┘  │          │
│  └─────────────────────────────────────────────┘          │
│                         │                                  │
├─────────────────────────┼──────────────────────────────────┤
│                         ▼                                  │
│  ┌─────────────────────────────────────────────┐          │
│  │           Infrastructure (基础设施层)         │          │
│  │                                             │          │
│  │  localStorage ←→ 会话持久化                  │          │
│  │  IndexedDB    ←→ 向量缓存                    │          │
│  │  Capacitor    ←→ 原生能力调用                │          │
│  │  Fetch/SSE    ←→ AI API 通信                │          │
│  └─────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────┘
```

---

## 核心模块详解

### 1. AI 对话系统 (`src/services/ai/`)

#### 多模型适配器

```typescript
// src/services/ai/client.ts
interface AiProvider {
  id: string
  name: string
  endpoint: string
  model: string
  stream: boolean  // 支持流式输出
}

// 内置模型列表
const PROVIDERS: Record<string, AiProvider> = {
  deepseek: {
    id: 'deepseek',
    name: 'DeepSeek',
    endpoint: 'https://api.deepseek.com/v1/chat/completions',
    model: 'deepseek-chat',
    stream: true
  },
  qwen: {
    id: 'qwen',
    name: '通义千问',
    endpoint: 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
    model: 'qwen-turbo',
    stream: true
  },
  // ... 更多模型
}
```

#### 六种教学模式

```typescript
// src/services/prompt/builder.ts
enum TeachingMode {
  INQUIRY = 'inquiry',           // 启发式探究
  KNOWLEDGE_DIM = 'knowledge_dim', // 知识降维
  ERROR_CLINIC = 'error_clinic',  // 错题诊疗
  LEARNING_PLAN = 'learning_plan', // 学习规划
  PBL_GUIDE = 'pbl_guide',        // PBL 引导
  EMOTIONAL_SUPPORT = 'emotional_support' // 情绪护航
}

// 苏格拉底式提问模板
const SocraticPrompts: Record<TeachingMode, string> = {
  inquiry: `你是一位启发式探究导师。遵循苏格拉底教学法：
1. 不直接给答案，而是通过引导性问题帮助学生思考
2. 使用"你觉得...""如果...会怎样""有没有其他可能"等句式
3. 根据学生回答逐步深入`,
  
  error_clinic: `你是一位错题诊疗师。分析学生的错误：
1. 识别错误类型：概念混淆 / 计算失误 / 方法不当 / 审题不清
2. 追根溯源：找出导致错误的根本知识点缺陷
3. 开具"处方"：提供针对性练习和变式训练`,
  
  // ... 其他模式
}
```

#### 流式响应处理

```typescript
async function* streamChat(
  messages: Message[],
  provider: AiProvider
): AsyncGenerator<string> {
  const response = await fetch(provider.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders },
    body: JSON.stringify({
      model: provider.model,
      messages: formatMessages(messages),
      stream: true  // 启用流式
    })
  })

  const reader = response.body!.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    
    const chunk = decoder.decode(value, { stream: true })
    // 解析 SSE 格式: data: {"content": "..."}
    yield parseSSEChunk(chunk)
  }
}
```

---

### 2. RAG 知识库 (`src/services/rag/`)

#### 架构设计

```
用户提问
    ↓
┌─────────────────────────────────────┐
│         RAG 检索流程                 │
│                                     │
│  ① Query Embedding (向量化查询)      │
│         ↓                           │
│  ② 四层检索策略 (按优先级降级)       │
│     ├─ Layer 1: Vector Search       │ ← 最精准
│     ├─ Layer 2: Keyword Match       │
│     ├─ Layer 3: Hybrid (混合)       │
│     └─ Layer 4: Mock Fallback       │ ← 兜底
│         ↓                           │
│  ③ Context Assembly (上下文组装)     │
│         ↓                           │
│  ④ Augmented Prompt (增强提示词)     │
└─────────────────────────────────────┘
    ↓
AI 模型生成回答 (带来源标注)
```

#### Embedding 服务

```typescript
// src/services/rag/embedding.ts
class EmbeddingService {
  private mode: 'local' | 'cloud' | 'tfidf' = 'tfidf'
  
  async embed(text: string): Promise<number[]> {
    switch (this.mode) {
      case 'local':
        // Transformers.js (bge-small-zh-v1.5)
        return await this.embedLocal(text)
        
      case 'cloud':
        // 云端 API (OpenAI / 自建)
        return await this.embedCloud(text)
        
      case 'tfidf':
      default:
        // TF-IDF 降级方案 (无需模型)
        return this.embedTfidf(text)
    }
  }
  
  // 余弦相似度计算
  static cosineSimilarity(a: number[], b: number[]): number {
    let dotProduct = 0, normA = 0, normB = 0
    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i]
      normA += a[i] * a[i]
      normB += b[i] * b[i]
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB))
  }
}
```

#### PDF 教材解析

```typescript
// src/services/rag/pdf-parser.ts
class PdfParser {
  private pdfjsLib: any = null
  
  async parse(file: File): Promise<ParsedDocument> {
    // 1. 加载 pdf.js
    await this.initPdfjs()
    
    // 2. 提取文本
    const text = await this.extractText(file)
    
    // 3. 章节检测
    const chapters = this.detectChapters(text)
    // 匹配模式：
    // - "第X章 xxx"
    // - "第X节 xxx"
    // - "X.X xxx"
    
    // 4. 语义分块
    const chunks = this.semanticChunking(
      text,
      chapters,
      { chunkSize: 500, overlap: 50 }
    )
    
    // 5. 元数据标注
    return {
      metadata: { source: file.name, type: 'textbook' },
      chapters,
      chunks: chunks.map(c => ({
        content: c.text,
        metadata: { ...c.metadata, chapter: c.chapter }
      }))
    }
  }
}
```

---

### 3. OCR 识别 (`src/services/ocr/`)

#### 识别流程

```
图片输入 (File / URL / 相机拍摄)
    ↓
┌─────────────────────────────────┐
│       Tesseract.js 处理          │
│                                 │
│  ① 图片预处理 (灰度化/二值化)     │
│  ② 文本识别 (chi_sim 语言包)     │
│  ③ 置信度评分                   │
└─────────────────────────────────┘
    ↓
原始文本 (rawText)
    ↓
┌─────────────────────────────────┐
│     结构化题目解析                │
│                                 │
│  识别模式:                       │
│  - 选择题: A/B/C/D 选项提取      │
│  - 填空题: ____ 定位             │
│  - 解答题: 步骤分割              │
│                                 │
│  输出:                           │
│  { question, options?, answer? } │
└─────────────────────────────────┘
    ↓
结构化结果 (OcrResult)
```

#### 原生相机集成

```typescript
// src/services/native/native-bridge.ts
import { Camera, CameraResultType } from '@capacitor/camera'

export class NativeCameraService {
  async capturePhoto(): Promise<string | null> {
    try {
      // 优先使用 Capacitor 原生相机
      const photo = await Camera.getPhoto({
        quality: 90,
        resultType: CameraResultType.Base64,
        saveToGallery: false,
        correctOrientation: true
      })
      
      return `data:image/jpeg;base64,${photo.base64String!}`
    } catch (nativeError) {
      // 降级到 Web 方案
      console.warn('[Camera] 原生不可用，使用 Web 方案')
      return this.webCaptureFallback()
    }
  }
}
```

---

### 4. 学情周报 (`src/services/report/`)

#### 数据模型

```typescript
// src/services/report/weekly-report.ts
interface WeeklyReport {
  period: {
    start: string      // 周起始日期
    end: string        // 周结束日期
    weekNumber: number // 第几周
  }
  
  overview: {
    totalSessions: number      // 总会话次数
    totalMessages: number      // 总消息数
    totalErrors: number        // 错题总数
    studyMinutes: number       // 学习时长(分钟)
    activeDays: number         // 活跃天数
    avgDailyMinutes: number    // 日均学习分钟
  }
  
  subjects: SubjectAnalysis[]  // 各科分析
  
  weakPoints: WeakPoint[]      // 薄弱点清单
  
  psychologicalAssessment: PsychAssessment  // 心理评估
  
  habitAssessment: HabitAssessment  // 习惯评估
  
  parentAdvice: ParentAdvice[]  // 家长建议
  
  overallScore: number          // 综合评分 (0-100)
}
```

#### 生成逻辑

```typescript
class ReportGenerator {
  generate(): WeeklyReport {
    const now = new Date()
    const weekRange = this.getCurrentWeekRange(now)
    
    // 1. 聚合本周数据
    const weekSessions = this.filterByWeek(chatStore.sessions, weekRange)
    
    // 2. 计算概览指标
    const overview = this.buildOverview(weekSessions)
    
    // 3. 学科分布分析
    const subjects = this.analyzeSubjects(weekSessions)
    
    // 4. 薄弱点检测 (基于错误频率)
    const weakPoints = this.detectWeakPoints(weekSessions)
    
    // 5. 心理状态评估 (基于情绪关键词)
    const psych = this.assessPsychology(userStore.profile)
    
    // 6. 学习习惯评估 (基于时间分布)
    const habits = this.assessHabits(weekSessions)
    
    // 7. 生成家长建议
    const advice = this.generateParentAdvice(
      subjects, weakPoints, psych, habits
    )
    
    // 8. 综合评分
    const score = this.calculateOverallScore(
      overview, subjects, psych, habits
    )
    
    return { period: weekRange, overview, subjects,
             weakPoints, psych, habits, advice, score }
  }
}
```

---

## 快速开始

### 环境要求

| 工具 | 版本要求 |
|------|----------|
| Node.js | >= 18.0.0 |
| npm | >= 9.0.0 |
| Java JDK | >= 17 (Android 打包需要) |
| Android Studio | 最新版 (Android 打包需要) |

### 安装依赖

```bash
# 克隆项目
git clone <your-repo-url>
cd edustar-app

# 安装依赖 (使用 legacy-peer-deps 解决 Capacitor 兼容性)
npm install --legacy-peer-deps
```

### 启动开发服务器

```bash
# 启动 Vite 开发服务器 (热更新)
npm run dev

# 浏览器访问 http://localhost:3000
```

### 构建 Web 版本

```bash
# 类型检查 + 生产构建
npm run build

# 预览构建结果
npm run preview
```

---

## 开发环境搭建

### 1. 初始化 Capacitor 平台

```bash
# 添加 Android 平台
npx cap add android

# 添加 iOS 平台 (需要 macOS)
npx cap add ios
```

### 2. 同步 Web 资源到原生平台

```bash
# 同步所有平台
npm run cap:sync

# 或单独同步 Android
npx cap sync android

# 或单独同步 iOS
npx cap sync ios
```

同步操作会将 `dist/` 目录的 Web 资源复制到对应平台的 `assets/` 目录。

### 3. 在 IDE 中打开原生项目

```bash
# 用 Android Studio 打开
npm run cap:open:android

# 用 Xcode 打开 (macOS)
npm run cap:open:ios
```

---

## 打包流程

### Android APK 打包 (详细步骤)

#### 前置条件

1. **安装 Android Studio**
   - 下载地址: https://www.androiddevtools.cn/ (国内镜像)
   - 安装后首次启动会自动下载 SDK (约 10-20 分钟)

2. **验证环境**

```bash
# 检查 Java 版本 (需要 >= 17)
java -version
# 输出应包含: java version "21.x.x" 或 "17.x.x"

# 检查 ANDROID_HOME 环境变量
echo $env:ANDROID_HOME
# 输出类似: C:\Users\<用户名>\AppData\Local\Android\Sdk
```

#### 打包步骤

##### 方式一: Android Studio GUI (推荐新手)

```bash
# Step 1: 构建 Web 资源并同步
npm run cap:build

# Step 2: 在 Android Studio 中打开项目
npm run cap:open:android

# Step 3: 等待 Gradle Sync 完成 (首次约 2-5 分钟)

# Step 4: 构建 APK
# 菜单: Build → Generate App Bundles or APKs → Generate APKs

# Step 5: 获取 APK 文件
# 位置: android/app/build/outputs/apk/debug/app-debug.apk
```

##### 方式二: 命令行 (适合自动化)

```bash
# 一键构建 Debug APK
npm run cap:build:android

# APK 位置: android/app/build/outputs/apk/debug/app-debug.apk
```

##### 方式三: 发布版签名 APK (上架应用商店)

**Step 1: 生成签名密钥**

```bash
keytool -genkeypair -v -keystore edustar-release.jks \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias edustar
# 按提示填写信息 (组织名、密码等)
```

**Step 2: 配置签名文件**

将生成的 `edustar-release.jks` 复制到 `android/app/` 目录下，

然后在 `android/app/build.gradle` 中添加:

```gradle
android {
    signingConfigs {
        release {
            storeFile file('edustar-release.jks')
            storePassword '你的密钥库密码'
            keyAlias 'edustar'
            keyPassword '你的密钥密码'
        }
    }
    
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

**Step 3: 构建发布版**

```bash
cd android
./gradlew assembleRelease

# APK 位置: android/app/build/outputs/apk/release/app-release.apk
```

#### APK 文件说明

| 类型 | 文件名 | 大小 | 用途 |
|------|--------|------|------|
| Debug | `app-debug.apk` | ~15-25 MB | 开发测试，需开启「未知来源」安装 |
| Release | `app-release.apk` | ~10-18 MB | 正式发布，可上传应用商店 |

### iOS IPA 打包 (需要 macOS)

```bash
# 前置条件: Xcode 已安装且登录 Apple Developer 账号

# Step 1: 构建 Web 资源并同步 iOS
npm run cap:build:ios

# Step 2: 用 Xcode 打开
npm run cap:open:ios

# Step 3: 在 Xcode 中:
#   - 选择真机或模拟器
#   - Signing & Capability → 选择 Team
#   - 点击 Run (▶) 安装运行

# Step 4: 打包 IPA (上架 App Store)
#   Product → Archive → Distribute App → App Store Connect
```

---

## 常见问题解决

### Q1: Gradle Sync 失败 / SDK 找不到

**错误信息:**
```
SDK location not found. Define a valid SDK location with an ANDROID_HOME environment variable.
```

**解决方案:**
1. 安装 Android Studio 并完成首次启动 (自动下载 SDK)
2. 或手动设置环境变量:
   ```powershell
   # Windows PowerShell
   $env:ANDROID_HOME = "C:\Users\<用户名>\AppData\Local\Android\Sdk"
   [System.Environment]::SetEnvironmentVariable("ANDROID_HOME", $env:ANDROID_HOME, "User")
   ```

### Q2: Capacitor 变体匹配失败

**错误信息:**
```
No matching variant of project :capacitor-android was found.
```

**原因:** AGP (Android Gradle Plugin) 版本与 Capacitor 内置版本不匹配

**解决方案:** 确保 `android/build.gradle` 中 AGP 版本为 `8.2.2`:
```gradle
dependencies {
    classpath 'com.android.tools.build:gradle:8.2.2'
}
```

### Q3: processDebugMainManifest 错误

**错误信息:**
```
A problem was found with the configuration of task ':app:processDebugMainManifest'.
```

**原因:** 缺少或格式错误的 `AndroidManifest.xml`

**解决方案:** 确保 `android/app/src/main/AndroidManifest.xml` 存在且包含:
```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application ...>
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

### Q4: npm install 失败 (peer dependency 冲突)

**解决方案:**
```bash
# 使用 --legacy-peer-deps 忽略 peer dependency 严格检查
npm install --legacy-peer-deps
```

### Q5: Tesseract.js 加载失败 (OCR 不可用)

**现象:** OCR 功能显示「模拟模式」

**原因:** Tesseract.js 语言包加载失败或浏览器不支持 WASM

**解决方案:**
- 确保网络正常 (首次需下载语言包 ~10MB)
- 或预下载语言包到本地:
  ```bash
  npm install tesseract.js-core@4.0.3
  ```

### Q6: 构建后 APP 白屏

**可能原因及排查:**
1. **Web 资源未同步**: 运行 `npx cap sync`
2. **服务器 URL 未配置**: 检查 `capacitor.config.ts` 的 `server.url`
3. **控制台查看错误**: 使用 `chrome://inspect` 调试 WebView

---

## 版本兼容性说明

本项目经过严格测试的稳定版本组合:

| 组件 | 推荐版本 | 说明 |
|------|----------|------|
| **Capacitor** | ^6.2.0 | LTS 长期支持版，稳定可靠 |
| **@capacitor/android** | ^6.2.0 | 与 Core 版本一致 |
| **AGP (Gradle Plugin)** | 8.2.2 | 与 Capacitor v6 内置版本对齐 |
| **Gradle** | 8.5 | 兼容 AGP 8.2.2 |
| **compileSdk / targetSdk** | 34 | Android 14，广泛设备覆盖 |
| **minSdk** | 24 | Android 7.0，覆盖 99%+ 设备 |
| **Java** | 17 | AGP 8.2 要求 |
| **Vue** | ^3.4.0 | Composition API |
| **TypeScript** | ^5.3.0 | 类型安全 |
| **Vite** | ^5.4.0 | 快速构建 |

### 升级注意事项

⚠️ **不要随意升级以下组件，否则可能导致构建失败:**

- ❌ 不要升级 AGP 到 8.3+ (与 Capacitor v6 不兼容)
- ❌ 不要升级 Gradle 到 9.0+ (API 变更)
- ❌ 不要升级 Capacitor 到 v8 (预览版，要求 SDK 36)
- ✅ 可以安全升级: Vue/Vite/TypeScript/npm 包 (非原生相关)

---

## 项目特色

### 1. 渐进式降级策略

```
功能请求
  ↓
┌─────────────────────────────────────┐
│  Level 1: 最佳体验 (全部可用)        │
│  - 本地 Embedding (Transformers.js) │
│  - 原生相机 (Capacitor Camera)      │
│  - 完整 RAG 检索                    │
└─────────────────┬───────────────────┘
                  ↓ 降级触发
┌─────────────────────────────────────┐
│  Level 2: 云端降级                   │
│  - 云端 Embedding API               │
│  - Web Camera API                   │
│  - 远程知识库                        │
└─────────────────┬───────────────────┘
                  ↓ 降级触发
┌─────────────────────────────────────┐
│  Level 3: 离线兜底                   │
│  - TF-IDF 关键词匹配                │
│  - 模拟 OCR 结果                    │
│  - 本地 Mock 数据                   │
└─────────────────────────────────────┘
```

### 2. 六种教学模式

| 模式 | 适用场景 | 核心方法 |
|------|----------|----------|
| **启发式探究** | 新概念引入 | 苏格拉底式追问 |
| **知识降维** | 难点突破 | 类比+可视化 |
| **错题诊疗** | 复习巩固 | 归因分析+变式训练 |
| **学习规划** | 目标制定 | SMART 目标分解 |
| **PBL 引导** | 综合应用 | 问题驱动探究 |
| **情绪护航** | 动力不足 | 共情+正向激励 |

### 3. 数据持久化

```
localStorage (Pinia persist)
├── chatSessions[]    # 所有聊天会话
│   ├── id, title, createdAt
│   └── messages[]
│       ├── role: user/assistant
│       ├── content
│       ├── sources[]  # RAG 来源引用
│       └── timestamp
│
├── userProfile
│   ├── studentName, grade, targetSchool
│   ├── aiConfig (当前模型/API Key)
│   └── psychologicalState
│
└── learningStats
    ├── dailyStudyMinutes{}
    ├── subjectDistribution{}
    └── errorHistory[]
```

---

## 许可证

MIT License

---

## 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 开启 Pull Request

---

## 致谢

- [Vue.js](https://vuejs.org/) - 渐进式 JavaScript 框架
- [Capacitor](https://capacitorjs.com/) - 跨平台原生运行时
- [Vite](https://vitejs.dev/) - 下一代前端构建工具
- [Tesseract.js](https://tesseract.projectnaptha.com/) - 纯 JavaScript OCR 引擎
- [Transformers.js](https://huggingface.co/docs/transformers.js/) - 浏览器端 Transformer 模型
- [pdf.js](https://mozilla.github.io/pdf.js/) - Mozilla PDF 渲染库

---

<p align="center">
  <strong>启智·星图 Edu-Star</strong><br/>
  让每个复读生都能拥有专属 AI 导师
</p>
