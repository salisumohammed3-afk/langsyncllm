import { scrapeAIPlatform } from './openrouter'
import { calculateVisibilityScore } from './scoring'
import { extractCompetitors } from './competitor-analysis'
import { SimilarCompany } from './ocean'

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
  shareOfVoice: number // Keep for backward compatibility, will be deprecated
  visibilityScore: number // NEW: Full visibility score 0-100 like main brand
  favicon?: string
  // Intelligence features
  context: CompetitorContext
  intelligence: CompetitorIntelligence
}

export interface AnalysisResults {
  overallScore: number
  platforms: PlatformResult[]
  allCompetitors: Competitor[]
  similarCompanies?: SimilarCompany[]
  timestamp: string
}

export async function analyzeAIPlatforms(
  brandName: string, 
  websiteUrl: string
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

function generateAnalysisQuery(brandName: string, websiteUrl: string): string {
  return `Provide a structured brand visibility and competitive analysis for ${brandName} (${websiteUrl}). The output should include the following sections:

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
        
        // Merge visibility scores - take the highest as it represents best visibility across platforms
        existing.visibilityScore = Math.max(existing.visibilityScore, competitor.visibilityScore)
        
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
  
  // First pass: Calculate base shares without boosts
  const baseShares: { [key: string]: number } = {}
  competitors.forEach((competitor) => {
    if (topTotalMentions > 0 && topCompetitors.some(top => top.name === competitor.name)) {
      baseShares[competitor.name] = (competitor.mentions / topTotalMentions) * 100
    } else {
      baseShares[competitor.name] = (competitor.mentions / Math.max(topTotalMentions, 10)) * 100
    }
  })
  
  // Apply minimums and caps, then normalize to ensure total doesn't exceed 100%
  const targetShares: { [key: string]: number } = {}
  competitors.forEach((competitor) => {
    let share = baseShares[competitor.name]
    
    // Apply minimum thresholds
    if (competitor.mentions >= 5) {
      share = Math.max(share, 12) // Min 12% for high-mention competitors
    } else if (competitor.mentions >= 3) {
      share = Math.max(share, 8) // Min 8% for medium-mention competitors  
    } else if (competitor.mentions >= 2) {
      share = Math.max(share, 5) // Min 5% for low-mention competitors
    }
    
    // Cap individual shares
    share = Math.min(share, 35) // Max 35% for any single competitor
    
    targetShares[competitor.name] = share
  })
  
  // Normalize shares to ensure total ≤ 100% (with some room for "Others")
  const totalTargetShare = Object.values(targetShares).reduce((sum, share) => sum + share, 0)
  const maxAllowedTotal = 85 // Leave 15% for "Others" and realism
  
  if (totalTargetShare > maxAllowedTotal) {
    const scaleFactor = maxAllowedTotal / totalTargetShare
    Object.keys(targetShares).forEach(name => {
      targetShares[name] = targetShares[name] * scaleFactor
    })
  }
  
  // Apply platform boost AFTER normalization (small boost only)
  competitors.forEach((competitor) => {
    let finalShare = targetShares[competitor.name] || 0
    
    // Small boost for multi-platform presence (max 20% boost)
    if (competitor.platforms.length > 1) {
      const platformBoost = 1 + (Math.min(competitor.platforms.length - 1, 3) * 0.05) // Max 15% boost
      finalShare = Math.min(finalShare * platformBoost, 40) // Still cap at 40%
    }
    
    competitor.shareOfVoice = Math.round(Math.max(finalShare, 1)) // Minimum 1%
  })
  
  // Sort by visibility score (primary) then by mentions (secondary)
  return competitors.sort((a, b) => {
    if (b.visibilityScore !== a.visibilityScore) {
      return b.visibilityScore - a.visibilityScore
    }
    return b.mentions - a.mentions
  })
}
