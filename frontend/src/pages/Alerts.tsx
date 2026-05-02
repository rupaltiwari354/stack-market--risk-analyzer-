import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, Bell, BellOff } from 'lucide-react';
import type { Alert } from '../types';
import { api } from '../services/api';

export default function Alerts() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ symbol: '', target_price: '', condition: 'above' });

  useEffect(() => {
    if (!user) return;
    api.alerts.list().then((data) => setAlerts(data as Alert[])).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400 mb-4">Please login to manage alerts</p>
        <button onClick={() => navigate('/login')} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{t('login')}</button>
      </div>
    );
  }

  const createAlert = async () => {
    if (!form.symbol || !form.target_price) return;
    await api.alerts.create({
      symbol: form.symbol.toUpperCase(),
      target_price: parseFloat(form.target_price),
      condition: form.condition,
    });
    setForm({ symbol: '', target_price: '', condition: 'above' });
    setShowAdd(false);
    const data = await api.alerts.list() as Alert[];
    setAlerts(data);
  };

  const deleteAlert = async (id: number) => {
    await api.alerts.delete(id);
    setAlerts(alerts.filter((a) => a.id !== id));
  };

  const toggleAlert = async (id: number) => {
    await api.alerts.toggle(id);
    setAlerts(alerts.map((a) => a.id === id ? { ...a, is_active: !a.is_active } : a));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">{t('price_alerts')}</h1>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700"
        >
          <Plus size={14} /> {t('create_alert')}
        </button>
      </div>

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
              value={form.target_price}
              onChange={(e) => setForm({ ...form, target_price: e.target.value })}
              placeholder={t('target_price')}
              type="number"
              className={`px-3 py-2 rounded-lg border text-sm outline-none
                ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}
            />
            <select
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
              className={`px-3 py-2 rounded-lg border text-sm outline-none
                ${theme === 'dark' ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'}`}
            >
              <option value="above">{t('above')}</option>
              <option value="below">{t('below')}</option>
            </select>
            <button onClick={createAlert} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700">
              {t('save')}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {alerts.map((alert) => (
          <div
            key={alert.id}
            className={`flex items-center justify-between p-4 rounded-xl border transition
              ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}
              ${!alert.is_active ? 'opacity-50' : ''}`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${alert.is_active ? 'bg-blue-500/10' : theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'}`}>
                {alert.is_active ? <Bell size={18} className="text-blue-400" /> : <BellOff size={18} className="text-gray-400" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{alert.symbol}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                    ${alert.condition === 'above' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {t(alert.condition)} ${alert.target_price}
                  </span>
                </div>
                <div className="text-xs text-gray-400 mt-0.5">
                  Created {new Date(alert.created_at).toLocaleDateString()}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggleAlert(alert.id)} className="p-2 rounded-lg hover:bg-gray-700/50 transition">
                {alert.is_active ? <BellOff size={16} className="text-gray-400" /> : <Bell size={16} className="text-blue-400" />}
              </button>
              <button onClick={() => deleteAlert(alert.id)} className="p-2 rounded-lg hover:bg-red-900/20 transition">
                <Trash2 size={16} className="text-red-400" />
              </button>
            </div>
          </div>
        ))}
        {alerts.length === 0 && (
          <div className={`text-center py-12 rounded-xl border ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
            <Bell size={32} className="mx-auto text-gray-500 mb-3" />
            <p className="text-gray-400 text-sm">No alerts yet. Create one to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
