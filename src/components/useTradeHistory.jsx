import { useLocalStorage } from './useLocalStorage';

// Generates mock historical chart data for last N days
export function generateChartHistory(days = 30, currentValue = 10000) {
  const now = Date.now();
  const points = [];
  let value = currentValue * (0.7 + Math.random() * 0.2); // start lower
  for (let i = days; i >= 0; i--) {
    value = value * (0.97 + Math.random() * 0.06);
    points.push({
      date: new Date(now - i * 86400000).toLocaleDateString('en-AU', { month: 'short', day: 'numeric' }),
      value: parseFloat(value.toFixed(2)),
      ts: now - i * 86400000,
    });
  }
  // last point = current value
  points[points.length - 1].value = parseFloat(currentValue.toFixed(2));
  return points;
}

export function useTradeHistory() {
  const [trades, setTrades] = useLocalStorage('screenshotseller_trades', []);

  const addTrades = (sellResult, holdings) => {
    const newTrades = sellResult.trades.map(t => {
      const holding = holdings.find(h => h.symbol === t.symbol);
      return {
        id: Date.now() + '_' + t.symbol,
        date: new Date().toISOString(),
        symbol: t.symbol,
        side: 'SELL',
        orderType: t.orderType,
        quantity: parseFloat(t.quantity),
        executionPrice: t.executionPrice,
        entryPrice: holding?.entryPrice || t.executionPrice,
        total: parseFloat(t.total),
        pnl: holding
          ? (t.executionPrice - (holding.entryPrice || t.executionPrice)) * parseFloat(t.quantity)
          : 0,
        status: 'FILLED',
        exchange: sellResult.exchange || 'testnet',
      };
    });

    setTrades(prev => [...newTrades, ...(prev || [])]);
  };

  const totalRealizedPnl = (trades || []).reduce((sum, t) => sum + (t.pnl || 0), 0);
  const totalVolume = (trades || []).reduce((sum, t) => sum + t.total, 0);

  return {
    trades: trades || [],
    addTrades,
    totalRealizedPnl,
    totalVolume,
  };
}