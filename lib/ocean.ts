// CompanyEnrich API Response Types
interface CompanyEnrichCompany {
  id: string
  name?: string
  domain?: string
  website?: string
  description?: string
  logo_url?: string
  industry?: string
  industries?: string[]
  employees?: string
  revenue?: string
  founded_year?: number
  location?: {
    country?: { code?: string; name?: string }
    state?: { name?: string; code?: string }
    city?: { name?: string }
    address?: string
  }
  technologies?: string[]
  socials?: {
    linkedin_url?: string
    twitter_url?: string
    facebook_url?: string
    instagram_url?: string
  }
  // Additional fields that might be in the response
  [key: string]: any
}

interface CompanyEnrichResponse {
  items?: CompanyEnrichCompany[]
  metadata?: {
    scores?: Record<string, number>
  }
  page?: number
  totalPages?: number
  totalItems?: number
}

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

/**
 * Search for similar companies using CompanyEnrich API
 * @param domain - The domain to find similar companies for
 * @param pageSize - Number of companies to return (default 6)
 */
export async function searchSimilarCompanies(
  domain: string,
  pageSize: number = 6
): Promise<SimilarCompany[]> {
  const apiKey = process.env.COMPANYENRICH_API_KEY
  
  if (!apiKey) {
    console.log('CompanyEnrich API key not configured')
    return []
  }

  try {
    console.log(`Searching for ${pageSize} similar companies to ${domain} via CompanyEnrich...`)
    
    // CompanyEnrich expects domain and pageSize
    const requestBody = {
      domain: domain,
      pageSize: pageSize
    }
    
    console.log(`Request to CompanyEnrich:`, requestBody)
    
    // Make the request to CompanyEnrich API
    const response = await fetch(
      'https://api.companyenrich.com/companies/similar',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(requestBody)
      }
    )

    console.log(`CompanyEnrich API response status:`, response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`CompanyEnrich API error:`, response.status, errorText)
      return []
    }

    const data: CompanyEnrichResponse = await response.json()
    console.log(`CompanyEnrich API response summary:`, {
      items: data.items?.length || 0,
      totalItems: data.totalItems,
      page: data.page,
      totalPages: data.totalPages
    })
    
    // CompanyEnrich returns companies in the 'items' array
    const companies = data.items || []
    const similarityScores = data.metadata?.scores || {}
    
    if (companies.length === 0) {
      console.log('No similar companies found in response')
      return []
    }

    console.log(`Found ${companies.length} similar companies:`, companies.map(c => c.name || c.domain))
    
    // Transform CompanyEnrich response to our SimilarCompany format
    const similarCompanies: SimilarCompany[] = companies.map((item) => {
      const itemDomain = item.domain || item.website?.replace(/^https?:\/\//, '').replace(/\/$/, '') || ''
      
      // Get location from nested structure
      let location = ''
      if (item.location) {
        const parts = []
        if (item.location.city?.name) parts.push(item.location.city.name)
        if (item.location.state?.code) parts.push(item.location.state.code)
        else if (item.location.state?.name) parts.push(item.location.state.name)
        if (item.location.country?.code) parts.push(item.location.country.code)
        location = parts.join(', ')
      }
      
      // Get similarity score from metadata
      const similarityScore = similarityScores[item.id]
      
      return {
        name: item.name || itemDomain,
        domain: itemDomain,
        description: item.description,
        logo: item.logo_url,
        industry: item.industry || item.industries?.[0],
        companySize: item.employees,
        employeeCount: undefined, // CompanyEnrich uses employee ranges not counts
        revenue: item.revenue,
        founded: item.founded_year,
        location: location || undefined,
        technologies: item.technologies?.slice(0, 10),
        webTraffic: undefined, // CompanyEnrich doesn't provide traffic data
        social: {
          linkedin: item.socials?.linkedin_url,
          twitter: item.socials?.twitter_url
        },
        relevance: similarityScore ? `${Math.round(similarityScore * 100)}%` : undefined
      }
    })
    
    console.log(`Returning ${similarCompanies.length} similar companies`)
    return similarCompanies
    
  } catch (error) {
    console.error('Error searching similar companies:', error)
    return []
  }
}

/**
 * Generate demo similar companies data for testing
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
      revenue: '$10M-$50M',
      founded: 2018,
      location: 'San Francisco, CA',
      technologies: ['React', 'Node.js', 'AWS', 'MongoDB'],
      social: {
        linkedin: 'https://linkedin.com/company/competitor-alpha',
        twitter: 'https://twitter.com/competitoralpha'
      },
      relevance: '95%'
    },
    {
      name: 'Beta Solutions',
      domain: 'beta-solutions.com',
      description: 'Innovative platform serving similar customer needs',
      industry: 'Technology',
      companySize: '11-50',
      employeeCount: 35,
      revenue: '$1M-$10M',
      founded: 2020,
      location: 'New York, NY',
      technologies: ['Vue.js', 'Python', 'GCP', 'PostgreSQL'],
      social: {
        linkedin: 'https://linkedin.com/company/beta-solutions'
      },
      relevance: '87%'
    },
    {
      name: 'Gamma Technologies',
      domain: 'gamma-tech.io',
      description: 'Next-generation solutions for modern businesses',
      industry: 'SaaS',
      companySize: '201-500',
      employeeCount: 320,
      revenue: '$50M-$100M',
      founded: 2015,
      location: 'Austin, TX',
      technologies: ['Angular', 'Java', 'Azure', 'Redis'],
      social: {
        linkedin: 'https://linkedin.com/company/gamma-technologies',
        twitter: 'https://twitter.com/gammatech'
      },
      relevance: '82%'
    },
    {
      name: 'Delta Enterprises',
      domain: 'delta-ent.com',
      description: 'Comprehensive enterprise solutions for growing companies',
      industry: 'Enterprise Software',
      companySize: '101-200',
      employeeCount: 175,
      revenue: '$25M-$50M',
      founded: 2016,
      location: 'Seattle, WA',
      technologies: ['TypeScript', 'Go', 'Kubernetes', 'Docker'],
      social: {
        linkedin: 'https://linkedin.com/company/delta-enterprises'
      },
      relevance: '79%'
    },
    {
      name: 'Epsilon Systems',
      domain: 'epsilon-sys.io',
      description: 'Cloud-native platform for digital transformation',
      industry: 'Cloud Services',
      companySize: '51-100',
      employeeCount: 85,
      revenue: '$10M-$25M',
      founded: 2019,
      location: 'Boston, MA',
      technologies: ['React', 'Python', 'AWS', 'Terraform'],
      social: {
        linkedin: 'https://linkedin.com/company/epsilon-systems',
        twitter: 'https://twitter.com/epsilonsys'
      },
      relevance: '76%'
    },
    {
      name: 'Zeta Innovation',
      domain: 'zeta-innov.com',
      description: 'Cutting-edge solutions for modern workflows',
      industry: 'B2B SaaS',
      companySize: '11-50',
      employeeCount: 42,
      revenue: '$5M-$10M',
      founded: 2021,
      location: 'Denver, CO',
      technologies: ['Next.js', 'Node.js', 'PostgreSQL', 'Redis'],
      social: {
        linkedin: 'https://linkedin.com/company/zeta-innovation'
      },
      relevance: '73%'
    }
  ]
}

