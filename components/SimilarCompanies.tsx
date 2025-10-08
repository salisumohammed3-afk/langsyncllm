'use client'

import { motion } from 'framer-motion'
import { 
  ExternalLink, 
  Users, 
  MapPin, 
  Calendar, 
  DollarSign, 
  TrendingUp,
  Building2,
  Linkedin,
  Twitter,
  Code
} from 'lucide-react'
import { SimilarCompany } from '@/lib/ocean'
import { extractDomain } from '@/lib/utils'

interface SimilarCompaniesProps {
  companies: SimilarCompany[]
}

export function SimilarCompanies({ companies }: SimilarCompaniesProps) {
  if (companies.length === 0) {
    return null
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.6 }}
      className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
    >
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Similar Companies</h2>
        <p className="text-gray-600">
          Companies in similar markets and industries
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="p-4 bg-blue-50 rounded-lg">
          <Building2 className="w-8 h-8 text-blue-600 mb-2" />
          <div className="text-2xl font-bold text-blue-900">{companies.length}</div>
          <div className="text-sm text-blue-600">Similar Companies</div>
        </div>
        <div className="p-4 bg-green-50 rounded-lg">
          <Users className="w-8 h-8 text-green-600 mb-2" />
          <div className="text-2xl font-bold text-green-900">
            {companies.filter(c => c.employeeCount).length}
          </div>
          <div className="text-sm text-green-600">With Employee Data</div>
        </div>
        <div className="p-4 bg-purple-50 rounded-lg">
          <TrendingUp className="w-8 h-8 text-purple-600 mb-2" />
          <div className="text-2xl font-bold text-purple-900">
            {companies.filter(c => c.revenue).length}
          </div>
          <div className="text-sm text-purple-600">With Revenue Data</div>
        </div>
        <div className="p-4 bg-orange-50 rounded-lg">
          <Code className="w-8 h-8 text-orange-600 mb-2" />
          <div className="text-2xl font-bold text-orange-900">
            {companies.filter(c => c.technologies && c.technologies.length > 0).length}
          </div>
          <div className="text-sm text-orange-600">With Tech Stack</div>
        </div>
      </div>

      {/* Company Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {companies.map((company, index) => (
          <motion.div
            key={company.domain}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
            className="border border-gray-200 rounded-xl hover:shadow-lg transition-all duration-300 group overflow-hidden"
          >
            {/* Company Header */}
            <div className="p-6 pb-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start space-x-3 flex-1 min-w-0">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                    {company.logo ? (
                      <img
                        src={company.logo}
                        alt={company.name}
                        className="w-full h-full object-contain"
                        onError={(e) => {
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
                      className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-lg font-bold"
                      style={{ display: company.logo ? 'none' : 'flex' }}
                    >
                      {company.name.charAt(0)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-base break-words line-clamp-2" title={company.name}>
                      {company.name}
                    </h3>
                    <a
                      href={`https://${company.domain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-800 truncate block"
                      title={company.domain}
                    >
                      {company.domain}
                    </a>
                  </div>
                </div>
                <a
                  href={`https://${company.domain}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                >
                  <ExternalLink className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                </a>
              </div>

              {/* Description */}
              {company.description && (
                <p className="text-sm text-gray-600 line-clamp-2 mb-3" title={company.description}>
                  {company.description}
                </p>
              )}

              {/* Relevance Badge */}
              {company.relevance && (
                <div className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full mb-3">
                  Relevance: {company.relevance}
                </div>
              )}
            </div>

            {/* Company Details */}
            <div className="px-6 pb-6 space-y-3">
              {/* Industry & Size */}
              <div className="space-y-2">
                {company.industry && (
                  <div className="flex items-center gap-2 text-sm">
                    <Building2 className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-700 truncate">{company.industry}</span>
                  </div>
                )}
                {company.companySize && (
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-700">
                      {company.companySize} employees
                      {company.employeeCount && ` (${company.employeeCount})`}
                    </span>
                  </div>
                )}
              </div>

              {/* Location & Founded */}
              <div className="flex items-center justify-between text-sm">
                {company.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-700 truncate">{company.location}</span>
                  </div>
                )}
                {company.founded && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-700">{company.founded}</span>
                  </div>
                )}
              </div>

              {/* Revenue */}
              {company.revenue && (
                <div className="flex items-center gap-2 text-sm">
                  <DollarSign className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="text-gray-700">{company.revenue}</span>
                </div>
              )}

              {/* Technologies */}
              {company.technologies && company.technologies.length > 0 && (
                <div>
                  <div className="text-xs text-gray-600 font-medium mb-2">Tech Stack</div>
                  <div className="flex flex-wrap gap-1">
                    {company.technologies.slice(0, 5).map(tech => (
                      <span 
                        key={tech}
                        className="bg-gray-100 text-gray-700 px-2 py-1 text-xs rounded"
                      >
                        {tech}
                      </span>
                    ))}
                    {company.technologies.length > 5 && (
                      <span className="bg-gray-100 text-gray-700 px-2 py-1 text-xs rounded">
                        +{company.technologies.length - 5} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Social Links */}
              {(company.social?.linkedin || company.social?.twitter) && (
                <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
                  {company.social.linkedin && (
                    <a
                      href={company.social.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800"
                    >
                      <Linkedin className="w-4 h-4" />
                    </a>
                  )}
                  {company.social.twitter && (
                    <a
                      href={company.social.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-sm text-sky-500 hover:text-sky-700"
                    >
                      <Twitter className="w-4 h-4" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}

