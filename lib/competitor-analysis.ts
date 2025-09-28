import { Competitor, CompetitorContext, CompetitorIntelligence } from './ai-analysis'

export function extractCompetitors(content: string, brandName: string): Competitor[] {
  const competitors: Competitor[] = []
  const text = content.toLowerCase()
  const brandLower = brandName.toLowerCase()
  
  console.log(`Extracting competitors for ${brandName} from ${content.length} characters...`)
  
  // Look for structured competitor sections first
  const competitorSectionMatch = content.match(/\*\*Competitors?\s+Identified\*\*:?\s*([\s\S]*?)(?:\*\*|$)/i)
  if (competitorSectionMatch) {
    console.log('Found structured competitor section')
    const competitorSection = competitorSectionMatch[1]
    const structuredCompetitors = extractFromStructuredSection(competitorSection, brandLower)
    if (structuredCompetitors.length > 0) {
      return structuredCompetitors
    }
  }
  
  // Common competitor patterns - more specific and focused
  const competitorPatterns = [
    // Direct competitor mentions with context
    /(?:(?:main|top|direct|key)\s+)?(?:competitors?|alternatives?|rivals?)\s+(?:include|are|like)?\s*:?\s*([^.!?]{10,300})/gi,
    // Comparison patterns
    /(?:compared? to|versus|vs\.?|similar to|competes? with)\s+([^.!?]{5,150})/gi,
    // Industry/market specific patterns
    /(?:other\s+)?(?:popular|leading|top|main|key)\s+(?:email\s+validation|verification|marketing|saas|software|platform|service|tool)s?\s+(?:include|are)?\s*:?\s*([^.!?]{10,300})/gi,
    // Market leaders pattern
    /(?:market\s+leaders?|industry\s+leaders?|leading\s+(?:companies?|platforms?|tools?|services?))\s+(?:in\s+this\s+space\s+)?(?:include|are)?\s*:?\s*([^.!?]{10,300})/gi,
    // Direct competitor lists
    /(?:competes?\s+(?:directly\s+)?with|main\s+competition\s+includes?)\s*:?\s*([^.!?]{10,300})/gi,
    // List format patterns
    /(?:1\.|2\.|3\.|4\.|5\.|\-|\*)\s*([A-Z][a-zA-Z\s]+)(?:\s*\([^)]*\))?\s*(?:https?:\/\/[^\s]+)?/gi,
  ]
  
  const foundCompetitors = new Set<string>()
  
  competitorPatterns.forEach(pattern => {
    const matches = content.matchAll(pattern)
    
    for (const match of matches) {
      if (match[1]) {
        const candidateText = match[1].trim()
        const extractedNames = extractCompanyNames(candidateText, brandLower)
        extractedNames.forEach(name => foundCompetitors.add(name))
      }
    }
  })
  
  // Convert to competitor objects with intelligence
  foundCompetitors.forEach(name => {
    const mentions = countCompetitorMentions(content, name)
    const url = extractCompetitorUrl(content, name)
    const context = analyzeCompetitorContext(content, name, brandName)
    const intelligence = generateCompetitorIntelligence(content, name, brandName, context)
    
    competitors.push({
      name: formatCompanyName(name),
      url,
      mentions,
      platforms: [], // Will be set by the aggregation function
      shareOfVoice: 0, // Will be calculated by the aggregation function
      favicon: url ? generateFaviconUrl(url) : undefined,
      context,
      intelligence
    })
  })
  
  return competitors
    .filter(comp => comp.mentions > 0 && comp.url && isRealCompanyDomain(comp.url))
    .sort((a, b) => b.mentions - a.mentions)
    .slice(0, 10) // Top 10 competitors
}

function extractCompanyNames(text: string, excludeBrand: string): string[] {
  const names: string[] = []
  
  // Split by common separators, including "and", "or", commas, etc.
  const candidates = text
    .split(/[,;]|(?:\s+and\s+)|(?:\s+or\s+)|(?:\s*,\s*)|(?:\s*;\s*)/)
    .map(s => s.trim())
    .filter(s => s.length > 0)
  
  candidates.forEach(candidate => {
    // Clean up the candidate
    let cleaned = candidate
      .replace(/^(?:such as|including|like|namely|for example)\s+/i, '')
      .replace(/\([^)]*\)/g, '') // Remove parentheses content
      .replace(/[""''`*]/g, '') // Remove quotes and asterisks
      .replace(/^\d+\.\s*/, '') // Remove list numbers
      .replace(/^[-*•]\s*/, '') // Remove bullet points
      .replace(/\s*[-–]\s*https?:\/\/[^\s]+/g, '') // Remove URLs
      .trim()
    
    // Skip if it's the brand we're analyzing or too short
    if (cleaned.toLowerCase().includes(excludeBrand.toLowerCase()) || cleaned.length < 3) {
      return
    }
    
    // Skip obvious invalid patterns
    const lowerCleaned = cleaned.toLowerCase()
    if (lowerCleaned.includes('official') || 
        lowerCleaned.includes('website') || 
        lowerCleaned.includes('share') || 
        lowerCleaned.includes('voice') || 
        lowerCleaned.includes('estimated') ||
        lowerCleaned.includes('justification')) {
      return
    }
    
    // Extract potential company name
    const companyName = extractSingleCompanyName(cleaned)
    if (companyName && isValidCompanyName(companyName)) {
      names.push(companyName)
    }
  })
  
  return [...new Set(names)] // Remove duplicates
}

function extractFromStructuredSection(section: string, excludeBrand: string): Competitor[] {
  const competitors: Competitor[] = []
  console.log('Parsing structured competitor section:', section.substring(0, 200))
  
  // More flexible patterns to extract competitors with URLs
  const patterns = [
    // Pattern: Company Name - website.com or Company Name: website.com
    /([A-Z][a-zA-Z\s&.]{2,30}?)\s*[-:–]\s*(https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gm,
    // Pattern: Company Name (website.com)
    /([A-Z][a-zA-Z\s&.]{2,30}?)\s*\(\s*(https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\s*\)/gm,
    // Pattern: 1. Company Name - website.com
    /\d+\.\s*([A-Z][a-zA-Z\s&.]{2,30}?)\s*[-–]\s*(https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gm,
    // Pattern for table format: | Company Name | website.com |
    /\|\s*([A-Z][a-zA-Z\s&.]{2,30}?)\s*\|\s*(https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\s*\|/gm,
    // Pattern: **Company Name** - website.com
    /\*\*([A-Z][a-zA-Z\s&.]{2,30}?)\*\*\s*[-:–]?\s*(https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gm
  ]
  
  for (const pattern of patterns) {
    const matches = section.matchAll(pattern)
    
    for (const match of matches) {
      let name = match[1]?.trim()
      const url = match[2]?.trim()
      
      if (!name || !url) continue
      
      // Clean up the name
      name = name.replace(/[*"'`]/g, '').trim()
      
      // Basic validation
      if (name.toLowerCase().includes(excludeBrand.toLowerCase()) || 
          name.toLowerCase() === excludeBrand.toLowerCase()) {
        continue
      }
      
      // Skip obvious generic terms
      const lowerName = name.toLowerCase()
      if (lowerName.includes('official') || 
          lowerName.includes('website') || 
          lowerName.includes('share') || 
          lowerName.includes('voice') || 
          lowerName.includes('estimated') ||
          lowerName.includes('justification') ||
          lowerName.length < 3) {
        continue
      }
      
      if (isValidUrl(url) && isRealCompanyDomain(url)) {
        const context = analyzeCompetitorContext(section, name, excludeBrand)
        const intelligence = generateCompetitorIntelligence(section, name, excludeBrand, context)
        
        competitors.push({
          name: formatCompanyName(name),
          url: url,
          mentions: 1,
          platforms: [],
          shareOfVoice: 0,
          favicon: generateFaviconUrl(url),
          context,
          intelligence
        })
      }
    }
  }
  
  console.log(`Extracted ${competitors.length} competitors from structured section`)
  return competitors
}

function isValidUrl(url: string): boolean {
  try {
    const urlObj = new URL(url)
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:'
  } catch {
    return false
  }
}

function isRealCompanyDomain(url: string): boolean {
  try {
    const urlObj = new URL(url)
    const domain = urlObj.hostname.toLowerCase()
    
    // Filter out invalid domains
    const invalidDomains = [
      'example.com',
      'test.com',
      'placeholder.com',
      'domain.com',
      'website.com',
      'site.com'
    ]
    
    // Must have proper TLD
    const validTlds = ['.com', '.io', '.net', '.org', '.co', '.ai', '.app']
    const hasValidTld = validTlds.some(tld => domain.endsWith(tld))
    
    // Must not be in invalid list
    const isNotInvalid = !invalidDomains.includes(domain)
    
    // Must have reasonable length
    const isReasonableLength = domain.length >= 5 && domain.length <= 50
    
    return hasValidTld && isNotInvalid && isReasonableLength
  } catch {
    return false
  }
}

function isGenericTerm(name: string): boolean {
  const genericTerms = [
    'visibility', 'pricing', 'features', 'benefits', 'advantages',
    'comparison', 'review', 'analysis', 'overview', 'summary',
    'introduction', 'conclusion', 'recommendation', 'alternative',
    'solution', 'service', 'platform', 'tool', 'software',
    'email', 'validation', 'verification', 'deliverability',
    'marketing', 'automation', 'integration', 'api', 'accuracy'
  ]
  
  return genericTerms.includes(name.toLowerCase())
}

function extractSingleCompanyName(text: string): string | null {
  // Remove common prefixes/suffixes
  let cleaned = text
    .replace(/^(?:the\s+)?/i, '')
    .replace(/\s+(?:inc\.?|corp\.?|llc|ltd\.?|company|co\.?)$/i, '')
    .trim()
  
  // Must be reasonable length
  if (cleaned.length < 2 || cleaned.length > 50) {
    return null
  }
  
  // Should start with capital letter or number
  if (!/^[A-Z0-9]/.test(cleaned)) {
    return null
  }
  
  return cleaned
}

function isValidCompanyName(name: string): boolean {
  // Simple blacklist of obvious invalid terms
  const invalidTerms = [
    'official', 'website', 'share', 'voice', 'estimated', 'justification', 
    'brand', 'visibility', 'percentage', 'analysis', 'summary', 'overview', 
    'report', 'identified', 'competitor', 'market', 'industry', 'platform',
    'service', 'solution', 'tool', 'feature', 'option', 'alternative'
  ]
  
  const lowerName = name.toLowerCase().trim()
  
  // Must have reasonable length
  if (lowerName.length < 2 || lowerName.length > 50) {
    return false
  }
  
  // Must contain at least one letter
  if (!/[a-zA-Z]/.test(name)) {
    return false
  }
  
  // Skip if it's just a number or contains "identified X" pattern
  if (/^\d+$/.test(lowerName) || /identified\s+\d+/.test(lowerName)) {
    return false
  }
  
  // Skip if it's an exact match for invalid terms
  if (invalidTerms.includes(lowerName)) {
    return false
  }
  
  // Skip if it's mostly invalid terms
  const words = lowerName.split(/\s+/)
  const invalidWordCount = words.filter(word => invalidTerms.includes(word)).length
  if (invalidWordCount > words.length / 2) {
    return false
  }
  
  return true
}

function countCompetitorMentions(content: string, competitorName: string): number {
  const regex = new RegExp(escapeRegExp(competitorName), 'gi')
  return (content.match(regex) || []).length
}

function extractCompetitorUrl(content: string, competitorName: string): string | undefined {
  // Look for URLs near competitor mentions
  const namePattern = escapeRegExp(competitorName)
  const urlPattern = /https?:\/\/[^\s<>"]+/g
  
  // Find all URLs in content
  const urls = content.match(urlPattern) || []
  
  // Look for URLs that contain the company name or are mentioned nearby
  for (const url of urls) {
    const domain = extractDomain(url)
    
    // Check if domain contains company name
    if (domain.toLowerCase().includes(competitorName.toLowerCase().replace(/\s+/g, ''))) {
      return url
    }
  }
  
  // Look for URLs mentioned within 100 characters of the competitor name
  const nameRegex = new RegExp(namePattern, 'gi')
  const matches = [...content.matchAll(nameRegex)]
  
  for (const match of matches) {
    const start = Math.max(0, match.index! - 100)
    const end = Math.min(content.length, match.index! + match[0].length + 100)
    const context = content.slice(start, end)
    
    const contextUrls = context.match(urlPattern)
    if (contextUrls && contextUrls.length > 0) {
      return contextUrls[0]
    }
  }
  
  return undefined
}

function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url)
    return urlObj.hostname.replace(/^www\./, '')
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]
  }
}

function formatCompanyName(name: string): string {
  // Capitalize first letter of each word
  return name
    .split(/\s+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

function generateFaviconUrl(url: string): string | undefined {
  try {
    const domain = extractDomain(url)
    // Use Google favicon service with proper encoding
    return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=32`
  } catch {
    return undefined
  }
}

function analyzeCompetitorContext(content: string, competitorName: string, brandName: string): CompetitorContext {
  const text = content.toLowerCase()
  const competitor = competitorName.toLowerCase()
  const brand = brandName.toLowerCase()
  
  // Find contexts where competitor is mentioned
  const mentions = []
  let index = 0
  
  while ((index = text.indexOf(competitor, index)) !== -1) {
    const start = Math.max(0, index - 150)
    const end = Math.min(text.length, index + competitor.length + 150)
    mentions.push(text.slice(start, end))
    index += competitor.length
  }
  
  const fullContext = mentions.join(' ')
  
  // Analyze different contexts
  const context: CompetitorContext = {
    pricing: countContextMentions(fullContext, [
      /price|pricing|cost|expensive|cheap|affordable|subscription|plan|fee/g
    ]),
    features: countContextMentions(fullContext, [
      /feature|functionality|capability|tool|integration|api|interface/g
    ]),
    market: countContextMentions(fullContext, [
      /market|leader|share|position|dominant|established|popular|leading/g
    ]),
    alternatives: countContextMentions(fullContext, [
      /alternative|instead|replacement|substitute|option|choice/g
    ]),
    comparison: countContextMentions(fullContext, [
      /compared? to|versus|vs\.|better than|worse than|similar to/g
    ])
  }
  
  return context
}

function generateCompetitorIntelligence(
  content: string, 
  competitorName: string, 
  brandName: string,
  context: CompetitorContext
): CompetitorIntelligence {
  const text = content.toLowerCase()
  const competitor = competitorName.toLowerCase()
  const brand = brandName.toLowerCase()
  
  // Extract competitor context sections
  const competitorSections = []
  let index = 0
  
  while ((index = text.indexOf(competitor, index)) !== -1) {
    const start = Math.max(0, index - 200)
    const end = Math.min(text.length, index + competitor.length + 200)
    competitorSections.push(content.slice(start, end)) // Use original case for better analysis
    index += competitor.length
  }
  
  const fullContext = competitorSections.join(' ')
  
  // Determine strengths based on context
  const strengths: string[] = []
  if (context.pricing > context.features) {
    strengths.push(detectPricingStrength(fullContext, competitor))
  }
  if (context.features >= context.pricing) {
    strengths.push(detectFeatureStrength(fullContext, competitor))
  }
  if (context.market > 1) {
    strengths.push(detectMarketStrength(fullContext, competitor))
  }
  
  // Determine positioning relative to your brand
  const positioning = determineCompetitivePositioning(fullContext, competitor, brand)
  
  // Analyze sentiment of competitor mentions
  const mentionSentiment = analyzeCompetitorSentiment(fullContext, competitor)
  
  // Determine competitive gap
  const competitiveGap = determineCompetitiveGap(fullContext, competitor, brand, context)
  
  // Generate actionable insight
  const actionableInsight = generateActionableInsight(
    competitorName, 
    brandName,
    strengths, 
    positioning, 
    context,
    competitiveGap
  )
  
  return {
    strengths: strengths.filter(s => s.length > 0).slice(0, 3), // Top 3 strengths
    positioning,
    mentionSentiment,
    competitiveGap,
    actionableInsight
  }
}

function countContextMentions(text: string, patterns: RegExp[]): number {
  return patterns.reduce((count, pattern) => {
    const matches = text.match(pattern)
    return count + (matches ? matches.length : 0)
  }, 0)
}

function detectPricingStrength(context: string, competitor: string): string {
  const lowerContext = context.toLowerCase()
  
  if (lowerContext.includes('expensive') || lowerContext.includes('premium')) {
    return 'Premium pricing'
  }
  if (lowerContext.includes('affordable') || lowerContext.includes('cheap') || lowerContext.includes('budget')) {
    return 'Cost-effective pricing'
  }
  if (lowerContext.includes('flexible') || lowerContext.includes('scalable')) {
    return 'Flexible pricing'
  }
  
  return 'Competitive pricing'
}

function detectFeatureStrength(context: string, competitor: string): string {
  const lowerContext = context.toLowerCase()
  
  if (lowerContext.includes('advanced') || lowerContext.includes('sophisticated')) {
    return 'Advanced features'
  }
  if (lowerContext.includes('simple') || lowerContext.includes('easy') || lowerContext.includes('intuitive')) {
    return 'User-friendly interface'
  }
  if (lowerContext.includes('integration') || lowerContext.includes('api')) {
    return 'Strong integrations'
  }
  if (lowerContext.includes('comprehensive') || lowerContext.includes('complete')) {
    return 'Comprehensive solution'
  }
  
  return 'Core functionality'
}

function detectMarketStrength(context: string, competitor: string): string {
  const lowerContext = context.toLowerCase()
  
  if (lowerContext.includes('leader') || lowerContext.includes('dominant')) {
    return 'Market leader'
  }
  if (lowerContext.includes('established') || lowerContext.includes('trusted')) {
    return 'Established player'
  }
  if (lowerContext.includes('popular') || lowerContext.includes('widely used')) {
    return 'Popular choice'
  }
  
  return 'Market presence'
}

function determineCompetitivePositioning(context: string, competitor: string, brand: string): string {
  const lowerContext = context.toLowerCase()
  
  // Look for positioning indicators
  if (lowerContext.includes('enterprise') || lowerContext.includes('large business')) {
    return 'Enterprise-focused'
  }
  if (lowerContext.includes('small business') || lowerContext.includes('startup')) {
    return 'SMB-focused'
  }
  if (lowerContext.includes('premium') || lowerContext.includes('high-end')) {
    return 'Premium market'
  }
  if (lowerContext.includes('budget') || lowerContext.includes('affordable')) {
    return 'Budget-friendly'
  }
  if (lowerContext.includes('niche') || lowerContext.includes('specialized')) {
    return 'Specialized solution'
  }
  
  return 'Direct competitor'
}

function analyzeCompetitorSentiment(context: string, competitor: string): 'positive' | 'neutral' | 'negative' {
  const lowerContext = context.toLowerCase()
  
  const positiveWords = ['better', 'superior', 'excellent', 'leading', 'best', 'strong', 'good', 'reliable']
  const negativeWords = ['worse', 'inferior', 'weak', 'limited', 'lacking', 'poor', 'expensive', 'complicated']
  
  const positiveCount = positiveWords.filter(word => lowerContext.includes(word)).length
  const negativeCount = negativeWords.filter(word => lowerContext.includes(word)).length
  
  if (positiveCount > negativeCount + 1) return 'positive'
  if (negativeCount > positiveCount + 1) return 'negative'
  return 'neutral'
}

function determineCompetitiveGap(
  context: string, 
  competitor: string, 
  brand: string,
  competitorContext: CompetitorContext
): 'ahead' | 'similar' | 'behind' {
  const lowerContext = context.toLowerCase()
  
  // Look for direct comparison indicators
  if (lowerContext.includes(`${competitor} is better`) || 
      lowerContext.includes(`${competitor} outperforms`) ||
      lowerContext.includes(`${competitor} leads`)) {
    return 'ahead'
  }
  
  if (lowerContext.includes(`${brand} is better`) || 
      lowerContext.includes(`${brand} outperforms`) ||
      lowerContext.includes(`${brand} leads`)) {
    return 'behind'
  }
  
  // Analyze context strength - if competitor has strong market presence, likely ahead
  if (competitorContext.market > 2 && competitorContext.features > 1) {
    return 'ahead'
  }
  
  // If only mentioned as alternative with low context, likely behind
  if (competitorContext.alternatives > competitorContext.features && competitorContext.market === 0) {
    return 'behind'
  }
  
  return 'similar'
}

function generateActionableInsight(
  competitorName: string,
  brandName: string,
  strengths: string[],
  positioning: string,
  context: CompetitorContext,
  competitiveGap: 'ahead' | 'similar' | 'behind'
): string {
  const topStrength = strengths[0] || 'core features'
  
  // Pricing-focused insights
  if (context.pricing > context.features && context.pricing > context.market) {
    if (competitiveGap === 'ahead') {
      return `${competitorName} is positioned as a pricing leader. Consider highlighting your unique value proposition beyond price.`
    } else {
      return `${competitorName} competes on pricing. Opportunity to emphasize superior features or customer value.`
    }
  }
  
  // Feature-focused insights
  if (context.features >= context.pricing && context.features > context.market) {
    if (competitiveGap === 'ahead') {
      return `${competitorName} is recognized for ${topStrength}. Focus on differentiating your feature set or improving user experience.`
    } else {
      return `${competitorName} competes on features. Opportunity to showcase your advanced capabilities.`
    }
  }
  
  // Market positioning insights
  if (context.market > context.features && context.market > context.pricing) {
    return `${competitorName} has strong market presence. Focus on thought leadership and unique market positioning.`
  }
  
  // Alternative/replacement context
  if (context.alternatives > 2) {
    return `${competitorName} is often mentioned as an alternative. Opportunity to create direct comparison content highlighting your advantages.`
  }
  
  // Default insight
  return `${competitorName} is a ${positioning.toLowerCase()} competitor. Consider creating targeted content that addresses their key strengths.`
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
