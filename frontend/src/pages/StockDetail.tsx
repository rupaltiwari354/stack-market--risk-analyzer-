import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import PriceChart from '../components/PriceChart';
import RiskMeter from '../components/RiskMeter';
import RecommendationCard from '../components/RecommendationCard';
import IndicatorsPanel from '../components/IndicatorsPanel';
import NewsPanel from '../components/NewsPanel';
import type { StockQuote, Indicators, Recommendation } from '../types';
import { api } from '../services/api';

export default function StockDetail() {
  const { symbol } = useParams<{ symbol: string }>();
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [quote, setQuote] = useState<StockQuote | null>(null);
  const [indicators, setIndicators] = useState<Indicators | null>(null);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [tab, setTab] = useState<'chart' | 'indicators' | 'news'>('chart');

  useEffect(() => {
    if (!symbol) return;
    api.stocks.quote(symbol).then((data) => setQuote(data as StockQuote)).catch(() => {});
    api.stocks.indicators(symbol).then((data) => setIndicators((data as { indicators: Indicators }).indicators)).catch(() => {});
    api.stocks.recommendation(symbol).then((data) => setRecommendation((data as { recommendation: Recommendation }).recommendation)).catch(() => {});
  }, [symbol]);

  if (!quote || !symbol) return <div className="text-center py-12 text-gray-400">{t('loading')}</div>;

  const isUp = quote.change >= 0;
  const stats = [
    { label: t('open'), value: `$${quote.open}` },
    { label: t('high'), value: `$${quote.high}` },
    { label: t('low'), value: `$${quote.low}` },
    { label: t('volume'), value: quote.volume.toLocaleString() },
    { label: t('market_cap'), value: quote.market_cap },
    { label: t('pe_ratio'), value: quote.pe_ratio },
    { label: t('dividend_yield'), value: `${quote.dividend_yield}%` },
    { label: t('week_52_high'), value: `$${quote.week_52_high}` },
    { label: t('week_52_low'), value: `$${quote.week_52_low}` },
  ];

  return (
    <div className="space-y-4">
      <div className={`p-5 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{quote.symbol}</h1>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${theme === 'dark' ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
                {quote.sector}
              </span>
            </div>
            <p className="text-sm text-gray-400 mt-0.5">{quote.name}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">${quote.price.toFixed(2)}</div>
            <div className={`flex items-center justify-end gap-2 text-sm ${isUp ? 'text-green-400' : 'text-red-400'}`}>
              <span>{isUp ? '+' : ''}{quote.change.toFixed(2)}</span>
              <span>({isUp ? '+' : ''}{quote.change_percent.toFixed(2)}%)</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2 mt-4">
          {stats.map(({ label, value }) => (
            <div key={label} className={`p-2 rounded-lg text-center ${theme === 'dark' ? 'bg-gray-700/30' : 'bg-gray-50'}`}>
              <div className="text-xs text-gray-400">{label}</div>
              <div className="text-sm font-semibold mt-0.5">{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className={`flex gap-1 p-1 rounded-lg w-fit ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'}`}>
        {(['chart', 'indicators', 'news'] as const).map((t_) => (
          <button
            key={t_}
            onClick={() => setTab(t_)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition
              ${tab === t_
                ? 'bg-blue-600 text-white'
                : theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900'
              }`}
          >
            {t_ === 'chart' ? t('price_chart') : t_ === 'indicators' ? t('technical_indicators') : t('news')}
          </button>
        ))}
      </div>

      {tab === 'chart' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <PriceChart symbol={symbol} />
          </div>
          <div className="space-y-4">
            {recommendation && <RecommendationCard recommendation={recommendation} />}
            {recommendation && <RiskMeter score={recommendation.risk_score} />}
          </div>
        </div>
      )}

      {tab === 'indicators' && indicators && <IndicatorsPanel indicators={indicators} />}
      {tab === 'news' && <NewsPanel symbol={symbol} />}
    </div>
  );
}
