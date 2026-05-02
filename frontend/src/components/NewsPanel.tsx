import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { Newspaper, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { NewsItem } from '../types';
import { api } from '../services/api';

interface Props {
  symbol?: string;
  limit?: number;
}

export default function NewsPanel({ symbol, limit = 10 }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [news, setNews] = useState<NewsItem[]>([]);

  useEffect(() => {
    api.news.list(symbol).then((data) => setNews((data as NewsItem[]).slice(0, limit))).catch(() => {});
  }, [symbol, limit]);

  const sentimentIcon = (s: string) => {
    if (s === 'positive') return <TrendingUp size={14} className="text-green-400" />;
    if (s === 'negative') return <TrendingDown size={14} className="text-red-400" />;
    return <Minus size={14} className="text-gray-400" />;
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center gap-2 mb-3">
        <Newspaper size={16} className="text-blue-400" />
        <h3 className="font-semibold text-sm">{t('latest_news')}</h3>
      </div>
      <div className="space-y-2">
        {news.map((item) => (
          <div
            key={item.id}
            className={`p-3 rounded-lg transition cursor-pointer
              ${theme === 'dark' ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium leading-tight line-clamp-2">{item.title}</h4>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-xs text-gray-400">{item.source}</span>
                  <span className="text-xs text-gray-500">|</span>
                  <span className="text-xs text-gray-400">{timeAgo(item.published_at)}</span>
                  {item.symbol && (
                    <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400">
                      {item.symbol}
                    </span>
                  )}
                </div>
              </div>
              <div className="shrink-0">{sentimentIcon(item.sentiment)}</div>
            </div>
          </div>
        ))}
        {news.length === 0 && (
          <div className="text-center text-sm text-gray-400 py-6">{t('no_data')}</div>
        )}
      </div>
    </div>
  );
}
