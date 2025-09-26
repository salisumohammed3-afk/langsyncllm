import { Competitor } from './ai-analysis'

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
  
  // Convert to competitor objects
  foundCompetitors.forEach(name => {
    const mentions = countCompetitorMentions(content, name)
    const url = extractCompetitorUrl(content, name)
    
    competitors.push({
      name: formatCompanyName(name),
      url,
      mentions,
      platforms: [], // Will be set by the aggregation function
      shareOfVoice: 0, // Will be calculated by the aggregation function
      favicon: url ? generateFaviconUrl(url) : undefined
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
      .replace(/[""''`]/g, '') // Remove quotes
      .replace(/^\d+\.\s*/, '') // Remove list numbers
      .replace(/^[-*•]\s*/, '') // Remove bullet points
      .trim()
    
    // Skip if it's the brand we're analyzing or too short
    if (cleaned.toLowerCase().includes(excludeBrand.toLowerCase()) || cleaned.length < 2) {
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
  
  // Only extract competitors that have clear company names and valid URLs
  const patterns = [
    // Pattern: Company Name - website.com or Company Name: website.com
    /([A-Z][a-zA-Z]{2,20}(?:\s+[A-Z][a-zA-Z]{2,20})?)\s*[-:–]\s*(https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gm,
    // Pattern: Company Name (website.com)
    /([A-Z][a-zA-Z]{2,20}(?:\s+[A-Z][a-zA-Z]{2,20})?)\s*\(\s*(https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\s*\)/gm,
    // Pattern: 1. Company Name - website.com
    /\d+\.\s*([A-Z][a-zA-Z]{2,20}(?:\s+[A-Z][a-zA-Z]{2,20})?)\s*[-–]\s*(https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gm,
    // Pattern for table format: | Company Name | website.com |
    /\|\s*([A-Z][a-zA-Z]{2,20}(?:\s+[A-Z][a-zA-Z]{2,20})?)\s*\|\s*(https?:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\s*\|/gm
  ]
  
  for (const pattern of patterns) {
    const matches = section.matchAll(pattern)
    
    for (const match of matches) {
      const name = match[1]?.trim()
      const url = match[2]?.trim()
      
      if (name && url && 
          !name.toLowerCase().includes(excludeBrand.toLowerCase()) && 
          name.toLowerCase() !== excludeBrand.toLowerCase() && // Extra check for exact match
          isValidCompanyName(name) && 
          isValidUrl(url) &&
          isRealCompanyDomain(url)) {
        // Final validation: name should match domain somewhat
        const domain = extractDomain(url).toLowerCase()
        const nameLower = name.toLowerCase().replace(/\s+/g, '')
        
        // Skip if name is a generic term or doesn't relate to domain at all
        if (isGenericTerm(nameLower)) continue
        
        // Extra check: skip if domain contains the brand name
        if (domain.includes(excludeBrand.toLowerCase())) continue
        
        competitors.push({
          name: formatCompanyName(name),
          url: url,
          mentions: 1,
          platforms: [],
          shareOfVoice: 0,
          favicon: generateFaviconUrl(url)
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
  // Filter out common false positives
  const invalidPatterns = [
    /^(?:a|an|the|and|or|but|in|on|at|to|for|of|with|by|is|are|was|were|be|been|have|has|had|do|does|did|will|would|could|should|may|might|can|must)$/i,
    /^(?:more|less|better|best|top|leading|popular|common|similar|different|other|such|like|including|namely)$/i,
    /^(?:features?|tools?|services?|solutions?|platforms?|apps?|software|systems?|products?|options?)$/i,
    /^(?:users?|customers?|clients?|companies?|businesses?|organizations?|firms?)$/i,
    /^(?:email|marketing|validation|verification|automation|analytics|crm|saas|api|website|domain|url|link)$/i,
    /^\d+$/,
    /^.{1,2}$/,
    /^(?:etc|vs|versus|compared?|alternative|competition|competitor|market|industry|official|website|identified)$/i,
    /^(?:share|voice|mentions|platforms|analysis|summary|overview|report)$/i,
    /^identified\s+\d+$/i,  // "Identified 1", "Identified 2", etc.
    /^\w+\s+\d+$/i,  // Any word followed by a number
    /^(?:estimated|justification|brand|visibility|percentage)$/i, // Additional generic terms
    /^[a-z]+$/i, // All lowercase single words without proper capitalization
  ]
  
  // Must have at least one letter and reasonable length
  if (!/[a-zA-Z]/.test(name) || name.length < 3 || name.length > 50) {
    return false
  }
  
  // Should not be all uppercase (likely an acronym or generic term)
  if (name === name.toUpperCase() && name.length < 6) {
    return false
  }
  
  // Should have proper capitalization (first letter uppercase) for legitimate company names
  // unless it contains dots (like last.fm) or is a known exception
  if (name.length > 3 && name[0] === name[0].toLowerCase() && !name.includes('.')) {
    return false
  }
  
  return !invalidPatterns.some(pattern => pattern.test(name))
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

function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
