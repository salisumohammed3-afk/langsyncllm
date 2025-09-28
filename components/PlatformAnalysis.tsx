'use client'

import { motion } from 'framer-motion'
import { Brain, Search, TrendingUp, ExternalLink } from 'lucide-react'
import { PlatformResult } from '@/lib/ai-analysis'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface PlatformAnalysisProps {
  platforms: PlatformResult[]
}

const platformConfig = {
  chatgpt: {
    name: 'ChatGPT',
    logo: '/ailogos/ChatGPT-Logo.svg.png',
    description: 'OpenAI\'s conversational AI'
  },
  perplexity: {
    name: 'Perplexity',
    logo: '/ailogos/perplexity-ai-icon.webp',
    description: 'AI-powered search engine'
  },
  google_ai: {
    name: 'Google AI',
    logo: '/ailogos/Google_AI_2018_29.webp',
    description: 'Google\'s AI search features'
  },
  deepseek: {
    name: 'DeepSeek',
    logo: '/ailogos/deepseek-ai-icon-logo-png_seeklogo-611473.png',
    description: 'Advanced AI reasoning model'
  },
  claude: {
    name: 'Claude',
    logo: '/ailogos/Claude_AI_symbol.svg.png',
    description: 'Anthropic\'s AI assistant'
  }
}

export function PlatformAnalysis({ platforms }: PlatformAnalysisProps) {
  const chartData = platforms.map(platform => ({
    name: platformConfig[platform.platform].name,
    score: platform.visibilityScore.totalScore,
    mentions: platform.visibilityScore.brandMentions
  }))

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Platform Analysis</h2>
        <p className="text-gray-600">
          Detailed breakdown of your brand visibility across different AI platforms
        </p>
      </div>

      {/* Chart */}
      <div className="mb-8 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
            <XAxis dataKey="name" tick={{ fill: '#6b7280' }} />
            <YAxis tick={{ fill: '#6b7280' }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#fff', 
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Bar dataKey="score" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => {
                const colors = ['#10b981', '#6366f1', '#f59e0b', '#8b5cf6', '#ec4899']
                return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Platform Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {platforms.map((platform, index) => {
          const config = platformConfig[platform.platform]
          if (!config) {
            console.warn(`No config found for platform: ${platform.platform}`)
            return null
          }
          
          return (
            <motion.div
              key={platform.platform}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index }}
              className="p-6 border border-gray-200 rounded-xl hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 flex items-center justify-center">
                    <img 
                      src={config.logo} 
                      alt={`${config.name} logo`}
                      className="w-10 h-10 object-contain"
                      onError={(e) => {
                        // Fallback to first letter if logo fails to load
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const fallback = document.createElement('div');
                        fallback.className = 'w-10 h-10 bg-gray-200 rounded-lg flex items-center justify-center text-gray-600 font-bold text-sm';
                        fallback.textContent = config.name.charAt(0);
                        target.parentNode?.appendChild(fallback);
                      }}
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{config.name}</h3>
                    <p className="text-sm text-gray-500">{config.description}</p>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Visibility Score</span>
                  <span className="font-semibold text-gray-900">
                    {platform.visibilityScore.totalScore}/100
                  </span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div
                    className="h-2 rounded-full"
                    style={{ 
                      backgroundColor: ['#10b981', '#6366f1', '#f59e0b', '#8b5cf6', '#ec4899'][index % 5]
                    }}
                    initial={{ width: 0 }}
                    animate={{ width: `${platform.visibilityScore.totalScore}%` }}
                    transition={{ duration: 1, delay: 0.5 + (0.2 * index) }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div>
                    <div className="text-sm text-gray-600">Mentions</div>
                    <div className="font-semibold text-gray-900">{platform.visibilityScore.brandMentions}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Quality</div>
                    <div className="font-semibold text-gray-900 capitalize">
                      {platform.visibilityScore.contextQuality}
                    </div>
                  </div>
                </div>

                {platform.competitors.length > 0 && (
                  <div className="pt-2 border-t border-gray-100">
                    <div className="text-sm text-gray-600">
                      {platform.competitors.length} competitors identified
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}

function getQualityLevel(quality: string): number {
  switch (quality) {
    case 'comprehensive': return 4
    case 'detailed': return 3
    case 'basic': return 2
    case 'minimal': return 1
    default: return 0
  }
}
