import { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { TrendingUp, TrendingDown, Clock, Target, AlertCircle, Wifi, WifiOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useLivePrices } from '../hooks/useLivePrices';
import { useBalance, useDeposit, useOpenTrade } from '../hooks/useTrading';
import { generateRecommendations } from '../ai/market-analyzer';

const TOKENS = ['BTC/USDT', 'ETH/USDT'];
const SYMBOL_TO_PAIR = { BTCUSDT: 'BTC/USDT', ETHUSDT: 'ETH/USDT' };
const DEFAULT_TRADE_AMOUNT = 0.001; // MNT

const SwipeCard = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [depositAmount, setDepositAmount] = useState('0.01');
  const [showDeposit, setShowDeposit] = useState(false);

  const { address, isConnected } = useAccount();
  const { prices, connected } = useLivePrices();
  const { balance, refetch: refetchBalance } = useBalance();
  const { deposit, isPending: isDepositing, isSuccess: depositSuccess } = useDeposit();
  const { openTrade, isPending: isTrading, isConfirming, isSuccess: tradeSuccess } = useOpenTrade();

  const hasFetched = useRef(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-30, 30]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

  // Refetch balance after deposit
  useEffect(() => {
    if (depositSuccess) {
      toast.success('Deposit complete!');
      setShowDeposit(false);
      refetchBalance();
    }
  }, [depositSuccess]);

  // Notify on trade success
  useEffect(() => {
    if (tradeSuccess) {
      toast.success('Trade executed! Recorded on-chain ✅');
      refetchBalance();
    }
  }, [tradeSuccess]);

  // Fetch AI recommendations when live prices arrive
  useEffect(() => {
    const hasAllPrices = TOKENS.every(token => {
      const symbol = Object.keys(SYMBOL_TO_PAIR).find(s => SYMBOL_TO_PAIR[s] === token);
      return prices[symbol] !== undefined;
    });
    if (hasAllPrices && !hasFetched.current) {
      hasFetched.current = true;
      fetchRecommendations();
    }
  }, [prices]);

  const fetchRecommendations = async () => {
    setIsLoading(true);
    setError(null);
    const priceData = {};
    for (const [symbol, pair] of Object.entries(SYMBOL_TO_PAIR)) {
      if (prices[symbol]) priceData[pair] = prices[symbol];
    }
    try {
      const recs = await generateRecommendations(TOKENS, priceData);
      if (recs.length === 0) throw new Error('Failed to get recommendations');
      setRecommendations(recs);
      setCurrentIndex(0);
    } catch (err) {
      setError(err.message);
      toast.error('AI analysis failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwipe = (direction) => {
    const current = recommendations[currentIndex];
    if (direction === 'right') {
      handleTrade(current);
    } else {
      toast('Skipped', { icon: '👎' });
      nextCard();
    }
  };

  const handleTrade = (rec) => {
    if (!isConnected) {
      toast.error('Please connect your wallet first');
      return;
    }
    if (parseFloat(balance) < DEFAULT_TRADE_AMOUNT) {
      setShowDeposit(true);
      toast('Deposit needed', { icon: '💰' });
      return;
    }
    openTrade({
      tokenPair: rec.tokenPair,
      amountEth: DEFAULT_TRADE_AMOUNT,
      currentPrice: rec.currentPrice,
      targetPrice: rec.targetPrice,
      timerMinutes: rec.timerMinutes,
      isLong: rec.isLong
    });
    nextCard();
  };

  const nextCard = () => {
    setTimeout(() => {
      if (currentIndex < recommendations.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        hasFetched.current = false;
        fetchRecommendations();
      }
    }, 300);
  };

  const handleDragEnd = (event, info) => {
    if (info.offset.x > 100) handleSwipe('right');
    else if (info.offset.x < -100) handleSwipe('left');
  };

  // Not connected screen
  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
        <div className="text-6xl">🔗</div>
        <p className="text-xl text-slate-300">Connect your wallet to start trading</p>
        <ConnectButton />
      </div>
    );
  }

  // Deposit modal
  if (showDeposit) {
    return (
      <div className="max-w-md mx-auto card-gradient rounded-2xl p-8">
        <h3 className="text-2xl font-bold mb-2">💰 Deposit MNT</h3>
        <p className="text-slate-400 mb-6">
          Current balance: <span className="text-white font-bold">{parseFloat(balance).toFixed(4)} MNT</span>
          <br />Min per trade: {DEFAULT_TRADE_AMOUNT} MNT
        </p>
        <input
          type="number"
          value={depositAmount}
          onChange={e => setDepositAmount(e.target.value)}
          className="w-full bg-slate-800 rounded-xl px-4 py-3 text-white mb-4 border border-slate-600"
          placeholder="0.01"
          step="0.001"
          min="0.001"
        />
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setShowDeposit(false)}
            className="bg-slate-700 hover:bg-slate-600 text-white font-semibold py-3 rounded-xl"
          >
            Cancel
          </button>
          <button
            onClick={() => deposit(parseFloat(depositAmount))}
            disabled={isDepositing}
            className="bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3 rounded-xl disabled:opacity-50"
          >
            {isDepositing ? 'Processing...' : 'Deposit'}
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🤖</div>
          <p className="text-xl text-slate-300">Gemini AI is analyzing the market...</p>
          <p className="text-sm text-slate-400 mt-2">Generating recommendations from live prices</p>
        </div>
      </div>
    );
  }

  if (error || recommendations.length === 0 || currentIndex >= recommendations.length) {
    return (
      <div className="text-center py-12">
        <p className="text-xl text-slate-300 mb-4">{error || 'No recommendations available'}</p>
        <button
          onClick={() => { hasFetched.current = false; fetchRecommendations(); }}
          className="btn-primary"
        >
          🔄 Try Again
        </button>
      </div>
    );
  }

  const recommendation = recommendations[currentIndex];
  const isLong = recommendation.direction === 'LONG';
  const hasBalance = parseFloat(balance) >= DEFAULT_TRADE_AMOUNT;

  return (
    <div className="relative w-full max-w-md mx-auto">
      {/* Balance bar */}
      <div className="flex justify-between items-center mb-4 px-1">
        <span className="text-sm text-slate-400">
          Balance: <span className="text-white font-bold">{parseFloat(balance).toFixed(4)} MNT</span>
        </span>
        <button
          onClick={() => setShowDeposit(true)}
          className="text-xs bg-primary-600/30 hover:bg-primary-600/50 text-primary-400 px-3 py-1 rounded-full"
        >
          + Deposit
        </button>
      </div>

      <div className="absolute -left-20 top-1/2 -translate-y-1/2 text-6xl opacity-50">👎</div>
      <div className="absolute -right-20 top-1/2 -translate-y-1/2 text-6xl opacity-50">👍</div>

      <motion.div
        style={{ x, rotate, opacity }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        onDragEnd={handleDragEnd}
        className="cursor-grab active:cursor-grabbing"
      >
        <div className={`card-gradient rounded-2xl shadow-2xl overflow-hidden ${isLong ? 'glow-success' : 'glow-danger'}`}>
          {/* Header */}
          <div className={`p-6 ${isLong ? 'bg-success/20' : 'bg-danger/20'}`}>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-3xl font-bold">{recommendation.emoji} {recommendation.tokenPair}</h3>
              <div className={`px-3 py-1 rounded-full text-sm font-bold ${isLong ? 'bg-success text-white' : 'bg-danger text-white'}`}>
                {isLong
                  ? <><TrendingUp className="inline w-4 h-4 mr-1" />LONG</>
                  : <><TrendingDown className="inline w-4 h-4 mr-1" />SHORT</>}
              </div>
            </div>
            <p className="text-slate-300">{recommendation.timerMinutes} minute trade · {DEFAULT_TRADE_AMOUNT} MNT</p>
          </div>

          {/* Price Info */}
          <div className="p-6 grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-400 mb-1 flex items-center gap-1">
                Current Price
                {connected ? <Wifi className="w-3 h-3 text-green-400" /> : <WifiOff className="w-3 h-3 text-red-400" />}
              </p>
              <p className="text-2xl font-bold">
                ${recommendation.currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-400 mb-1">Target Price</p>
              <p className="text-2xl font-bold flex items-center gap-2">
                ${recommendation.targetPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                <Target className="w-5 h-5 text-primary-400" />
              </p>
            </div>
          </div>

          {/* Expected Return */}
          <div className="px-6 pb-4">
            <div className={`p-4 rounded-xl ${isLong ? 'bg-success/10' : 'bg-danger/10'}`}>
              <p className="text-sm text-slate-400 mb-1">Expected Return</p>
              <p className={`text-3xl font-bold ${isLong ? 'text-success' : 'text-danger'}`}>
                +{recommendation.expectedProfitPercent}%
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="px-6 pb-4 grid grid-cols-3 gap-2">
            <div className="stat-card text-center">
              <p className="text-xs text-slate-400">Timer</p>
              <p className="text-sm font-bold flex items-center justify-center gap-1">
                <Clock className="w-3 h-3" />{recommendation.timerMinutes}m
              </p>
            </div>
            <div className="stat-card text-center">
              <p className="text-xs text-slate-400">Confidence</p>
              <p className="text-sm font-bold">{recommendation.confidence}</p>
            </div>
            <div className="stat-card text-center">
              <p className="text-xs text-slate-400">Risk</p>
              <p className="text-sm font-bold">{recommendation.riskLevel}</p>
            </div>
          </div>

          {/* AI Reasoning */}
          <div className="p-6 pt-0">
            <div className="bg-slate-800/50 rounded-xl p-4">
              <p className="text-xs text-slate-400 mb-2 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Gemini AI Analysis
              </p>
              <p className="text-sm text-slate-300 leading-relaxed">{recommendation.reasoning}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="p-6 grid grid-cols-2 gap-4">
            <button
              onClick={() => { x.set(-300); handleSwipe('left'); }}
              className="bg-slate-700 hover:bg-slate-600 text-white font-semibold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <span>👎</span> Skip
            </button>
            <button
              onClick={() => { x.set(300); handleSwipe('right'); }}
              disabled={isTrading || isConfirming}
              className={`font-semibold py-4 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
                isLong ? 'bg-success hover:bg-success/80' : 'bg-danger hover:bg-danger/80'
              } text-white`}
            >
              {isTrading || isConfirming
                ? 'Processing...'
                : hasBalance
                  ? <><span>👍</span> Trade Now</>
                  : <><span>💰</span> Deposit Needed</>}
            </button>
          </div>

          <div className="px-6 pb-6">
            <p className="text-xs text-slate-500 text-center">
              ⚠️ Testnet only. Not real assets.
            </p>
          </div>
        </div>
      </motion.div>

      <div className="text-center mt-4 text-sm text-slate-400">
        {currentIndex + 1} / {recommendations.length} recommendations
      </div>
    </div>
  );
};

export default SwipeCard;
