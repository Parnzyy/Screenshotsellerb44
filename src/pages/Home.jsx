import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Camera, Zap, TrendingDown, Share2, Copy, Check, Crown } from 'lucide-react';
import { useState } from 'react';
import { useReferral } from '../components/useLocalStorage';
import useTelegram from '../components/TelegramProvider';

export default function Home() {
  const [copied, setCopied] = useState(false);
  const { referralCode, referralCount, isPro } = useReferral();
  const { hapticFeedback } = useTelegram();

  const referralLink = `https://t.me/ScreenshotSellerBot?start=${referralCode}`;

  const copyReferralLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    hapticFeedback('notification');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#1a0a0a] to-[#0a0a1a] p-4 pb-24">
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center pt-8 pb-10"
      >
        <motion.div
          animate={{ 
            rotate: [0, -5, 5, -5, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          className="text-6xl mb-4"
        >
          📸💰
        </motion.div>
        
        <h1 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight">
          Be an <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">emotional retard</span>...
        </h1>
        <h2 className="text-3xl md:text-4xl font-black text-[#39FF14] mb-6">
          the right way
        </h2>
        
        <p className="text-gray-400 text-lg max-w-sm mx-auto">
          Screenshot your gains → Auto-sell → Lock in profits before you do something stupid
        </p>
      </motion.div>

      {/* How it Works */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-br from-[#1a1a2e]/80 to-[#16213e]/80 rounded-2xl p-6 mb-6 border border-white/5"
      >
        <h3 className="text-xl font-bold text-white mb-4">How It Works</h3>
        
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-[#39FF14]/20 flex items-center justify-center flex-shrink-0">
              <Camera className="w-5 h-5 text-[#39FF14]" />
            </div>
            <div>
              <p className="text-white font-semibold">1. Take a Screenshot</p>
              <p className="text-gray-500 text-sm">Brag about your gains to your friends</p>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
              <Zap className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <p className="text-white font-semibold">2. We Detect It</p>
              <p className="text-gray-500 text-sm">Our app knows when you're being greedy</p>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
              <TrendingDown className="w-5 h-5 text-green-500" />
            </div>
            <div>
              <p className="text-white font-semibold">3. One-Tap Sell</p>
              <p className="text-gray-500 text-sm">Lock in profits before FOMO ruins everything</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* CTA Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Link to={createPageUrl('Portfolio')}>
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="w-full py-5 bg-gradient-to-r from-[#39FF14] to-green-500 text-black font-bold text-xl rounded-2xl shadow-lg shadow-green-500/30 mb-6"
          >
            🚀 View Portfolio
          </motion.button>
        </Link>
      </motion.div>

      {/* Referral CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Link to={createPageUrl('Referral')}>
          <motion.div
            whileTap={{ scale: 0.97 }}
            className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 rounded-2xl p-5 border border-purple-500/20 flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
              <Share2 className="w-6 h-6 text-purple-400" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="text-white font-bold">Refer Friends, Get Pro</p>
                {isPro && (
                  <span className="px-2 py-0.5 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full text-xs font-bold text-black">PRO</span>
                )}
              </div>
              <p className="text-gray-400 text-sm">
                {isPro ? 'Lifetime Pro active 🎉' : `${referralCount}/5 referrals — ${5 - referralCount} to go`}
              </p>
            </div>
            <Crown className="w-5 h-5 text-purple-400" />
          </motion.div>
        </Link>
      </motion.div>

      {/* Disclaimer */}
      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center text-gray-600 text-xs mt-6 px-4"
      >
        ⚠️ Testnet only. Not financial advice. User responsible for all trades.
      </motion.p>
    </div>
  );
}