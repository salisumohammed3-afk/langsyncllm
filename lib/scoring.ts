export interface VisibilityScore {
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

export function calculateVisibilityScore(
  content: string,
  brandName: string,
  websiteUrl?: string,
  platform?: string
): VisibilityScore {
  const text = content.toLowerCase()
  const brandLower = brandName.toLowerCase()
  const urlLower = websiteUrl?.toLowerCase() || ''
  
  console.log(`Calculating visibility score for ${brandName}...`)
  console.log(`Content length: ${content.length} characters`)
  console.log(`Content preview:`, content.substring(0, 800))
  
  // Multiple patterns to find explicit visibility/share percentages
  const percentagePatterns = [
    // Share of Voice section
    /\*\*Share\s+of\s+Voice\*\*:?\s*[\s\S]*?(\d+(?:\.\d+)?)%/i,
    // Market share patterns
    /market\s+share.*?(\d+(?:\.\d+)?)%/i,
    // Visibility patterns
    /visibility.*?(\d+(?:\.\d+)?)%/i,
    // Estimated percentage
    /estimated.*?(\d+(?:\.\d+)?)%/i,
    // Share patterns
    /share.*?(\d+(?:\.\d+)?)%/i,
    // Voice patterns
    /voice.*?(\d+(?:\.\d+)?)%/i
  ]
  
  // Check if this is a major global brand
  const majorBrands = [
    'amazon', 'google', 'microsoft', 'apple', 'facebook', 'meta', 'ebay', 
    'alibaba', 'walmart', 'tesla', 'netflix', 'uber', 'airbnb', 'paypal',
    'stripe', 'shopify', 'twitter', 'linkedin', 'instagram', 'youtube',
    'tiktok', 'snapchat', 'spotify', 'adobe', 'salesforce', 'oracle'
  ]
  
  const isMajorBrand = majorBrands.includes(brandLower)
  
  for (const pattern of percentagePatterns) {
    const match = content.match(pattern)
    if (match) {
      let explicitScore = parseFloat(match[1])
      console.log(`Found explicit score using pattern: ${explicitScore}%`)
      
      // Validate if the explicit score is realistic for the brand type
      const isRealisticScore = validateExplicitScore(explicitScore, brandName, isMajorBrand, platform)
      
      if (!isRealisticScore) {
        console.log(`Explicit score ${explicitScore}% seems unrealistic for ${brandName} from ${platform || 'unknown platform'}, falling back to calculated score`)
        break // Exit pattern matching and use fallback calculation
      }
      
      // For major brands, ensure minimum visibility score
      if (isMajorBrand && explicitScore < 70) {
        console.log(`Adjusting score for major brand ${brandName}: ${explicitScore}% -> ${Math.max(70, explicitScore)}%`)
        explicitScore = Math.max(70, explicitScore)
      }
      
      if (explicitScore >= 0 && explicitScore <= 100) {
      return {
        totalScore: Math.round(explicitScore),
        brandMentions: countMentions(text, brandLower),
        urlMentions: websiteUrl ? countUrlMentions(text, urlLower) : 0,
        firstMentionPosition: findFirstMentionPosition(text, brandLower),
        contextQuality: assessContextQuality(content, brandName),
        sentiment: analyzeSentiment(content, brandName),
        breakdown: {
          mentionScore: Math.round(explicitScore * 0.6),
          contextScore: Math.round(explicitScore * 0.25),
          prominenceScore: Math.round(explicitScore * 0.1),
          detailScore: Math.round(explicitScore * 0.05)
        }
      }
      }
    }
  }
  
  // Count brand mentions
  const brandMentions = countMentions(text, brandLower)
  console.log(`Brand mentions found: ${brandMentions}`)
  
  // Count URL/domain mentions
  const urlMentions = websiteUrl ? countUrlMentions(text, urlLower) : 0
  console.log(`URL mentions found: ${urlMentions}`)
  
  // Find first mention position
  const firstMentionPosition = findFirstMentionPosition(text, brandLower)
  
  // Assess context quality
  const contextQuality = assessContextQuality(content, brandName)
  console.log(`Context quality: ${contextQuality}`)
  
  // Calculate component scores
  const mentionScore = calculateMentionScore(brandMentions, urlMentions)
  const contextScore = calculateContextScore(content, brandName)
  const prominenceScore = calculateProminenceScore(firstMentionPosition, content.length)
  const detailScore = calculateDetailScore(content, brandName)
  
  console.log(`Score breakdown: mention=${mentionScore}, context=${contextScore}, prominence=${prominenceScore}, detail=${detailScore}`)
  
  // Total score (max 100)
  let totalScore = Math.min(100, mentionScore + contextScore + prominenceScore + detailScore)
  
  // Apply universal caps - no calculated score should exceed realistic maximums
  const maxCalculatedScore = isMajorBrand ? 90 : 65 // Universal cap for all platforms
  if (totalScore > maxCalculatedScore) {
    console.log(`Capping calculated score for ${brandName} from ${platform || 'unknown platform'}: ${totalScore} -> ${maxCalculatedScore}`)
    totalScore = maxCalculatedScore
  }
  
  // Apply additional platform-specific caps if needed
  if (platform === 'google_ai') {
    // Google AI gets even stricter caps due to inflation tendency
    const maxGoogleAIScore = isMajorBrand ? 85 : 60
    if (totalScore > maxGoogleAIScore) {
      console.log(`Applying additional Google AI cap for ${brandName}: ${totalScore} -> ${maxGoogleAIScore}`)
      totalScore = maxGoogleAIScore
    }
  }
  
  // For major brands, ensure minimum score of 70 (but respect platform caps)
  if (isMajorBrand && totalScore < 70) {
    const minScore = platform === 'google_ai' ? Math.min(70, 85) : 70
    console.log(`Adjusting fallback score for major brand ${brandName}: ${totalScore} -> ${minScore}`)
    totalScore = minScore
  }
  
  return {
    totalScore: Math.round(totalScore),
    brandMentions,
    urlMentions,
    firstMentionPosition,
    contextQuality,
    sentiment: analyzeSentiment(content, brandName),
    breakdown: {
      mentionScore: Math.round(mentionScore),
      contextScore: Math.round(contextScore),
      prominenceScore: Math.round(prominenceScore),
      detailScore: Math.round(detailScore)
    }
  }
}

function countMentions(text: string, brand: string): number {
  const regex = new RegExp(escapeRegExp(brand), 'gi')
  return (text.match(regex) || []).length
}

function countUrlMentions(text: string, url: string): number {
  // Extract domain from URL
  const domain = url.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]
  const regex = new RegExp(escapeRegExp(domain), 'gi')
  return (text.match(regex) || []).length
}

function findFirstMentionPosition(text: string, brand: string): number {
  const index = text.indexOf(brand)
  return index === -1 ? -1 : index
}

function assessContextQuality(content: string, brandName: string): 'comprehensive' | 'detailed' | 'basic' | 'minimal' {
  const text = content.toLowerCase()
  const brand = brandName.toLowerCase()
  
  // Find brand context (200 chars around each mention)
  const mentions = []
  let index = 0
  
  while ((index = text.indexOf(brand, index)) !== -1) {
    const start = Math.max(0, index - 100)
    const end = Math.min(text.length, index + brand.length + 100)
    mentions.push(text.slice(start, end))
    index += brand.length
  }
  
  const totalContext = mentions.join(' ')
  const contextLength = totalContext.length
  const wordCount = totalContext.split(/\s+/).length
  
  // Quality indicators
  const hasFeatures = /features?|functionality|capabilities|tools?|services?/.test(totalContext)
  const hasPricing = /price|pricing|cost|fee|subscription|plan/.test(totalContext)
  const hasComparison = /compared? to|versus|vs\.|alternative|competitor/.test(totalContext)
  const hasDetails = /founded|established|company|business|industry/.test(totalContext)
  
  const qualityScore = [hasFeatures, hasPricing, hasComparison, hasDetails].filter(Boolean).length
  
  if (contextLength > 800 && wordCount > 120 && qualityScore >= 3) {
    return 'comprehensive'
  } else if (contextLength > 400 && wordCount > 60 && qualityScore >= 2) {
    return 'detailed'
  } else if (contextLength > 200 && wordCount > 30 && qualityScore >= 1) {
    return 'basic'
  } else {
    return 'minimal'
  }
}

function calculateMentionScore(brandMentions: number, urlMentions: number): number {
  // Base score from mentions (max 60 points)
  const mentionPoints = Math.min(60, (brandMentions * 10) + (urlMentions * 5))
  return mentionPoints
}

function calculateContextScore(content: string, brandName: string): number {
  const textLength = content.length
  const brandMentions = countMentions(content.toLowerCase(), brandName.toLowerCase())
  
  if (brandMentions === 0) return 0
  
  // Context coverage ratio (max 25 points)
  const coverageRatio = Math.min(1, textLength / 2000) // Normalize to 2000 chars
  return coverageRatio * 25
}

function calculateProminenceScore(firstMentionPosition: number, totalLength: number): number {
  if (firstMentionPosition === -1) return 0
  
  // Earlier mentions get higher scores (max 15 points)
  const positionRatio = firstMentionPosition / totalLength
  
  if (positionRatio <= 0.1) return 15  // First 10%
  if (positionRatio <= 0.25) return 12 // First 25%
  if (positionRatio <= 0.5) return 8   // First 50%
  if (positionRatio <= 0.75) return 4  // First 75%
  return 1 // After 75%
}

function calculateDetailScore(content: string, brandName: string): number {
  const text = content.toLowerCase()
  
  // Look for detailed information indicators
  const detailIndicators = [
    /features?|functionality|capabilities/,
    /price|pricing|cost|subscription/,
    /founded|established|history/,
    /industry|market|sector/,
    /competitors?|alternatives?/,
    /reviews?|ratings?|testimonials?/,
    /integrations?|compatibility/,
    /support|documentation|help/
  ]
  
  const foundIndicators = detailIndicators.filter(regex => regex.test(text)).length
  
  // Max 10 points for detailed information
  return Math.min(10, foundIndicators * 1.25)
}

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function validateExplicitScore(score: number, brandName: string, isMajorBrand: boolean, platform?: string): boolean {
  const brandLower = brandName.toLowerCase()
  
  // Well-known industry leaders that should have moderate-high scores
  const industryLeaders = [
    'hubspot', 'mailchimp', 'sendgrid', 'constant contact', 'aweber', 'convertkit',
    'drip', 'klaviyo', 'activecampaign', 'getresponse', 'campaign monitor',
    'sendinblue', 'moosend', 'mailjet', 'benchmark', 'emma', 'vertical response',
    'icontact', 'mad mimi', 'mailerlite', 'omnisend', 'sendlane', 'autopilot',
    'marketo', 'pardot', 'eloqua', 'infusionsoft', 'ontraport', 'sharpspring',
    'salesforce', 'hubspot', 'zoho', 'pipedrive', 'freshworks', 'intercom',
    'zendesk', 'drift', 'livechat', 'olark', 'crisp', 'tidio', 'uservoice',
    'freshdesk', 'help scout', 'kayako', 'groove', 'desk', 'teamwork',
    'monday', 'asana', 'trello', 'basecamp', 'jira', 'confluence',
    'slack', 'discord', 'teams', 'zoom', 'skype', 'gotomeeting',
    'webex', 'bluejeans', 'whereby', 'meet', 'hangouts'
  ]
  
  // Established niche brands
  const nicheBrands = [
    'lemlist', 'woodpecker', 'reply', 'saleshandy', 'gmass', 'mixmax',
    'boomerang', 'rightinbox', 'streak', 'copper', 'nimble', 'insightly',
    'capsule', 'less annoying crm', 'really simple systems', 'apptivo',
    'bitrix24', 'sugar crm', 'vtiger', 'suite crm', 'fat free crm'
  ]
  
  const isIndustryLeader = industryLeaders.includes(brandLower)
  const isNicheBrand = nicheBrands.includes(brandLower)
  
  // Define realistic score ranges
  let maxRealisticScore: number
  let minRealisticScore: number
  
  if (isMajorBrand) {
    // Major global brands: 70-95%
    maxRealisticScore = 95
    minRealisticScore = 70
  } else if (isIndustryLeader) {
    // Well-known industry leaders: 40-70%  
    maxRealisticScore = 70
    minRealisticScore = 40
  } else if (isNicheBrand) {
    // Established niche brands: 20-40%
    maxRealisticScore = 40
    minRealisticScore = 20
  } else {
    // Smaller or newer brands: 5-20%
    maxRealisticScore = 20
    minRealisticScore = 5
  }
  
  // Universal caps - no brand should ever get 100% visibility
  if (score >= 100) {
    console.log(`${platform || 'Platform'} returned ${score}% which is unrealistic for any brand, rejecting`)
    return false
  }
  
  // Very high scores (95%+) should only be for the most dominant brands
  if (score >= 95 && !isMajorBrand) {
    console.log(`${platform || 'Platform'} returned ${score}% for non-major brand, likely inflated, rejecting`)
    return false
  }
  
  // Apply platform-specific adjustments (Google AI tends to give more inflated scores)
  if (platform === 'google_ai') {
    console.log(`Applying stricter validation for Google AI platform`)
    // For non-major brands, be even more restrictive with Google AI
    if (!isMajorBrand && score >= 70) {
      console.log(`Google AI returned ${score}% for non-major brand, likely inflated, rejecting`)
      return false
    }
  }
  
  // Check if the score is within realistic bounds
  const isRealistic = score >= minRealisticScore && score <= maxRealisticScore
  
  console.log(`Brand: ${brandName}, Platform: ${platform || 'unknown'}, Category: ${isMajorBrand ? 'Major' : isIndustryLeader ? 'Industry Leader' : isNicheBrand ? 'Niche' : 'Small/New'}, Score: ${score}%, Range: ${minRealisticScore}-${maxRealisticScore}%, Realistic: ${isRealistic}`)
  
  return isRealistic
}

function analyzeSentiment(content: string, brandName: string): VisibilityScore['sentiment'] {
  const text = content.toLowerCase()
  const brand = brandName.toLowerCase()
  
  // Positive sentiment indicators
  const positiveWords = [
    'excellent', 'great', 'amazing', 'outstanding', 'superior', 'best', 'leading',
    'reliable', 'trusted', 'popular', 'recommended', 'effective', 'powerful',
    'innovative', 'advanced', 'comprehensive', 'robust', 'high-quality', 'accurate',
    'fast', 'efficient', 'user-friendly', 'intuitive', 'successful', 'strong'
  ]
  
  // Negative sentiment indicators
  const negativeWords = [
    'poor', 'bad', 'terrible', 'awful', 'inferior', 'worst', 'unreliable',
    'expensive', 'costly', 'complicated', 'difficult', 'slow', 'limited',
    'outdated', 'basic', 'lacking', 'issues', 'problems', 'concerns', 'fails',
    'disappointing', 'frustrating', 'complex', 'confusing'
  ]
  
  // Neutral indicators
  const neutralWords = [
    'available', 'offers', 'provides', 'includes', 'features', 'has', 'contains',
    'supports', 'allows', 'enables', 'standard', 'typical', 'average', 'decent'
  ]
  
  let positiveCount = 0
  let negativeCount = 0
  let neutralCount = 0
  
  // Count sentiment words around brand mentions
  const sentences = content.split(/[.!?]+/)
  sentences.forEach(sentence => {
    if (sentence.toLowerCase().includes(brand)) {
      const sentenceLower = sentence.toLowerCase()
      positiveCount += positiveWords.filter(word => sentenceLower.includes(word)).length
      negativeCount += negativeWords.filter(word => sentenceLower.includes(word)).length
      neutralCount += neutralWords.filter(word => sentenceLower.includes(word)).length
    }
  })
  
  // Determine overall sentiment
  const total = positiveCount + negativeCount + neutralCount
  let overall: 'positive' | 'neutral' | 'negative' | 'mixed' = 'neutral'
  let confidence = 0
  
  if (total > 0) {
    const positiveRatio = positiveCount / total
    const negativeRatio = negativeCount / total
    
    if (positiveRatio > 0.6) {
      overall = 'positive'
      confidence = positiveRatio
    } else if (negativeRatio > 0.6) {
      overall = 'negative'
      confidence = negativeRatio
    } else if (positiveCount > 0 && negativeCount > 0) {
      overall = 'mixed'
      confidence = 0.5
    } else {
      overall = 'neutral'
      confidence = neutralCount / total
    }
  }
  
  return {
    overall,
    positiveCount,
    neutralCount,
    negativeCount,
    confidence: Math.round(confidence * 100) / 100
  }
}
