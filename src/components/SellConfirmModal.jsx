import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';
import useTelegram from './TelegramProvider';

const ORDER_LABELS = {
  MARKET: { emoji: '🚀', label: 'MARKET SELL', color: 'text-red-400' },
  STOP_LOSS: { emoji: '🛑', label: 'STOP-LOSS TRIGGERED', color: 'text-orange-400' },
  TAKE_PROFIT: { emoji: '🎯', label: 'TAKE-PROFIT TRIGGERED', color: 'text-[#39FF14]' },
};

export default function SellConfirmModal({ 
  show, 
  onClose, 
  onConfirm, 
  sellPercentage,
  totalValue,
  orderType = 'MARKET',
}) {
  const { hapticFeedback } = useTelegram();

  const handleConfirm = () => {
    hapticFeedback('notification');
    onConfirm();
  };

  const handleCancel = () => {
    hapticFeedback('impact');
    onClose();
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleCancel}
        >
          <motion.div
            initial={{ scale: 0.8, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 50 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-6 w-full max-w-sm border border-red-500/30 shadow-2xl shadow-red-500/20"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-red-500" />
              </div>
              <button onClick={handleCancel} className="text-gray-500 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className={`text-xs font-bold tracking-widest mb-2 ${ORDER_LABELS[orderType]?.color}`}>
              {ORDER_LABELS[orderType]?.label}
            </div>

            <h2 className="text-2xl font-bold text-white mb-2">
              {ORDER_LABELS[orderType]?.emoji} SELL EVERYTHING?
            </h2>
            
            <p className="text-gray-400 mb-4">
              You're about to sell <span className="text-[#39FF14] font-bold">{sellPercentage}%</span> of your portfolio
            </p>

            <div className="bg-black/40 rounded-xl p-4 mb-6">
              <div className="text-sm text-gray-500 mb-1">Estimated Value</div>
              <div className="text-3xl font-bold text-[#39FF14]">
                ${((totalValue * sellPercentage) / 100).toFixed(2)}
              </div>
              <div className="text-xs text-gray-600 mt-1">
                (Testnet funds only)
              </div>
            </div>

            <div className="space-y-3">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleConfirm}
                className="w-full py-4 bg-gradient-to-r from-green-500 to-[#39FF14] text-black font-bold text-xl rounded-xl shadow-lg shadow-green-500/30 hover:shadow-green-500/50 transition-shadow"
              >
                ✅ YES, SELL IT ALL
              </motion.button>
              
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleCancel}
                className="w-full py-4 bg-gradient-to-r from-red-600 to-red-500 text-white font-bold text-xl rounded-xl shadow-lg shadow-red-500/30 hover:shadow-red-500/50 transition-shadow"
              >
                ❌ NO, I'M NOT READY
              </motion.button>
            </div>

            <p className="text-xs text-gray-600 text-center mt-4">
              ⚠️ Testnet mode - No real funds at risk
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}