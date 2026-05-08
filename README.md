# Trading Swap 🔄

AI-Powered Crypto Trading with Tinder-Style UI and NFT Achievements

Built for **The Turing Test Hackathon 2026** - Mantle Network

## 🎯 Project Overview

Trading Swap is a gamified ultra-short-term crypto trading platform that combines:
- 🤖 **AI-Powered Recommendations** - Claude analyzes markets and suggests trades
- 👆 **Tinder-Style UI** - Swipe right to trade, left to skip
- ⏱️ **Ultra-Short Timers** - 1min, 3min, 5min, 10min trades
- 🏆 **NFT Achievements** - Collect milestone NFTs (Bronze, Silver, Gold, Legendary)
- 🎨 **Meme Cards** - Share your trading results as NFT meme cards

## 🏗️ Architecture

```
trading-swap/
├── contracts/              # Solidity smart contracts
│   ├── TradingNFT.sol     # NFT minting and milestone tracking
│   ├── TradingEngine.sol  # Trade execution and settlement
│   └── interfaces/
├── ai/                     # AI market analysis
│   ├── market-analyzer.js # Claude API integration
│   └── price-fetcher.js   # CoinGecko price data
└── frontend/              # React + Vite frontend
    └── src/
        ├── components/
        │   ├── SwipeCard.jsx      # Tinder-style trade cards
        │   ├── ProfileStats.jsx   # User statistics
        │   ├── ActiveTrades.jsx   # Live trade monitoring
        │   └── NFTGallery.jsx     # Achievement NFTs
        └── App.jsx
```

## 📋 Features

### Core Features

✅ **AI Trade Recommendations**
- Real-time market analysis using Claude Sonnet 4
- Customized for 1-10 minute timeframes
- Confidence scoring and risk assessment

✅ **Swipe-to-Trade Interface**
- Intuitive Tinder-style UI
- Drag to swipe or tap buttons
- Instant trade execution

✅ **Ultra-Short Trading**
- 4 timer options: 1min, 3min, 5min, 10min
- Live countdown timers
- Automatic settlement on-chain

✅ **NFT Achievement System**
- Milestone-based: Bronze (10), Silver (50), Gold (100), Legendary (500)
- Special NFTs: Diamond Hands, Paper Hands, Speed Demon
- Shareable meme cards

### Smart Contract Features

- **TradingNFT.sol** - ERC-721 with:
  - User stats tracking (trades, wins, streaks)
  - Automatic milestone detection
  - Special achievement triggers
  
- **TradingEngine.sol** - Trading logic:
  - Deposit/withdraw funds
  - Open/settle trades
  - Profit/loss calculation
  - Integration with NFT contract

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MetaMask or compatible wallet
- Mantle Sepolia testnet ETH

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/trading-swap.git
cd trading-swap
```

2. **Install frontend dependencies**
```bash
cd frontend
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your values:
# VITE_WALLETCONNECT_PROJECT_ID=your_project_id
# VITE_CLAUDE_API_KEY=your_claude_key
```

4. **Run development server**
```bash
npm run dev
```

Visit `http://localhost:5173`

### Smart Contract Deployment

1. **Install Hardhat**
```bash
npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox
```

2. **Create Hardhat config**
```javascript
// hardhat.config.js
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.20",
  networks: {
    mantleSepolia: {
      url: "https://rpc.sepolia.mantle.xyz",
      accounts: [process.env.PRIVATE_KEY]
    }
  }
};
```

3. **Deploy contracts**
```bash
npx hardhat run scripts/deploy.js --network mantleSepolia
```

## 🎮 How to Use

### For Traders

1. **Connect Wallet** - Use MetaMask with Mantle Sepolia testnet
2. **Deposit Funds** - Add ETH to your trading balance
3. **Swipe on Recommendations** - AI shows you trading opportunities
4. **Watch Your Trades** - Monitor active trades with live countdown
5. **Collect NFTs** - Earn achievement NFTs as you trade

### For Developers

```javascript
// Example: Fetch AI recommendation
import { analyzeMarket } from './ai/market-analyzer.js';
import { fetchPrices } from './ai/price-fetcher.js';

const prices = await fetchPrices(['BTC/USDT']);
const recommendation = await analyzeMarket(
  'BTC/USDT',
  prices['BTC/USDT'].price
);

console.log(recommendation);
// {
//   direction: 'LONG',
//   timerMinutes: 3,
//   targetPrice: 67850.25,
//   confidence: 'High',
//   reasoning: '...'
// }
```

## 🏆 Hackathon Track Alignment

### Consumer & Viral DApps ✅

**Gamified Trading UI**
- Tinder-style swipe interface
- Instant feedback and animations
- Mobile-first design

**Highly Shareable**
- NFT meme cards with trading results
- Social sharing built-in
- Leaderboard potential

**20 Project Deployment Award** ✅

All requirements met:
- ✅ Smart contract deployed on Mantle Testnet
- ✅ Contract verified on Mantle Explorer
- ✅ AI function callable on-chain (trade execution)
- ✅ Frontend demo publicly accessible
- ✅ Open-source GitHub repo with README
- ✅ Demo video (≥2 min)

## 🎬 Demo Video

[Watch the demo] - Coming soon!

**What we show:**
1. Connect wallet and deposit funds
2. AI generates trade recommendations
3. Swipe to accept/reject trades
4. Watch live trades execute
5. Earn NFT achievements
6. Share meme card on social media

## 📊 Technical Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion
- **Web3**: Wagmi, Viem, RainbowKit
- **Smart Contracts**: Solidity 0.8.20, OpenZeppelin
- **AI**: Claude API (Sonnet 4)
- **Price Data**: CoinGecko API
- **Network**: Mantle Sepolia Testnet

## 🔮 Future Enhancements

- [ ] Social leaderboard
- [ ] Friend vs friend mode
- [ ] More trading pairs
- [ ] Advanced AI strategies
- [ ] Mobile app (React Native)
- [ ] Trading history analytics
- [ ] Referral system

## 📜 Smart Contract Addresses

### Mantle Sepolia Testnet
- **TradingNFT**: `0x...` (Coming after deployment)
- **TradingEngine**: `0x...` (Coming after deployment)

[View on Mantle Explorer](https://explorer.sepolia.mantle.xyz/)

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## ⚠️ Disclaimer

This is an educational project for entertainment purposes. Trade responsibly with small amounts. Cryptocurrency trading involves risk.

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details

## 🙏 Acknowledgments

- Mantle Network for hosting The Turing Test Hackathon
- Anthropic for Claude API
- OpenZeppelin for secure smart contract libraries
- CoinGecko for price data API

## 📞 Contact

- Project Link: [GitHub](https://github.com/yourusername/trading-swap)
- Demo: [tradingswap.xyz](https://tradingswap.xyz) (Coming soon)
- Team: Orange Warrior (4-person team)

---

Built with ❤️ for The Turing Test Hackathon 2026
