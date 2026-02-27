import { motion } from 'framer-motion';
import { TrendingDown, TrendingUp, Bell, BellOff } from 'lucide-react';

export default function AlertStatusPanel({ settings, pnlPct }) {
  const { stopLossEnabled, stopLossPct, takeProfitEnabled, takeProfitPct } = settings;
  const hasAny = stopLossEnabled || takeProfitEnabled;

  if (!hasAny) return null;

  const pnlColor = pnlPct >= 0 ? 'text-[#39FF14]' : 'text-red-500';
  const pnlSign = pnlPct >= 0 ? '+' : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#1a1a2e]/80 border border-white/5 rounded-xl p-4 mb-4"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-yellow-400" />
          <span className="text-white text-sm font-semibold">Active Alerts</span>
        </div>
        {pnlPct !== undefined && (
          <span className={`text-sm font-bold ${pnlColor}`}>
            PnL: {pnlSign}{pnlPct.toFixed(2)}%
          </span>
        )}
      </div>

      <div className="space-y-2">
        {stopLossEnabled && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <TrendingDown className="w-4 h-4 text-red-400" />
              <span className="text-gray-300 text-sm">Stop-Loss</span>
            </div>
            <span className="text-red-400 font-mono text-sm font-semibold">
              −{stopLossPct}%
            </span>
          </div>
        )}

        {takeProfitEnabled && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#39FF14] animate-pulse" />
              <TrendingUp className="w-4 h-4 text-[#39FF14]" />
              <span className="text-gray-300 text-sm">Take-Profit</span>
            </div>
            <span className="text-[#39FF14] font-mono text-sm font-semibold">
              +{takeProfitPct}%
            </span>
          </div>
        )}
      </div>

      {/* Progress bars showing proximity to triggers */}
      {pnlPct !== undefined && (
        <div className="mt-3 space-y-1">
          {stopLossEnabled && (
            <div>
              <div className="flex justify-between text-xs text-gray-600 mb-0.5">
                <span>SL progress</span>
                <span>{Math.min(100, Math.max(0, (Math.abs(Math.min(0, pnlPct)) / stopLossPct) * 100)).toFixed(0)}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (Math.abs(Math.min(0, pnlPct)) / stopLossPct) * 100)}%` }}
                  className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                />
              </div>
            </div>
          )}

          {takeProfitEnabled && (
            <div>
              <div className="flex justify-between text-xs text-gray-600 mb-0.5">
                <span>TP progress</span>
                <span>{Math.min(100, Math.max(0, (Math.max(0, pnlPct) / takeProfitPct) * 100)).toFixed(0)}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (Math.max(0, pnlPct) / takeProfitPct) * 100)}%` }}
                  className="h-full bg-gradient-to-r from-green-600 to-[#39FF14] rounded-full"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}