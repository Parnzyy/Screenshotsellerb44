import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, X, Heart, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import useTelegram from './TelegramProvider';

export default function TipJarModal({ show, onClose }) {
  const [copied, setCopied] = useState(false);
  const { hapticFeedback } = useTelegram();
  
  const cryptoAddress = "0x1234...abcd"; // Placeholder

  const handleCopy = () => {
    navigator.clipboard.writeText("0x1234567890abcdef1234567890abcdef12345678");
    setCopied(true);
    hapticFeedback('notification');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.8, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.8, y: 50 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-6 w-full max-w-sm border border-[#39FF14]/30 shadow-2xl"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-full bg-[#39FF14]/20 flex items-center justify-center">
                <Coffee className="w-6 h-6 text-[#39FF14]" />
              </div>
              <button onClick={onClose} className="text-gray-500 hover:text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <h2 className="text-2xl font-bold text-white mb-2">
              Buy Dev a Coffee? ☕
            </h2>
            
            <p className="text-gray-400 mb-6">
              You just made bank (kinda). Feeling generous?
            </p>

            <div className="space-y-3">
              <motion.a
                whileTap={{ scale: 0.95 }}
                href="https://buy.stripe.com/test" 
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold text-lg rounded-xl flex items-center justify-center gap-2 shadow-lg"
              >
                <Heart className="w-5 h-5" />
                $5 via Stripe
              </motion.a>
              
              <div className="relative">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleCopy}
                  className="w-full py-4 bg-gradient-to-r from-orange-500 to-yellow-500 text-black font-bold text-lg rounded-xl flex items-center justify-center gap-2"
                >
                  {copied ? (
                    <>
                      <Check className="w-5 h-5" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-5 h-5" />
                      Copy Crypto Address
                    </>
                  )}
                </motion.button>
              </div>
              
              <button
                onClick={onClose}
                className="w-full py-3 text-gray-500 hover:text-white transition-colors"
              >
                Maybe later
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}