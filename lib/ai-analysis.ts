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

export interface CompetitorContext {
  pricing: number        // mentions in pricing context
  features: number       // mentions in features context  
  market: number         // mentions in market position context
  alternatives: number   // mentions as alternative/replacement
  comparison: number     // direct comparisons
}

export interface CompetitorIntelligence {
  strengths: string[]           // what they're known for
  positioning: string          // market position vs your brand
  mentionSentiment: 'positive' | 'neutral' | 'negative'
  competitiveGap: 'ahead' | 'similar' | 'behind'  // relative to your brand
  actionableInsight: string    // specific recommendation
}

export interface Competitor {
  name: string
  url?: string
  mentions: number
  platforms: string[]
  shareOfVoice: number
  favicon?: string
  // NEW: Intelligence features
  context: CompetitorContext
  intelligence: CompetitorIntelligence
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
        
        // Merge context data
        existing.context.pricing += competitor.context.pricing
        existing.context.features += competitor.context.features
        existing.context.market += competitor.context.market
        existing.context.alternatives += competitor.context.alternatives
        existing.context.comparison += competitor.context.comparison
        
        // Update intelligence based on merged data - use the most comprehensive one
        if (competitor.intelligence.strengths.length > existing.intelligence.strengths.length) {
          existing.intelligence = competitor.intelligence
        }
      } else {
        competitorMap.set(key, {
          ...competitor,
          platforms: [result.platform]
        })
      }
    })
  })
  
  const competitors = Array.from(competitorMap.values())
  
  // Filter out competitors with very low mentions (noise reduction)
  const relevantCompetitors = competitors.filter(comp => comp.mentions >= 2)
  
  // Calculate share of voice based on top competitors only (more meaningful percentages)
  const topCompetitors = relevantCompetitors
    .sort((a, b) => b.mentions - a.mentions)
    .slice(0, 8) // Top 8 most mentioned competitors
  
  const topTotalMentions = topCompetitors.reduce((sum, comp) => sum + comp.mentions, 0)
  
  // Calculate share of voice with boosts for multi-platform presence
  competitors.forEach((competitor) => {
    let baseMentions = competitor.mentions
    
    // Boost for appearing on multiple platforms
    const platformBoost = Math.max(1, competitor.platforms.length * 0.2)
    const adjustedMentions = baseMentions * platformBoost
    
    // Calculate share of voice based on top competitors pool
    if (topTotalMentions > 0 && topCompetitors.some(top => top.name === competitor.name)) {
      competitor.shareOfVoice = Math.round((adjustedMentions / topTotalMentions) * 100)
      
      // Apply minimum thresholds to avoid very low scores
      if (competitor.mentions >= 5) {
        competitor.shareOfVoice = Math.max(competitor.shareOfVoice, 15) // Min 15% for high-mention competitors
      } else if (competitor.mentions >= 3) {
        competitor.shareOfVoice = Math.max(competitor.shareOfVoice, 10) // Min 10% for medium-mention competitors
      } else if (competitor.mentions >= 2) {
        competitor.shareOfVoice = Math.max(competitor.shareOfVoice, 5) // Min 5% for low-mention competitors
      }
      
      // Cap at reasonable maximum
      competitor.shareOfVoice = Math.min(competitor.shareOfVoice, 40)
    } else {
      // For competitors not in top pool, give them a small share
      competitor.shareOfVoice = Math.min(5, Math.round((competitor.mentions / Math.max(topTotalMentions, 10)) * 100))
    }
  })
  
  return competitors.sort((a, b) => b.mentions - a.mentions)
}
