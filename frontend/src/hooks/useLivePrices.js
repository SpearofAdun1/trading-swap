import { useState, useEffect, useRef } from 'react';

// CryptoCompare - free tier, CORS allowed
const CRYPTOCOMPARE_URL =
  'https://min-api.cryptocompare.com/data/pricemulti?fsyms=BTC,ETH&tsyms=USD';

export const useLivePrices = () => {
  const [prices, setPrices] = useState({});
  const [connected, setConnected] = useState(false);
  const timer = useRef(null);

  const fetchPrices = async () => {
    try {
      const res = await fetch(CRYPTOCOMPARE_URL);
      if (!res.ok) throw new Error('fetch failed');
      const data = await res.json();

      setPrices({
        BTCUSDT: data.BTC?.USD,
        ETHUSDT: data.ETH?.USD,
      });
      setConnected(true);
    } catch (err) {
      console.error('Price fetch error:', err);
      setConnected(false);
    }
  };

  useEffect(() => {
    fetchPrices();
    timer.current = setInterval(fetchPrices, 30000); // refresh every 30s
    return () => clearInterval(timer.current);
  }, []);

  return { prices, connected };
};
