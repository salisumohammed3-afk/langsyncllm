import { Competitor } from './ai-analysis'

export interface SimilarCompany {
  name: string
  domain: string
  description?: string
  logo?: string
  industry?: string
  companySize?: string
  employeeCount?: number
  revenue?: string
  founded?: number
  location?: string
  technologies?: string[]
  webTraffic?: {
    visits: number
    pageViews: number
  }
  social?: {
    linkedin?: string
    twitter?: string
  }
  relevance?: string
}

interface GPTCompetitor {
  name: string
  domain: string
  description: string
  industry: string
  headquarterLocation: string
  approximateEmployees: number
  whyCompetitor: string
}

export async function discoverCompetitors(
  brandName: string,
  websiteUrl: string,
  extractedCompetitors: Competitor[]
): Promise<SimilarCompany[]> {
  if (!process.env.OPENAI_API_KEY) {
    return []
  }

  try {
    const domain = new URL(websiteUrl).hostname.replace(/^www\./, '')

    const hints = extractedCompetitors
      .filter(c => c.url)
      .slice(0, 10)
      .map(c => c.name)
      .join(', ')

    const prompt = `For "${brandName}" (${domain}), return exactly 8 direct competitors as a JSON array.${hints ? ` Hints: ${hints}.` : ''} Prioritize same country/region. Each object: {"name","domain","description","industry","headquarterLocation","approximateEmployees","whyCompetitor"}`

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
          { role: 'system', content: 'Return only valid JSON array, no markdown.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 1000
      }),
      signal: controller.signal
    })

    clearTimeout(timeout)

    if (!response.ok) {
      const errBody = await response.text()
      throw new Error(`OpenAI API error ${response.status}: ${errBody.substring(0, 200)}`)
    }

    const completion = await response.json()
    const raw = completion.choices?.[0]?.message?.content
    if (!raw) throw new Error('No response from OpenAI')

    const jsonMatch = raw.match(/\[[\s\S]*\]/)
    if (!jsonMatch) throw new Error('Could not parse JSON array from response')

    const candidates: GPTCompetitor[] = JSON.parse(jsonMatch[0])
    console.log(`OpenAI returned ${candidates.length} competitor candidates`)

    // Infer the brand's country from the first candidate's whyCompetitor or location hints
    const brandCountry = inferBrandCountry(candidates, brandName, domain)
    console.log(`Brand country inferred as: ${brandCountry ?? 'unknown'}`)

    // Sort: same-country first, then rest — preserve GPT ranking within each group
    const sameCountry = candidates.filter(c =>
      brandCountry && c.headquarterLocation.toLowerCase().includes(brandCountry)
    )
    const otherCountry = candidates.filter(c =>
      !brandCountry || !c.headquarterLocation.toLowerCase().includes(brandCountry)
    )

    const ranked = [...sameCountry, ...otherCountry]
    const top4 = ranked.slice(0, 4)

    const results = top4.map(c => mapToSimilarCompany(c, domain))
    console.log(`Returning ${results.length} competitors:`, results.map(r => r.name))
    return results
  } catch (error) {
    console.error('Competitor discovery failed:', error)
    return []
  }
}

function inferBrandCountry(candidates: GPTCompetitor[], brandName: string, domain: string): string | null {
  const tldCountryMap: Record<string, string> = {
    '.co.uk': 'united kingdom', '.uk': 'united kingdom',
    '.de': 'germany', '.fr': 'france', '.jp': 'japan',
    '.au': 'australia', '.ca': 'canada', '.in': 'india',
    '.it': 'italy', '.es': 'spain', '.nl': 'netherlands',
    '.se': 'sweden', '.no': 'norway', '.dk': 'denmark',
    '.ie': 'ireland', '.nz': 'new zealand', '.sg': 'singapore',
  }

  for (const [tld, country] of Object.entries(tldCountryMap)) {
    if (domain.endsWith(tld)) return country
  }

  // Fall back: most-mentioned country among candidates
  const countryCounts = new Map<string, number>()
  for (const c of candidates) {
    const parts = c.headquarterLocation.toLowerCase().split(',')
    const country = parts[parts.length - 1]?.trim()
    if (country) countryCounts.set(country, (countryCounts.get(country) ?? 0) + 1)
  }

  let best: string | null = null
  let bestCount = 0
  for (const [country, count] of countryCounts) {
    if (count > bestCount) { best = country; bestCount = count }
  }
  return best
}

function mapToSimilarCompany(c: GPTCompetitor, inputDomain: string): SimilarCompany {
  const cleanedDomain = c.domain
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/\/$/, '')
    .toLowerCase()

  return {
    name: c.name,
    domain: cleanedDomain,
    description: c.description,
    logo: `https://www.google.com/s2/favicons?domain=${cleanedDomain}&sz=128`,
    industry: c.industry,
    companySize: formatEmployeeRange(c.approximateEmployees),
    employeeCount: c.approximateEmployees,
    location: c.headquarterLocation,
    relevance: c.whyCompetitor
  }
}

function formatEmployeeRange(count: number): string {
  if (count < 50) return '1-50'
  if (count < 200) return '51-200'
  if (count < 1000) return '201-1,000'
  if (count < 5000) return '1,001-5,000'
  if (count < 10000) return '5,001-10,000'
  if (count < 50000) return '10,001-50,000'
  return '50,000+'
}

/**
 * Generate demo competitor data for testing
 */
export function generateDemoSimilarCompanies(brandName: string): SimilarCompany[] {
  return [
    {
      name: 'Competitor Alpha',
      domain: 'competitor-alpha.com',
      description: 'Leading provider of similar solutions in the market',
      industry: 'Software',
      companySize: '51-200',
      employeeCount: 150,
      location: 'San Francisco, US',
      relevance: 'Direct competitor in core product offering'
    },
    {
      name: 'Beta Solutions',
      domain: 'beta-solutions.com',
      description: 'Innovative platform serving similar customer needs',
      industry: 'Technology',
      companySize: '11-50',
      employeeCount: 35,
      location: 'New York, US',
      relevance: 'Emerging rival targeting same customer segment'
    },
    {
      name: 'Gamma Technologies',
      domain: 'gamma-tech.io',
      description: 'Next-generation solutions for modern businesses',
      industry: 'SaaS',
      companySize: '201-500',
      employeeCount: 320,
      location: 'Austin, US',
      relevance: 'Strong contender in enterprise market'
    },
    {
      name: 'Delta Enterprises',
      domain: 'delta-ent.com',
      description: 'Comprehensive enterprise solutions for growing companies',
      industry: 'Enterprise Software',
      companySize: '101-200',
      employeeCount: 175,
      location: 'Seattle, US',
      relevance: 'Competes on pricing and feature parity'
    }
  ]
}
