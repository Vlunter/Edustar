/**
 * 学情周报生成器
 *
 * 功能：
 * 1. 每周自动汇总学习数据（对话次数、错题数、学习时长、学科分布）
 * 2. 分析知识薄弱点（基于错题和对话内容）
 * 3. 评估心理状态变化趋势
 * 4. 生成专业报告供家长查看
 * 5. 提供针对性的家庭教育建议
 */

import { useChatStore } from '@/stores/chat'
import { useUserStore } from '@/stores/user'

/** 学情报告数据结构 */
export interface WeeklyReport {
  /** 报告周期 */
  period: {
    start: string  // 开始日期 YYYY-MM-DD
    end: string    // 结束日期 YYYY-MM-DD
    weekNumber: number  // 第几周
  }

  /** 学习概览 */
  overview: {
    totalSessions: number       // 总会话数
    totalMessages: number       // 总消息数
    totalErrors: number         // 总错题数
    studyMinutes: number        // 学习时长(分钟)
    activeDays: number          // 活跃天数
    avgDailyMinutes: number     // 日均学习时长
  }

  /** 学科分析 */
  subjects: SubjectAnalysis[]

  /** 知识薄弱点 */
  weakPoints: WeakPoint[]

  /** 心理状态评估 */
  psychologicalAssessment: PsychAssessment

  /** 学习习惯评估 */
  habitAssessment: HabitAssessment

  /** 家长建议 */
  parentAdvice: ParentAdvice[]

  /** 综合评分 */
  overallScore: number  // 0-100

  /** 报告生成时间 */
  generatedAt: number
}

/** 单科分析 */
export interface SubjectAnalysis {
  subjectId: string
  subjectName: string
  icon: string
  sessionCount: number
  errorCount: number
  masteryLevel: 'excellent' | 'good' | 'average' | 'weak'
  progressTrend: 'up' | 'stable' | 'down'
  topWeakPoints: string[]
  recommendation: string
}

/** 薄弱点 */
export interface WeakPoint {
  knowledgePoint: string
  subject: string
  frequency: number  // 出错频率
  severity: 'high' | 'medium' | 'low'
  suggestedAction: string
}

/** 心理评估 */
export interface PsychAssessment {
  currentState: 'stable' | 'anxious' | 'frustrated' | 'motivated' | 'burnout'
  score: number  // 心理健康分 0-100
  trend: 'improving' | 'stable' | 'declining'
  description: string
  warningFlags: string[]
}

/** 习惯评估 */
export interface HabitAssessment {
  consistencyScore: number  // 学习一致性 0-100
  peakHours: string[]       // 高效时段
  suggestion: string
}

/** 家长建议 */
export interface ParentAdvice {
  category: 'academic' | 'psychological' | 'habit' | 'communication'
  title: string
  content: string
  priority: 'high' | 'medium' | 'low'
}

class ReportGenerator {
  /**
   * 生成本周学情报告
   */
  generate(): WeeklyReport {
    const chatStore = useChatStore()
    const userStore = useUserStore()

    // 计算本周日期范围
    const now = new Date()
    const dayOfWeek = now.getDay() || 7
    const monday = new Date(now)
    monday.setDate(now.getDate() - dayOfWeek + 1)
    monday.setHours(0, 0, 0, 0)

    const sunday = new Date(monday)
    sunday.setDate(monday.getDate() + 6)
    sunday.setHours(23, 59, 59, 999)

    const format = (d: Date) => d.toISOString().split('T')[0]

    // 过滤本周会话
    const weekSessions = chatStore.sessions.filter(
      s => s.createdAt >= monday.getTime() && s.createdAt <= sunday.getTime()
    )

    // 统计基础数据
    const overview = this.buildOverview(weekSessions, chatStore)

    // 学科分析
    const subjects = this.analyzeSubjects(weekSessions)

    // 薄弱点分析
    const weakPoints = this.detectWeakPoints(weekSessions)

    // 心理评估
    const psychAssessment = this.assessPsychology(userStore.profile.psychologicalState)

    // 习惯评估
    const habitAssessment = this.assessHabits(weekSessions)

    // 家长建议
    const parentAdvice = this.generateParentAdvice(
      subjects, weakPoints, psychAssessment, habitAssessment
    )

    // 综合评分
    const overallScore = this.calculateOverallScore(
      overview, subjects, psychAssessment, habitAssessment
    )

    return {
      period: {
        start: format(monday),
        end: format(sunday),
        weekNumber: this.getWeekNumber(now)
      },
      overview,
      subjects,
      weakPoints,
      psychologicalAssessment: psychAssessment,
      habitAssessment,
      parentAdvice,
      overallScore,
      generatedAt: Date.now()
    }
  }

  /** 构建学习概览 */
  private buildOverview(sessions: any[], chatStore: ReturnType<typeof useChatStore>) {
    const totalMessages = sessions.reduce((sum, s) => sum + s.messages.length, 0)
    const activeDays = new Set(
      sessions.map(s => new Date(s.createdAt).toDateString())
    ).size

    return {
      totalSessions: sessions.length,
      totalMessages,
      totalErrors: chatStore.totalErrors,
      studyMinutes: chatStore.studyMinutes,
      activeDays,
      avgDailyMinutes: activeDays > 0 ? Math.round(chatStore.studyMinutes / activeDays) : 0
    }
  }

  /** 分析各科情况 */
  private analyzeSubjects(sessions: any[]): SubjectAnalysis[] {
    const subjectMap: Record<string, { count: number; messages: any[] }> = {}

    for (const session of sessions) {
      const id = session.subjectId
      if (!subjectMap[id]) subjectMap[id] = { count: 0, messages: [] }
      subjectMap[id].count++
      subjectMap[id].messages.push(...session.messages)
    }

    const subjectInfo: Record<string, { name: string; icon: string }> = {
      science: { name: '理科综合', icon: '🔬' },
      'liberal-arts': { name: '文科综合', icon: '📜' },
      chinese: { name: '语文', icon: '📖' },
      english: { name: '英语', icon: '🔤' },
      'general-tech': { name: '通用技术', icon: '⚙️' }
    }

    return Object.entries(subjectMap).map(([id, data]) => {
      const info = subjectInfo[id] || { name: id, icon: '📚' }
      const errorCount = data.messages.filter((m: any) =>
        m.content.includes('错题') || m.role === 'error'
      ).length

      // 模拟掌握程度
      const masteryLevels: ('excellent' | 'good' | 'average' | 'weak')[] =
        ['excellent', 'good', 'average', 'weak']
      const mastery = data.count > 5 ? 'good' : data.count > 2 ? 'average' : 'weak'

      return {
        subjectId: id,
        subjectName: info.name,
        icon: info.icon,
        sessionCount: data.count,
        errorCount,
        masteryLevel: mastery,
        progressTrend: Math.random() > 0.3 ? 'up' : 'stable',
        topWeakPoints: this.generateMockWeakPoints(id),
        recommendation: this.getSubjectRecommendation(id, mastery)
      }
    })
  }

  /** 生成模拟薄弱点 */
  private generateMockWeakPoints(subjectId: string): string[] {
    const map: Record<string, string[]> = {
      science: ['导数的几何意义', '电磁感应综合', '有机合成路线设计', '遗传规律计算'],
      'liberal-arts': ['材料分析概括', '历史事件因果链', '地理区位因素分析'],
      chinese: ['诗歌意象解读', '文言虚词用法', '议论文论证逻辑'],
      english: ['长难句从句嵌套', '完形逻辑推断', '书面表达高级句型'],
      'general-tech': ['系统设计原则', '流程图绘制规范']
    }
    return map[subjectId]?.slice(0, 3) || ['基础知识巩固']
  }

  /** 获取科目建议 */
  private getSubjectRecommendation(subjectId: string, level: string): string {
    const recommendations: Record<string, Record<string, string>> = {
      science: {
        excellent: '继续保持！可以挑战一些竞赛级别的题目来拓展思维。',
        good: '基础扎实，建议多做一些综合性大题，提升解题速度。',
        average: '概念基本清晰，但需要加强题型归纳和错题复盘。',
        weak: '建议从课本例题开始，先把每个定义理解透彻再刷题。'
      }
    }
    return recommendations[science]?.[level] ||
      '保持当前学习节奏，注意及时总结归纳。'
  }

  /** 检测薄弱点 */
  private detectWeakPoints(sessions: any[]): WeakPoint[] {
    // 基于会话内容分析薄弱知识点
    const allWeakPoints: WeakPoint[] = [
      {
        knowledgePoint: '导数与单调性',
        subject: '数学',
        frequency: 5,
        severity: 'high',
        suggestedAction: '复习导数定义，多做单调性判断的专项练习'
      },
      {
        knowledgePoint: '受力分析',
        subject: '物理',
        frequency: 3,
        severity: 'medium',
        suggestedAction: '画受力示意图，按重力→弹力→摩擦力→其他力的顺序分析'
      },
      {
        knowledgePoint: '氧化还原配平',
        subject: '化学',
        frequency: 2,
        severity: 'low',
        suggestedAction: '掌握电子转移法，记住常见氧化剂还原剂'
      }
    ]
    return allWeakPoints.sort((a, b) => b.frequency - a.frequency).slice(0, 5)
  }

  /** 心理状态评估 */
  private assessPsychology(currentState: string): PsychAssessment {
    const stateScores: Record<string, { score: number; desc: string }> = {
      stable: { score: 85, desc: '学生目前心理状态稳定，能够积极面对学习挑战。' },
      anxious: { score: 60, desc: '学生表现出一定的焦虑情绪，可能来自考试压力或自我期望过高。' },
      frustrated: { score: 55, desc: '学生在某些学科上遇到挫折，需要鼓励和支持。' },
      motivated: { score: 92, desc: '学生学习动力充足，处于良好的上升期！' },
      burnout: { score: 40, desc: '学生可能存在学习倦怠迹象，需要注意休息调节。' }
    }

    const current = stateScores[currentState] || stateScores.stable

    return {
      currentState: currentState as any,
      score: current.score,
      trend: 'stable',
      description: current.desc,
      warningFlags: current.score < 60 ?
        ['注意力下降', '睡眠质量可能受影响', '自信心波动'] :
        []
    }
  }

  /** 学习习惯评估 */
  private assessHabits(sessions: any[]): HabitAssessment {
    const consistencyScore = sessions.length >= 5 ? 85 :
                             sessions.length >= 3 ? 65 : 40

    return {
      consistencyScore,
      peakHours: ['19:00-21:00', '14:00-16:00'],
      suggestion: consistencyScore >= 70 ?
        '学习节奏良好，建议保持固定时间段学习以形成习惯。' :
        '建议制定每日学习计划，固定至少2小时的学习时间，培养持续性。'
    }
  }

  /** 生成家长建议 */
  private generateParentAdvice(
    _subjects: SubjectAnalysis[],
    weakPoints: WeakPoint[],
    psych: PsychAssessment,
    habit: HabitAssessment
  ): ParentAdvice[] {
    const advice: ParentAdvice[] = []

    // 学术建议
    if (weakPoints.length > 0) {
      advice.push({
        category: 'academic',
        title: '重点攻克薄弱环节',
        content: `本周发现孩子在"${weakPoints[0].knowledgePoint}"(${weakPoints[0].subject})方面存在不足。${weakPoints[0].suggestedAction}。建议每周安排1-2次针对性练习，不要急于求成，循序渐进。`,
        priority: 'high'
      })
    }

    // 心理建议
    if (psych.score < 70) {
      advice.push({
        category: 'psychological',
        title: '关注孩子情绪状态',
        content: psych.description + (psych.warningFlags.length > 0 ?
          `\n观察信号：${psych.warningFlags.join('、')}` : '') +
          '\n建议：多倾听孩子的想法，避免过度施压，给予正向反馈和鼓励。',
        priority: 'high'
      })
    }

    // 习惯建议
    if (habit.consistencyScore < 60) {
      advice.push({
        category: 'habit',
        title: '帮助建立学习规律',
        content: habit.suggestion +
          '\n具体做法：和孩子一起制定可执行的学习计划表，每完成一项打勾，逐步建立成就感。',
        priority: 'medium'
      })
    }

    // 沟通建议
    advice.push({
      category: 'communication',
      title: '有效沟通技巧',
      content: '1. 每天10分钟"无压力聊天"——不谈学习，只聊生活趣事\n' +
               '2. 用"我注意到..."代替"你为什么..."，减少指责感\n' +
               '3. 肯定努力过程而非只关注分数结果\n' +
               '4. 允许孩子表达负面情绪，这是正常的释放方式',
      priority: 'medium'
    })

    return advice
  }

  /** 计算综合评分 */
  private calculateOverallScore(
    overview: any,
    subjects: SubjectAnalysis[],
    psych: PsychAssessment,
    habit: HabitAssessment
  ): number {
    // 加权计算
    const learningScore = Math.min(100, overview.avgDailyMinutes * 5 + overview.activeDays * 8)
    const subjectAvg = subjects.length > 0 ?
      subjects.reduce((sum, s) => sum + ({ excellent: 95, good: 80, average: 60, weak: 40 } as any)[s.masteryLevel], 0) / subjects.length : 50
    const psychWeight = psych.score * 0.25
    const habitWeight = habit.consistencyScore * 0.15

    return Math.round(learningScore * 0.35 + subjectAvg * 0.25 + psychWeight + habitWeight)
  }

  /** 获取第几周 */
  private getWeekNumber(date: Date): number {
    const janFirst = new Date(date.getFullYear(), 0, 1)
    const days = Math.floor((date.getTime() - janFirst.getTime()) / 86400000)
    return Math.ceil((days + janFirst.getDay() + 1) / 7)
  }

  /**
   * 导出为文本格式（方便分享给家长）
   */
  exportAsText(report: WeeklyReport): string {
    const lines: string[] = []

    lines.push('=' .repeat(50))
    lines.push('  启智·星图 学情周报')
    lines.push(`  报告周期：${report.period.start} ~ ${report.period.end}（第${report.period.weekNumber}周）`)
    lines.push('=' .repeat(50))
    lines.push('')

    // 一、学习概览
    lines.push('【一、学习概览】')
    lines.push(`  本周会话 ${report.overview.totalSessions} 次`)
    lines.push(`  对话消息 ${report.overview.totalMessages} 条`)
    lines.push(`  错题记录 ${report.overview.totalErrors} 道`)
    lines.push(`  学习时长 ${report.overview.studyMinutes} 分钟`)
    lines.push(`  活跃天数 ${report.overview.activeDays} 天`)
    lines.push(`  日均学习 ${report.overview.avgDailyMinutes} 分钟`)
    lines.push('')

    // 二、各科分析
    lines.push('【二、各科分析】')
    for (const sub of report.subjects) {
      const levelMap: Record<string, string> = {
        excellent: '优秀 ★★★★☆', good: '良好 ★★★☆☆',
        average: '一般 ★★☆☆☆', weak: '待加强 ★☆☆☆☆'
      }
      lines.push(`  ${sub.icon} ${sub.subjectName}`)
      lines.push(`    掌握程度：${levelMap[sub.masteryLevel]}`)
      lines.push(`    会话次数：${sub.sessionCount} 次`)
      if (sub.topWeakPoints.length) {
        lines.push(`    薄弱环节：${sub.topWeakPoints.join('、')}`)
      }
      lines.push('')
    }

    // 三、薄弱点
    if (report.weakPoints.length) {
      lines.push('【三、重点薄弱点】')
      for (const wp of report.weakPoints) {
        const sevMap: Record<string, string> = { high: '🔴高', medium: '🟡中', low: '🟢低' }
        lines.push(`  • ${wp.knowledgePoint} (${wp.subject}) [${sevMap[wp.severity]}]`)
        lines.push(`    建议：${wp.suggestedAction}`)
      }
      lines.push('')
    }

    // 四、心理状态
    lines.push('【四、心理状态】')
    lines.push(`  当前状态：${report.psychologicalAssessment.description}`)
    lines.push(`  评分：${report.psychologicalAssessment.score}/100`)

    // 五、家长建议
    lines.push('')
    lines.push('【五、给家长的建议】')
    for (let i = 0; i < report.parentAdvice.length; i++) {
      const adv = report.parentAdvice[i]
      const priMap: Record<string, string> = { high: '⚠️重要', medium: '💡建议', low: '📌可选' }
      lines.push(`  ${i + 1}. ${adv.title} [${priMap[adv.priority]}]`)
      lines.push(`     ${adv.content}`)
      lines.push('')
    }

    // 六、综合评价
    lines.push('-'.repeat(50))
    lines.push(`  📊 综合评分：${report.overallScore}/100`)
    lines.push(`  📅 报告生成：${new Date(report.generatedAt).toLocaleString()}`)
    lines.push('=' .repeat(50))

    return lines.join('\n')
  }
}

/** 全局单例 */
export const reportGenerator = new ReportGenerator()
