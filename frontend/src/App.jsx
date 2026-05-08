import { useState } from 'react';
import { WagmiProvider, createConfig, http } from 'wagmi';
import { mantleSepoliaTestnet } from 'wagmi/chains';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConnectButton, RainbowKitProvider, getDefaultConfig } from '@rainbow-me/rainbowkit';
import { Toaster } from 'react-hot-toast';
import '@rainbow-me/rainbowkit/styles.css';

// Components
import SwipeCard from './components/SwipeCard';
import ProfileStats from './components/ProfileStats';
import ActiveTrades from './components/ActiveTrades';
import NFTGallery from './components/NFTGallery';

// Wagmi config for Mantle Sepolia Testnet
const config = getDefaultConfig({
  appName: 'Trading Swap',
  projectId: import.meta.env.VITE_WALLETCONNECT_PROJECT_ID || 'YOUR_PROJECT_ID',
  chains: [mantleSepoliaTestnet],
  transports: {
    [mantleSepoliaTestnet.id]: http(),
  },
});

const queryClient = new QueryClient();

function App() {
  const [activeTab, setActiveTab] = useState('trade'); // trade, profile, nfts

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          <div className="min-h-screen pb-20">
            <Toaster position="top-center" />
            
            {/* Header */}
            <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-lg border-b border-slate-700">
              <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="text-3xl">🔄</div>
                  <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
                      Trading Swap
                    </h1>
                    <p className="text-xs text-slate-400">AI-Powered Trading</p>
                  </div>
                </div>
                
                <ConnectButton />
              </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-6">
              {activeTab === 'trade' && (
                <>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold mb-2">AI Recommendations</h2>
                    <p className="text-slate-400">Swipe right to trade, left to skip</p>
                  </div>
                  <SwipeCard />
                  <ActiveTrades />
                </>
              )}

              {activeTab === 'profile' && (
                <>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold mb-2">Your Stats</h2>
                    <p className="text-slate-400">Track your trading journey</p>
                  </div>
                  <ProfileStats />
                </>
              )}

              {activeTab === 'nfts' && (
                <>
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold mb-2">NFT Gallery</h2>
                    <p className="text-slate-400">Your trading achievements</p>
                  </div>
                  <NFTGallery />
                </>
              )}
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-slate-700">
              <div className="container mx-auto px-4">
                <div className="grid grid-cols-3 gap-2 py-3">
                  <button
                    onClick={() => setActiveTab('trade')}
                    className={`flex flex-col items-center gap-1 py-2 rounded-lg transition-all ${
                      activeTab === 'trade'
                        ? 'bg-primary-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="text-2xl">🎲</span>
                    <span className="text-xs font-medium">Trade</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('profile')}
                    className={`flex flex-col items-center gap-1 py-2 rounded-lg transition-all ${
                      activeTab === 'profile'
                        ? 'bg-primary-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="text-2xl">📊</span>
                    <span className="text-xs font-medium">Stats</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('nfts')}
                    className={`flex flex-col items-center gap-1 py-2 rounded-lg transition-all ${
                      activeTab === 'nfts'
                        ? 'bg-primary-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="text-2xl">🖼️</span>
                    <span className="text-xs font-medium">NFTs</span>
                  </button>
                </div>
              </div>
            </nav>
          </div>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;
