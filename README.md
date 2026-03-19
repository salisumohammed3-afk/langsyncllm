# LangSync - AI Brand Visibility Analytics

Analyze your brand's visibility across major AI search engines including ChatGPT, Perplexity, Google AI, DeepSeek, and Claude. Get actionable insights to improve your presence in AI-generated responses.

## Features

- **Multi-Platform Analysis**: Analyze brand visibility across 5 major AI platforms
- **Visibility Scoring**: Get detailed scores (0-100) for each platform
- **Competitor Analysis**: Identify and track competitors mentioned alongside your brand
- **Top Competitors**: Identify your leading competitors using AI-powered analysis
- **Sentiment Analysis**: Understand the sentiment of AI responses about your brand
- **AI-Powered Insights**: Receive actionable recommendations to improve visibility
- **Beautiful Reports**: Modern, responsive UI with interactive charts and visualizations

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: TanStack Query
- **Animations**: Framer Motion
- **Charts**: Recharts
- **Icons**: Lucide React
- **AI Integration**: OpenRouter API, OpenAI API
- **Competitor Discovery**: OpenAI API

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- OpenRouter API key (for AI platform access)
- OpenAI API key (for insights generation)
- OpenAI API key (optional - for insights and competitor discovery)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/aykacmusa/langsyncllm.git
cd langsyncllm
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file in the root directory:
```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENAI_API_KEY=your_openai_api_key_here
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment

### Deploy to Vercel

The easiest way to deploy is using [Vercel](https://vercel.com):

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/aykacmusa/langsyncllm)

1. Click the button above or import your repository in Vercel
2. Add your environment variables:
   - `OPENROUTER_API_KEY`
   - `OPENAI_API_KEY`
3. Deploy!

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENROUTER_API_KEY` | Your OpenRouter API key for accessing AI models | Yes |
| `OPENAI_API_KEY` | Your OpenAI API key for generating insights | Yes |

## API Keys

- **OpenRouter**: Get your API key from [https://openrouter.ai/](https://openrouter.ai/)
- **OpenAI**: Get your API key from [https://platform.openai.com/](https://platform.openai.com/)

For detailed setup instructions, see [API_SETUP.md](./API_SETUP.md).

## Author

**Ayka Musa**  
Email: aykacmusa@gmail.com

## License

This project is private and proprietary.

## Support

For support, email aykacmusa@gmail.com or open an issue in the repository.