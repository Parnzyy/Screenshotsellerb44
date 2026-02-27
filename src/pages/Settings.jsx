import { useState } from 'react';
import { motion } from 'framer-motion';
import { Key, Eye, EyeOff, ExternalLink, CheckCircle, XCircle, Loader2, Shield, Zap, Percent, TrendingDown, TrendingUp } from 'lucide-react';
import { useSettings } from '../components/useLocalStorage';
import { testConnection, getExchangeLinks, EXCHANGES } from '../components/ExchangeAPI';
import useTelegram from '../components/TelegramProvider';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Settings() {
  const { settings, updateSettings, apiKey, setApiKey, apiSecret, setApiSecret } = useSettings();
  const { hapticFeedback } = useTelegram();
  
  const [showSecret, setShowSecret] = useState(false);
  const [testing, setTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState(null);

  const exchangeLinks = getExchangeLinks();

  const handleTestConnection = async () => {
    setTesting(true);
    hapticFeedback('impact');

    try {
      const result = await testConnection(settings.exchange, apiKey, apiSecret);
      setConnectionStatus(result);
      
      if (result.success) {
        updateSettings({ connected: true });
        hapticFeedback('notification');
        toast.success('Connected successfully!');
      } else {
        updateSettings({ connected: false });
        toast.error(result.message);
      }
    } catch (err) {
      setConnectionStatus({ success: false, message: err.message });
      updateSettings({ connected: false });
      toast.error('Connection failed');
    } finally {
      setTesting(false);
    }
  };

  const handleDisconnect = () => {
    updateSettings({ connected: false });
    setConnectionStatus(null);
    hapticFeedback('impact');
    toast.success('Disconnected');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-[#1a0a0a] to-[#0a0a1a] p-4 pb-24">
      {/* Header */}
      <div className="pt-2 mb-6">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-sm text-gray-500">Configure your trading preferences</p>
      </div>

      {/* Exchange Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 mb-4 border border-white/5"
      >
        <Label className="text-gray-400 text-sm mb-3 block">Exchange</Label>
        <Select 
          value={settings.exchange} 
          onValueChange={(value) => {
            updateSettings({ exchange: value, connected: false });
            setConnectionStatus(null);
          }}
        >
          <SelectTrigger className="bg-black/40 border-white/10 text-white h-12">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-[#1a1a2e] border-white/10 max-h-64">
            {EXCHANGES.map(ex => (
              <SelectItem key={ex.value} value={ex.value} className="text-white hover:bg-white/10">
                {ex.flag} {ex.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <a 
          href={exchangeLinks[settings.exchange]?.testnet}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-[#39FF14] text-sm mt-3 hover:underline"
        >
          <ExternalLink className="w-4 h-4" />
          Get {EXCHANGES.find(e => e.value === settings.exchange)?.label} API Keys
        </a>
      </motion.div>

      {/* API Keys */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 mb-4 border border-white/5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Key className="w-5 h-5 text-[#39FF14]" />
          <span className="text-white font-semibold">API Credentials</span>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="text-gray-400 text-sm mb-2 block">API Key</Label>
            <Input
              type="text"
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                updateSettings({ connected: false });
                setConnectionStatus(null);
              }}
              placeholder="Enter your API key"
              className="bg-black/40 border-white/10 text-white h-12 font-mono text-sm"
            />
          </div>

          <div>
            <Label className="text-gray-400 text-sm mb-2 block">API Secret</Label>
            <div className="relative">
              <Input
                type={showSecret ? 'text' : 'password'}
                value={apiSecret}
                onChange={(e) => {
                  setApiSecret(e.target.value);
                  updateSettings({ connected: false });
                  setConnectionStatus(null);
                }}
                placeholder="Enter your API secret"
                className="bg-black/40 border-white/10 text-white h-12 font-mono text-sm pr-12"
              />
              <button
                type="button"
                onClick={() => setShowSecret(!showSecret)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
              >
                {showSecret ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Connection Status */}
        {connectionStatus && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 p-3 rounded-lg flex items-center gap-2 ${
              connectionStatus.success 
                ? 'bg-green-500/20 border border-green-500/30' 
                : 'bg-red-500/20 border border-red-500/30'
            }`}
          >
            {connectionStatus.success ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : (
              <XCircle className="w-5 h-5 text-red-500" />
            )}
            <span className={connectionStatus.success ? 'text-green-400' : 'text-red-400'}>
              {connectionStatus.message}
            </span>
          </motion.div>
        )}

        {/* Connect/Disconnect Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={settings.connected ? handleDisconnect : handleTestConnection}
          disabled={testing || (!apiKey && !settings.connected) || (!apiSecret && !settings.connected)}
          className={`w-full mt-4 py-4 font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 ${
            settings.connected
              ? 'bg-red-500/20 border border-red-500/30 text-red-400'
              : 'bg-gradient-to-r from-[#39FF14] to-green-500 text-black'
          }`}
        >
          {testing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Testing Connection...
            </>
          ) : settings.connected ? (
            'Disconnect'
          ) : (
            'Connect Testnet'
          )}
        </motion.button>

        <div className="flex items-center gap-2 mt-3 text-xs text-gray-500">
          <Shield className="w-4 h-4" />
          <span>API keys are encrypted and stored locally only</span>
        </div>
      </motion.div>

      {/* Sell Percentage */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 mb-4 border border-white/5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Percent className="w-5 h-5 text-orange-500" />
          <span className="text-white font-semibold">Sell Percentage</span>
        </div>

        <p className="text-gray-400 text-sm mb-4">
          When triggered, sell this percentage of your entire portfolio
        </p>

        <Select 
          value={settings.sellPercentage.toString()} 
          onValueChange={(value) => updateSettings({ sellPercentage: parseInt(value) })}
        >
          <SelectTrigger className="bg-black/40 border-white/10 text-white h-12">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-[#1a1a2e] border-white/10">
            <SelectItem value="10" className="text-white hover:bg-white/10">
              10% - Conservative
            </SelectItem>
            <SelectItem value="20" className="text-white hover:bg-white/10">
              20% - Moderate
            </SelectItem>
            <SelectItem value="50" className="text-white hover:bg-white/10">
              50% - Aggressive
            </SelectItem>
            <SelectItem value="100" className="text-white hover:bg-white/10">
              100% - Full YOLO Exit
            </SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Live Mode Toggle */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 mb-4 border border-white/5"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
              settings.liveMode ? 'bg-[#39FF14]/20' : 'bg-gray-500/20'
            }`}>
              <Zap className={`w-5 h-5 ${settings.liveMode ? 'text-[#39FF14]' : 'text-gray-500'}`} />
            </div>
            <div>
              <p className="text-white font-semibold">Live Mode</p>
              <p className="text-gray-500 text-sm">Screenshot detection active</p>
            </div>
          </div>
          <Switch
            checked={settings.liveMode}
            onCheckedChange={(checked) => {
              updateSettings({ liveMode: checked });
              hapticFeedback('impact');
              toast.success(checked ? 'Live mode enabled!' : 'Live mode disabled');
            }}
            className="data-[state=checked]:bg-[#39FF14]"
          />
        </div>

        {settings.liveMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 p-3 bg-[#39FF14]/10 border border-[#39FF14]/20 rounded-lg"
          >
            <p className="text-[#39FF14] text-sm">
              📸 Screenshot detection is ON. When you take a screenshot on the Portfolio page, you'll be prompted to sell.
            </p>
          </motion.div>
        )}
      </motion.div>

      {/* Stop-Loss Configuration */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 mb-4 border border-white/5"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-red-500" />
            <span className="text-white font-semibold">Stop-Loss</span>
          </div>
          <Switch
            checked={settings.stopLossEnabled}
            onCheckedChange={(checked) => {
              updateSettings({ stopLossEnabled: checked });
              hapticFeedback('impact');
            }}
            className="data-[state=checked]:bg-red-500"
          />
        </div>

        <p className="text-gray-400 text-sm mb-4">
          Auto-sell when portfolio drops by this % from entry
        </p>

        <div className="flex items-center gap-3">
          <input
            type="range"
            min="1"
            max="50"
            value={settings.stopLossPct}
            onChange={(e) => updateSettings({ stopLossPct: parseInt(e.target.value) })}
            disabled={!settings.stopLossEnabled}
            className="flex-1 accent-red-500 disabled:opacity-40"
          />
          <div className="w-16 h-10 bg-black/40 border border-white/10 rounded-lg flex items-center justify-center">
            <span className="text-red-400 font-bold font-mono">−{settings.stopLossPct}%</span>
          </div>
        </div>
      </motion.div>

      {/* Take-Profit Configuration */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 mb-4 border border-white/5"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#39FF14]" />
            <span className="text-white font-semibold">Take-Profit</span>
          </div>
          <Switch
            checked={settings.takeProfitEnabled}
            onCheckedChange={(checked) => {
              updateSettings({ takeProfitEnabled: checked });
              hapticFeedback('impact');
            }}
            className="data-[state=checked]:bg-[#39FF14]"
          />
        </div>

        <p className="text-gray-400 text-sm mb-4">
          Auto-sell when portfolio gains this % from entry
        </p>

        <div className="flex items-center gap-3">
          <input
            type="range"
            min="1"
            max="200"
            value={settings.takeProfitPct}
            onChange={(e) => updateSettings({ takeProfitPct: parseInt(e.target.value) })}
            disabled={!settings.takeProfitEnabled}
            className="flex-1 accent-[#39FF14] disabled:opacity-40"
          />
          <div className="w-16 h-10 bg-black/40 border border-white/10 rounded-lg flex items-center justify-center">
            <span className="text-[#39FF14] font-bold font-mono">+{settings.takeProfitPct}%</span>
          </div>
        </div>
      </motion.div>

      {/* Disclaimer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mt-6"
      >
        <p className="text-red-400/80 text-sm">
          ⚠️ <strong>Disclaimer:</strong> This app operates on testnet only. Not financial advice. 
          User is responsible for all trading decisions and actions. Never share your real API keys.
        </p>
      </motion.div>
    </div>
  );
}