import { scrapeAIPlatform } from './openrouter'
import { calculateVisibilityScore } from './scoring'
import { extractCompetitors } from './competitor-analysis'

export interface PlatformResult {
  platform: 'chatgpt' | 'perplexity' | 'google_ai' | 'deepseek' | 'claude'
  content: string
  visibilityScore: {
    totalScore: number
    brandMentions: number
    urlMentions: number
    firstMentionPosition: number
    contextQuality: 'comprehensive' | 'detailed' | 'basic' | 'minimal'
    sentiment?: {
      overall: 'positive' | 'neutral' | 'negative' | 'mixed'
      positiveCount: number
      neutralCount: number
      negativeCount: number
      confidence: number
    }
    breakdown: {
      mentionScore: number
      contextScore: number
      prominenceScore: number
      detailScore: number
    }
  }
  competitors: Competitor[]
}

export interface Competitor {
  name: string
  url?: string
  mentions: number
  platforms: string[]
  shareOfVoice: number
  favicon?: string
}

export interface AnalysisResults {
  overallScore: number
  platforms: PlatformResult[]
  allCompetitors: Competitor[]
  timestamp: string
}

export async function analyzeAIPlatforms(
  brandName: string, 
  websiteUrl?: string
): Promise<AnalysisResults> {
  const platforms = ['chatgpt', 'perplexity', 'google_ai', 'deepseek', 'claude'] as const
  const query = generateAnalysisQuery(brandName, websiteUrl)
  
  // Scrape all platforms in parallel with timeout handling
  const platformPromises = platforms.map(async (platform) => {
    try {
      console.log(`Starting analysis for ${platform}...`)
      const content = await scrapeAIPlatform(platform, query)
      
      if (!content || content.length < 10) {
        console.warn(`No meaningful content from ${platform}`)
        throw new Error(`No content received from ${platform}`)
      }
      
      const visibilityScore = calculateVisibilityScore(content, brandName, websiteUrl, platform)
      const competitors = extractCompetitors(content, brandName)
      
      console.log(`${platform} analysis complete: ${visibilityScore.totalScore} score, ${competitors.length} competitors`)
      
      return {
        platform,
        content,
        visibilityScore,
        competitors
      } as PlatformResult
    } catch (error) {
      console.error(`Error analyzing ${platform}:`, error)
      return {
        platform,
        content: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        visibilityScore: {
          totalScore: 0,
          brandMentions: 0,
          urlMentions: 0,
          firstMentionPosition: -1,
          contextQuality: 'minimal' as const,
          breakdown: {
            mentionScore: 0,
            contextScore: 0,
            prominenceScore: 0,
            detailScore: 0
          }
        },
        competitors: []
      } as PlatformResult
    }
  })

  const platformResults = await Promise.all(platformPromises)
  
  // Aggregate competitors across all platforms
  const allCompetitors = aggregateCompetitors(platformResults, brandName)
  
  // Calculate overall score
  const overallScore = Math.round(
    platformResults.reduce((sum, result) => sum + result.visibilityScore.totalScore, 0) / 
    platformResults.length
  )

  return {
    overallScore,
    platforms: platformResults,
    allCompetitors,
    timestamp: new Date().toISOString()
  }
}

function generateAnalysisQuery(brandName: string, websiteUrl?: string): string {
  return `Provide a structured brand visibility and competitive analysis for ${brandName}${websiteUrl ? ` (${websiteUrl})` : ''}. The output should include the following sections:

**Analysis**: A detailed overview of how the brand is represented, including visibility across LLM engines, sentiment, and positioning within its industry. Include commentary on services, strengths, weaknesses, and market perception.

**Brand Website Identified**: List the official website.

**Share of Voice**: Provide an estimated percentage of market visibility. 
IMPORTANT SCORING GUIDELINES:
- Major global brands (e.g., Amazon, Google, Apple, eBay, Microsoft) should score 70-95%
- Well-known industry leaders should score 40-70%
- Established niche brands should score 20-40%
- Smaller or newer brands should score 5-20%
Consider the brand's global reach, market cap, brand recognition, and dominance in their sector.

**Competitors Identified**: List at least 5–10 competitors mentioned alongside the brand, including their names and official URLs.

**Overall Summary**: Summarize the brand's role and position within the industry.

Format the response in clear sections with headings.`
}

function aggregateCompetitors(platformResults: PlatformResult[], brandName: string): Competitor[] {
  const competitorMap = new Map<string, Competitor>()
  const brandLower = brandName.toLowerCase()
  
  platformResults.forEach((result) => {
    result.competitors.forEach((competitor) => {
      // Skip competitors without valid URLs
      if (!competitor.url) return
      
      const key = competitor.name.toLowerCase()
      const competitorNameLower = competitor.name.toLowerCase()
      
      // Skip if it's the brand itself - more robust check
      if (competitorNameLower === brandLower || 
          competitorNameLower.includes(brandLower) || 
          brandLower.includes(competitorNameLower)) {
        console.log(`Skipping competitor "${competitor.name}" as it matches brand "${brandName}"`)
        return
      }
      
      // Additional check: skip generic terms that might slip through
      const genericTerms = ['official', 'website', 'estimated', 'share', 'justification']
      if (genericTerms.some(term => competitorNameLower === term)) {
        console.log(`Skipping generic term "${competitor.name}"`)
        return
      }
      
      if (competitorMap.has(key)) {
        const existing = competitorMap.get(key)!
        existing.mentions += competitor.mentions
        existing.platforms = [...new Set([...existing.platforms, result.platform])]
      } else {
        competitorMap.set(key, {
          ...competitor,
          platforms: [result.platform]
        })
      }
    })
  })
  
  const competitors = Array.from(competitorMap.values())
  const totalMentions = competitors.reduce((sum, comp) => sum + comp.mentions, 0)
  
  // Calculate share of voice
  competitors.forEach((competitor) => {
    competitor.shareOfVoice = totalMentions > 0 
      ? Math.round((competitor.mentions / totalMentions) * 100) 
      : 0
  })
  
  return competitors.sort((a, b) => b.mentions - a.mentions)
}
