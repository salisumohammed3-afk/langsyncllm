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

const MAJOR_BRANDS = new Set([
  'amazon', 'google', 'microsoft', 'apple', 'facebook', 'meta', 'ebay',
  'alibaba', 'walmart', 'tesla', 'netflix', 'uber', 'airbnb', 'paypal',
  'stripe', 'shopify', 'twitter', 'linkedin', 'instagram', 'youtube',
  'tiktok', 'snapchat', 'spotify', 'adobe', 'salesforce', 'oracle',
  'bbc', 'cnn', 'nytimes', 'reuters', 'disney', 'coca-cola', 'nike',
  'samsung', 'sony', 'toyota', 'bmw', 'mercedes', 'volkswagen', 'ibm',
  'intel', 'nvidia', 'openai', 'x', 'reddit', 'pinterest', 'dropbox',
])

export function calculateVisibilityScore(
  content: string,
  brandName: string,
  websiteUrl?: string,
  platform?: string
): VisibilityScore {
  const text = content.toLowerCase()
  const brandLower = brandName.toLowerCase()
  const isMajor = MAJOR_BRANDS.has(brandLower)

  // Try to extract an explicit percentage from "Share of Voice: XX%"
  const explicitScore = extractExplicitScore(content, isMajor)
  if (explicitScore !== null) {
    const mentions = countMentions(text, brandLower)
    return {
      totalScore: explicitScore,
      brandMentions: mentions,
      urlMentions: websiteUrl ? countDomainMentions(text, websiteUrl) : 0,
      firstMentionPosition: text.indexOf(brandLower),
      contextQuality: assessQuality(text, brandLower),
      sentiment: analyzeSentiment(content, brandLower),
      breakdown: {
        mentionScore: Math.round(explicitScore * 0.6),
        contextScore: Math.round(explicitScore * 0.25),
        prominenceScore: Math.round(explicitScore * 0.1),
        detailScore: Math.round(explicitScore * 0.05),
      }
    }
  }

  // Fallback: calculate from content analysis
  const brandMentions = countMentions(text, brandLower)
  const urlMentions = websiteUrl ? countDomainMentions(text, websiteUrl) : 0
  const firstPos = text.indexOf(brandLower)

  const mentionScore = Math.min(60, brandMentions * 10 + urlMentions * 5)
  const contextScore = brandMentions > 0 ? Math.min(25, (content.length / 2000) * 25) : 0
  const prominenceScore = firstPos === -1 ? 0
    : firstPos / content.length <= 0.1 ? 15
    : firstPos / content.length <= 0.25 ? 12
    : firstPos / content.length <= 0.5 ? 8 : 4
  const detailScore = Math.min(10, [
    /features?|capabilities/, /price|pricing|cost/, /founded|established/,
    /industry|market/, /competitors?|alternatives?/,
  ].filter(r => r.test(text)).length * 2)

  let totalScore = Math.min(100, mentionScore + contextScore + prominenceScore + detailScore)
  const cap = isMajor ? 90 : 65
  totalScore = Math.min(totalScore, cap)
  if (isMajor && totalScore < 70) totalScore = 70

  return {
    totalScore: Math.round(totalScore),
    brandMentions,
    urlMentions,
    firstMentionPosition: firstPos,
    contextQuality: assessQuality(text, brandLower),
    sentiment: analyzeSentiment(content, brandLower),
    breakdown: {
      mentionScore: Math.round(mentionScore),
      contextScore: Math.round(contextScore),
      prominenceScore: Math.round(prominenceScore),
      detailScore: Math.round(detailScore),
    }
  }
}

function extractExplicitScore(content: string, isMajor: boolean): number | null {
  const patterns = [
    /\*\*Share\s+of\s+Voice\*\*:?\s*[\s\S]*?(\d+(?:\.\d+)?)%/i,
    /share\s+of\s+voice.*?(\d+(?:\.\d+)?)%/i,
    /market\s+(?:share|visibility).*?(\d+(?:\.\d+)?)%/i,
  ]

  for (const p of patterns) {
    const m = content.match(p)
    if (!m) continue
    let score = parseFloat(m[1])
    if (score < 0 || score >= 100) continue
    if (!isMajor && score >= 95) continue
    if (isMajor && score < 70) score = 70
    return Math.round(score)
  }
  return null
}

function countMentions(text: string, term: string): number {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return (text.match(new RegExp(escaped, 'gi')) || []).length
}

function countDomainMentions(text: string, url: string): number {
  const domain = url.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0]
  return countMentions(text, domain)
}

function assessQuality(text: string, brand: string): 'comprehensive' | 'detailed' | 'basic' | 'minimal' {
  if (!text.includes(brand)) return 'minimal'
  const indicators = [
    /features?|capabilities/, /price|pricing/, /competitors?|alternatives?/, /founded|industry/
  ].filter(r => r.test(text)).length
  const len = text.length
  if (len > 800 && indicators >= 3) return 'comprehensive'
  if (len > 400 && indicators >= 2) return 'detailed'
  if (len > 200 && indicators >= 1) return 'basic'
  return 'minimal'
}

const POSITIVE = ['excellent', 'great', 'outstanding', 'superior', 'leading', 'reliable', 'trusted', 'popular', 'innovative', 'powerful', 'strong']
const NEGATIVE = ['poor', 'inferior', 'unreliable', 'expensive', 'complicated', 'slow', 'limited', 'outdated', 'lacking', 'disappointing']
const NEUTRAL = ['available', 'offers', 'provides', 'includes', 'features', 'supports', 'standard', 'typical']

function analyzeSentiment(content: string, brand: string): VisibilityScore['sentiment'] {
  let pos = 0, neg = 0, neu = 0

  for (const sentence of content.split(/[.!?]+/)) {
    if (!sentence.toLowerCase().includes(brand)) continue
    const s = sentence.toLowerCase()
    pos += POSITIVE.filter(w => s.includes(w)).length
    neg += NEGATIVE.filter(w => s.includes(w)).length
    neu += NEUTRAL.filter(w => s.includes(w)).length
  }

  const total = pos + neg + neu
  let overall: 'positive' | 'neutral' | 'negative' | 'mixed' = 'neutral'
  let confidence = 0

  if (total > 0) {
    if (pos / total > 0.6) { overall = 'positive'; confidence = pos / total }
    else if (neg / total > 0.6) { overall = 'negative'; confidence = neg / total }
    else if (pos > 0 && neg > 0) { overall = 'mixed'; confidence = 0.5 }
    else { confidence = neu / total }
  }

  return { overall, positiveCount: pos, neutralCount: neu, negativeCount: neg, confidence: Math.round(confidence * 100) / 100 }
}
