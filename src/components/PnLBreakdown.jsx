import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

const COIN_COLORS = {
  BTC: 'from-orange-500 to-yellow-500',
  ETH: 'from-blue-500 to-purple-500',
  SOL: 'from-purple-500 to-pink-500',
  DOGE: 'from-yellow-400 to-amber-500',
  PEPE: 'from-green-500 to-emerald-500',
};

export default function PnLBreakdown({ holdings, totalRealizedPnl }) {
  const unrealizedRows = holdings.map(coin => {
    const currentVal = coin.amount * coin.price;
    const entryVal = coin.amount * (coin.entryPrice || coin.price);
    const pnl = currentVal - entryVal;
    const pnlPct = entryVal > 0 ? (pnl / entryVal) * 100 : 0;
    return { ...coin, currentVal, entryVal, pnl, pnlPct };
  });

  const totalUnrealized = unrealizedRows.reduce((s, r) => s + r.pnl, 0);

  return (
    <div className="space-y-4">
      {/* Summary Row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-4 border border-white/5">
          <p className="text-gray-500 text-xs mb-1">Unrealized PnL</p>
          <p className={`text-xl font-bold ${totalUnrealized >= 0 ? 'text-[#39FF14]' : 'text-red-400'}`}>
            {totalUnrealized >= 0 ? '+' : ''}${Math.abs(totalUnrealized).toFixed(2)}
          </p>
          <p className="text-gray-600 text-xs mt-0.5">open positions</p>
        </div>
        <div className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-4 border border-white/5">
          <p className="text-gray-500 text-xs mb-1">Realized PnL</p>
          <p className={`text-xl font-bold ${totalRealizedPnl >= 0 ? 'text-[#39FF14]' : 'text-red-400'}`}>
            {totalRealizedPnl >= 0 ? '+' : ''}${Math.abs(totalRealizedPnl).toFixed(2)}
          </p>
          <p className="text-gray-600 text-xs mt-0.5">from closed trades</p>
        </div>
      </div>

      {/* Per-asset breakdown */}
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 border border-white/5">
        <h3 className="text-sm font-semibold text-white mb-4">PnL by Asset</h3>
        <div className="space-y-3">
          {unrealizedRows.map((row, i) => (
            <motion.div
              key={row.symbol}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="flex items-center gap-3 mb-1">
                <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${COIN_COLORS[row.symbol] || 'from-gray-500 to-gray-600'} flex items-center justify-center text-white font-bold text-xs flex-shrink-0`}>
                  {row.symbol.slice(0, 2)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-white font-medium">{row.symbol}</span>
                    <span className={`text-sm font-bold ${row.pnl >= 0 ? 'text-[#39FF14]' : 'text-red-400'}`}>
                      {row.pnl >= 0 ? '+' : ''}${Math.abs(row.pnl).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden mr-3">
                      <div
                        className={`h-full rounded-full ${row.pnl >= 0 ? 'bg-[#39FF14]' : 'bg-red-500'}`}
                        style={{ width: `${Math.min(100, Math.abs(row.pnlPct) * 5)}%` }}
                      />
                    </div>
                    <span className={`text-xs ${row.pnl >= 0 ? 'text-[#39FF14]/70' : 'text-red-400/70'}`}>
                      {row.pnl >= 0 ? '+' : ''}{row.pnlPct.toFixed(2)}%
                    </span>
                  </div>
                </div>
              </div>
              <div className="ml-11 grid grid-cols-2 gap-2 text-xs text-gray-500">
                <span>Entry: <span className="text-gray-300">${row.entryPrice?.toFixed(4) || '—'}</span></span>
                <span>Current: <span className="text-gray-300">${row.price.toFixed(4)}</span></span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}