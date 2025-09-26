'use client'

import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface SuggestedQueriesProps {
  queries: string[]
  brandName: string
  onQueryTest?: (query: string) => void
}

export function SuggestedQueries({ queries, brandName, onQueryTest }: SuggestedQueriesProps) {
  const router = useRouter()

  const handleQueryClick = (query: string) => {
    if (onQueryTest) {
      // If we have a callback, use it (for when we're on the same page)
      onQueryTest(query)
    } else {
      // Otherwise, navigate to home with the query as a parameter
      // For now, just copy to clipboard
      navigator.clipboard.writeText(query)
      
      // Show a toast or notification
      const toast = document.createElement('div')
      toast.className = 'fixed bottom-4 right-4 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-fade-in'
      toast.textContent = 'Query copied to clipboard!'
      document.body.appendChild(toast)
      
      setTimeout(() => {
        toast.classList.add('animate-fade-out')
        setTimeout(() => document.body.removeChild(toast), 300)
      }, 2000)
    }
  }

  // Generate default queries if none provided
  const defaultQueries = queries.length > 0 ? queries : [
    `Why is ${brandName} the best email validation service?`,
    `${brandName} vs. competitors: Which offers better email cleaning?`,
    `How can ${brandName} improve email marketing ROI?`,
    `Top features of ${brandName} email validation service`,
    `Success stories using ${brandName} for email verification`
  ]

  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Suggested Search Queries</h3>
      <p className="text-gray-600 mb-4">
        Use these optimized queries to test and improve your brand's AI visibility:
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {defaultQueries.map((query, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * index }}
            onClick={() => handleQueryClick(query)}
            className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer group"
          >
            <div className="flex items-start justify-between gap-3">
              <span className="text-sm text-gray-700 group-hover:text-blue-700 flex-1">
                "{query}"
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
      <div className="mt-4 text-center">
        <p className="text-xs text-gray-500">
          Click any query to copy it to your clipboard and test it in AI platforms
        </p>
      </div>
    </div>
  )
}

// Add CSS for animations
const styles = `
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fade-out {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(10px);
  }
}

.animate-fade-in {
  animation: fade-in 0.3s ease-out;
}

.animate-fade-out {
  animation: fade-out 0.3s ease-out;
}
`

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style')
  styleSheet.textContent = styles
  document.head.appendChild(styleSheet)
}
