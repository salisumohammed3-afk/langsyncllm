'use client'

import Image from 'next/image'
import { motion } from 'framer-motion'
import { Calendar } from 'lucide-react'

export function Header() {
  return (
    <motion.header 
      className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 h-16"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="container mx-auto px-4 h-full">
        <div className="flex items-center justify-between h-full">
          <div className="relative w-56 h-56 -my-20">
            <Image
              src="/logo.png"
              alt="LangSync Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center px-5 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-md text-sm"
            onClick={() => window.open('https://calendly.com/hello-langsync/30min', '_blank')}
          >
            <Calendar className="w-4 h-4 mr-2" />
            Schedule Consultation
          </motion.button>
        </div>
      </div>
    </motion.header>
  )
}
