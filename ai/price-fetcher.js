/**
 * Trading Swap - Price Fetcher
 * Fetches real-time crypto prices from CoinGecko API
 */

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

// Token ID mapping (CoinGecko IDs)
const TOKEN_IDS = {
  'BTC/USDT': 'bitcoin',
  'ETH/USDT': 'ethereum',
  'MNT/USDT': 'mantle',
  'SOL/USDT': 'solana',
  'BNB/USDT': 'binancecoin',
  'XRP/USDT': 'ripple',
  'ADA/USDT': 'cardano',
  'DOGE/USDT': 'dogecoin'
};

/**
 * Fetch current prices for multiple tokens
 * @param {Array<string>} tokenPairs - Array of token pairs (e.g., ['BTC/USDT', 'ETH/USDT'])
 * @returns {Promise<Object>} Object with token pairs as keys and prices as values
 */
export async function fetchPrices(tokenPairs) {
  const ids = tokenPairs
    .map(pair => TOKEN_IDS[pair])
    .filter(Boolean)
    .join(',');

  if (!ids) {
    throw new Error('No valid token pairs provided');
  }

  try {
    const response = await fetch(
      `${COINGECKO_API}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_vol=true&include_24hr_change=true`
    );

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }

    const data = await response.json();

    // Map back to token pairs
    const prices = {};
    for (const [pair, id] of Object.entries(TOKEN_IDS)) {
      if (tokenPairs.includes(pair) && data[id]) {
        prices[pair] = {
          price: data[id].usd,
          volume24h: data[id].usd_24h_vol,
          priceChange24h: data[id].usd_24h_change
        };
      }
    }

    return prices;
  } catch (error) {
    console.error('Failed to fetch prices:', error);
    throw error;
  }
}

/**
 * Fetch price history for volatility calculation
 * @param {string} tokenPair - Token pair (e.g., 'BTC/USDT')
 * @param {number} minutes - Number of minutes of history
 * @returns {Promise<Array>} Array of price points
 */
export async function fetchPriceHistory(tokenPair, minutes = 60) {
  const tokenId = TOKEN_IDS[tokenPair];
  if (!tokenId) {
    throw new Error('Invalid token pair');
  }

  try {
    // Fetch 1-hour chart data
    const response = await fetch(
      `${COINGECKO_API}/coins/${tokenId}/market_chart?vs_currency=usd&days=1&interval=minutely`
    );

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`);
    }

    const data = await response.json();
    
    // Get last N minutes of prices
    const recentPrices = data.prices.slice(-minutes);
    
    return recentPrices.map(([timestamp, price]) => ({
      timestamp,
      price
    }));
  } catch (error) {
    console.error('Failed to fetch price history:', error);
    throw error;
  }
}

/**
 * Calculate volatility from price history
 * @param {Array} priceHistory - Array of price points
 * @returns {Object} Volatility metrics
 */
export function calculateVolatility(priceHistory) {
  if (priceHistory.length < 2) {
    return { volatility: 'Unknown', percentChange: 0 };
  }

  const prices = priceHistory.map(p => p.price);
  const returns = [];
  
  for (let i = 1; i < prices.length; i++) {
    returns.push((prices[i] - prices[i-1]) / prices[i-1]);
  }

  // Calculate standard deviation
  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length;
  const stdDev = Math.sqrt(variance);

  // Classify volatility
  let volatility;
  if (stdDev < 0.001) volatility = 'Low';
  else if (stdDev < 0.003) volatility = 'Medium';
  else volatility = 'High';

  const percentChange = ((prices[prices.length - 1] - prices[0]) / prices[0]) * 100;

  return {
    volatility,
    stdDev: stdDev * 100,  // Convert to percentage
    percentChange: percentChange.toFixed(2),
    range: {
      high: Math.max(...prices),
      low: Math.min(...prices)
    }
  };
}

/**
 * Get popular trading pairs for the platform
 * @returns {Array<string>} Array of token pairs
 */
export function getPopularPairs() {
  return [
    'BTC/USDT',
    'ETH/USDT',
    'MNT/USDT',
    'SOL/USDT',
    'BNB/USDT'
  ];
}

/**
 * Monitor price changes in real-time
 * @param {string} tokenPair - Token pair to monitor
 * @param {Function} callback - Callback function called with price updates
 * @param {number} intervalMs - Update interval in milliseconds
 * @returns {Function} Cleanup function to stop monitoring
 */
export function monitorPrice(tokenPair, callback, intervalMs = 5000) {
  let isActive = true;
  
  const poll = async () => {
    if (!isActive) return;
    
    try {
      const prices = await fetchPrices([tokenPair]);
      if (prices[tokenPair]) {
        callback(prices[tokenPair]);
      }
    } catch (error) {
      console.error('Price monitoring error:', error);
    }
    
    if (isActive) {
      setTimeout(poll, intervalMs);
    }
  };
  
  poll();
  
  // Return cleanup function
  return () => {
    isActive = false;
  };
}

/**
 * Format price for display
 * @param {number} price - Price value
 * @returns {string} Formatted price string
 */
export function formatPrice(price) {
  if (price >= 1000) {
    return price.toLocaleString('en-US', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    });
  } else if (price >= 1) {
    return price.toLocaleString('en-US', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 4 
    });
  } else {
    return price.toLocaleString('en-US', { 
      minimumFractionDigits: 4, 
      maximumFractionDigits: 8 
    });
  }
}
