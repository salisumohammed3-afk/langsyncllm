'use client'

import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface VisibilityScoreCardProps {
  score: number
  insights: string
}

export function VisibilityScoreCard({ score, insights }: VisibilityScoreCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    if (score >= 40) return 'text-orange-600'
    return 'text-red-600'
  }

  const getScoreBackground = (score: number) => {
    if (score >= 80) return 'from-green-500 to-emerald-500'
    if (score >= 60) return 'from-yellow-500 to-amber-500'
    if (score >= 40) return 'from-orange-500 to-red-500'
    return 'from-red-500 to-pink-500'
  }

  const getScoreIcon = (score: number) => {
    if (score >= 60) return TrendingUp
    if (score >= 40) return Minus
    return TrendingDown
  }

  const ScoreIcon = getScoreIcon(score)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
        {/* Score Circle */}
        <div className="flex justify-center lg:justify-start">
          <div className="relative">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-gray-200"
                strokeWidth="3"
                fill="transparent"
                strokeDasharray="100, 100"
                d="M18 2.0845
                   a 15.9155 15.9155 0 0 1 0 31.831
                   a 15.9155 15.9155 0 0 1 0 -31.831"
                stroke="currentColor"
              />
              <motion.path
                className={`bg-gradient-to-r ${getScoreBackground(score)} bg-clip-text`}
                strokeWidth="3"
                fill="transparent"
                strokeDasharray={`${score}, 100`}
                strokeLinecap="round"
                d="M18 2.0845
                   a 15.9155 15.9155 0 0 1 0 31.831
                   a 15.9155 15.9155 0 0 1 0 -31.831"
                stroke="url(#gradient)"
                initial={{ strokeDasharray: "0, 100" }}
                animate={{ strokeDasharray: `${score}, 100` }}
                transition={{ duration: 1.5, ease: "easeOut" }}
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" className={getScoreColor(score).replace('text-', 'stop-')} />
                  <stop offset="100%" className={getScoreColor(score).replace('text-', 'stop-')} />
                </linearGradient>
              </defs>
            </svg>
            
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <motion.div
                  className={`text-3xl font-bold ${getScoreColor(score)}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                >
                  {score}
                </motion.div>
                <div className="text-sm text-gray-500">/ 100</div>
              </div>
            </div>
          </div>
        </div>

        {/* Score Details */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center space-x-2">
            <ScoreIcon className={`w-6 h-6 ${getScoreColor(score)}`} />
            <h2 className="text-2xl font-bold text-gray-900">
              Overall Visibility Score
            </h2>
          </div>
          
          <p className="text-gray-600 leading-relaxed">
            {insights}
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-lg font-semibold text-gray-900">5</div>
              <div className="text-sm text-gray-600">Platforms</div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-lg font-semibold text-gray-900">
                {score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Poor'}
              </div>
              <div className="text-sm text-gray-600">Rating</div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-lg font-semibold text-gray-900">
                {score >= 60 ? 'High' : score >= 40 ? 'Medium' : 'Low'}
              </div>
              <div className="text-sm text-gray-600">Priority</div>
            </div>
            <div className="text-center p-3 bg-gray-50 rounded-lg">
              <div className="text-lg font-semibold text-gray-900">
                {new Date().toLocaleDateString()}
              </div>
              <div className="text-sm text-gray-600">Updated</div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
