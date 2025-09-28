import { AnalysisResults, PlatformResult, Competitor } from './ai-analysis'
import { AIInsights } from './openai'

// Helper function to create demo competitors with full intelligence
function createDemoCompetitor(name: string, url: string, visibilityScore: number, mentions: number, platforms: string[]): Competitor {
  return {
    name,
    url,
    mentions,
    platforms,
    shareOfVoice: Math.round((mentions / 10) * 25), // Demo calculation
    visibilityScore,
    favicon: `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=32`,
    context: {
      pricing: Math.floor(Math.random() * 3),
      features: Math.floor(Math.random() * 4) + 1,
      market: Math.floor(Math.random() * 3),
      alternatives: Math.floor(Math.random() * 2),
      comparison: Math.floor(Math.random() * 2)
    },
    intelligence: {
      strengths: [
        name.includes('Microsoft') ? 'Enterprise integration' :
        name.includes('Google') ? 'AI capabilities' :
        name.includes('Apple') ? 'User experience' :
        name.includes('Salesforce') ? 'CRM leadership' :
        name.includes('HubSpot') ? 'Inbound marketing' :
        'Core functionality'
      ],
      positioning: name.includes('Microsoft') || name.includes('Google') ? 'Enterprise-focused' : 'Direct competitor',
      mentionSentiment: 'positive',
      competitiveGap: visibilityScore > 60 ? 'ahead' : visibilityScore > 40 ? 'similar' : 'behind',
      actionableInsight: `${name} is a strong competitor. Focus on differentiating your unique value proposition.`
    }
  }
}

export function generateDemoData(brandName: string): { results: AnalysisResults; insights: AIInsights } {
  const platforms: PlatformResult[] = [
    {
      platform: 'chatgpt',
      content: `${brandName} is a leading technology company known for innovative solutions in their industry. The company has gained significant recognition for their user-friendly products and excellent customer service. ${brandName} competes with companies like Microsoft, Google, and Apple in various market segments. Their main features include advanced AI capabilities, seamless integration, and robust security measures. Pricing starts at $29/month for basic plans, with enterprise solutions available. The company was founded in 2010 and has grown to serve over 1 million customers worldwide.`,
      visibilityScore: {
        totalScore: 75,
        brandMentions: 8,
        urlMentions: 2,
        firstMentionPosition: 0,
        contextQuality: 'detailed',
        sentiment: {
          overall: 'positive',
          positiveCount: 6,
          neutralCount: 3,
          negativeCount: 0,
          confidence: 0.85
        },
        breakdown: {
          mentionScore: 45,
          contextScore: 19,
          prominenceScore: 15,
          detailScore: 7
        }
      },
      competitors: [
        createDemoCompetitor('Microsoft', 'https://microsoft.com', 85, 3, ['chatgpt']),
        createDemoCompetitor('Google', 'https://google.com', 78, 2, ['chatgpt']),
        createDemoCompetitor('Apple', 'https://apple.com', 72, 2, ['chatgpt'])
      ]
    },
    {
      platform: 'perplexity',
      content: `According to recent market analysis, ${brandName} has established itself as a significant player in the technology sector. The company's innovative approach to product development has earned them recognition from industry experts. Key competitors include Salesforce, HubSpot, and Slack, each offering different approaches to similar market challenges. ${brandName}'s pricing model is competitive, with transparent pricing tiers that cater to businesses of all sizes. Recent developments include new AI features and expanded integration capabilities.`,
      visibilityScore: {
        totalScore: 82,
        brandMentions: 6,
        urlMentions: 1,
        firstMentionPosition: 45,
        contextQuality: 'comprehensive',
        sentiment: {
          overall: 'positive',
          positiveCount: 7,
          neutralCount: 2,
          negativeCount: 0,
          confidence: 0.9
        },
        breakdown: {
          mentionScore: 50,
          contextScore: 21,
          prominenceScore: 12,
          detailScore: 8
        }
      },
      competitors: [
        createDemoCompetitor('Salesforce', 'https://salesforce.com', 88, 4, ['perplexity']),
        createDemoCompetitor('HubSpot', 'https://hubspot.com', 82, 3, ['perplexity']),
        createDemoCompetitor('Slack', 'https://slack.com', 65, 2, ['perplexity'])
      ]
    },
    {
      platform: 'google_ai',
      content: `${brandName} offers comprehensive business solutions with a focus on user experience and scalability. The platform integrates well with existing workflows and provides robust analytics capabilities. Market competitors include Zoom, Asana, and Notion, each with their own strengths in different areas. ${brandName} has received positive reviews for its intuitive interface and reliable performance. The company continues to innovate with regular feature updates and improvements based on user feedback.`,
      visibilityScore: {
        totalScore: 68,
        brandMentions: 5,
        urlMentions: 0,
        firstMentionPosition: 0,
        contextQuality: 'basic',
        sentiment: {
          overall: 'positive',
          positiveCount: 4,
          neutralCount: 2,
          negativeCount: 0,
          confidence: 0.75
        },
        breakdown: {
          mentionScore: 40,
          contextScore: 17,
          prominenceScore: 15,
          detailScore: 5
        }
      },
      competitors: [
        createDemoCompetitor('Zoom', 'https://zoom.us', 75, 2, ['google_ai']),
        createDemoCompetitor('Asana', 'https://asana.com', 68, 2, ['google_ai']),
        createDemoCompetitor('Notion', 'https://notion.so', 58, 1, ['google_ai'])
      ]
    },
    {
      platform: 'deepseek',
      content: `${brandName} represents a modern approach to business technology, emphasizing collaboration and efficiency. The platform's architecture allows for seamless integration with popular tools and services. While newer than some competitors, ${brandName} has quickly gained market share through innovative features and competitive pricing. The company focuses on continuous improvement and customer feedback integration.`,
      visibilityScore: {
        totalScore: 62,
        brandMentions: 4,
        urlMentions: 0,
        firstMentionPosition: 0,
        contextQuality: 'basic',
        sentiment: {
          overall: 'neutral',
          positiveCount: 2,
          neutralCount: 3,
          negativeCount: 1,
          confidence: 0.6
        },
        breakdown: {
          mentionScore: 35,
          contextScore: 15,
          prominenceScore: 15,
          detailScore: 4
        }
      },
      competitors: []
    },
    {
      platform: 'claude',
      content: `In the current market landscape, ${brandName} stands out for its commitment to user privacy and data security. The platform offers a range of features designed to streamline business operations while maintaining high security standards. ${brandName} competes effectively with established players by focusing on specific market niches and providing superior customer support. Recent updates have enhanced the platform's AI capabilities and expanded integration options.`,
      visibilityScore: {
        totalScore: 70,
        brandMentions: 5,
        urlMentions: 1,
        firstMentionPosition: 35,
        contextQuality: 'detailed',
        sentiment: {
          overall: 'positive',
          positiveCount: 5,
          neutralCount: 1,
          negativeCount: 0,
          confidence: 0.83
        },
        breakdown: {
          mentionScore: 42,
          contextScore: 18,
          prominenceScore: 12,
          detailScore: 6
        }
      },
      competitors: []
    }
  ]

  // Aggregate competitors
  const competitorMap = new Map<string, any>()
  platforms.forEach((platform) => {
    platform.competitors.forEach((competitor) => {
      const key = competitor.name.toLowerCase()
      if (competitorMap.has(key)) {
        const existing = competitorMap.get(key)
        existing.mentions += competitor.mentions
        existing.platforms = [...new Set([...existing.platforms, platform.platform])]
      } else {
        competitorMap.set(key, {
          ...competitor,
          platforms: [platform.platform]
        })
      }
    })
  })

  const allCompetitors = Array.from(competitorMap.values())
  const totalMentions = allCompetitors.reduce((sum, comp) => sum + comp.mentions, 0)
  
  allCompetitors.forEach((comp) => {
    comp.shareOfVoice = Math.round((comp.mentions / totalMentions) * 100)
  })

  const insights: AIInsights = {
    summary: `${brandName} demonstrates strong visibility across AI platforms with an average score of 73/100. The brand is consistently mentioned alongside major technology companies, indicating solid market positioning.`,
    visibilityAnalysis: {
      strengths: [
        'Strong presence on Perplexity (82/100) with comprehensive coverage',
        'Good visibility on ChatGPT (75/100) with detailed product information',
        'Positive sentiment across all platforms with emphasis on innovation and user experience',
        'Competitive positioning against both established tech giants and specialized solutions'
      ],
      weaknesses: [
        'Limited visibility on DeepSeek (62/100) compared to other platforms',
        'Google AI coverage (68/100) lacks depth in technical specifications',
        'Minimal URL mentions across platforms limiting direct traffic potential'
      ],
      opportunities: [
        'Increase content depth on Google AI and DeepSeek platforms',
        'Develop more comparative content highlighting unique features',
        'Create case studies and success stories for better context',
        'Optimize for direct URL mentions to improve traffic'
      ]
    },
    recommendations: {
      immediate: [
        'Update product descriptions on Google AI to include technical specifications',
        'Create comparison content against top 3 competitors',
        'Optimize brand mentions to include website URLs'
      ],
      longTerm: [
        'Develop comprehensive content strategy for DeepSeek platform',
        'Build thought leadership content to improve authority',
        'Create industry-specific use cases and case studies'
      ],
      contentStrategy: [
        'Focus on problem-solution narratives that highlight unique value',
        'Develop technical documentation for developer audiences',
        'Create video content for better engagement on visual platforms'
      ]
    },
    competitivePositioning: `${brandName} is well-positioned among both enterprise giants (Microsoft, Google) and specialized solutions (Salesforce, HubSpot). The brand's focus on innovation and user experience creates a unique value proposition in the market.`,
    platformSpecificInsights: {
      chatgpt: 'Strong coverage with detailed feature descriptions. Consider adding more technical specifications.',
      perplexity: 'Excellent visibility with comprehensive market analysis. Maintain current strategy.',
      google_ai: 'Good basic coverage but lacks depth. Focus on adding more detailed use cases.'
    },
    improvedQueries: [
      `Why is ${brandName} the best solution in its industry?`,
      `${brandName} vs. competitors: Which offers better value?`,
      `How can ${brandName} improve business productivity?`,
      `Top features of ${brandName} platform`,
      `Success stories and case studies using ${brandName}`
    ]
  }

  return {
    results: {
      overallScore: Math.round(platforms.reduce((sum, p) => sum + p.visibilityScore.totalScore, 0) / platforms.length),
      platforms,
      allCompetitors: allCompetitors.sort((a, b) => b.mentions - a.mentions),
      timestamp: new Date().toISOString()
    },
    insights
  }
}
