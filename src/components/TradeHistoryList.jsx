import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, ArrowDownRight } from 'lucide-react';

const ORDER_BADGE = {
  MARKET:      { label: 'Market',     color: 'bg-blue-500/20 text-blue-300' },
  STOP_LOSS:   { label: 'Stop-Loss',  color: 'bg-red-500/20 text-red-300' },
  TAKE_PROFIT: { label: 'Take-Profit', color: 'bg-green-500/20 text-[#39FF14]' },
};

export default function TradeHistoryList({ trades }) {
  if (!trades.length) {
    return (
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-8 border border-white/5 text-center">
        <div className="text-4xl mb-3">📭</div>
        <p className="text-gray-500 text-sm">No trades yet.</p>
        <p className="text-gray-600 text-xs mt-1">Execute a sell to see your trade history.</p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl border border-white/5 overflow-hidden">
      <div className="p-4 border-b border-white/5">
        <h3 className="text-sm font-semibold text-white">{trades.length} Trade{trades.length !== 1 ? 's' : ''}</h3>
      </div>
      <div className="divide-y divide-white/5">
        <AnimatePresence>
          {trades.map((trade, i) => {
            const badge = ORDER_BADGE[trade.orderType] || ORDER_BADGE.MARKET;
            const isProfit = trade.pnl >= 0;
            const date = new Date(trade.date);
            return (
              <motion.div
                key={trade.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <ArrowDownRight className="w-4 h-4 text-red-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-semibold text-sm">{trade.symbol}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${badge.color}`}>{badge.label}</span>
                      </div>
                      <span className={`text-sm font-bold ${isProfit ? 'text-[#39FF14]' : 'text-red-400'}`}>
                        {isProfit ? '+' : ''}${trade.pnl.toFixed(2)}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 text-xs text-gray-500">
                      <span>Qty: <span className="text-gray-300">{trade.quantity.toFixed(6)}</span></span>
                      <span>Total: <span className="text-gray-300">${trade.total.toFixed(2)}</span></span>
                      <span>Entry: <span className="text-gray-300">${trade.entryPrice?.toFixed(4)}</span></span>
                      <span>Exit: <span className="text-gray-300">${trade.executionPrice?.toFixed(4)}</span></span>
                    </div>
                    <p className="text-gray-600 text-xs mt-1">
                      {date.toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })} · {date.toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}