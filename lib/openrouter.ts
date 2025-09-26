interface OpenRouterResponse {
  choices: Array<{
    message: {
      content: string
    }
  }>
}

const MODEL_MAP = {
  'chatgpt': 'openai/gpt-4o',
  'perplexity': 'perplexity/sonar',
  'google_ai': 'google/gemini-2.5-flash',
  'deepseek': 'deepseek/deepseek-v3.1-terminus',
  'claude': 'anthropic/claude-sonnet-4'
} as const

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
    console.log(`Querying ${platform} via OpenRouter with model ${model}...`)
    
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://langsync.com',
        'X-Title': 'LangSync Brand Visibility Analytics'
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: 'user',
            content: query
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`OpenRouter API error for ${platform}:`, response.status, errorText)
      throw new Error(`OpenRouter API error: ${response.status}`)
    }

    const data: OpenRouterResponse = await response.json()
    
    if (!data.choices || data.choices.length === 0) {
      throw new Error(`No response from ${platform} via OpenRouter`)
    }

    const content = data.choices[0].message.content
    console.log(`${platform} response length:`, content.length)
    console.log(`${platform} response preview:`, content.substring(0, 500))
    
    return content
    
  } catch (error) {
    console.error(`Error querying ${platform}:`, error)
    throw error
  }
}
