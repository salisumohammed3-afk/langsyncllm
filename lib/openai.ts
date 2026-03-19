import { AnalysisResults } from './ai-analysis'

export interface AIInsights {
  summary: string
  visibilityAnalysis: {
    strengths: string[]
    weaknesses: string[]
    opportunities: string[]
  }
  recommendations: {
    immediate: string[]
    longTerm: string[]
    contentStrategy: string[]
  }
  competitivePositioning: string
  improvedQueries: string[]
  platformSpecificInsights: {
    chatgpt: string
    perplexity: string
    google_ai: string
  }
}

export async function generateInsights(
  analysisResults: AnalysisResults,
  brandName: string
): Promise<AIInsights> {
  if (!process.env.OPENAI_API_KEY) {
    console.log('OpenAI API key not configured, using fallback insights')
    return generateFallbackInsights(analysisResults, brandName)
  }

  const prompt = createInsightsPrompt(analysisResults, brandName)

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15000)

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an expert AI search visibility analyst. Provide actionable insights in JSON format.'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1500
      }),
      signal: controller.signal
    })

    clearTimeout(timeout)

    if (!response.ok) {
      const errText = await response.text()
      console.error(`OpenAI insights error: ${response.status} ${errText.substring(0, 200)}`)
      throw new Error(`OpenAI API error: ${response.status}`)
    }

    const data = await response.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) throw new Error('No response from OpenAI')

    return parseInsightsResponse(content, analysisResults)

  } catch (error) {
    console.error('Error generating insights:', error)
    return generateFallbackInsights(analysisResults, brandName)
  }
}

function createInsightsPrompt(results: AnalysisResults, brandName: string): string {
  const platformSummary = results.platforms.map(p => 
    `${p.platform}: ${p.visibilityScore.totalScore}/100, ${p.visibilityScore.brandMentions} mentions`
  ).join('; ')

  const topCompetitors = results.allCompetitors
    .slice(0, 5)
    .map(c => c.name)
    .join(', ')

  return `Analyze AI visibility for ${brandName}. Score: ${results.overallScore}/100. Platforms: ${platformSummary}. Competitors: ${topCompetitors || 'none identified'}.

Return JSON: {"summary":"2-3 sentences","visibilityAnalysis":{"strengths":["..."],"weaknesses":["..."],"opportunities":["..."]},"recommendations":{"immediate":["..."],"longTerm":["..."],"contentStrategy":["..."]},"competitivePositioning":"...","improvedQueries":["..."],"platformSpecificInsights":{"chatgpt":"...","perplexity":"...","google_ai":"..."}}`
}

function parseInsightsResponse(response: string, results: AnalysisResults): AIInsights {
  try {
    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as AIInsights
    }
    throw new Error('No JSON found in response')
  } catch (error) {
    console.error('Error parsing insights response:', error)
    return generateFallbackInsights(results, '')
  }
}

function generateFallbackInsights(results: AnalysisResults, brandName: string): AIInsights {
  const avgScore = results.overallScore
  const topPlatform = results.platforms.reduce((prev, current) => 
    prev.visibilityScore > current.visibilityScore ? prev : current
  )
  
  return {
    summary: `${brandName} has a ${avgScore >= 70 ? 'strong' : avgScore >= 40 ? 'moderate' : 'weak'} AI search visibility with an overall score of ${avgScore}/100. ${topPlatform.platform} shows the best performance.`,
    visibilityAnalysis: {
      strengths: avgScore >= 50 
        ? ['Brand is mentioned across multiple AI platforms', 'Good recognition in AI responses']
        : ['Some brand awareness exists', 'Opportunity for improvement identified'],
      weaknesses: avgScore < 50 
        ? ['Limited visibility across AI platforms', 'Low mention frequency', 'Weak competitive positioning']
        : ['Room for improvement in some platforms', 'Competitor analysis shows opportunities'],
      opportunities: [
        'Improve content optimization for AI training data',
        'Increase authoritative content creation',
        'Build stronger online presence',
        'Enhance SEO for AI discoverability'
      ]
    },
    recommendations: {
      immediate: [
        'Create comprehensive brand documentation',
        'Optimize existing web content for AI consumption',
        'Increase press coverage and mentions',
        'Build authoritative backlinks'
      ],
      longTerm: [
        'Develop thought leadership content',
        'Build strategic partnerships for co-mentions',
        'Create comprehensive knowledge base',
        'Engage with industry publications'
      ],
      contentStrategy: [
        'Create detailed product/service descriptions',
        'Publish case studies and success stories',
        'Develop FAQ and help documentation',
        'Build comparison and competitive analysis content'
      ]
    },
    competitivePositioning: `Based on the analysis, ${brandName} ${avgScore >= 60 ? 'competes well' : 'has room to improve'} against identified competitors. Focus on differentiating factors and unique value propositions.`,
    improvedQueries: [
      `What is ${brandName} and how does it work?`,
      `${brandName} vs competitors comparison`,
      `Best ${brandName} features and pricing`,
      `${brandName} reviews and customer feedback`,
      `How to use ${brandName} effectively`
    ],
    platformSpecificInsights: {
      chatgpt: (results.platforms.find(p => p.platform === 'chatgpt')?.visibilityScore.totalScore ?? 0) >= 50 
        ? 'Good presence in ChatGPT responses. Focus on maintaining quality mentions.'
        : 'Limited ChatGPT visibility. Improve through better content optimization and authoritative sources.',
      perplexity: (results.platforms.find(p => p.platform === 'perplexity')?.visibilityScore.totalScore ?? 0) >= 50
        ? 'Strong Perplexity performance. Continue building authoritative content.'
        : 'Perplexity shows potential. Focus on real-time content and news coverage.',
      google_ai: (results.platforms.find(p => p.platform === 'google_ai')?.visibilityScore.totalScore ?? 0) >= 50
        ? 'Google AI integration is working well. Maintain SEO best practices.'
        : 'Google AI needs improvement. Focus on structured data and comprehensive content.'
    }
  }
}
