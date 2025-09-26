'use client'

import { motion } from 'framer-motion'
import { Smile, Frown, Meh, TrendingUp } from 'lucide-react'
import { PlatformResult } from '@/lib/ai-analysis'

interface SentimentDisplayProps {
  platforms: PlatformResult[]
}

export function SentimentDisplay({ platforms }: SentimentDisplayProps) {
  // Aggregate sentiment data
  const sentimentData = platforms.map(platform => ({
    platform: platform.platform,
    sentiment: platform.visibilityScore.sentiment || {
      overall: 'neutral' as const,
      positiveCount: 0,
      neutralCount: 0,
      negativeCount: 0,
      confidence: 0
    }
  }))

  // Calculate overall sentiment
  const totalPositive = sentimentData.reduce((sum, d) => sum + d.sentiment.positiveCount, 0)
  const totalNeutral = sentimentData.reduce((sum, d) => sum + d.sentiment.neutralCount, 0)
  const totalNegative = sentimentData.reduce((sum, d) => sum + d.sentiment.negativeCount, 0)
  const total = totalPositive + totalNeutral + totalNegative

  const overallSentiment = total > 0 ? {
    positive: Math.round((totalPositive / total) * 100),
    neutral: Math.round((totalNeutral / total) * 100),
    negative: Math.round((totalNegative / total) * 100)
  } : { positive: 0, neutral: 100, negative: 0 }

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return Smile
      case 'negative': return Frown
      default: return Meh
    }
  }

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600'
      case 'negative': return 'text-red-600'
      case 'mixed': return 'text-yellow-600'
      default: return 'text-gray-600'
    }
  }

  const getSentimentBg = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'bg-green-50 border-green-200'
      case 'negative': return 'bg-red-50 border-red-200'
      case 'mixed': return 'bg-yellow-50 border-yellow-200'
      default: return 'bg-gray-50 border-gray-200'
    }
  }

  const platformNames = {
    chatgpt: 'ChatGPT',
    perplexity: 'Perplexity',
    google_ai: 'Google AI',
    deepseek: 'DeepSeek',
    claude: 'Claude'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-white rounded-2xl shadow-lg p-8"
    >
      <div className="flex items-center gap-3 mb-6">
        <TrendingUp className="w-6 h-6 text-purple-600" />
        <h2 className="text-2xl font-bold text-gray-900">Sentiment Analysis</h2>
      </div>

      {/* Overall Sentiment Bar */}
      <div className="mb-8">
        <h3 className="text-sm font-medium text-gray-700 mb-3">Overall Brand Sentiment</h3>
        <div className="flex rounded-full overflow-hidden h-8 mb-2">
          {overallSentiment.positive > 0 && (
            <div 
              className="bg-green-500 flex items-center justify-center text-white text-xs font-medium"
              style={{ width: `${overallSentiment.positive}%` }}
            >
              {overallSentiment.positive}%
            </div>
          )}
          {overallSentiment.neutral > 0 && (
            <div 
              className="bg-gray-400 flex items-center justify-center text-white text-xs font-medium"
              style={{ width: `${overallSentiment.neutral}%` }}
            >
              {overallSentiment.neutral}%
            </div>
          )}
          {overallSentiment.negative > 0 && (
            <div 
              className="bg-red-500 flex items-center justify-center text-white text-xs font-medium"
              style={{ width: `${overallSentiment.negative}%` }}
            >
              {overallSentiment.negative}%
            </div>
          )}
        </div>
        <div className="flex justify-between text-xs text-gray-600 mt-2">
          <span className="flex items-center gap-1">
            <Smile className="w-4 h-4 text-green-600" />
            Positive
          </span>
          <span className="flex items-center gap-1">
            <Meh className="w-4 h-4 text-gray-600" />
            Neutral
          </span>
          <span className="flex items-center gap-1">
            <Frown className="w-4 h-4 text-red-600" />
            Negative
          </span>
        </div>
      </div>

      {/* Platform Sentiment Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sentimentData.map((data, index) => {
          const Icon = getSentimentIcon(data.sentiment.overall)
          const color = getSentimentColor(data.sentiment.overall)
          const bg = getSentimentBg(data.sentiment.overall)
          
          return (
            <motion.div
              key={data.platform}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className={`p-4 rounded-xl border ${bg}`}
            >
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-900">
                  {platformNames[data.platform as keyof typeof platformNames]}
                </h4>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Sentiment</span>
                  <span className={`font-medium capitalize ${color}`}>
                    {data.sentiment.overall}
                  </span>
                </div>
                
                {data.sentiment.confidence > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Confidence</span>
                    <span className="font-medium text-gray-900">
                      {Math.round(data.sentiment.confidence * 100)}%
                    </span>
                  </div>
                )}
                
                <div className="pt-2 border-t border-gray-200/50">
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>+{data.sentiment.positiveCount}</span>
                    <span>~{data.sentiment.neutralCount}</span>
                    <span>-{data.sentiment.negativeCount}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
