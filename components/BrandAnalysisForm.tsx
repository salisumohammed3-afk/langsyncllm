'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Globe } from 'lucide-react'
import { LoadingProgress } from './LoadingProgress'
import { AnalysisDashboard } from './AnalysisDashboard'
import { AnalysisResults } from '@/lib/ai-analysis'
import { AIInsights } from '@/lib/openai'

interface AnalysisData {
  results: AnalysisResults
  insights: AIInsights
  demo?: boolean
  fallback?: boolean
}

export function BrandAnalysisForm() {
  const [brandName, setBrandName] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!brandName.trim()) {
      setError('Please enter a brand name')
      return
    }

    if (!websiteUrl.trim()) {
      setError('Please enter a website URL')
      return
    }

    // Normalize the URL: add https:// if the user typed a bare domain
    let normalizedUrl = websiteUrl.trim()
    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`
    }

    try {
      new URL(normalizedUrl)
    } catch {
      setError('Please enter a valid website URL (e.g., bbc.co.uk)')
      return
    }

    setIsAnalyzing(true)
    setError(null)
    setAnalysisData(null)

    try {
      const controller = new AbortController()
      const fetchTimeout = setTimeout(() => controller.abort(), 55000)
      
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          brandName: brandName.trim(),
          websiteUrl: normalizedUrl,
        }),
        signal: controller.signal,
      })
      
      clearTimeout(fetchTimeout)

      if (!response.ok) {
        throw new Error('Analysis failed. Please try again.')
      }

      const data = await response.json()
      
      if (data.success) {
        setAnalysisData({
          results: data.data,
          insights: data.data.insights,
          demo: data.demo,
          fallback: data.fallback
        })
      } else {
        throw new Error(data.error || 'Analysis failed')
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError('Analysis took too long. Please try again — results are faster on retry.')
      } else {
        setError(err instanceof Error ? err.message : 'An error occurred')
      }
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleNewAnalysis = () => {
    setAnalysisData(null)
    setBrandName('')
    setWebsiteUrl('')
    setError(null)
  }

  if (analysisData) {
    return (
      <AnalysisDashboard
        brandName={brandName}
        results={analysisData.results}
        insights={analysisData.insights}
        onNewAnalysis={handleNewAnalysis}
        demo={analysisData.demo}
        fallback={analysisData.fallback}
      />
    )
  }

  if (isAnalyzing) {
    return <LoadingProgress brandName={brandName} />
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
    >
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Start Your Brand Analysis
        </h2>
        <p className="text-gray-600">
          Enter your brand details to analyze visibility across AI platforms
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="brandName" className="block text-sm font-medium text-gray-700 mb-2">
            Brand Name *
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              id="brandName"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="e.g., Tesla, Shopify, OpenAI"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="websiteUrl" className="block text-sm font-medium text-gray-700 mb-2">
            Website URL
          </label>
          <div className="relative">
            <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              id="websiteUrl"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="e.g., bbc.co.uk"
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              required
            />
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Your website URL is required for accurate competitor analysis and brand visibility scoring
          </p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 border border-red-200 rounded-lg p-4"
          >
            <p className="text-red-700">{error}</p>
          </motion.div>
        )}

        <motion.button
          type="submit"
          disabled={!brandName.trim() || !websiteUrl.trim()}
          className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-6 rounded-lg font-semibold text-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Analyze Brand Visibility
        </motion.button>
      </form>

      <div className="mt-8 pt-8 border-t border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="p-4">
            <div className="text-2xl font-bold text-blue-600 mb-1">5</div>
            <div className="text-sm text-gray-600">AI Platforms</div>
          </div>
          <div className="p-4">
            <div className="text-2xl font-bold text-purple-600 mb-1">100</div>
            <div className="text-sm text-gray-600">Visibility Score</div>
          </div>
          <div className="p-4">
            <div className="text-2xl font-bold text-green-600 mb-1">10+</div>
            <div className="text-sm text-gray-600">Actionable Insights</div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
