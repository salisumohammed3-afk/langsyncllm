import { Competitor, CompetitorContext, CompetitorIntelligence } from './ai-analysis'

export function extractCompetitors(content: string, brandName: string): Competitor[] {
  const brandLower = brandName.toLowerCase()

  const sectionPatterns = [
    /\*\*Competitors?\s+Identified\*\*:?\s*([\s\S]*?)(?:\*\*|#{1,3}\s|$)/i,
    /#{1,3}\s*Competitors?\s+Identified\s*\n([\s\S]*?)(?=\n#{1,3}\s|\n## |$)/i,
    /Competitors?\s+Identified:?\s*\n([\s\S]*?)(?=\n#{1,3}\s|\n\*\*|$)/i,
  ]

  for (const pattern of sectionPatterns) {
    const match = content.match(pattern)
    if (match) {
      const competitors = parseCompetitorLines(match[1], content, brandLower)
      if (competitors.length > 0) return competitors
    }
  }

  return []
}

function parseCompetitorLines(section: string, fullContent: string, excludeBrand: string): Competitor[] {
  const competitors: Competitor[] = []
  const seen = new Set<string>()

  // Matches: "1. **Name** - https://url" / "- Name - https://url" / "Name: domain.com"
  const patterns = [
    /(?:\d+\.\s*)?(?:\*{0,2})([A-Z][a-zA-Z\s&.'()]+?)(?:\*{0,2})\s*[-–—:]\s*\[?\s*(https?:\/\/[^\s)\]]+)/gm,
    /(?:\d+\.\s*)?(?:\*{0,2})([A-Z][a-zA-Z\s&.'()]+?)(?:\*{0,2})\s*[-–—:]\s*([a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:\.[a-zA-Z]{2,})?)/gm,
  ]

  for (const pattern of patterns) {
    for (const match of section.matchAll(pattern)) {
      const name = match[1].trim().replace(/[*"'`]/g, '').replace(/\s*\([^)]*\)$/, '')
      let url = match[2].replace(/[\]\)]+$/, '').trim()

      const nameLower = name.toLowerCase()
      if (nameLower.includes(excludeBrand) || name.length < 2) continue

      const key = nameLower.replace(/\s+/g, '')
      if (seen.has(key)) continue
      seen.add(key)

      if (!url.startsWith('http')) url = `https://${url}`
      try { new URL(url) } catch { continue }

      const domain = new URL(url).hostname.replace(/^www\./, '')
      const mentions = countMentions(fullContent, name)

      competitors.push({
        name: titleCase(name),
        url,
        mentions: Math.max(mentions, 1),
        platforms: [],
        shareOfVoice: 0,
        visibilityScore: Math.min(100, mentions * 20 + 10),
        favicon: `https://www.google.com/s2/favicons?domain=${domain}&sz=32`,
        context: { pricing: 0, features: 0, market: 0, alternatives: 0, comparison: 0 },
        intelligence: {
          strengths: ['Market presence'],
          positioning: 'Direct competitor',
          mentionSentiment: 'neutral',
          competitiveGap: 'similar',
          actionableInsight: `${titleCase(name)} competes in the same space. Differentiate on your unique strengths.`
        }
      })
    }

    if (competitors.length > 0) break
  }

  return competitors.sort((a, b) => b.mentions - a.mentions).slice(0, 10)
}

function countMentions(content: string, name: string): number {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return (content.match(new RegExp(escaped, 'gi')) || []).length
}

function titleCase(name: string): string {
  return name.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ')
}
