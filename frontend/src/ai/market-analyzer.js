const GEMINI_MODEL = 'gemini-2.5-flash';

async function callGemini(prompt) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) throw new Error('VITE_GEMINI_API_KEY is missing in .env');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }]
    })
  });

  if (!res.ok) {
    const err = await res.json();
    throw new Error(`Gemini API error: ${err.error?.message || res.status}`);
  }

  const data = await res.json();
  return data.candidates[0].content.parts[0].text;
}

function buildPrompt(tokenPair, currentPrice, marketData = {}) {
  const { volume24h, priceChange24h, volatility, marketSentiment } = marketData;

  return `You are a crypto trading analyst for a gamified ultra-short-term trading platform.

CURRENT MARKET DATA:
- Token Pair: ${tokenPair}
- Current Price: $${currentPrice}
- 24h Volume: ${volume24h || 'N/A'}
- 24h Price Change: ${priceChange24h || 'N/A'}%
- Volatility: ${volatility || 'Medium'}
- Market Sentiment: ${marketSentiment || 'Neutral'}

Analyze for ultra-short-term trading (1-10 minutes). Be realistic (0.5%-3% moves).
High volatility → shorter timers. Low volatility → longer timers.

Respond ONLY in this exact JSON format (no markdown, no extra text):
{
  "direction": "LONG",
  "confidence": "High",
  "bestTimer": 3,
  "targetPrice": 94500,
  "riskLevel": "Medium",
  "reasoning": "2-3 casual sentence explanation here",
  "emoji": "🚀"
}`;
}

function parseResponse(text, currentPrice) {
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found: ' + text.slice(0, 100));

  const parsed = JSON.parse(jsonMatch[0]);

  if (!parsed.direction || !parsed.bestTimer || !parsed.targetPrice) {
    throw new Error('Missing required fields: ' + JSON.stringify(parsed));
  }

  const isLong = parsed.direction === 'LONG';
  const expectedProfit = isLong
    ? ((parsed.targetPrice - currentPrice) / currentPrice) * 100
    : ((currentPrice - parsed.targetPrice) / currentPrice) * 100;

  return {
    direction: parsed.direction,
    isLong,
    confidence: parsed.confidence || 'Medium',
    timerMinutes: parsed.bestTimer,
    currentPrice,
    targetPrice: parsed.targetPrice,
    expectedProfitPercent: Math.abs(expectedProfit).toFixed(2),
    riskLevel: parsed.riskLevel || 'Medium',
    reasoning: parsed.reasoning,
    emoji: parsed.emoji || '🎲',
    timestamp: Date.now()
  };
}

export async function generateRecommendations(tokens, priceData) {
  const recommendations = [];

  for (const token of tokens) {
    const price = priceData[token];
    if (!price) {
      console.warn(`No price for ${token}, skipping`);
      continue;
    }

    try {
      const prompt = buildPrompt(token, price);
      const text = await callGemini(prompt);
      const rec = parseResponse(text, price);
      recommendations.push({ tokenPair: token, ...rec });
      await new Promise(r => setTimeout(r, 500));
    } catch (error) {
      console.error(`Failed to analyze ${token}:`, error.message);
    }
  }

  return recommendations;
}
