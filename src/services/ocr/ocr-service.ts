/**
 * OCR 服务 - 错题拍照识别
 *
 * 支持两种模式：
 * 1. 本地模式：使用浏览器 Canvas API + Tesseract.js（离线可用）
 * 2. 云端模式：调用 PaddleOCR API（需后端支持）
 *
 * Phase 1: 先实现本地 Tesseract.js 模式
 * Phase 2: 接入 PaddleOCR 后端服务
 */

export interface OcrResult {
  /** 原始识别文本 */
  rawText: string
  /** 结构化提取（题目/选项/答案） */
  structured?: {
    question: string      // 题目内容
    options?: string[]     // 选项 A/B/C/D
    answer?: string        // 参考答案
    subject?: string       // 科目识别
    type?: string          // 题型：选择/填空/计算/证明
  }
  /** 置信度 0-1 */
  confidence: number
  /** 图片预览 URL */
  imageUrl?: string
}

/** OCR 配置 */
export interface OcrConfig {
  mode: 'local' | 'cloud'
  cloudEndpoint?: string   // PaddleOCR 服务地址
  language?: string        // 语言，默认 chi_sim（简体中文）
}

class OcrService {
  private config: OcrConfig = { mode: 'local', language: 'chi_sim' }
  private tesseractWorker: any = null

  /**
   * 初始化 OCR 引擎
   * @param config OCR 配置
   */
  async init(config?: Partial<OcrConfig>): Promise<void> {
    if (config) this.config = { ...this.config, ...config }

    if (this.config.mode === 'local') {
      // 动态加载 Tesseract.js
      try {
        const Tesseract = await import('tesseract.js')
        this.tesseractWorker = await Tesseract.createWorker(this.config.language || 'chi_sim', 1, {
          logger: (m: any) => {
            if (m.status === 'recognizing text') {
              console.log(`[OCR] 识别进度: ${Math.round(m.progress * 100)}%`)
            }
          }
        })
        console.log('[OCR] Tesseract.js 引擎初始化完成')
      } catch (err) {
        console.warn('[OCR] Tesseract.js 加载失败，将使用模拟模式:', err)
        this.tesseractWorker = null
      }
    } else if (this.config.mode === 'cloud') {
      // 检查云端连接
      if (!this.config.cloudEndpoint) {
        throw new Error('云端 OCR 模式需要配置 cloudEndpoint')
      }
      console.log(`[OCR] 云端模式已配置: ${this.config.cloudEndpoint}`)
    }
  }

  /**
   * 从图片文件/URL 提取文字
   * @param imageSource 图片 File 对象或 DataURL 或 URL
   * @returns OCR 识别结果
   */
  async recognize(imageSource: File | string): Promise<OcrResult> {
    let rawText = ''
    let confidence = 0

    try {
      if (this.config.mode === 'local' && this.tesseractWorker) {
        // 使用 Tesseract.js 本地识别
        const result = await this.tesseractWorker.recognize(imageSource)
        rawText = result.data.text.trim()
        confidence = result.data.confidence / 100
      } else if (this.config.mode === 'cloud' && this.config.cloudEndpoint) {
        // 调用 PaddleOCR 云端接口
        const formData = new FormData()
        if (typeof imageSource === 'string') {
          // 将 base64/dataURL 转为 Blob
          const response = await fetch(imageSource)
          const blob = await response.blob()
          formData.append('image', blob)
        } else {
          formData.append('image', imageSource)
        }

        const apiResponse = await fetch(`${this.config.cloudEndpoint}/ocr`, {
          method: 'POST',
          body: formData
        })

        if (!apiResponse.ok) throw new Error(`OCR 服务错误: ${apiResponse.status}`)

        const data = await apiResponse.json()
        rawText = data.text || ''
        confidence = data.confidence || 0.9
      } else {
        // 模拟模式（开发阶段）
        return this.mockRecognize(imageSource)
      }

      // 结构化解析
      const structured = this.parseQuestion(rawText)

      return {
        rawText,
        structured,
        confidence,
        imageUrl: typeof imageSource === 'string' ? imageSource : undefined
      }
    } catch (error: any) {
      console.error('[OCR] 识别失败:', error)
      throw new Error(`OCR 识别失败: ${error.message}`)
    }
  }

  /**
   * 从相机/相册获取图片并识别
   * 优先使用 Capacitor 原生相机（更佳体验），Web 端降级为 input
   * @param source 'camera' | 'photos' | 'prompt'
   * @returns OCR 结果
   */
  async captureAndRecognize(source: 'camera' | 'photos' | 'prompt' = 'prompt'): Promise<OcrResult> {
    try {
      // 尝试使用原生相机桥接
      const { takePhoto } = await import('../native/native-bridge')
      const photoResult = await takePhoto(source)

      // 将 base64 转为 File 对象供 Tesseract 使用
      const byteChars = atob(photoResult.base64Data)
      const byteArrays: Uint8Array[] = []
      for (let offset = 0; offset < byteChars.length; offset += 512) {
        const slice = byteChars.slice(offset, offset + 512)
        const bytes = new Uint8Array(slice.length)
        for (let i = 0; i < slice.length; i++) {
          bytes[i] = slice.charCodeAt(i)
        }
        byteArrays.push(bytes)
      }
      const blob = new Blob(byteArrays, { type: `image/${photoResult.format}` })
      const file = new File([blob], `photo.${photoResult.format}`, { type: `image/${photoResult.format}` })

      return await this.recognize(file)
    } catch (bridgeErr) {
      console.warn('[OCR] 原生相机不可用，降级到 Web input:', bridgeErr)

      // Web 降级方案
      return new Promise((resolve, reject) => {
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = 'image/*'
        if (source === 'camera') input.capture = 'environment'
        input.style.display = 'none'

        input.onchange = async (e: any) => {
          const file = e.target.files?.[0]
          if (!file) {
            reject(new Error('未选择图片'))
            document.body.removeChild(input)
            return
          }
          try {
            const result = await this.recognize(file)
            resolve(result)
          } catch (err) {
            reject(err)
          } finally {
            document.body.removeChild(input)
          }
        }

        input.oncancel = () => {
          document.body.removeChild(input)
          reject(new Error('用户取消选择'))
        }

        document.body.appendChild(input)
        input.click()
      })
    }
  }

  /**
   * 解析题目结构
   * 从原始文本中提取题目、选项、答案等
   */
  private parseQuestion(text: string): NonNullable<OcrResult['structured']> {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean)

    // 提取题目主体（通常在选项之前）
    let questionLines: string[] = []
    let optionLines: string[] = []
    let answerLine = ''

    for (const line of lines) {
      // 匹配选项行：A. / B） / C、 / D：
      if (/^[A-Da-d][.、)\]]/.test(line)) {
        optionLines.push(line)
      } else if (/^(答案|Answer|正确答案|参考答案)[：:]/i.test(line)) {
        answerLine = line.replace(/^(答案|Answer|正确答案|参考答案)[：:]\s*/i, '')
      } else if (optionLines.length > 0 && !answerLine) {
        // 选项之后可能是答案
        if (/^[A-Da-d]$/.test(line.trim())) {
          answerLine = line.trim()
        }
      } else {
        questionLines.push(line)
      }
    }

    // 尝试识别科目关键词
    const subjectKeywords: Record<string, string[]> = {
      math: ['函数', '导数', '极限', '积分', '向量', '概率', '排列组合', '三角'],
      physics: ['力', '速度', '加速度', '电场', '磁场', '电路', '光', '波'],
      chemistry: ['化学式', '摩尔', '反应', '离子', '有机', '氧化', '还原'],
      chinese: ['阅读', '古诗', '文言文', '作文', '修辞', '意象', '主旨'],
      english: ['reading', 'grammar', 'vocabulary', 'choose', 'fill in', 'translate']
    }

    let detectedSubject = ''
    const fullText = text.toLowerCase()
    for (const [subject, keywords] of Object.entries(subjectKeywords)) {
      if (keywords.some(kw => fullText.includes(kw.toLowerCase()))) {
        detectedSubject = subject
        break
      }
    }

    // 识别题型
    let questionType = '解答'
    if (optionLines.length >= 2) questionType = '选择题'
    else if (text.includes('填空') || /___|____/.test(text)) questionType = '填空题'
    else if (text.includes('计算')) questionType = '计算题'
    else if (text.includes('证明')) questionType = '证明题'

    return {
      question: questionLines.join('\n'),
      options: optionLines.length > 0 ? optionLines : undefined,
      answer: answerLine || undefined,
      subject: detectedSubject || undefined,
      type: questionType
    }
  }

  /**
   * 模拟 OCR 识别（开发阶段用）
   */
  private mockRecognize(_imageSource: File | string): OcrResult {
    // 返回一道典型高考错题作为模拟数据
    const mockQuestions = [
      {
        rawText: `已知函数 f(x)=lnx-ax+1，若 f(x) 有两个零点，则实数 a 的取值范围是( )

A. (0, 1/e]
B. (0, 1/e)
C. [1/e, +∞)
D. (0, +∞)

答案：B`,
        structured: {
          question: '已知函数 f(x)=lnx-ax+1，若 f(x) 有两个零点，则实数 a 的取值范围是',
          options: ['A. (0, 1/e]', 'B. (0, 1/e)', 'C. [1/e, +∞)', 'D. (0, +∞)'],
          answer: 'B',
          subject: 'math',
          type: '选择题'
        },
        confidence: 0.95
      },
      {
        rawText: `如图所示，质量为 m 的物体放在倾角为 θ 的斜面上，物体与斜面间的动摩擦因数为 μ。现对物体施加一个沿斜面向上的拉力 F，使物体沿斜面向上做匀加速直线运动。求物体的加速度。

已知：m=2kg, θ=30°, μ=0.2, F=20N, g=10m/s²

答案：a=2.3m/s²`,
        structured: {
          question: '如图所示，质量为 m 的物体放在倾角为 θ 的斜面上...求物体的加速度。',
          subject: 'physics',
          type: '计算题'
        },
        confidence: 0.92
      },
      {
        rawText: `下列关于化学平衡的说法中，正确的是( )

A. 升高温度，平衡一定向吸热方向移动
B. 增大压强，平衡一定向气体分子数减少的方向移动
C. 加入催化剂，平衡向正反应方向移动
D. 增加反应物浓度，平衡常数 K 会增大

答案：A`,
        structured: {
          question: '下列关于化学平衡的说法中，正确的是',
          options: ['A. 升高温度，平衡一定向吸热方向移动', 'B. 增大压强...', 'C. 加入催化剂...', 'D. 增加...'],
          answer: 'A',
          subject: 'chemistry',
          type: '选择题'
        },
        confidence: 0.88
      }
    ]

    // 随机返回一道模拟题
    const idx = Math.floor(Math.random() * mockQuestions.length)
    return mockQuestions[idx] as OcrResult
  }

  /** 销毁 OCR 引擎资源 */
  async terminate(): Promise<void> {
    if (this.tesseractWorker) {
      await this.tesseractWorker.terminate()
      this.tesseractWorker = null
    }
  }
}

/** 全局单例 */
export const ocrService = new OcrService()
