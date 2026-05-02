import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Download } from 'lucide-react';
import type { PortfolioItem, Stock } from '../types';
import { api } from '../services/api';

export default function Portfolio() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [prices, setPrices] = useState<Record<string, Stock>>({});
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ symbol: '', shares: '', buy_price: '' });

  useEffect(() => {
    if (!user) return;
    api.portfolio.list().then((data) => {
      const list = data as PortfolioItem[];
      setItems(list);
      list.forEach((item) => {
        api.stocks.quote(item.symbol).then((q) => {
          setPrices((prev) => ({ ...prev, [item.symbol]: q as Stock }));
        }).catch(() => {});
      });
    }).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400 mb-4">Please login to view your portfolio</p>
        <button onClick={() => navigate('/login')} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{t('login')}</button>
      </div>
    );
  }

  const addItem = async () => {
    if (!form.symbol || !form.shares || !form.buy_price) return;
    await api.portfolio.add({
      symbol: form.symbol.toUpperCase(),
      shares: parseFloat(form.shares),
      buy_price: parseFloat(form.buy_price),
    });
    setForm({ symbol: '', shares: '', buy_price: '' });
    setShowAdd(false);
    const data = await api.portfolio.list() as PortfolioItem[];
    setItems(data);
  };

  const removeItem = async (id: number) => {
    await api.portfolio.remove(id);
    setItems(items.filter((i) => i.id !== id));
  };

  const exportReport = async (format: 'csv' | 'json') => {
    const res = await api.reports.export(format);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio_report.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalInvested = items.reduce((sum, i) => sum + i.shares * i.buy_price, 0);
  const totalCurrent = items.reduce((sum, i) => {
    const p = prices[i.symbol];
    return sum + (p ? i.shares * p.price : i.shares * i.buy_price);
  }, 0);
  const totalPL = totalCurrent - totalInvested;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-xl font-bold">{t('portfolio')}</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportReport('csv')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition
              ${theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
          >
            <Download size={14} /> CSV
          </button>
          <button
            onClick={() => exportReport('json')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition
              ${theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
          >
            <Download size={14} /> JSON
          </button>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition"
          >
            <Plus size={14} /> {t('add_to_portfolio')}
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="text-xs text-gray-400">{t('total_invested')}</div>
          <div className="text-xl font-bold mt-1">${totalInvested.toFixed(2)}</div>
        </div>
        <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="text-xs text-gray-400">{t('current_value')}</div>
          <div className="text-xl font-bold mt-1">${totalCurrent.toFixed(2)}</div>
        </div>
        <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="text-xs text-gray-400">{t('profit_loss')}</div>
          <div className={`text-xl font-bold mt-1 ${totalPL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            {totalPL >= 0 ? '+' : ''}${totalPL.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Add Form */}
      {showAdd && (
        <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input
              value={form.symbol}
              onChange={(e) => setForm({ ...form, symbol: e.target.value })}
              placeholder={t('symbol')}
              className={`px-3 py-2 rounded-lg border text-sm outline-none
                ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}
            />
            <input
              value={form.shares}
              onChange={(e) => setForm({ ...form, shares: e.target.value })}
              placeholder={t('shares')}
              type="number"
              className={`px-3 py-2 rounded-lg border text-sm outline-none
                ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}
            />
            <input
              value={form.buy_price}
              onChange={(e) => setForm({ ...form, buy_price: e.target.value })}
              placeholder={t('buy_price')}
              type="number"
              className={`px-3 py-2 rounded-lg border text-sm outline-none
                ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}
            />
            <button onClick={addItem} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
              {t('save')}
            </button>
          </div>
        </div>
      )}

      {/* Holdings Table */}
      <div className={`rounded-xl border overflow-hidden ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className={theme === 'dark' ? 'bg-gray-800' : 'bg-gray-50'}>
              <tr>
                {[t('symbol'), t('shares'), t('buy_price'), t('current_value'), t('profit_loss'), t('actions')].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${theme === 'dark' ? 'divide-gray-700' : 'divide-gray-100'}`}>
              {items.map((item) => {
                const currentPrice = prices[item.symbol]?.price || item.buy_price;
                const pl = (currentPrice - item.buy_price) * item.shares;
                return (
                  <tr key={item.id} className={`${theme === 'dark' ? 'hover:bg-gray-800/50' : 'hover:bg-gray-50'} transition`}>
                    <td className="px-4 py-3">
                      <button onClick={() => navigate(`/stock/${item.symbol}`)} className="font-semibold text-blue-400 hover:underline">
                        {item.symbol}
                      </button>
                    </td>
                    <td className="px-4 py-3">{item.shares}</td>
                    <td className="px-4 py-3">${item.buy_price.toFixed(2)}</td>
                    <td className="px-4 py-3">${(currentPrice * item.shares).toFixed(2)}</td>
                    <td className={`px-4 py-3 font-medium ${pl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {pl >= 0 ? '+' : ''}${pl.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-300 transition">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-400">{t('no_data')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
