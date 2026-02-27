import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { RefreshCw, AlertCircle, TrendingUp, TrendingDown, Settings, Camera, Zap, BarChart2, List, Layers } from 'lucide-react';
import { useSettings } from '../components/useLocalStorage';
import { useTradeHistory } from '../components/useTradeHistory';
import { useScreenshotDetector } from '../components/useScreenshotDetector';
import { fetchPortfolio, executeSell, checkAlertConditions } from '../components/ExchangeAPI';
import { useAlertMonitor } from '../components/useAlertMonitor';
import SellConfirmModal from '../components/SellConfirmModal';
import AlertStatusPanel from '../components/AlertStatusPanel';
import ConfettiAnimation from '../components/ConfettiAnimation';
import TipJarModal from '../components/TipJarModal';
import PortfolioChart from '../components/PortfolioChart';
import PnLBreakdown from '../components/PnLBreakdown';
import TradeHistoryList from '../components/TradeHistoryList';
import useTelegram from '../components/TelegramProvider';
import { toast } from 'sonner';

const TABS = [
  { id: 'holdings', label: 'Holdings', icon: Layers },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  { id: 'trades', label: 'Trades', icon: List },
];

const COIN_COLORS = {
  BTC: 'from-orange-500 to-yellow-500',
  ETH: 'from-blue-500 to-purple-500',
  SOL: 'from-purple-500 to-pink-500',
  DOGE: 'from-yellow-400 to-amber-500',
  PEPE: 'from-green-500 to-emerald-500',
};

export default function Portfolio() {
  const { settings, apiKey, apiSecret } = useSettings();
  const { hapticFeedback } = useTelegram();
  const { trades, addTrades, totalRealizedPnl, totalVolume } = useTradeHistory();

  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('holdings');
  const [showSellModal, setShowSellModal] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showTipJar, setShowTipJar] = useState(false);
  const [selling, setSelling] = useState(false);
  const [lastSellResult, setLastSellResult] = useState(null);
  const [pendingOrderType, setPendingOrderType] = useState('MARKET');

  const totalValue = holdings.reduce((sum, c) => sum + c.amount * c.price, 0);
  const totalEntry = holdings.reduce((sum, c) => sum + c.amount * (c.entryPrice || c.price), 0);
  const unrealizedPnl = totalValue - totalEntry;
  const pnlPct = totalEntry > 0 ? (unrealizedPnl / totalEntry) * 100 : 0;

  useScreenshotDetector(() => {
    if (settings.liveMode && settings.connected && holdings.length > 0) {
      hapticFeedback('notification');
      setPendingOrderType('MARKET');
      setShowSellModal(true);
    }
  }, settings.liveMode && settings.connected);

  const { resetFired } = useAlertMonitor({
    holdings,
    settings,
    enabled: settings.liveMode && settings.connected,
    onAlert: ({ type, pnlPct: p }) => {
      hapticFeedback('notification');
      setPendingOrderType(type);
      setShowSellModal(true);
      toast.warning(
        type === 'STOP_LOSS'
          ? `🛑 Stop-Loss triggered! Portfolio down ${Math.abs(p).toFixed(1)}%`
          : `🎯 Take-Profit triggered! Portfolio up ${p.toFixed(1)}%`
      );
    },
  });

  const loadPortfolio = async () => {
    if (!apiKey || !apiSecret) { setError('Please configure your API keys in Settings'); return; }
    setLoading(true); setError(null);
    try {
      const data = await fetchPortfolio(settings.exchange, apiKey, apiSecret);
      setHoldings(data);
      hapticFeedback('impact');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (settings.connected && apiKey && apiSecret) loadPortfolio();
  }, [settings.connected]);

  const handleSellConfirm = async () => {
    setSelling(true);
    setShowSellModal(false);
    try {
      const result = await executeSell(
        settings.exchange, apiKey, apiSecret, holdings,
        settings.sellPercentage, pendingOrderType,
        {
          stopPrice: pendingOrderType === 'STOP_LOSS' ? holdings[0]?.price * (1 - settings.stopLossPct / 100) : undefined,
          targetPrice: pendingOrderType === 'TAKE_PROFIT' ? holdings[0]?.price * (1 + settings.takeProfitPct / 100) : undefined,
          targetPct: settings.takeProfitPct,
        }
      );

      result.exchange = settings.exchange;
      addTrades(result, holdings);
      setLastSellResult(result);
      setShowConfetti(true);
      hapticFeedback('notification');
      toast.success(`${result.label}: sold ${settings.sellPercentage}% for $${result.totalSold.toFixed(2)}!`);
      resetFired();
      await loadPortfolio();
    } catch (err) {
      toast.error('Sell failed: ' + err.message);
    } finally {
      setSelling(false);
    }
  };

  if (!settings.connected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-[#1a0a0a] to-[#0a0a1a] p-4 pb-24 flex flex-col items-center justify-center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-red-500/20 to-orange-500/20 flex items-center justify-center">
            <Settings className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Not Connected</h2>
          <p className="text-gray-400 mb-6 max-w-sm">Connect your exchange testnet API to view your portfolio</p>
          <Link to={createPageUrl('Settings')}>
            <motion.button whileTap={{ scale: 0.95 }} className="px-8 py-4 bg-gradient-to-r from-[#39FF14] to-green-500 text-black font-bold rounded-xl">
              Go to Settings
            </motion.button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#1a0a0a] to-[#0a0a1a] p-4 pb-24">
      <ConfettiAnimation show={showConfetti} onComplete={() => { setShowConfetti(false); setShowTipJar(true); }} />
      <SellConfirmModal show={showSellModal} onClose={() => setShowSellModal(false)} onConfirm={handleSellConfirm}
        sellPercentage={settings.sellPercentage} totalValue={totalValue} orderType={pendingOrderType} />
      <TipJarModal show={showTipJar} onClose={() => setShowTipJar(false)} />

      {/* Header */}
      <div className="flex items-center justify-between mb-4 pt-2">
        <div>
          <h1 className="text-2xl font-bold text-white">Portfolio</h1>
          <p className="text-sm text-gray-500 capitalize">{settings.exchange} Testnet</p>
        </div>
        <motion.button whileTap={{ scale: 0.9, rotate: 180 }} onClick={loadPortfolio} disabled={loading}
          className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
          <RefreshCw className={`w-5 h-5 text-gray-400 ${loading ? 'animate-spin' : ''}`} />
        </motion.button>
      </div>

      <AlertStatusPanel settings={settings} pnlPct={pnlPct} />

      {/* Live Mode Banner */}
      <AnimatePresence>
        {settings.liveMode && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="bg-gradient-to-r from-[#39FF14]/20 to-green-500/20 border border-[#39FF14]/30 rounded-xl p-3 mb-4 flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-[#39FF14] animate-pulse" />
            <div className="flex-1">
              <p className="text-[#39FF14] font-semibold text-sm">Screenshot Detection Active</p>
              <p className="text-gray-500 text-xs">Take a screenshot to trigger sell prompt</p>
            </div>
            <Camera className="w-5 h-5 text-[#39FF14]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Total Value Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 mb-4 border border-white/5">
        <p className="text-gray-400 text-sm mb-1">Total Value (USD)</p>
        <div className="flex items-end gap-3">
          <span className="text-4xl font-bold text-white">
            ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          {holdings.length > 0 && (
            <span className={`text-sm font-semibold mb-1 ${pnlPct >= 0 ? 'text-[#39FF14]' : 'text-red-400'}`}>
              {pnlPct >= 0 ? '▲' : '▼'} {Math.abs(pnlPct).toFixed(2)}%
            </span>
          )}
        </div>
        <div className="mt-3 pt-3 border-t border-white/5 grid grid-cols-3 gap-3 text-xs">
          <div>
            <p className="text-gray-600">Unrealized</p>
            <p className={`font-bold ${unrealizedPnl >= 0 ? 'text-[#39FF14]' : 'text-red-400'}`}>
              {unrealizedPnl >= 0 ? '+' : ''}${Math.abs(unrealizedPnl).toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Realized</p>
            <p className={`font-bold ${totalRealizedPnl >= 0 ? 'text-[#39FF14]' : 'text-red-400'}`}>
              {totalRealizedPnl >= 0 ? '+' : ''}${Math.abs(totalRealizedPnl).toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-gray-600">Volume</p>
            <p className="font-bold text-white">${totalVolume.toFixed(0)}</p>
          </div>
        </div>
      </motion.div>

      {/* Test Screenshot Button */}
      <motion.button whileTap={{ scale: 0.95 }}
        onClick={() => {
          if (settings.liveMode && holdings.length > 0) { hapticFeedback('notification'); setShowSellModal(true); }
          else toast.error('Enable Live Mode in Settings first!');
        }}
        className="w-full py-3 mb-4 bg-gradient-to-r from-purple-600/30 to-pink-600/30 border border-purple-500/30 rounded-xl flex items-center justify-center gap-2 text-purple-300">
        <Zap className="w-4 h-4" />
        <span className="text-sm font-medium">Test Screenshot Trigger</span>
      </motion.button>

      {/* Tabs */}
      <div className="flex gap-1 bg-white/5 rounded-xl p-1 mb-4">
        {TABS.map(t => {
          const Icon = t.icon;
          return (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${
                tab === t.id ? 'bg-[#39FF14]/20 text-[#39FF14]' : 'text-gray-500 hover:text-gray-300'
              }`}>
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Error */}
      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-red-400 font-medium">Error loading portfolio</p>
            <p className="text-red-400/70 text-sm">{error}</p>
          </div>
        </motion.div>
      )}

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {tab === 'holdings' && (
          <motion.div key="holdings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-white">Holdings</h3>
              {loading && holdings.length === 0 ? (
                <div className="space-y-3">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="bg-white/5 rounded-xl p-4 animate-pulse">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-white/10" />
                        <div className="flex-1"><div className="h-4 bg-white/10 rounded w-20 mb-2" /><div className="h-3 bg-white/5 rounded w-32" /></div>
                        <div className="text-right"><div className="h-4 bg-white/10 rounded w-16 mb-2" /><div className="h-3 bg-white/5 rounded w-12" /></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                holdings.map((coin, idx) => {
                  const val = coin.amount * coin.price;
                  const entryVal = coin.amount * (coin.entryPrice || coin.price);
                  const pnl = val - entryVal;
                  return (
                    <motion.div key={coin.symbol} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-gradient-to-r from-white/5 to-white/[0.02] rounded-xl p-4 border border-white/5">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${COIN_COLORS[coin.symbol] || 'from-gray-500 to-gray-600'} flex items-center justify-center font-bold text-black text-sm`}>
                          {coin.symbol.slice(0,2)}
                        </div>
                        <div className="flex-1">
                          <p className="text-white font-semibold">{coin.symbol}</p>
                          <p className="text-gray-500 text-xs">{coin.amount.toLocaleString()} · Entry ${coin.entryPrice?.toFixed(4)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-white font-semibold">${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                          <div className={`flex items-center justify-end gap-1 text-xs ${pnl >= 0 ? 'text-[#39FF14]' : 'text-red-400'}`}>
                            {pnl >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {pnl >= 0 ? '+' : ''}${Math.abs(pnl).toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Sell Buttons */}
            {holdings.length > 0 && (
              <div className="mt-5 space-y-3">
                <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} whileTap={{ scale: 0.95 }}
                  onClick={() => { setPendingOrderType('MARKET'); setShowSellModal(true); }} disabled={selling}
                  className="w-full py-4 bg-gradient-to-r from-red-600 to-red-500 text-white font-bold text-lg rounded-xl shadow-lg shadow-red-500/30 disabled:opacity-50">
                  {selling ? 'Executing...' : `🔥 Market Sell ${settings.sellPercentage}%`}
                </motion.button>
                <div className="grid grid-cols-2 gap-3">
                  {settings.stopLossEnabled && (
                    <motion.button whileTap={{ scale: 0.95 }} disabled={selling}
                      onClick={() => { setPendingOrderType('STOP_LOSS'); setShowSellModal(true); }}
                      className="py-3 bg-gradient-to-r from-orange-700/40 to-red-700/40 border border-orange-500/30 text-orange-300 font-semibold text-sm rounded-xl disabled:opacity-50">
                      🛑 Trigger SL ({settings.stopLossPct}%)
                    </motion.button>
                  )}
                  {settings.takeProfitEnabled && (
                    <motion.button whileTap={{ scale: 0.95 }} disabled={selling}
                      onClick={() => { setPendingOrderType('TAKE_PROFIT'); setShowSellModal(true); }}
                      className="py-3 bg-gradient-to-r from-green-700/40 to-emerald-700/40 border border-[#39FF14]/30 text-[#39FF14] font-semibold text-sm rounded-xl disabled:opacity-50">
                      🎯 Trigger TP ({settings.takeProfitPct}%)
                    </motion.button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {tab === 'analytics' && (
          <motion.div key="analytics" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            {holdings.length > 0 ? (
              <>
                <PortfolioChart totalValue={totalValue} />
                <PnLBreakdown holdings={holdings} totalRealizedPnl={totalRealizedPnl} />
              </>
            ) : (
              <div className="text-center py-16 text-gray-500">
                <BarChart2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Load your portfolio first</p>
              </div>
            )}
          </motion.div>
        )}

        {tab === 'trades' && (
          <motion.div key="trades" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <TradeHistoryList trades={trades} />
          </motion.div>
        )}
      </AnimatePresence>

      <p className="text-center text-gray-600 text-xs mt-6 px-4">⚠️ Testnet only. Not financial advice.</p>
    </div>
  );
}