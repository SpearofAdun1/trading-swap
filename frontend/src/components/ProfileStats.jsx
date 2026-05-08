import { Trophy, TrendingUp, Target, Zap, Award } from 'lucide-react';
import { useAccount, useReadContract } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { TRADING_NFT_ABI, TRADING_NFT_ADDRESS } from '../contracts/abis';

const TIER_NAMES = ['Bronze', 'Silver', 'Gold', 'Legendary', 'Special'];
const TIER_EMOJIS = ['🥉', '🥈', '🥇', '👑', '🎭'];
const MILESTONE_TRADES = [10, 50, 100, 500];

const ProfileStats = () => {
  const { address, isConnected } = useAccount();

  const { data: stats } = useReadContract({
    address: TRADING_NFT_ADDRESS,
    abi: TRADING_NFT_ABI,
    functionName: 'getUserStats',
    args: [address],
    query: { enabled: !!address, refetchInterval: 15000 }
  });

  const { data: nextMilestoneData } = useReadContract({
    address: TRADING_NFT_ADDRESS,
    abi: TRADING_NFT_ABI,
    functionName: 'getNextMilestone',
    args: [address],
    query: { enabled: !!address, refetchInterval: 15000 }
  });

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
        <div className="text-6xl">📊</div>
        <p className="text-xl text-slate-300">Connect your wallet to view stats</p>
        <ConnectButton />
      </div>
    );
  }

  const totalTrades = stats ? Number(stats.totalTrades) : 0;
  const wins = stats ? Number(stats.wins) : 0;
  const totalProfitPercent = stats ? Number(stats.totalProfitPercent) : 0;
  const longestWinStreak = stats ? Number(stats.longestWinStreak) : 0;
  const longestLossStreak = stats ? Number(stats.longestLossStreak) : 0;
  const oneMinTrades = stats ? Number(stats.oneMinTrades) : 0;
  const threeMinTrades = stats ? Number(stats.threeMinTrades) : 0;
  const fiveMinTrades = stats ? Number(stats.fiveMinTrades) : 0;
  const tenMinTrades = stats ? Number(stats.tenMinTrades) : 0;

  const winRate = totalTrades > 0 ? Math.round((wins / totalTrades) * 100) : 0;

  const favoriteTimer = [
    { label: '1min', count: oneMinTrades },
    { label: '3min', count: threeMinTrades },
    { label: '5min', count: fiveMinTrades },
    { label: '10min', count: tenMinTrades },
  ].reduce((a, b) => (b.count > a.count ? b : a), { label: '-', count: 0 });

  // Next milestone
  const nextTierIndex = nextMilestoneData ? Number(nextMilestoneData[0]) : 0;
  const nextTierRequired = nextMilestoneData ? Number(nextMilestoneData[2]) : 10;
  const nextTierProgress = nextMilestoneData ? Number(nextMilestoneData[3]) : 0;
  const remaining = Math.max(0, nextTierRequired - totalTrades);

  // Milestones unlocked
  const milestones = MILESTONE_TRADES.map((trades, i) => ({
    name: TIER_NAMES[i],
    emoji: TIER_EMOJIS[i],
    trades,
    unlocked: totalTrades >= trades
  }));

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Overall Stats */}
      <div className="card-gradient rounded-2xl p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Trophy className="w-6 h-6 text-primary-400" />
          Trading Stats
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="stat-card text-center p-4">
            <p className="text-3xl font-bold text-primary-400">{totalTrades}</p>
            <p className="text-sm text-slate-400 mt-1">Total Trades</p>
          </div>
          <div className="stat-card text-center p-4">
            <p className="text-3xl font-bold text-success">{winRate}%</p>
            <p className="text-sm text-slate-400 mt-1">Win Rate</p>
          </div>
          <div className="stat-card text-center p-4">
            <p className={`text-3xl font-bold ${totalProfitPercent >= 0 ? 'text-success' : 'text-danger'}`}>
              {totalProfitPercent >= 0 ? '+' : ''}{totalProfitPercent}%
            </p>
            <p className="text-sm text-slate-400 mt-1">Total Profit</p>
          </div>
          <div className="stat-card text-center p-4">
            <p className="text-3xl font-bold text-warning">{longestWinStreak}</p>
            <p className="text-sm text-slate-400 mt-1">Best Streak</p>
          </div>
        </div>
      </div>

      {/* Next Milestone */}
      {totalTrades < 500 && (
        <div className="card-gradient rounded-2xl p-6 glow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Target className="w-6 h-6 text-primary-400" />
              Next Milestone
            </h3>
            <span className="text-4xl">{TIER_EMOJIS[nextTierIndex]}</span>
          </div>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-300 font-medium">{TIER_NAMES[nextTierIndex]} NFT</span>
              <span className="text-primary-400 font-bold">{nextTierProgress}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-primary-600 to-primary-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${nextTierProgress}%` }}
              />
            </div>
          </div>
          <p className="text-slate-300 text-center">
            <span className="text-2xl font-bold text-primary-400">{remaining}</span>
            {' '}trades to go! 🎯
          </p>
        </div>
      )}

      {/* Milestones */}
      <div className="card-gradient rounded-2xl p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Award className="w-6 h-6 text-primary-400" />
          Milestones
        </h3>
        <div className="space-y-3">
          {milestones.map((m, i) => (
            <div key={i} className={`stat-card p-4 flex items-center justify-between ${m.unlocked ? 'border-success border-2' : 'opacity-50'}`}>
              <div className="flex items-center gap-3">
                <span className="text-3xl">{m.emoji}</span>
                <div>
                  <p className="font-bold">{m.name}</p>
                  <p className="text-sm text-slate-400">{m.trades} trades</p>
                </div>
              </div>
              {m.unlocked
                ? <span className="text-success font-bold">✓ Unlocked</span>
                : <span className="text-slate-500">Locked</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Timer Preferences */}
      <div className="card-gradient rounded-2xl p-6">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Zap className="w-6 h-6 text-primary-400" />
          Trading Style
        </h3>
        {totalTrades === 0 ? (
          <p className="text-slate-400 text-center py-4">No trades yet</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: '1 min', count: oneMinTrades, color: 'bg-danger' },
                { label: '3 min', count: threeMinTrades, color: 'bg-warning' },
                { label: '5 min', count: fiveMinTrades, color: 'bg-primary-400' },
                { label: '10 min', count: tenMinTrades, color: 'bg-success' },
              ].map(({ label, count, color }) => (
                <div key={label} className="stat-card p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-400">{label}</span>
                    <span className="text-sm font-bold">{count} trades</span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2">
                    <div
                      className={`${color} h-full rounded-full`}
                      style={{ width: totalTrades > 0 ? `${(count / totalTrades) * 100}%` : '0%' }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 text-center">
              <p className="text-sm text-slate-400">Favorite Timer:</p>
              <p className="text-2xl font-bold text-primary-400">{favoriteTimer.label} ⚡</p>
            </div>
          </>
        )}
      </div>

      {/* Special Achievements */}
      <div className="card-gradient rounded-2xl p-6">
        <h3 className="text-xl font-bold mb-4">Special Achievements</h3>
        <div className="space-y-2">
          {[
            { emoji: '💎', name: 'Diamond Hands', desc: '5 win streak', unlocked: longestWinStreak >= 5 },
            { emoji: '📄', name: 'Paper Hands', desc: '10 loss streak', unlocked: longestLossStreak >= 10 },
            { emoji: '⚡', name: 'Speed Demon', desc: '100x 1min trades', unlocked: oneMinTrades >= 100 },
          ].map((a, i) => (
            <div key={i} className={`flex items-center justify-between p-3 rounded-lg ${a.unlocked ? 'bg-primary-600/20 border border-primary-600/40' : 'bg-slate-800/50'}`}>
              <div className="flex items-center gap-2">
                <span className={`text-2xl ${!a.unlocked ? 'grayscale opacity-50' : ''}`}>{a.emoji}</span>
                <div>
                  <span className="text-sm font-bold">{a.name}</span>
                  <p className="text-xs text-slate-400">{a.desc}</p>
                </div>
              </div>
              {a.unlocked && <span className="text-success text-xs font-bold">✓ Unlocked</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfileStats;
