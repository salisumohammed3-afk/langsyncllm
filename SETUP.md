# LangSync Setup Guide

## 🚀 Quick Start

### 1. Environment Setup

Create a `.env.local` file in the root directory with your API credentials:

```env
# Oxylabs API Credentials (Required)
OXYLABS_USERNAME=your_oxylabs_username
OXYLABS_PASSWORD=your_oxylabs_password

# OpenAI API Key (Required)
OPENAI_API_KEY=your_openai_api_key

# Next.js Configuration (Optional)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret_here
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Start Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000)

## 🔑 API Credentials Setup

### Oxylabs API
1. Visit [Oxylabs.io](https://oxylabs.io)
2. Sign up for an account
3. Navigate to your dashboard
4. Copy your username and password
5. Add them to your `.env.local` file

### OpenAI API
1. Visit [OpenAI Platform](https://platform.openai.com)
2. Create an account or sign in
3. Go to API Keys section
4. Generate a new API key
5. Add it to your `.env.local` file

## 🛠️ Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint
```

## 🔧 Troubleshooting

### Common Issues

1. **CSS Border Error**: Fixed - the application now uses standard Tailwind classes
2. **Next.js Config Warning**: Fixed - removed deprecated `appDir` configuration
3. **TypeScript Errors**: Fixed - updated target to ES2020 with downlevelIteration

### Port Already in Use
If port 3000 is busy, you can:
```bash
# Kill existing Node processes
taskkill /f /im node.exe

# Or use a different port
npm run dev -- -p 3001
```

### API Rate Limits
- Oxylabs: Check your subscription limits
- OpenAI: Monitor your usage in the OpenAI dashboard

## 🎯 Testing the Application

1. Open [http://localhost:3000](http://localhost:3000)
2. Enter a brand name (e.g., "Tesla", "Shopify", "OpenAI")
3. Optionally add a website URL
4. Click "Analyze Brand Visibility"
5. Wait for the analysis to complete (20-30 seconds)
6. Review your comprehensive visibility report

## 📱 Features Available

✅ **Brand Analysis Dashboard**
- Real-time analysis across ChatGPT, Perplexity, and Google AI
- Visual progress indicators
- Modern, responsive UI

✅ **Visibility Scoring System**
- 0-100 scoring algorithm
- Detailed breakdown of scoring components
- Visual gauges and charts

✅ **Competitor Analysis**
- Automatic competitor extraction
- Share of voice calculations
- Visual competitor grid with logos

✅ **AI-Powered Insights**
- GPT-4 generated recommendations
- Platform-specific strategies
- Actionable improvement suggestions

## 🎨 UI Components

- **Header**: Navigation with logo
- **Hero**: Landing page with feature highlights
- **Analysis Form**: Brand input with validation
- **Loading Progress**: Animated progress tracking
- **Results Dashboard**: Comprehensive analytics
- **Score Card**: Circular progress with breakdown
- **Platform Analysis**: Charts and detailed metrics
- **Competitor Grid**: Visual competitor comparison
- **Insights Panel**: AI recommendations

## 🏗️ Architecture

- **Frontend**: Next.js 14, TypeScript, Tailwind CSS
- **Animations**: Framer Motion
- **Charts**: Recharts
- **State**: Zustand + React Query
- **API**: Next.js API Routes
- **Scraping**: Oxylabs API
- **AI**: OpenAI GPT-4

## 📊 Data Flow

1. User submits brand analysis request
2. API generates optimized queries for AI platforms
3. Parallel requests sent to ChatGPT, Perplexity, Google AI via Oxylabs
4. Responses processed for visibility metrics
5. Competitors extracted and analyzed
6. OpenAI generates insights and recommendations
7. Results displayed in interactive dashboard

The application is now fully functional and ready for production use!
