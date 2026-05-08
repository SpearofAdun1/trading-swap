import { useState } from 'react';
import { Share2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAccount, useReadContract, useReadContracts } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { TRADING_NFT_ABI, TRADING_NFT_ADDRESS } from '../contracts/abis';

const TIER_NAMES = ['Bronze', 'Silver', 'Gold', 'Legendary', 'Special'];
const TIER_EMOJIS = ['🥉', '🥈', '🥇', '👑', '🎭'];
const TIER_GRADIENTS = [
  'from-amber-700 to-amber-900',
  'from-slate-400 to-slate-600',
  'from-yellow-400 to-yellow-600',
  'from-purple-500 to-pink-500',
  'from-emerald-400 to-cyan-500',
];

const SPECIAL_EMOJIS = {
  'Diamond Hands': '💎',
  'Paper Hands': '📄',
  'Speed Demon': '⚡',
};

const NFTCard = ({ tokenId, onClick }) => {
  const { data: meta } = useReadContract({
    address: TRADING_NFT_ADDRESS,
    abi: TRADING_NFT_ABI,
    functionName: 'getNFTMetadata',
    args: [tokenId],
  });

  if (!meta) return null;

  const tier = Number(meta.tier);
  const isSpecial = tier === 4;
  const emoji = isSpecial
    ? (SPECIAL_EMOJIS[meta.specialType] || '🎭')
    : TIER_EMOJIS[tier];
  const name = isSpecial ? meta.specialType : `${TIER_NAMES[tier]} Trader`;
  const mintedDate = new Date(Number(meta.mintedAt) * 1000).toLocaleDateString('ko-KR');

  return (
    <div onClick={() => onClick({ tokenId: Number(tokenId), tier, emoji, name, mintedDate, meta })} className="cursor-pointer group">
      <div className="card-gradient rounded-2xl overflow-hidden transition-all transform group-hover:scale-105 group-hover:shadow-2xl">
        <div className={`aspect-square bg-gradient-to-br ${TIER_GRADIENTS[tier]} p-8 flex items-center justify-center relative overflow-hidden`}>
          <div className="absolute inset-0 bg-black/20" />
          <div className="relative z-10 text-center">
            <div className="text-7xl mb-4">{emoji}</div>
            <p className="text-2xl font-bold text-white drop-shadow-lg">{name}</p>
          </div>
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </div>
        <div className="p-4">
          <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
            <div className="stat-card p-2 text-center">
              <p className="text-xs text-slate-400">Trades</p>
              <p className="font-bold">{Number(meta.tradesAtMint)}</p>
            </div>
            <div className="stat-card p-2 text-center">
              <p className="text-xs text-slate-400">Win Rate</p>
              <p className="font-bold text-success">{Number(meta.winRateAtMint)}%</p>
            </div>
          </div>
          <div className="text-xs text-slate-400 text-center">Minted: {mintedDate}</div>
        </div>
      </div>
    </div>
  );
};

const NFTGallery = () => {
  const [selectedNFT, setSelectedNFT] = useState(null);
  const { address, isConnected } = useAccount();

  const { data: tokenIds } = useReadContract({
    address: TRADING_NFT_ADDRESS,
    abi: TRADING_NFT_ABI,
    functionName: 'getUserNFTs',
    args: [address],
    query: { enabled: !!address, refetchInterval: 15000 }
  });

  const handleShare = (nft) => {
    const text = `🎉 I just unlocked "${nft.name}" on Trading Swap!\n\n${nft.emoji} ${Number(nft.meta.tradesAtMint)} trades completed\n📈 ${Number(nft.meta.winRateAtMint)}% win rate`;
    if (navigator.share) {
      navigator.share({ title: `Trading Swap - ${nft.name}`, text }).catch(() => {
        navigator.clipboard.writeText(text);
        toast.success('Copied to clipboard!');
      });
    } else {
      navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard!');
    }
  };

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
        <div className="text-6xl">🖼️</div>
        <p className="text-xl text-slate-300">Connect your wallet to view NFTs</p>
        <ConnectButton />
      </div>
    );
  }

  const ids = tokenIds ?? [];

  if (ids.length === 0) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12 card-gradient rounded-2xl">
          <div className="text-6xl mb-4">🏆</div>
          <p className="text-xl text-slate-300 mb-2">No NFTs yet</p>
          <p className="text-sm text-slate-400">Complete trades to earn NFTs!</p>
        </div>
        <LockedNFTs />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {ids.map(id => (
          <NFTCard key={id.toString()} tokenId={id} onClick={setSelectedNFT} />
        ))}
      </div>

      <LockedNFTs />

      {/* Detail Modal */}
      {selectedNFT && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedNFT(null)}>
          <div className="card-gradient rounded-2xl max-w-md w-full overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className={`aspect-square bg-gradient-to-br ${TIER_GRADIENTS[selectedNFT.tier]} p-12 flex items-center justify-center relative`}>
              <div className="absolute inset-0 bg-black/20" />
              <div className="relative z-10 text-center">
                <div className="text-9xl mb-6">{selectedNFT.emoji}</div>
                <p className="text-3xl font-bold text-white drop-shadow-lg">{selectedNFT.name}</p>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="stat-card p-3 text-center">
                  <p className="text-xs text-slate-400">Trades</p>
                  <p className="text-xl font-bold">{Number(selectedNFT.meta.tradesAtMint)}</p>
                </div>
                <div className="stat-card p-3 text-center">
                  <p className="text-xs text-slate-400">Win Rate</p>
                  <p className="text-xl font-bold text-success">{Number(selectedNFT.meta.winRateAtMint)}%</p>
                </div>
                <div className="stat-card p-3 text-center">
                  <p className="text-xs text-slate-400">NFT ID</p>
                  <p className="text-xl font-bold">#{selectedNFT.tokenId}</p>
                </div>
              </div>
              <div className="stat-card p-3 mb-4">
                <p className="text-xs text-slate-400 mb-1">Minted</p>
                <p className="font-mono text-sm">{selectedNFT.mintedDate}</p>
              </div>
              <button onClick={() => handleShare(selectedNFT)} className="w-full btn-primary flex items-center justify-center gap-2">
                <Share2 className="w-4 h-4" /> Share
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const LockedNFTs = () => (
  <div className="card-gradient rounded-2xl p-6">
    <h3 className="text-lg font-bold mb-4">🔒 Locked Achievements</h3>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {[
        { emoji: '🥇', name: 'Gold', required: '100 trades' },
        { emoji: '👑', name: 'Legendary', required: '500 trades' },
        { emoji: '📄', name: 'Paper Hands', required: '10 loss streak' },
        { emoji: '⚡', name: 'Speed Demon', required: '100x 1min trades' },
      ].map((item, i) => (
        <div key={i} className="stat-card p-3 text-center opacity-50">
          <div className="text-3xl mb-1 grayscale">{item.emoji}</div>
          <p className="text-xs font-bold">{item.name}</p>
          <p className="text-xs text-slate-500 mt-1">{item.required}</p>
        </div>
      ))}
    </div>
  </div>
);

export default NFTGallery;
