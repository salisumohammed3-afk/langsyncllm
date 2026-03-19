import { NextRequest, NextResponse } from 'next/server'
import { analyzeAIPlatforms } from '@/lib/ai-analysis'
import { generateInsights } from '@/lib/openai'
import { generateDemoData } from '@/lib/demo-data'
import { discoverCompetitors, generateDemoSimilarCompanies, SimilarCompany } from '@/lib/ocean'

export const maxDuration = 60

export async function POST(request: NextRequest) {
  try {
    const { brandName, websiteUrl } = await request.json()

    if (!brandName) {
      return NextResponse.json(
        { error: 'Brand name is required' },
        { status: 400 }
      )
    }

    if (!websiteUrl) {
      return NextResponse.json(
        { error: 'Website URL is required' },
        { status: 400 }
      )
    }

    // Normalize bare domains to full URLs
    let normalizedUrl = websiteUrl.trim()
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`
    }

    // Validate URL format
    try {
      new URL(normalizedUrl)
    } catch {
      return NextResponse.json(
        { error: 'Please provide a valid website URL' },
        { status: 400 }
      )
    }

    // Check if API credentials are configured
    const hasOpenRouterCredentials = process.env.OPENROUTER_API_KEY
    const hasOpenAICredentials = process.env.OPENAI_API_KEY

    if (!hasOpenRouterCredentials) {
      console.log('OpenRouter API credentials not configured, using demo data')
      const demoData = generateDemoData(brandName)
      
      return NextResponse.json({
        success: true,
        demo: true,
        data: {
          ...demoData.results,
          insights: demoData.insights,
          similarCompanies: generateDemoSimilarCompanies(brandName)
        }
      })
    }

    try {
      // Analyze across all AI platforms
      const analysisResults = await analyzeAIPlatforms(brandName, normalizedUrl)
      
      // Run insights and competitor discovery in parallel — they both only need analysisResults
      const [insights, similarCompanies] = await Promise.all([
        generateInsights(analysisResults, brandName),
        discoverCompetitors(brandName, normalizedUrl, analysisResults.allCompetitors)
          .catch((err) => {
            console.log('Competitor discovery failed:', err)
            return [] as SimilarCompany[]
          })
      ])

      return NextResponse.json({
        success: true,
        data: {
          ...analysisResults,
          insights,
          similarCompanies: similarCompanies.length > 0 ? similarCompanies : undefined
        }
      })
    } catch (apiError) {
      console.error('API analysis failed, falling back to demo data:', apiError)
      const demoData = generateDemoData(brandName)
      
      return NextResponse.json({
        success: true,
        demo: true,
        fallback: true,
        data: {
          ...demoData.results,
          insights: demoData.insights,
          similarCompanies: generateDemoSimilarCompanies(brandName)
        }
      })
    }

  } catch (error) {
    console.error('Analysis error:', error)
    return NextResponse.json(
      { error: 'Failed to analyze brand visibility' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({ message: 'Brand analysis API endpoint' })
}
