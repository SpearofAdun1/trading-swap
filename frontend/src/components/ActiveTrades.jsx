import { useState, useEffect } from 'react';
import { Clock, TrendingUp, TrendingDown } from 'lucide-react';
import { useAccount, useReadContract } from 'wagmi';
import { formatEther } from 'viem';
import { useActiveTrades, useSettleTrade } from '../hooks/useTrading';
import { TRADING_ENGINE_ABI } from '../contracts/abis';
import { useLivePrices } from '../hooks/useLivePrices';

const CONTRACT_ADDRESS = import.meta.env.VITE_TRADING_ENGINE_ADDRESS;

const SYMBOL_TO_PAIR = { BTCUSDT: 'BTC/USDT', ETHUSDT: 'ETH/USDT' };
const PAIR_TO_SYMBOL = { 'BTC/USDT': 'BTCUSDT', 'ETH/USDT': 'ETHUSDT' };

const TradeCard = ({ tradeId }) => {
  const [tick, setTick] = useState(0);
  const { prices } = useLivePrices();
  const { settleTrade, isPending: isSettling } = useSettleTrade();

  const { data: trade } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: TRADING_ENGINE_ABI,
    functionName: 'getTrade',
    args: [tradeId],
    query: { refetchInterval: 5000 }
  });

  const { data: canSettle } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: TRADING_ENGINE_ABI,
    functionName: 'canSettleTrade',
    args: [tradeId],
    query: { refetchInterval: 5000 }
  });

  // Live timer tick
  useEffect(() => {
    const t = setInterval(() => setTick(n => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  if (!trade || !trade.isActive) return null;

  const isLong = trade.isLong;
  const startTime = Number(trade.startTime) * 1000;
  const duration = Number(trade.duration) * 1000;
  const endTime = startTime + duration;
  const remaining = Math.max(0, endTime - Date.now());
  const progress = Math.min(100, ((Date.now() - startTime) / duration) * 100);
  const isExpiring = remaining < 10000;

  const amountEth = formatEther(trade.amount);
  const entryPrice = Number(trade.entryPrice) / 1e8;
  const targetPrice = Number(trade.targetPrice) / 1e8;

  // Get live price for this pair
  const symbol = PAIR_TO_SYMBOL[trade.tokenPair];
  const livePrice = prices[symbol];

  const formatTime = (ms) => {
    const s = Math.floor(ms / 1000);
    return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  };

  const handleSettle = () => {
    if (!livePrice) return;
    settleTrade(tradeId, livePrice);
  };

  return (
    <div className={`card-gradient rounded-xl p-4 ${isExpiring ? 'ring-1 ring-danger' : ''}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {isLong
            ? <TrendingUp className="text-success w-5 h-5" />
            : <TrendingDown className="text-danger w-5 h-5" />}
          <div>
            <p className="font-bold">{trade.tokenPair}</p>
            <p className="text-xs text-slate-400">{parseFloat(amountEth).toFixed(4)} MNT</p>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-bold ${isLong ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
          {isLong ? 'LONG' : 'SHORT'}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3 text-sm">
        <div>
          <p className="text-slate-400 text-xs">Entry</p>
          <p className="font-mono">${entryPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
        </div>
        <div>
          <p className="text-slate-400 text-xs">Target</p>
          <p className="font-mono">${targetPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}</p>
        </div>
        <div>
          <p className="text-slate-400 text-xs">Current</p>
          <p className={`font-mono font-bold ${livePrice
            ? (isLong ? (livePrice >= entryPrice ? 'text-success' : 'text-danger') : (livePrice <= entryPrice ? 'text-success' : 'text-danger'))
            : 'text-slate-400'}`}>
            {livePrice ? `$${livePrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : '...'}
          </p>
        </div>
      </div>

      {/* Timer */}
      <div className="mb-3">
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="flex items-center gap-1 text-slate-400">
            <Clock className="w-3 h-3" /> Time Remaining
          </span>
          <span className={`font-mono font-bold ${isExpiring ? 'text-danger animate-pulse' : 'text-primary-400'}`}>
            {remaining > 0 ? formatTime(remaining) : 'Ended'}
          </span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${isExpiring ? 'bg-danger' : 'bg-gradient-to-r from-primary-600 to-primary-400'}`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex justify-between items-center text-xs">
        <span className="text-slate-500 font-mono">{`${tradeId.slice(0, 8)}...`}</span>
        {canSettle && (
          <button
            onClick={handleSettle}
            disabled={isSettling || !livePrice}
            className="bg-primary-600 hover:bg-primary-500 text-white px-3 py-1 rounded-lg text-xs font-bold disabled:opacity-50"
          >
            {isSettling ? 'Settling...' : '⚡ Settle'}
          </button>
        )}
      </div>
    </div>
  );
};

const ActiveTrades = () => {
  const { isConnected } = useAccount();
  const { tradeIds } = useActiveTrades();

  if (!isConnected) return null;

  if (tradeIds.length === 0) {
    return (
      <div className="mt-8 text-center py-8 card-gradient rounded-2xl">
        <p className="text-slate-400">No active trades</p>
        <p className="text-xs text-slate-500 mt-1">Your trades will appear here</p>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <h3 className="text-xl font-bold mb-4">Active Trades ({tradeIds.length})</h3>
      <div className="space-y-3">
        {tradeIds.map(id => (
          <TradeCard key={id} tradeId={id} />
        ))}
      </div>
    </div>
  );
};

export default ActiveTrades;
