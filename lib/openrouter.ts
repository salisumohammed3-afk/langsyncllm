interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string
    }
  }>
}

const MODEL_MAP = {
  'chatgpt': 'openai/gpt-4o-mini',
  'perplexity': 'perplexity/sonar',
  'google_ai': 'google/gemini-2.0-flash-001',
  'deepseek': 'deepseek/deepseek-chat',
  'claude': 'anthropic/claude-3-haiku'
} as const

const PLATFORM_TIMEOUT_MS = 15000

export async function scrapeAIPlatform(
  platform: 'chatgpt' | 'perplexity' | 'google_ai' | 'deepseek' | 'claude',
  query: string
): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY
  
  if (!apiKey) {
    throw new Error('OpenRouter API key not configured')
  }

  const model = MODEL_MAP[platform]
  
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), PLATFORM_TIMEOUT_MS)
    
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://langsync.com',
        'X-Title': 'LangSync Brand Visibility Analytics'
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: query }],
        temperature: 0.7,
        max_tokens: 800
      }),
      signal: controller.signal
    })
    
    clearTimeout(timeout)

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`OpenRouter error for ${platform}: ${response.status} ${errorText.substring(0, 200)}`)
      throw new Error(`OpenRouter API error: ${response.status}`)
    }

    const data: OpenRouterResponse = await response.json()
    
    if (!data.choices || data.choices.length === 0) {
      throw new Error(`No response from ${platform}`)
    }

    const content = data.choices[0].message.content
    console.log(`${platform}: ${content.length} chars`)
    
    return content
    
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.error(`${platform}: timed out after ${PLATFORM_TIMEOUT_MS}ms`)
    } else {
      console.error(`${platform}: ${error}`)
    }
    throw error
  }
}
