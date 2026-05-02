import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from 'recharts';
import type { PricePoint } from '../types';
import { api } from '../services/api';

interface Props {
  symbol: string;
}

const periods = ['1w', '1m', '3m', '6m', '1y', '5y'] as const;

export default function PriceChart({ symbol }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [period, setPeriod] = useState<string>('1y');
  const [data, setData] = useState<PricePoint[]>([]);
  const [chartType, setChartType] = useState<'area' | 'bar'>('area');

  useEffect(() => {
    api.stocks.history(symbol, period)
      .then((res) => setData((res as { data: PricePoint[] }).data))
      .catch(() => {});
  }, [symbol, period]);

  const isUp = data.length >= 2 && data[data.length - 1].close >= data[0].close;
  const color = isUp ? '#22c55e' : '#ef4444';

  return (
    <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-sm">{t('price_chart')}</h3>
          <div className={`flex rounded-lg overflow-hidden border text-xs ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
            <button
              onClick={() => setChartType('area')}
              className={`px-2 py-1 ${chartType === 'area' ? 'bg-blue-600 text-white' : ''}`}
            >Area</button>
            <button
              onClick={() => setChartType('bar')}
              className={`px-2 py-1 ${chartType === 'bar' ? 'bg-blue-600 text-white' : ''}`}
            >Bar</button>
          </div>
        </div>
        <div className="flex gap-1">
          {periods.map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition
                ${period === p
                  ? 'bg-blue-600 text-white'
                  : theme === 'dark' ? 'text-gray-400 hover:bg-gray-700' : 'text-gray-500 hover:bg-gray-100'
                }`}
            >
              {t(p)}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 md:h-80">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === 'area' ? (
            <AreaChart data={data}>
              <defs>
                <linearGradient id={`gradient-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
              <XAxis
                dataKey="date"
                tickFormatter={(v) => { const d = new Date(v); return `${d.getMonth()+1}/${d.getDate()}`; }}
                stroke={theme === 'dark' ? '#6b7280' : '#9ca3af'}
                tick={{ fontSize: 11 }}
                interval="preserveStartEnd"
              />
              <YAxis
                stroke={theme === 'dark' ? '#6b7280' : '#9ca3af'}
                tick={{ fontSize: 11 }}
                domain={['auto', 'auto']}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#1f2937' : '#fff',
                  border: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                formatter={(value) => [`$${Number(value).toFixed(2)}`, 'Price']}
              />
              <Area
                type="monotone"
                dataKey="close"
                stroke={color}
                strokeWidth={2}
                fill={`url(#gradient-${symbol})`}
              />
            </AreaChart>
          ) : (
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} />
              <XAxis
                dataKey="date"
                tickFormatter={(v) => { const d = new Date(v); return `${d.getMonth()+1}/${d.getDate()}`; }}
                stroke={theme === 'dark' ? '#6b7280' : '#9ca3af'}
                tick={{ fontSize: 11 }}
                interval="preserveStartEnd"
              />
              <YAxis stroke={theme === 'dark' ? '#6b7280' : '#9ca3af'} tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme === 'dark' ? '#1f2937' : '#fff',
                  border: `1px solid ${theme === 'dark' ? '#374151' : '#e5e7eb'}`,
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="volume" fill={color} opacity={0.7} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
