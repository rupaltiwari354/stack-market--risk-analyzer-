import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Sun, Moon, Globe } from 'lucide-react';
import i18n from '../i18n';

const languages = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Espa\u00f1ol' },
  { code: 'hi', name: '\u0939\u093f\u0928\u094d\u0926\u0940' },
  { code: 'fr', name: 'Fran\u00e7ais' },
];

export default function Settings() {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-400 mb-4">Please login to access settings</p>
        <button onClick={() => navigate('/login')} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{t('login')}</button>
      </div>
    );
  }

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    localStorage.setItem('language', lng);
    updateUser({ language: lng }).catch(() => {});
  };

  return (
    <div className="max-w-lg space-y-4">
      <h1 className="text-xl font-bold">{t('settings')}</h1>

      {/* Theme */}
      <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
        <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
          {theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
          {t('theme')}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={() => { if (theme !== 'dark') toggleTheme(); }}
            className={`flex-1 py-3 rounded-xl text-sm font-medium transition border
              ${theme === 'dark' ? 'bg-blue-600/20 border-blue-500 text-blue-400' : 'border-gray-200 text-gray-400'}`}
          >
            {t('dark')}
          </button>
          <button
            onClick={() => { if (theme !== 'light') toggleTheme(); }}
            className={`flex-1 py-3 rounded-xl text-sm font-medium transition border
              ${theme === 'light' ? 'bg-blue-600/20 border-blue-500 text-blue-600' : `${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'} text-gray-400`}`}
          >
            {t('light')}
          </button>
        </div>
      </div>

      {/* Language */}
      <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
        <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <Globe size={16} />
          {t('language')}
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => changeLanguage(lang.code)}
              className={`py-3 rounded-xl text-sm font-medium transition border
                ${i18n.language === lang.code
                  ? 'bg-blue-600/20 border-blue-500 text-blue-400'
                  : theme === 'dark' ? 'border-gray-700 text-gray-400 hover:border-gray-600' : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}
            >
              {lang.name}
            </button>
          ))}
        </div>
      </div>

      {/* User Info */}
      <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
        <h2 className="font-semibold text-sm mb-3">Account</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">{t('username')}</span>
            <span className="font-medium">{user.username}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">{t('email')}</span>
            <span className="font-medium">{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Member since</span>
            <span className="font-medium">{new Date(user.created_at).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
