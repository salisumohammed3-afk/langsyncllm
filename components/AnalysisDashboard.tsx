'use client'

import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { AnalysisResults } from '@/lib/ai-analysis'
import { AIInsights } from '@/lib/openai'
import { VisibilityScoreCard } from './VisibilityScoreCard'
import { PlatformAnalysis } from './PlatformAnalysis'
import { CompetitorGrid } from './CompetitorGrid'
import { InsightsPanel } from './InsightsPanel'
import { SentimentDisplay } from './SentimentDisplay'
import { SimilarCompanies } from './SimilarCompanies'

interface AnalysisDashboardProps {
  brandName: string
  results: AnalysisResults
  insights: AIInsights
  onNewAnalysis: () => void
  demo?: boolean
  fallback?: boolean
}

export function AnalysisDashboard({ brandName, results, insights, onNewAnalysis, demo, fallback }: AnalysisDashboardProps) {
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="space-y-8"
    >
      {/* Demo Banner */}
      {(demo || fallback) && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-2xl p-6"
        >
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 text-sm font-semibold">!</span>
            </div>
            <div>
              <h3 className="font-semibold text-blue-900">
                {fallback ? 'Demo Mode (API Fallback)' : 'Demo Mode'}
              </h3>
              <p className="text-blue-700">
                {fallback 
                  ? 'API credentials encountered an issue. Showing demo data for demonstration purposes.'
                  : 'API credentials not configured. Showing demo data for demonstration purposes.'
                } 
                <br />
                To analyze real data, please configure your Oxylabs and OpenAI API credentials in the .env.local file.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Header */}
      <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={onNewAnalysis}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>New Analysis</span>
            </button>
            <div className="h-6 w-px bg-gray-300" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {brandName} AI Visibility Report
              </h1>
              <p className="text-gray-600">
                Generated on {new Date(results.timestamp).toLocaleDateString()}
              </p>
            </div>
          </div>
          
        </div>
      </div>

      {/* Visibility Score Overview */}
      <VisibilityScoreCard score={results.overallScore} insights={insights.summary} />

      {/* Platform Analysis */}
      <PlatformAnalysis platforms={results.platforms} />

      {/* Sentiment Analysis */}
      <SentimentDisplay platforms={results.platforms} />

      {/* Mid-Report CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white text-center my-8"
      >
        <h3 className="text-2xl font-bold mb-4">Want to Increase Your LLM Visibility?</h3>
        <p className="text-lg mb-6 opacity-90">
          Get expert guidance on improving your brand's presence across AI search engines
        </p>
        <a
          href="https://calendly.com/hello-langsync/30min"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors"
        >
          Schedule Consultation
          <ArrowRight className="ml-2 w-5 h-5" />
        </a>
      </motion.div>

      {/* Competitor Analysis */}
      {results.allCompetitors.length > 0 && (
        <CompetitorGrid 
          competitors={results.allCompetitors} 
          overallScore={results.overallScore}
        />
      )}

      {/* Similar Companies from Ocean.io */}
      {results.similarCompanies && results.similarCompanies.length > 0 && (
        <SimilarCompanies companies={results.similarCompanies} />
      )}

      {/* AI Insights */}
      <InsightsPanel insights={insights} brandName={brandName} />

      {/* End-Report CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-gray-900 rounded-2xl p-12 text-white text-center mt-12"
      >
        <h2 className="text-3xl font-bold mb-4">Ready to Dominate AI Search Results?</h2>
        <p className="text-xl mb-8 opacity-80 max-w-2xl mx-auto">
          Our team of experts can help you develop a comprehensive strategy to improve your visibility 
          across ChatGPT, Perplexity, Google AI, and other AI platforms.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="https://calendly.com/hello-langsync/30min"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            Schedule Your Consultation
            <ArrowRight className="ml-2 w-5 h-5" />
          </a>
          <a
            href="https://calendly.com/hello-langsync/30min"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-gray-900 transition-colors"
          >
            Book a Call
          </a>
        </div>
      </motion.div>
    </motion.div>
  )
}
