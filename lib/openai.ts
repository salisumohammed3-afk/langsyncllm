import OpenAI from 'openai'
import { AnalysisResults } from './ai-analysis'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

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
    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview', // Using GPT-4 as specified in memory
      messages: [
        {
          role: 'system',
          content: `You are an expert AI search visibility analyst. Analyze brand visibility data and provide actionable insights to improve AI search presence. Focus on practical, data-driven recommendations.`
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    })

    const response = completion.choices[0]?.message?.content
    if (!response) {
      throw new Error('No response from OpenAI')
    }

    return parseInsightsResponse(response, analysisResults)

  } catch (error) {
    console.error('Error generating insights:', error)
    
    // Always fallback to ensure we return valid insights
    return generateFallbackInsights(analysisResults, brandName)
  }
}

function createInsightsPrompt(results: AnalysisResults, brandName: string): string {
  const platformSummary = results.platforms.map(p => 
    `${p.platform}: Score ${p.visibilityScore.totalScore}/100, ${p.visibilityScore.brandMentions} mentions, ${p.competitors.length} competitors identified`
  ).join('\n')

  const topCompetitors = results.allCompetitors
    .slice(0, 5)
    .map(c => `${c.name} (${c.shareOfVoice}% share, ${c.mentions} mentions)`)
    .join(', ')

  return `Analyze the AI search visibility for ${brandName} based on this data:

OVERALL PERFORMANCE:
- Overall Visibility Score: ${results.overallScore}/100
- Analysis Date: ${results.timestamp}

PLATFORM BREAKDOWN:
${platformSummary}

TOP COMPETITORS:
${topCompetitors}

Please provide a comprehensive analysis in the following JSON format:
{
  "summary": "2-3 sentence overview of brand's AI visibility performance",
  "visibilityAnalysis": {
    "strengths": ["3-4 key strengths based on the data"],
    "weaknesses": ["3-4 areas needing improvement"],
    "opportunities": ["3-4 opportunities to improve visibility"]
  },
  "recommendations": {
    "immediate": ["3-4 actions to take within 30 days"],
    "longTerm": ["3-4 strategic initiatives for 3-6 months"],
    "contentStrategy": ["3-4 content creation recommendations"]
  },
  "competitivePositioning": "Analysis of how the brand compares to competitors",
  "improvedQueries": ["5 optimized search queries to improve visibility"],
  "platformSpecificInsights": {
    "chatgpt": "Specific insights and recommendations for ChatGPT",
    "perplexity": "Specific insights and recommendations for Perplexity",
    "google_ai": "Specific insights and recommendations for Google AI"
  }
}

Ensure all recommendations are specific, actionable, and based on the actual data provided.`
}

function parseInsightsResponse(response: string, results: AnalysisResults): AIInsights {
  try {
    // Try to extract JSON from the response
    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0])
      return parsed as AIInsights
    }
    
    // If no JSON found, create structured response from text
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
