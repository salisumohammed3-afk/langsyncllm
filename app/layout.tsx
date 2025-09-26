import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL('https://langsync.vercel.app'),
  title: 'LangSync - AI Brand Visibility Analytics',
  description: 'Analyze your brand visibility across major AI search engines including ChatGPT, Perplexity, Google AI, DeepSeek, and Claude. Get actionable insights to improve your AI search presence.',
  keywords: 'brand visibility, AI search, ChatGPT, Perplexity, Google AI, DeepSeek, Claude, SEO, brand analytics, LLM visibility',
  authors: [{ name: 'Ayka Musa' }],
  creator: 'Ayka Musa',
  publisher: 'LangSync',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon/favicon.ico' },
      { url: '/favicon/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon/favicon-96x96.png', sizes: '96x96', type: 'image/png' }
    ],
    apple: [
      { url: '/favicon/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }
    ],
  },
  manifest: '/favicon/site.webmanifest',
  openGraph: {
    title: 'LangSync - AI Brand Visibility Analytics',
    description: 'Analyze your brand visibility across major AI search engines. Get actionable insights to improve your AI search presence.',
    url: 'https://langsync.com',
    siteName: 'LangSync',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
      }
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LangSync - AI Brand Visibility Analytics',
    description: 'Analyze your brand visibility across major AI search engines.',
    images: ['/logo.png'],
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-gray-50`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
