# API Setup Instructions

## 🔧 Setting Up Your API Credentials

The LangSync application uses **OpenRouter** for fast, reliable AI platform analysis. This is much faster and more reliable than traditional scraping methods.

### 1. OpenRouter API Setup

OpenRouter provides unified access to multiple AI models including ChatGPT, Perplexity, Google AI, and more.

**Steps:**
1. Go to [OpenRouter.ai](https://openrouter.ai)
2. Sign up for an account
3. Navigate to your API Keys section
4. Create a new API key
5. Copy your API key (starts with `sk-or-v1-`)

**Pricing:** Pay-per-use based on model usage - much more cost-effective than Oxylabs

### 2. OpenAI API Setup (Optional)

OpenAI provides additional GPT-4 insights and analysis capabilities.

**Steps:**
1. Go to [OpenAI Platform](https://platform.openai.com)
2. Create an account or sign in
3. Navigate to API Keys section
4. Click "Create new secret key"
5. Copy your API key (starts with `sk-`)

**Pricing:** Pay-per-use based on tokens consumed

### 3. CompanyEnrich API Setup (Optional - for Similar Companies)

CompanyEnrich provides company intelligence and similar company discovery at a more affordable price point.

**Steps:**
1. Go to [CompanyEnrich.com](https://companyenrich.com)
2. Sign up for an account
3. Navigate to API Keys section
4. Create a new API key
5. Copy your API key

**Pricing:** More cost-effective than Ocean.io
- Simple per-request pricing
- Returns up to 6 similar companies per request
- Affordable for regular use

**Note:** The app will work without CompanyEnrich credentials, but the "Similar Companies" section will show demo data or be hidden.

### 4. Environment Configuration

Create a `.env.local` file in your project root:

```env
# OpenRouter API Key (Required)
OPENROUTER_API_KEY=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

# OpenAI API Key (Optional - for enhanced insights)
OPENAI_API_KEY=sk-your_actual_api_key_here

# CompanyEnrich API Key (Optional - for similar companies feature)
COMPANYENRICH_API_KEY=BVLiSBLZ6nxKldq91TRX1A
```

**Important Notes:**
- Replace the placeholder values with your actual credentials
- Never commit the `.env.local` file to version control
- The file should be in the root directory (same level as `package.json`)

### 5. Restart Development Server

After adding credentials, restart your development server:

```bash
# Stop the current server (Ctrl+C)
npm run dev
```

### 6. Testing the Setup

1. Open [http://localhost:3000](http://localhost:3000)
2. Enter a brand name (e.g., "Tesla", "Shopify", "OpenAI")
3. Click "Analyze Brand Visibility"
4. If credentials are correct, you'll see real-time analysis
5. If credentials are missing/incorrect, you'll see demo mode

## 🚨 Troubleshooting

### Demo Mode Banner
If you see a blue banner saying "Demo Mode", it means:
- API credentials are not configured
- API credentials are incorrect
- API services are temporarily unavailable

### Common Issues

1. **"OpenRouter credentials not configured"**
   - Check that `OPENROUTER_API_KEY` is set and starts with `sk-or-v1-`
   - Verify credentials are correct in your OpenRouter dashboard

2. **"OpenAI API error"**
   - Check that `OPENAI_API_KEY` is set and starts with `sk-`
   - Verify you have sufficient credits in your OpenAI account
   - Check API key permissions

3. **Server not restarting**
   - Stop the server with `Ctrl+C`
   - Run `npm run dev` again
   - Clear browser cache if needed

### API Usage and Costs

**OpenRouter:**
- Charged per request to AI models
- Each brand analysis queries 5 AI platforms (ChatGPT, Perplexity, Google AI, DeepSeek, Claude)
- Pay-per-use model based on tokens

**OpenAI:**
- Charged per token (input + output)
- Each analysis uses ~2000-4000 tokens
- GPT-4 pricing applies

**CompanyEnrich:**
- Simple per-request pricing
- Similar companies search returns 6 companies per request
- Much more affordable than Ocean.io

## 🎯 Demo Mode vs Real Mode

### Demo Mode Features:
✅ Full UI functionality  
✅ Sample data and visualizations  
✅ All dashboard components  
✅ Interactive charts and insights  
❌ Real AI platform data  
❌ Actual competitor analysis  
❌ Live brand visibility scores  

### Real Mode Features:
✅ Live data from ChatGPT, Perplexity, Google AI  
✅ Actual competitor extraction  
✅ Real visibility scoring  
✅ GPT-4 powered insights  
✅ Current market analysis  
✅ Authentic brand mentions  

## 🔐 Security Best Practices

1. **Never share your API credentials**
2. **Don't commit `.env.local` to version control**
3. **Regularly rotate your API keys**
4. **Monitor your API usage and costs**
5. **Use environment-specific credentials**

## 📞 Support

If you need help with API setup:
- Check the service provider documentation
- Verify your account status and billing
- Contact support if credentials are not working

The application is designed to gracefully handle missing credentials by showing demo data, so you can explore all features even without API access.
