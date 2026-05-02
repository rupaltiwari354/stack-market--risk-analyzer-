import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import SearchBar from '../components/SearchBar';
import PriceCard from '../components/PriceCard';
import NewsPanel from '../components/NewsPanel';
import type { Stock } from '../types';
import { api } from '../services/api';

export default function Dashboard() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stocks, setStocks] = useState<Stock[]>([]);

  useEffect(() => {
    api.stocks.marketOverview().then((data) => setStocks(data as Stock[])).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      {user && (
        <h1 className="text-2xl font-bold">
          {t('welcome_back')}, <span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">{user.full_name || user.username}</span>
        </h1>
      )}

      <SearchBar />

      <div>
        <h2 className="text-lg font-semibold mb-3">{t('market_overview')}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {stocks.map((stock) => (
            <PriceCard key={stock.symbol} stock={stock} onClick={() => navigate(`/stock/${stock.symbol}`)} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <NewsPanel limit={6} />
        <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
          <h3 className="font-semibold text-sm mb-3">{t('portfolio_summary')}</h3>
          {user ? (
            <div className="space-y-3">
              <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700/30' : 'bg-gray-50'}`}>
                <div className="text-xs text-gray-400 mb-1">{t('total_holdings')}</div>
                <div className="text-lg font-bold">
                  <button onClick={() => navigate('/portfolio')} className="text-blue-400 hover:underline text-sm">
                    {t('portfolio')} &rarr;
                  </button>
                </div>
              </div>
              <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700/30' : 'bg-gray-50'}`}>
                <div className="text-xs text-gray-400 mb-1">{t('price_alerts')}</div>
                <div>
                  <button onClick={() => navigate('/alerts')} className="text-blue-400 hover:underline text-sm">
                    {t('alerts')} &rarr;
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-400 text-sm mb-3">Login to track your portfolio</p>
              <button onClick={() => navigate('/login')} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition">
                {t('login')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
