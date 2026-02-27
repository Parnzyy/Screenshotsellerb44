import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, Share2, Crown, Star, Users, Zap, Gift, ChevronRight, UserPlus } from 'lucide-react';
import { useReferral } from '../components/useLocalStorage';
import useTelegram from '../components/TelegramProvider';
import { toast } from 'sonner';

const PRO_FEATURES = [
  { icon: '🏦', title: 'Multi-Exchange Support', desc: 'Connect Binance + Bybit + KuCoin simultaneously', locked: true },
  { icon: '📊', title: 'Advanced Analytics', desc: 'PnL charts, win rate, trade history', locked: true },
  { icon: '🤖', title: 'Smart Alerts', desc: 'Custom price alerts + webhook integrations', locked: true },
  { icon: '⚡', title: 'Instant Sell', desc: 'Sub-second execution, no confirmation delay', locked: false },
  { icon: '🛡️', title: 'Portfolio Guard', desc: '24/7 stop-loss monitoring', locked: false },
];

export default function Referral() {
  const [copied, setCopied] = useState(false);
  const [simUsername, setSimUsername] = useState('');
  const { hapticFeedback } = useTelegram();

  const {
    referralCode,
    referralCount,
    referrals,
    isPro,
    proGrantedAt,
    remainingForPro,
    PRO_THRESHOLD,
    addReferral,
  } = useReferral();

  const referralLink = `https://t.me/ScreenshotSellerBot?start=${referralCode}`;
  const progressPct = Math.min(100, (referralCount / PRO_THRESHOLD) * 100);

  const copyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    hapticFeedback('notification');
    toast.success('Referral link copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const shareLink = () => {
    const tg = window.Telegram?.WebApp;
    if (tg?.openTelegramLink) {
      tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent('Join ScreenshotSeller 📸💰 — Auto-sell your crypto when you screenshot gains!')}`);
    } else if (navigator.share) {
      navigator.share({ title: 'ScreenshotSeller', url: referralLink });
    } else {
      copyLink();
    }
  };

  const simulateReferral = () => {
    const name = simUsername.trim() || `User_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const { justHitPro } = addReferral(name);
    hapticFeedback('notification');
    setSimUsername('');
    if (justHitPro) {
      toast.success('🎉 PRO UNLOCKED! You reached 5 referrals!');
    } else {
      toast.success(`✅ @${name} joined via your link!`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#1a0a0a] to-[#0a0a1a] p-4 pb-24">
      {/* Header */}
      <div className="pt-2 mb-6">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-white">Referrals</h1>
          {isPro && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="px-3 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full text-xs font-bold text-black flex items-center gap-1"
            >
              <Crown className="w-3 h-3" /> PRO ACTIVE
            </motion.span>
          )}
        </div>
        <p className="text-sm text-gray-500">Refer 5 friends → Lifetime Pro free</p>
      </div>

      {/* Progress Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-purple-900/50 to-pink-900/30 rounded-2xl p-6 mb-5 border border-purple-500/20"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-400" />
            <span className="text-white font-semibold">Your Progress</span>
          </div>
          <span className="text-2xl font-black text-white">
            {referralCount}<span className="text-gray-500 text-lg">/{PRO_THRESHOLD}</span>
          </span>
        </div>

        {/* Progress Bar */}
        <div className="h-3 bg-white/5 rounded-full overflow-hidden mb-3">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className={`h-full rounded-full ${
              isPro
                ? 'bg-gradient-to-r from-yellow-500 to-orange-500'
                : 'bg-gradient-to-r from-purple-500 to-pink-500'
            }`}
          />
        </div>

        {/* Crown checkpoints */}
        <div className="flex justify-between">
          {Array.from({ length: PRO_THRESHOLD }, (_, i) => i + 1).map((n) => (
            <div key={n} className="flex flex-col items-center gap-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                n <= referralCount
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg shadow-purple-500/40'
                  : 'bg-white/5'
              }`}>
                {n <= referralCount
                  ? <Crown className="w-3.5 h-3.5 text-white" />
                  : <span className="text-xs text-gray-600">{n}</span>
                }
              </div>
            </div>
          ))}
        </div>

        {isPro ? (
          <p className="text-center text-yellow-400 font-bold mt-4">
            🎉 Lifetime Pro unlocked {proGrantedAt ? `on ${new Date(proGrantedAt).toLocaleDateString()}` : ''}!
          </p>
        ) : (
          <p className="text-center text-gray-400 text-sm mt-4">
            <span className="text-white font-bold">{remainingForPro} more</span> referral{remainingForPro !== 1 ? 's' : ''} to unlock Pro
          </p>
        )}
      </motion.div>

      {/* Share Link */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 mb-5 border border-white/5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Share2 className="w-5 h-5 text-purple-400" />
          <span className="text-white font-semibold">Your Referral Link</span>
        </div>

        <div className="flex items-center gap-2 mb-4 bg-black/40 rounded-xl px-4 py-3 border border-white/5">
          <span className="flex-1 text-gray-300 text-sm truncate font-mono">{referralLink}</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={copyLink}
            className="py-3 bg-purple-600/30 border border-purple-500/30 text-purple-300 font-semibold rounded-xl flex items-center justify-center gap-2"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : 'Copy Link'}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={shareLink}
            className="py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold rounded-xl flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4" />
            Share
          </motion.button>
        </div>
      </motion.div>

      {/* Simulate Referral (Demo) */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 mb-5 border border-white/5"
      >
        <div className="flex items-center gap-2 mb-3">
          <UserPlus className="w-5 h-5 text-[#39FF14]" />
          <span className="text-white font-semibold">Simulate Referral</span>
          <span className="text-xs text-gray-500 ml-auto">Demo only</span>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={simUsername}
            onChange={(e) => setSimUsername(e.target.value)}
            placeholder="Enter a username..."
            className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder-gray-600 focus:outline-none focus:border-[#39FF14]/40"
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={simulateReferral}
            className="px-5 py-3 bg-gradient-to-r from-[#39FF14] to-green-500 text-black font-bold rounded-xl"
          >
            Add
          </motion.button>
        </div>
      </motion.div>

      {/* Referral History */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 mb-5 border border-white/5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-gray-400" />
          <span className="text-white font-semibold">Successful Referrals</span>
          <span className="ml-auto text-sm text-gray-500">{referrals.length} total</span>
        </div>

        {referrals.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">👻</div>
            <p className="text-gray-500 text-sm">No referrals yet. Share your link!</p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {[...referrals].reverse().map((r, i) => (
                <motion.div
                  key={r.date}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-3 p-3 bg-white/3 rounded-xl border border-white/5"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-sm">
                    {r.username.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">@{r.username}</p>
                    <p className="text-gray-600 text-xs">{new Date(r.date).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <span className="text-xs text-[#39FF14] bg-[#39FF14]/10 px-2 py-0.5 rounded-full">
                    ✓ Confirmed
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>

      {/* Pro Features */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 border border-white/5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Gift className="w-5 h-5 text-yellow-400" />
          <span className="text-white font-semibold">Pro Features</span>
          {!isPro && <span className="text-xs text-gray-500 ml-auto">Unlocks at 5 referrals</span>}
        </div>

        <div className="space-y-3">
          {PRO_FEATURES.map((f, i) => {
            const unlocked = isPro || !f.locked;
            return (
              <div
                key={i}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
                  unlocked ? 'bg-[#39FF14]/5 border border-[#39FF14]/10' : 'bg-white/3 border border-white/5 opacity-50'
                }`}
              >
                <span className="text-2xl">{f.icon}</span>
                <div className="flex-1">
                  <p className={`text-sm font-semibold ${unlocked ? 'text-white' : 'text-gray-500'}`}>{f.title}</p>
                  <p className="text-xs text-gray-600">{f.desc}</p>
                </div>
                {unlocked ? (
                  <Zap className="w-4 h-4 text-[#39FF14]" />
                ) : (
                  <Star className="w-4 h-4 text-gray-600" />
                )}
              </div>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}