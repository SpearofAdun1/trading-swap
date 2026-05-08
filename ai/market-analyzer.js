/**
 * Trading Swap - AI Market Analyzer
 * Uses Gemini API to analyze crypto markets and generate trading signals
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

/**
 * Analyze market and generate trading recommendation
 */
export async function analyzeMarket(tokenPair, currentPrice, marketData = {}) {
  const prompt = buildAnalysisPrompt(tokenPair, currentPrice, marketData);

  try {
    const result = await model.generateContent(prompt);
    const aiResponse = result.response.text();
    return parseAIResponse(aiResponse, currentPrice);
  } catch (error) {
    console.error('AI analysis failed:', error);
    throw error;
  }
}

function buildAnalysisPrompt(tokenPair, currentPrice, marketData) {
  const { volume24h, priceChange24h, volatility, marketSentiment, recentNews } = marketData;

  return `You are a crypto trading analyst for Trading Swap, a gamified ultra-short-term trading platform.

CURRENT MARKET DATA:
- Token Pair: ${tokenPair}
- Current Price: $${currentPrice}
- 24h Volume: ${volume24h || 'N/A'}
- 24h Price Change: ${priceChange24h || 'N/A'}%
- Volatility: ${volatility || 'Medium'}
- Market Sentiment: ${marketSentiment || 'Neutral'}
${recentNews ? `- Recent News: ${recentNews}` : ''}

TASK:
Analyze this market for ultra-short-term trading (1-10 minutes). Provide a trading recommendation.

IMPORTANT RULES:
- This is for entertainment and small-scale trading ($10-50)
- Be realistic about short-term price movements (usually 0.5% - 3%)
- High volatility → shorter timers (1-3 min), Low volatility → longer timers (5-10 min)

Respond ONLY in this exact JSON format (no markdown, no extra text):
{
  "direction": "LONG" or "SHORT",
  "confidence": "Low" or "Medium" or "High",
  "bestTimer": 1 or 3 or 5 or 10,
  "targetPrice": number,
  "riskLevel": "Low" or "Medium" or "High",
  "reasoning": "2-3 casual sentence explanation",
  "emoji": "one emoji"
}`;
}

function parseAIResponse(aiResponse, currentPrice) {
  try {
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? jsonMatch[0] : aiResponse;
    const parsed = JSON.parse(jsonStr);

    if (!parsed.direction || !parsed.confidence || !parsed.bestTimer ||
        !parsed.targetPrice || !parsed.riskLevel || !parsed.reasoning) {
      throw new Error('Missing required fields in AI response');
    }

    if (!['LONG', 'SHORT'].includes(parsed.direction)) throw new Error('Invalid direction');
    if (![1, 3, 5, 10].includes(parsed.bestTimer)) throw new Error('Invalid timer');

    const isLong = parsed.direction === 'LONG';
    const expectedProfit = isLong
      ? ((parsed.targetPrice - currentPrice) / currentPrice) * 100
      : ((currentPrice - parsed.targetPrice) / currentPrice) * 100;

    return {
      direction: parsed.direction,
      isLong,
      confidence: parsed.confidence,
      timerMinutes: parsed.bestTimer,
      currentPrice,
      targetPrice: parsed.targetPrice,
      expectedProfitPercent: expectedProfit.toFixed(2),
      riskLevel: parsed.riskLevel,
      reasoning: parsed.reasoning,
      emoji: parsed.emoji || '🎲',
      timestamp: Date.now()
    };
  } catch (error) {
    console.error('Failed to parse AI response:', error, '\nRaw:', aiResponse);
    throw new Error('Failed to parse AI recommendation');
  }
}

export async function generateRecommendations(tokens, priceData) {
  const recommendations = [];

  for (const token of tokens) {
    try {
      const price = priceData[token];
      if (!price) continue;

      const recommendation = await analyzeMarket(token, price);
      recommendations.push({ tokenPair: token, ...recommendation });

      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (error) {
      console.error(`Failed to analyze ${token}:`, error);
    }
  }

  return recommendations;
}
