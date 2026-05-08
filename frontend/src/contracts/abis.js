export const TRADING_ENGINE_ABI = [
  {
    "inputs": [],
    "name": "deposit",
    "outputs": [],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "string", "name": "tokenPair", "type": "string" },
      { "internalType": "uint256", "name": "amount", "type": "uint256" },
      { "internalType": "uint256", "name": "entryPrice", "type": "uint256" },
      { "internalType": "uint256", "name": "targetPrice", "type": "uint256" },
      { "internalType": "uint8", "name": "durationMinutes", "type": "uint8" },
      { "internalType": "bool", "name": "isLong", "type": "bool" }
    ],
    "name": "openTrade",
    "outputs": [{ "internalType": "bytes32", "name": "", "type": "bytes32" }],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "bytes32", "name": "tradeId", "type": "bytes32" },
      { "internalType": "uint256", "name": "finalPrice", "type": "uint256" }
    ],
    "name": "settleTrade",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "uint256", "name": "amount", "type": "uint256" }
    ],
    "name": "withdraw",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "user", "type": "address" }
    ],
    "name": "getBalance",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "address", "name": "user", "type": "address" }
    ],
    "name": "getUserActiveTrades",
    "outputs": [{ "internalType": "bytes32[]", "name": "", "type": "bytes32[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "bytes32", "name": "tradeId", "type": "bytes32" }
    ],
    "name": "getTrade",
    "outputs": [
      {
        "components": [
          { "internalType": "address", "name": "user", "type": "address" },
          { "internalType": "string", "name": "tokenPair", "type": "string" },
          { "internalType": "uint256", "name": "amount", "type": "uint256" },
          { "internalType": "uint256", "name": "entryPrice", "type": "uint256" },
          { "internalType": "uint256", "name": "targetPrice", "type": "uint256" },
          { "internalType": "uint256", "name": "startTime", "type": "uint256" },
          { "internalType": "uint256", "name": "duration", "type": "uint256" },
          { "internalType": "bool", "name": "isLong", "type": "bool" },
          { "internalType": "bool", "name": "isActive", "type": "bool" },
          { "internalType": "bool", "name": "isSettled", "type": "bool" }
        ],
        "internalType": "struct TradingEngine.Trade",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      { "internalType": "bytes32", "name": "tradeId", "type": "bytes32" }
    ],
    "name": "canSettleTrade",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "user", "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256" }
    ],
    "name": "Deposit",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "bytes32", "name": "tradeId", "type": "bytes32" },
      { "indexed": true, "internalType": "address", "name": "user", "type": "address" },
      { "indexed": false, "internalType": "string", "name": "tokenPair", "type": "string" },
      { "indexed": false, "internalType": "uint256", "name": "amount", "type": "uint256" },
      { "indexed": false, "internalType": "uint256", "name": "entryPrice", "type": "uint256" },
      { "indexed": false, "internalType": "uint256", "name": "targetPrice", "type": "uint256" },
      { "indexed": false, "internalType": "uint256", "name": "duration", "type": "uint256" },
      { "indexed": false, "internalType": "bool", "name": "isLong", "type": "bool" }
    ],
    "name": "TradeOpened",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "bytes32", "name": "tradeId", "type": "bytes32" },
      { "indexed": true, "internalType": "address", "name": "user", "type": "address" },
      { "indexed": false, "internalType": "bool", "name": "isWin", "type": "bool" },
      { "indexed": false, "internalType": "int256", "name": "profitPercent", "type": "int256" },
      { "indexed": false, "internalType": "uint256", "name": "finalPrice", "type": "uint256" }
    ],
    "name": "TradeSettled",
    "type": "event"
  }
];

export const TRADING_NFT_ADDRESS = import.meta.env.VITE_TRADING_NFT_ADDRESS;

export const TRADING_NFT_ABI = [
  {
    "inputs": [{ "internalType": "address", "name": "user", "type": "address" }],
    "name": "getUserStats",
    "outputs": [{
      "components": [
        { "internalType": "uint256", "name": "totalTrades", "type": "uint256" },
        { "internalType": "uint256", "name": "wins", "type": "uint256" },
        { "internalType": "int256", "name": "totalProfitPercent", "type": "int256" },
        { "internalType": "uint256", "name": "currentWinStreak", "type": "uint256" },
        { "internalType": "uint256", "name": "currentLossStreak", "type": "uint256" },
        { "internalType": "uint256", "name": "longestWinStreak", "type": "uint256" },
        { "internalType": "uint256", "name": "longestLossStreak", "type": "uint256" },
        { "internalType": "uint256", "name": "oneMinTrades", "type": "uint256" },
        { "internalType": "uint256", "name": "threeMinTrades", "type": "uint256" },
        { "internalType": "uint256", "name": "fiveMinTrades", "type": "uint256" },
        { "internalType": "uint256", "name": "tenMinTrades", "type": "uint256" },
        { "internalType": "uint256", "name": "lastTradeTimestamp", "type": "uint256" }
      ],
      "internalType": "struct TradingNFT.UserStats",
      "name": "",
      "type": "tuple"
    }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "user", "type": "address" }],
    "name": "getNextMilestone",
    "outputs": [
      { "internalType": "enum TradingNFT.NFTTier", "name": "nextTier", "type": "uint8" },
      { "internalType": "uint256", "name": "currentProgress", "type": "uint256" },
      { "internalType": "uint256", "name": "required", "type": "uint256" },
      { "internalType": "uint256", "name": "progressPercent", "type": "uint256" }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "user", "type": "address" }],
    "name": "getUserNFTs",
    "outputs": [{ "internalType": "uint256[]", "name": "", "type": "uint256[]" }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "uint256", "name": "tokenId", "type": "uint256" }],
    "name": "getNFTMetadata",
    "outputs": [{
      "components": [
        { "internalType": "enum TradingNFT.NFTTier", "name": "tier", "type": "uint8" },
        { "internalType": "uint256", "name": "mintedAt", "type": "uint256" },
        { "internalType": "uint256", "name": "tradesAtMint", "type": "uint256" },
        { "internalType": "uint256", "name": "winRateAtMint", "type": "uint256" },
        { "internalType": "string", "name": "specialType", "type": "string" }
      ],
      "internalType": "struct TradingNFT.NFTMetadata",
      "name": "",
      "type": "tuple"
    }],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{ "internalType": "address", "name": "user", "type": "address" }],
    "name": "hasMintedTier",
    "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }],
    "stateMutability": "view",
    "type": "function"
  }
];

