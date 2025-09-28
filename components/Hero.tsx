'use client'

import { motion } from 'framer-motion'

export function Hero() {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Analyze Your Brand's{' '}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Visibility
            </span>
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Discover how your brand appears across ChatGPT, Perplexity, Google AI, DeepSeek, and Claude. 
            Get actionable insights to improve your presence in AI-generated responses.
          </p>
          
          <div className="flex flex-wrap justify-center gap-6 mb-12">
            <motion.div 
              className="flex items-center space-x-2 text-gray-700"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <img 
                src="/ailogos/ChatGPT-Logo.svg.png" 
                alt="ChatGPT logo" 
                className="w-5 h-5 object-contain"
              />
              <span>ChatGPT</span>
            </motion.div>
            
            <motion.div 
              className="flex items-center space-x-2 text-gray-700"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <img 
                src="/ailogos/perplexity-ai-icon.webp" 
                alt="Perplexity logo" 
                className="w-5 h-5 object-contain"
              />
              <span>Perplexity</span>
            </motion.div>
            
            <motion.div 
              className="flex items-center space-x-2 text-gray-700"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              <img 
                src="/ailogos/Google_AI_2018_29.webp" 
                alt="Google AI logo" 
                className="w-5 h-5 object-contain"
              />
              <span>Google AI</span>
            </motion.div>
            
            <motion.div 
              className="flex items-center space-x-2 text-gray-700"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <img 
                src="/ailogos/deepseek-ai-icon-logo-png_seeklogo-611473.png" 
                alt="DeepSeek logo" 
                className="w-5 h-5 object-contain"
              />
              <span>DeepSeek</span>
            </motion.div>
            
            <motion.div 
              className="flex items-center space-x-2 text-gray-700"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
              <img 
                src="/ailogos/Claude_AI_symbol.svg.png" 
                alt="Claude logo" 
                className="w-5 h-5 object-contain"
              />
              <span>Claude</span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
