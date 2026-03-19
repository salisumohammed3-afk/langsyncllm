'use client'

import { motion } from 'framer-motion'
import { Lightbulb, Target, TrendingUp, AlertCircle, CheckCircle, Clock, Zap, Search } from 'lucide-react'
import { AIInsights } from '@/lib/openai'

interface InsightsPanelProps {
  insights: AIInsights
  brandName?: string
}

export function InsightsPanel({ insights, brandName = 'your brand' }: InsightsPanelProps) {
  const queries = insights.improvedQueries || [
    `What is ${brandName} and how does it work?`,
    `${brandName} vs competitors comparison`,
    `Best ${brandName} features and pricing`,
    `${brandName} reviews and customer feedback`,
    `How to use ${brandName} effectively`
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.6 }}
      className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
    >
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <Lightbulb className="w-6 h-6 text-yellow-500" />
          <h2 className="text-2xl font-bold text-gray-900">AI-Powered Insights</h2>
        </div>
        <p className="text-gray-600">
          Actionable recommendations to improve your AI search visibility
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Target className="w-5 h-5 text-blue-500" />
            <span>Visibility Analysis</span>
          </h3>
          
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-green-800 mb-2 flex items-center space-x-2">
                <CheckCircle className="w-4 h-4" />
                <span>Strengths</span>
              </h4>
              <ul className="space-y-1">
                {(insights.visibilityAnalysis?.strengths || []).map((strength, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start space-x-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-red-800 mb-2 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4" />
                <span>Areas for Improvement</span>
              </h4>
              <ul className="space-y-1">
                {(insights.visibilityAnalysis?.weaknesses || []).map((weakness, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start space-x-2">
                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0" />
                    <span>{weakness}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-medium text-blue-800 mb-2 flex items-center space-x-2">
                <TrendingUp className="w-4 h-4" />
                <span>Opportunities</span>
              </h4>
              <ul className="space-y-1">
                {(insights.visibilityAnalysis?.opportunities || []).map((opportunity, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-start space-x-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                    <span>{opportunity}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Competitive Positioning</h3>
          <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
            <p className="text-gray-700 leading-relaxed">
              {insights.competitivePositioning || 'Competitive positioning analysis will be available once more data is collected.'}
            </p>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="p-6 bg-green-50 rounded-xl">
          <div className="flex items-center space-x-2 mb-4">
            <Zap className="w-5 h-5 text-green-600" />
            <h4 className="font-semibold text-green-900">Immediate Actions</h4>
          </div>
          <ul className="space-y-2">
            {(insights.recommendations?.immediate || []).map((action, index) => (
              <li key={index} className="text-sm text-green-800 flex items-start space-x-2">
                <div className="w-1.5 h-1.5 bg-green-600 rounded-full mt-2 flex-shrink-0" />
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 bg-blue-50 rounded-xl">
          <div className="flex items-center space-x-2 mb-4">
            <Clock className="w-5 h-5 text-blue-600" />
            <h4 className="font-semibold text-blue-900">Long-term Strategy</h4>
          </div>
          <ul className="space-y-2">
            {(insights.recommendations?.longTerm || []).map((strategy, index) => (
              <li key={index} className="text-sm text-blue-800 flex items-start space-x-2">
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 flex-shrink-0" />
                <span>{strategy}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-6 bg-purple-50 rounded-xl">
          <div className="flex items-center space-x-2 mb-4">
            <Target className="w-5 h-5 text-purple-600" />
            <h4 className="font-semibold text-purple-900">Content Strategy</h4>
          </div>
          <ul className="space-y-2">
            {(insights.recommendations?.contentStrategy || []).map((content, index) => (
              <li key={index} className="text-sm text-purple-800 flex items-start space-x-2">
                <div className="w-1.5 h-1.5 bg-purple-600 rounded-full mt-2 flex-shrink-0" />
                <span>{content}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Platform-Specific Insights */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform-Specific Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 border border-green-200 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">ChatGPT</h4>
            <p className="text-sm text-gray-600">{insights.platformSpecificInsights?.chatgpt || 'Analysis pending...'}</p>
          </div>
          <div className="p-4 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Perplexity</h4>
            <p className="text-sm text-gray-600">{insights.platformSpecificInsights?.perplexity || 'Analysis pending...'}</p>
          </div>
          <div className="p-4 border border-yellow-200 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">Google AI</h4>
            <p className="text-sm text-gray-600">{insights.platformSpecificInsights?.google_ai || 'Analysis pending...'}</p>
          </div>
        </div>
      </div>

      {/* Suggested Queries */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Suggested Search Queries</h3>
        <p className="text-gray-600 mb-4">
          Use these optimized queries to test and improve your brand's AI visibility:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {queries.map((query, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
              onClick={() => {
                navigator.clipboard.writeText(query)
              }}
              className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="text-sm text-gray-700 group-hover:text-blue-700 flex-1">
                  &ldquo;{query}&rdquo;
                </span>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Search className="w-4 h-4 text-gray-400 group-hover:text-blue-600" />
                  <span className="text-xs text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                    Copy
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        <p className="text-xs text-gray-500 mt-4 text-center">
          Click any query to copy it to your clipboard
        </p>
      </div>
    </motion.div>
  )
}
