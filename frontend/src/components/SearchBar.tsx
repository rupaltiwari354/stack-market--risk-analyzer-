import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { Search, TrendingUp, TrendingDown } from 'lucide-react';
import Fuse from 'fuse.js';
import type { Stock } from '../types';
import { api } from '../services/api';

export default function SearchBar() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Stock[]>([]);
  const [allStocks, setAllStocks] = useState<Stock[]>([]);
  const [showResults, setShowResults] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.stocks.search('').then((data) => setAllStocks(data as Stock[])).catch(() => {});
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setShowResults(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const fuse = new Fuse(allStocks, {
      keys: ['symbol', 'name', 'sector'],
      threshold: 0.4,
      includeScore: true,
    });
    const fuzzyResults = fuse.search(query).map((r) => r.item);
    setResults(fuzzyResults.slice(0, 8));
  }, [query, allStocks]);

  return (
    <div ref={ref} className="relative w-full max-w-xl">
      <div className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all
        ${theme === 'dark'
          ? 'bg-gray-800/50 border-gray-700 focus-within:border-blue-500 focus-within:bg-gray-800'
          : 'bg-gray-50 border-gray-200 focus-within:border-blue-400 focus-within:bg-white'
        }`}
      >
        <Search size={18} className="text-gray-400 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setShowResults(true); }}
          onFocus={() => setShowResults(true)}
          placeholder={t('search_stocks')}
          className="flex-1 bg-transparent outline-none text-sm"
        />
      </div>

      {showResults && results.length > 0 && (
        <div className={`absolute top-full left-0 right-0 mt-2 rounded-xl border shadow-2xl overflow-hidden z-50
          ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}
        >
          {results.map((stock) => (
            <button
              key={stock.symbol}
              onClick={() => { navigate(`/stock/${stock.symbol}`); setShowResults(false); setQuery(''); }}
              className={`flex items-center justify-between w-full px-4 py-3 text-left transition
                ${theme === 'dark' ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'}`}
            >
              <div>
                <span className="font-semibold text-sm">{stock.symbol}</span>
                <span className="ml-2 text-xs text-gray-400">{stock.name}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm">
                <span className="font-medium">${stock.price.toFixed(2)}</span>
                <span className={`flex items-center gap-0.5 text-xs ${stock.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {stock.change >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {stock.change_percent.toFixed(2)}%
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
