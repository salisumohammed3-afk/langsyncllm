import { NextRequest, NextResponse } from 'next/server'
import { analyzeAIPlatforms } from '@/lib/ai-analysis'
import { generateInsights } from '@/lib/openai'
import { generateDemoData } from '@/lib/demo-data'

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

    // Validate URL format
    try {
      new URL(websiteUrl)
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
          insights: demoData.insights
        }
      })
    }

    try {
      // Analyze across all AI platforms
      const analysisResults = await analyzeAIPlatforms(brandName, websiteUrl)
      
      // Generate AI insights
      const insights = await generateInsights(analysisResults, brandName)

      return NextResponse.json({
        success: true,
        data: {
          ...analysisResults,
          insights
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
          insights: demoData.insights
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
