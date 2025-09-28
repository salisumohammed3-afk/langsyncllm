'use client'

import { motion } from 'framer-motion'
import { Brain, Search, TrendingUp, Sparkles } from 'lucide-react'
import { useState, useEffect } from 'react'

interface LoadingProgressProps {
  brandName: string
}

const platforms = [
  { id: 'chatgpt', name: 'ChatGPT', logo: '/ailogos/ChatGPT-Logo.svg.png' },
  { id: 'perplexity', name: 'Perplexity', logo: '/ailogos/perplexity-ai-icon.webp' },
  { id: 'google_ai', name: 'Google AI', logo: '/ailogos/Google_AI_2018_29.webp' },
  { id: 'deepseek', name: 'DeepSeek', logo: '/ailogos/deepseek-ai-icon-logo-png_seeklogo-611473.png' },
  { id: 'claude', name: 'Claude', logo: '/ailogos/Claude_AI_symbol.svg.png' },
]

export function LoadingProgress({ brandName }: LoadingProgressProps) {
  const [progress, setProgress] = useState(0)
  const [dots, setDots] = useState('')

  useEffect(() => {
    // Progress bar animation
    const progressTimer = setInterval(() => {
      setProgress(prev => {
        const next = prev + 2
        return next >= 95 ? 95 : next
      })
    }, 400)

    // Animated dots
    const dotsTimer = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.')
    }, 500)

    return () => {
      clearInterval(progressTimer)
      clearInterval(dotsTimer)
    }
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 max-w-2xl mx-auto"
    >
      <div className="text-center mb-8">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center"
        >
          <Sparkles className="w-10 h-10 text-white" />
        </motion.div>
        
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Analyzing {brandName}
        </h2>
        <p className="text-lg text-gray-600">
          Scanning AI platforms for brand visibility{dots}
        </p>
      </div>

      <div className="mb-8">
        <div className="flex justify-between text-sm text-gray-600 mb-2">
          <span>Overall Progress</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <motion.div
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full relative"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          >
            <div className="absolute inset-0 bg-white/20 animate-pulse" />
          </motion.div>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4 mb-8">
        {platforms.map((platform, index) => {
          return (
            <motion.div
              key={platform.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="text-center"
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  opacity: [0.7, 1, 0.7]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  delay: index * 0.3
                }}
                className="w-16 h-16 mx-auto mb-2 flex items-center justify-center"
              >
                <img 
                  src={platform.logo} 
                  alt={`${platform.name} logo`}
                  className="w-16 h-16 object-contain"
                  onError={(e) => {
                    // Fallback to first letter if logo fails to load
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const fallback = document.createElement('div');
                    fallback.className = 'w-16 h-16 bg-gray-200 rounded-2xl flex items-center justify-center text-gray-600 font-bold text-lg';
                    fallback.textContent = platform.name.charAt(0);
                    target.parentNode?.appendChild(fallback);
                  }}
                />
              </motion.div>
              <p className="text-xs font-medium text-gray-700">{platform.name}</p>
            </motion.div>
          )
        })}
      </div>

      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex items-center justify-center space-x-3 text-gray-600">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"
          />
          <p className="text-sm">
            Analyzing brand mentions, competitor data, and market positioning across all platforms
          </p>
        </div>
        
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">
            This typically takes 20-30 seconds
          </p>
        </div>
      </div>
    </motion.div>
  )
}
