import { create } from 'zustand'
import { AnalysisResults } from './ai-analysis'
import { AIInsights } from './openai'

interface AnalysisState {
  currentAnalysis: {
    results: AnalysisResults
    insights: AIInsights
  } | null
  isAnalyzing: boolean
  error: string | null
  
  setAnalysis: (results: AnalysisResults, insights: AIInsights) => void
  setAnalyzing: (analyzing: boolean) => void
  setError: (error: string | null) => void
  clearAnalysis: () => void
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  currentAnalysis: null,
  isAnalyzing: false,
  error: null,
  
  setAnalysis: (results, insights) =>
    set({ currentAnalysis: { results, insights }, error: null }),
    
  setAnalyzing: (analyzing) =>
    set({ isAnalyzing: analyzing }),
    
  setError: (error) =>
    set({ error, isAnalyzing: false }),
    
  clearAnalysis: () =>
    set({ currentAnalysis: null, error: null, isAnalyzing: false }),
}))

interface UIState {
  sidebarOpen: boolean
  theme: 'light' | 'dark'
  
  setSidebarOpen: (open: boolean) => void
  setTheme: (theme: 'light' | 'dark') => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  theme: 'light',
  
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setTheme: (theme) => set({ theme }),
}))
