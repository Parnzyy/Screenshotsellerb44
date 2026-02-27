import { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { generateChartHistory } from './useTradeHistory';

const PERIODS = [
  { label: '7D', days: 7 },
  { label: '14D', days: 14 },
  { label: '30D', days: 30 },
];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  return (
    <div className="bg-[#1a1a2e] border border-white/10 rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-gray-400">{payload[0].payload.date}</p>
      <p className="text-white font-bold">${val.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
    </div>
  );
};

export default function PortfolioChart({ totalValue }) {
  const [period, setPeriod] = useState(1); // index into PERIODS

  const data = useMemo(() => generateChartHistory(PERIODS[period].days, totalValue), [period, totalValue]);

  const startVal = data[0]?.value || totalValue;
  const endVal = data[data.length - 1]?.value || totalValue;
  const change = endVal - startVal;
  const changePct = startVal > 0 ? (change / startVal) * 100 : 0;
  const isUp = change >= 0;

  return (
    <div className="bg-gradient-to-br from-[#1a1a2e] to-[#16213e] rounded-2xl p-5 border border-white/5 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-gray-400 text-xs mb-1">Performance</p>
          <div className="flex items-baseline gap-2">
            <span className={`text-sm font-bold ${isUp ? 'text-[#39FF14]' : 'text-red-400'}`}>
              {isUp ? '+' : ''}{change.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className={`text-xs ${isUp ? 'text-[#39FF14]/70' : 'text-red-400/70'}`}>
              ({isUp ? '+' : ''}{changePct.toFixed(2)}%)
            </span>
          </div>
        </div>
        <div className="flex gap-1">
          {PERIODS.map((p, i) => (
            <button
              key={p.label}
              onClick={() => setPeriod(i)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                period === i
                  ? 'bg-[#39FF14]/20 text-[#39FF14] border border-[#39FF14]/30'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-36">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="portfolioGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isUp ? '#39FF14' : '#ef4444'} stopOpacity={0.25} />
                <stop offset="95%" stopColor={isUp ? '#39FF14' : '#ef4444'} stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tick={{ fill: '#6b7280', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis hide domain={['auto', 'auto']} />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="value"
              stroke={isUp ? '#39FF14' : '#ef4444'}
              strokeWidth={2}
              fill="url(#portfolioGrad)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}