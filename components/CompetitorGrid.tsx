'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ExternalLink, TrendingUp, Users, Globe, Target, Lightbulb, BarChart3, Award } from 'lucide-react'
import { Competitor } from '@/lib/ai-analysis'
import Image from 'next/image'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { extractDomain } from '@/lib/utils'

interface CompetitorGridProps {
  competitors: Competitor[]
  overallScore?: number
}

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#6b7280', '#ec4899', '#14b8a6']

export function CompetitorGrid({ competitors, overallScore }: CompetitorGridProps) {
  const [showAll, setShowAll] = useState(false)
  
  const allCompetitors = competitors
  const displayedCompetitors = showAll ? competitors : competitors.slice(0, 6)
  
  // Show warning if overall score is low (< 20)
  const showLowVisibilityWarning = overallScore !== undefined && overallScore < 20
  
  // Use visibility scores for pie chart (more meaningful than share of voice)
  const pieData = displayedCompetitors.slice(0, 5).map((competitor, index) => ({
    name: competitor.name,
    value: competitor.visibilityScore,
    color: COLORS[index % COLORS.length]
  }))

  const totalMentions = competitors.reduce((sum, comp) => sum + comp.mentions, 0)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Competitive Intelligence</h2>
        <p className="text-gray-600">
          AI-powered competitor analysis with positioning insights and actionable recommendations
        </p>
        
        {/* Low Visibility Warning */}
        {showLowVisibilityWarning && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-3"
          >
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-yellow-800 mb-1">
                Low Visibility Warning
              </h4>
              <p className="text-sm text-yellow-700">
                Your brand's visibility score is <strong>{overallScore}/100</strong>. Competitive analysis may be unstable or incomplete because AI engines don't have enough data about your brand yet. Focus on improving your overall visibility first for more reliable competitor insights.
              </p>
            </div>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Visibility Score Chart */}
        <div className="lg:col-span-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Visibility Scores</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value) => [`${value}%`, 'Share of Voice']}
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend 
                  verticalAlign="bottom"
                  height={50}
                  formatter={(value) => value.length > 15 ? value.substring(0, 15) + '...' : value}
                  wrapperStyle={{
                    paddingTop: '20px',
                    fontSize: '11px',
                    lineHeight: '14px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Competition Overview</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <Users className="w-8 h-8 text-blue-600 mb-2" />
              <div className="text-2xl font-bold text-blue-900">{competitors.length}</div>
              <div className="text-sm text-blue-600">Total Competitors</div>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <TrendingUp className="w-8 h-8 text-green-600 mb-2" />
              <div className="text-2xl font-bold text-green-900">{totalMentions}</div>
              <div className="text-sm text-green-600">Total Mentions</div>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <Globe className="w-8 h-8 text-purple-600 mb-2" />
              <div className="text-2xl font-bold text-purple-900">
                {competitors.filter(c => c.url).length}
              </div>
              <div className="text-sm text-purple-600">With Websites</div>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <ExternalLink className="w-8 h-8 text-orange-600 mb-2" />
              <div className="text-2xl font-bold text-orange-900">
                {Math.round(competitors.reduce((sum, comp) => sum + comp.shareOfVoice, 0))}%
              </div>
              <div className="text-sm text-orange-600">Market Share</div>
            </div>
          </div>
        </div>
      </div>

      {/* Competitor Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {displayedCompetitors.map((competitor, index) => (
          <motion.div
            key={competitor.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
            className="competitor-card p-6 border border-gray-200 rounded-xl hover:shadow-lg transition-all duration-300 group h-full"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start space-x-3 flex-1 min-w-0">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                  {competitor.url ? (
                    <img
                      src={`https://www.google.com/s2/favicons?domain=${extractDomain(competitor.url)}&sz=32`}
                      alt=""
                      className="w-6 h-6"
                      onError={(e) => {
                        // Hide the broken image and show fallback
                        const img = e.target as HTMLImageElement
                        img.style.display = 'none'
                        const fallback = img.nextElementSibling
                        if (fallback) {
                          (fallback as HTMLElement).style.display = 'flex'
                        }
                      }}
                    />
                  ) : null}
                  <div 
                    className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center text-white text-xs font-bold"
                    style={{ display: competitor.url ? 'none' : 'flex' }}
                  >
                    {competitor.name.charAt(0)}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 text-sm break-words line-clamp-2" title={competitor.name}>
                    {competitor.name}
                  </h3>
                  {competitor.url && (
                    <a
                      href={competitor.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-800 truncate block"
                      title={competitor.url}
                    >
                      {extractDomain(competitor.url)}
                    </a>
                  )}
                </div>
              </div>
              {competitor.url && (
                <a
                  href={competitor.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <ExternalLink className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                </a>
              )}
            </div>

            <div className="space-y-3">
              {/* Visibility Score - Primary Metric */}
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Visibility Score</span>
                <span className="font-bold text-lg text-gray-900">
                  {competitor.visibilityScore}/100
                </span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div
                  className="h-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  initial={{ width: 0 }}
                  animate={{ width: `${competitor.visibilityScore}%` }}
                  transition={{ duration: 1, delay: 0.5 + (0.1 * index) }}
                />
              </div>

              {/* Share of Voice - Secondary Metric */}
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-500">Share of Voice</span>
                <span className="text-gray-700">
                  {competitor.shareOfVoice}%
                </span>
              </div>

              {/* Key Intelligence - Simplified */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                {/* Position & Gap */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-medium text-gray-900">
                      {competitor.intelligence.positioning}
                    </span>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                    competitor.intelligence.competitiveGap === 'ahead' ? 'bg-red-100 text-red-700' :
                    competitor.intelligence.competitiveGap === 'behind' ? 'bg-green-100 text-green-700' :
                    'bg-yellow-100 text-yellow-700'
                  }`}>
                    {competitor.intelligence.competitiveGap === 'ahead' ? '⚠️ Ahead' :
                     competitor.intelligence.competitiveGap === 'behind' ? '✅ Behind' :
                     '➡️ Similar'}
                  </div>
                </div>

                {/* Top Strength */}
                {competitor.intelligence.strengths.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-orange-500" />
                    <span className="text-sm text-gray-700">
                      {competitor.intelligence.strengths[0]}
                    </span>
                  </div>
                )}

                {/* Context Tags - Compact */}
                {(competitor.context.pricing > 0 || competitor.context.features > 0 || competitor.context.market > 0) && (
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-green-500 flex-shrink-0" />
                    <div className="flex flex-wrap gap-1">
                      {competitor.context.pricing > 0 && (
                        <span className="bg-blue-100 text-blue-700 px-2 py-0.5 text-xs rounded">
                          Pricing
                        </span>
                      )}
                      {competitor.context.features > 0 && (
                        <span className="bg-green-100 text-green-700 px-2 py-0.5 text-xs rounded">
                          Features
                        </span>
                      )}
                      {competitor.context.market > 0 && (
                        <span className="bg-purple-100 text-purple-700 px-2 py-0.5 text-xs rounded">
                          Market
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Basic Stats */}
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <div className="text-xs text-gray-600">Mentions</div>
                  <div className="font-semibold text-gray-900">{competitor.mentions}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-600">Platforms</div>
                  <div className="font-semibold text-gray-900">{competitor.platforms.length}</div>
                </div>
              </div>

              {/* Expandable Insight */}
              <details className="group">
                <summary className="flex items-center gap-2 cursor-pointer text-xs text-blue-600 hover:text-blue-800 font-medium">
                  <Lightbulb className="w-4 h-4" />
                  View Actionable Insight
                </summary>
                <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="text-xs text-blue-700 leading-relaxed">
                    {competitor.intelligence.actionableInsight}
                  </div>
                </div>
              </details>
            </div>
          </motion.div>
        ))}
      </div>

      {competitors.length > 6 && (
        <div className="mt-8 text-center">
          <button 
            onClick={() => setShowAll(!showAll)}
            className="px-6 py-3 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium"
          >
            {showAll ? 'Show Less' : `View All ${competitors.length} Competitors`}
          </button>
        </div>
      )}
    </motion.div>
  )
}
