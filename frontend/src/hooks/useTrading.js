import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useAccount } from 'wagmi';
import { parseEther, formatEther } from 'viem';
import { TRADING_ENGINE_ABI } from '../contracts/abis';

const CONTRACT_ADDRESS = import.meta.env.VITE_TRADING_ENGINE_ADDRESS;

// Convert price to on-chain format (scaled by 1e8, like Chainlink)
export const priceToOnChain = (price) => BigInt(Math.round(price * 1e8));

export const useBalance = () => {
  const { address } = useAccount();

  const { data, refetch } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: TRADING_ENGINE_ABI,
    functionName: 'getBalance',
    args: [address],
    query: { enabled: !!address }
  });

  return {
    balance: data ? formatEther(data) : '0',
    balanceWei: data ?? 0n,
    refetch
  };
};

export const useDeposit = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const deposit = (amountEth) => {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: TRADING_ENGINE_ABI,
      functionName: 'deposit',
      value: parseEther(amountEth.toString())
    });
  };

  return { deposit, isPending, isConfirming, isSuccess, error };
};

export const useOpenTrade = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const openTrade = ({ tokenPair, amountEth, currentPrice, targetPrice, timerMinutes, isLong }) => {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: TRADING_ENGINE_ABI,
      functionName: 'openTrade',
      args: [
        tokenPair,
        parseEther(amountEth.toString()),
        priceToOnChain(currentPrice),
        priceToOnChain(targetPrice),
        timerMinutes,
        isLong
      ]
    });
  };

  return { openTrade, isPending, isConfirming, isSuccess, hash, error };
};

export const useActiveTrades = () => {
  const { address } = useAccount();

  const { data: tradeIds, refetch } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: TRADING_ENGINE_ABI,
    functionName: 'getUserActiveTrades',
    args: [address],
    query: { enabled: !!address, refetchInterval: 10000 }
  });

  return { tradeIds: tradeIds ?? [], refetch };
};

export const useSettleTrade = () => {
  const { writeContract, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const settleTrade = (tradeId, finalPrice) => {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: TRADING_ENGINE_ABI,
      functionName: 'settleTrade',
      args: [tradeId, priceToOnChain(finalPrice)]
    });
  };

  return { settleTrade, isPending, isConfirming, isSuccess, error };
};
