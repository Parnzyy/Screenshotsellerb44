// Mock exchange API for testnet
// In production, this would connect to real Binance/Bybit testnet APIs

// ORDER_TYPES: 'MARKET' | 'STOP_LOSS' | 'TAKE_PROFIT'

const MOCK_PORTFOLIO = [
  { symbol: 'BTC', name: 'Bitcoin', amount: 0.5, price: 67420.50 },
  { symbol: 'ETH', name: 'Ethereum', amount: 3.2, price: 3650.75 },
  { symbol: 'SOL', name: 'Solana', amount: 45, price: 142.30 },
  { symbol: 'DOGE', name: 'Dogecoin', amount: 10000, price: 0.125 },
  { symbol: 'PEPE', name: 'Pepe', amount: 50000000, price: 0.0000089 },
];

// Track mock entry prices so we can simulate PnL
let _cachedPortfolio = null;

export async function fetchPortfolio(exchange, apiKey, apiSecret) {
  await new Promise(resolve => setTimeout(resolve, 1000));

  if (!apiKey || !apiSecret) {
    throw new Error('API credentials required');
  }

  if (!_cachedPortfolio) {
    _cachedPortfolio = MOCK_PORTFOLIO.map(coin => ({
      ...coin,
      entryPrice: coin.price, // baseline entry
      price: coin.price * (0.95 + Math.random() * 0.1),
      change24h: (Math.random() * 20 - 10).toFixed(2),
    }));
  } else {
    // Simulate small price movements on each refresh
    _cachedPortfolio = _cachedPortfolio.map(coin => ({
      ...coin,
      price: coin.price * (0.97 + Math.random() * 0.06),
      change24h: (Math.random() * 20 - 10).toFixed(2),
    }));
  }

  return _cachedPortfolio;
}

/**
 * executeSell - supports three order types:
 *  - MARKET: immediate market sell at current price
 *  - STOP_LOSS: sell triggered when price drops below stopPrice
 *  - TAKE_PROFIT: sell triggered when price rises above targetPrice
 *
 * @param {string} exchange
 * @param {string} apiKey
 * @param {string} apiSecret
 * @param {Array}  holdings - current portfolio holdings
 * @param {number} percentage - % of each position to sell
 * @param {'MARKET'|'STOP_LOSS'|'TAKE_PROFIT'} orderType
 * @param {Object} [options] - { stopPrice?, targetPrice? } for SL/TP orders
 */
export async function executeSell(
  exchange,
  apiKey,
  apiSecret,
  holdings,
  percentage,
  orderType = 'MARKET',
  options = {}
) {
  await new Promise(resolve => setTimeout(resolve, 1500));

  if (!apiKey || !apiSecret) {
    throw new Error('API credentials required');
  }

  const orderLabels = {
    MARKET: 'Market Sell',
    STOP_LOSS: 'Stop-Loss Sell',
    TAKE_PROFIT: 'Take-Profit Sell',
  };

  const trades = holdings.map(coin => {
    const qty = coin.amount * percentage / 100;
    const total = qty * coin.price;

    const trade = {
      symbol: coin.symbol,
      side: 'SELL',
      orderType,
      quantity: qty.toFixed(8),
      executionPrice: coin.price,
      total: total.toFixed(2),
      status: 'FILLED',
    };

    if (orderType === 'STOP_LOSS' && options.stopPrice != null) {
      trade.stopPrice = options.stopPrice;
      trade.slippage = ((coin.price - options.stopPrice) / options.stopPrice * 100).toFixed(2);
    }

    if (orderType === 'TAKE_PROFIT' && options.targetPrice != null) {
      trade.targetPrice = options.targetPrice;
      trade.profit = ((coin.price - (options.targetPrice / (1 + options.targetPct / 100))) * qty).toFixed(2);
    }

    return trade;
  });

  const totalSold = trades.reduce((sum, t) => sum + parseFloat(t.total), 0);

  // Simulate price impact after sell (reset cached portfolio)
  _cachedPortfolio = null;

  return {
    success: true,
    orderType,
    label: orderLabels[orderType],
    trades,
    totalSold,
    percentage,
    message: `${orderLabels[orderType]}: sold ${percentage}% of portfolio`,
  };
}

/**
 * Check if SL/TP conditions are met given current holdings vs user settings.
 * Returns { triggered: bool, type: 'STOP_LOSS'|'TAKE_PROFIT'|null, pnlPct: number }
 */
export function checkAlertConditions(holdings, settings) {
  if (!holdings.length) return { triggered: false, type: null, pnlPct: 0 };

  const totalCurrentValue = holdings.reduce((s, c) => s + c.amount * c.price, 0);
  const totalEntryValue = holdings.reduce((s, c) => s + c.amount * (c.entryPrice || c.price), 0);

  const pnlPct = totalEntryValue > 0
    ? ((totalCurrentValue - totalEntryValue) / totalEntryValue) * 100
    : 0;

  const { stopLossEnabled, stopLossPct, takeProfitEnabled, takeProfitPct } = settings;

  if (stopLossEnabled && stopLossPct > 0 && pnlPct <= -stopLossPct) {
    return { triggered: true, type: 'STOP_LOSS', pnlPct };
  }

  if (takeProfitEnabled && takeProfitPct > 0 && pnlPct >= takeProfitPct) {
    return { triggered: true, type: 'TAKE_PROFIT', pnlPct };
  }

  return { triggered: false, type: null, pnlPct };
}

export async function testConnection(exchange, apiKey, apiSecret) {
  await new Promise(resolve => setTimeout(resolve, 800));

  if (!apiKey || !apiSecret) {
    return { success: false, message: 'Please enter API key and secret' };
  }

  if (apiKey.length < 10 || apiSecret.length < 10) {
    return { success: false, message: 'Invalid API credentials format' };
  }

  return { success: true, message: 'Connected to testnet!' };
}

export function getExchangeLinks() {
  return {
    binance: {
      testnet: 'https://testnet.binance.vision',
      apiDocs: 'https://binance-docs.github.io/apidocs/spot/en/#test-connectivity',
    },
    bybit: {
      testnet: 'https://testnet.bybit.com',
      apiDocs: 'https://bybit-exchange.github.io/docs/v5/intro',
    },
    kucoin: {
      testnet: 'https://sandbox.kucoin.com',
      apiDocs: 'https://docs.kucoin.com/',
    },
    bitget: {
      testnet: 'https://www.bitget.com/api-doc/common/intro',
      apiDocs: 'https://www.bitget.com/api-doc/common/intro',
    },
    mexc: {
      testnet: 'https://mexc.com',
      apiDocs: 'https://mexcdevelop.github.io/apidocs/spot_v3_en/',
    },
    gateio: {
      testnet: 'https://www.gate.io/myaccount/apiv4keys',
      apiDocs: 'https://www.gate.io/docs/developers/apiv4/',
    },
    lbank: {
      testnet: 'https://www.lbank.com',
      apiDocs: 'https://www.lbank.info/en-US/docs/index.html',
    },
    bingx: {
      testnet: 'https://bingx.com/en/account/api/',
      apiDocs: 'https://bingx-api.github.io/docs/',
    },
    blofin: {
      testnet: 'https://blofin.com',
      apiDocs: 'https://blofin.com/docs',
    },
    coinex: {
      testnet: 'https://www.coinex.com/userinfo/apisecurity',
      apiDocs: 'https://docs.coinex.com/',
    },
    htx: {
      testnet: 'https://www.htx.com',
      apiDocs: 'https://huobiapi.github.io/docs/spot/v1/en/',
    },
  };
}

export const EXCHANGES = [
  { value: 'binance', label: 'Binance', flag: '🟡' },
  { value: 'bybit',   label: 'Bybit',   flag: '🟠' },
  { value: 'kucoin',  label: 'KuCoin',  flag: '🟢' },
  { value: 'bitget',  label: 'Bitget',  flag: '🔵' },
  { value: 'mexc',    label: 'MEXC',    flag: '🔵' },
  { value: 'gateio',  label: 'Gate.io', flag: '⚫' },
  { value: 'lbank',   label: 'LBank',   flag: '🟣' },
  { value: 'bingx',   label: 'BingX',   flag: '🔵' },
  { value: 'blofin',  label: 'Blofin',  flag: '🟤' },
  { value: 'coinex',  label: 'CoinEx',  flag: '🔴' },
  { value: 'htx',     label: 'HTX',     flag: '🟡' },
];