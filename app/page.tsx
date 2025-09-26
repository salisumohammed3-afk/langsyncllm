import { BrandAnalysisForm } from '@/components/BrandAnalysisForm'
import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <Header />
      <Hero />
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <BrandAnalysisForm />
        </div>
      </div>
    </main>
  )
}
