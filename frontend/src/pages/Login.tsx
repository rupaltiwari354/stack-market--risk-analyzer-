import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ username: '', email: '', password: '', full_name: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await register(form.username, form.email, form.password, form.full_name || undefined);
      } else {
        await login(form.username, form.password);
      }
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <div className={`w-full max-w-sm p-6 rounded-2xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
        <h1 className="text-xl font-bold text-center mb-1">
          <span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">StockPulse</span>
        </h1>
        <p className="text-center text-sm text-gray-400 mb-6">{isRegister ? t('register') : t('login')}</p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            placeholder={t('username')}
            required
            className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition
              ${theme === 'dark' ? 'bg-gray-700/50 border-gray-600 focus:border-blue-500' : 'bg-gray-50 border-gray-200 focus:border-blue-400'}`}
          />
          {isRegister && (
            <>
              <input
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder={t('email')}
                type="email"
                required
                className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition
                  ${theme === 'dark' ? 'bg-gray-700/50 border-gray-600 focus:border-blue-500' : 'bg-gray-50 border-gray-200 focus:border-blue-400'}`}
              />
              <input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder={t('full_name')}
                className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition
                  ${theme === 'dark' ? 'bg-gray-700/50 border-gray-600 focus:border-blue-500' : 'bg-gray-50 border-gray-200 focus:border-blue-400'}`}
              />
            </>
          )}
          <input
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder={t('password')}
            type="password"
            required
            className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition
              ${theme === 'dark' ? 'bg-gray-700/50 border-gray-600 focus:border-blue-500' : 'bg-gray-50 border-gray-200 focus:border-blue-400'}`}
          />
          <button type="submit" className="w-full py-2.5 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition">
            {isRegister ? t('register') : t('login')}
          </button>
        </form>

        <button
          onClick={() => { setIsRegister(!isRegister); setError(''); }}
          className="w-full text-center text-sm text-blue-400 hover:underline mt-4"
        >
          {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
        </button>
      </div>
    </div>
  );
}
