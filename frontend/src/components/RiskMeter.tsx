import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';

interface Props {
  score: number;
}

export default function RiskMeter({ score }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const percentage = (score / 10) * 100;
  const getColor = () => {
    if (score <= 3) return { color: '#22c55e', label: t('low_risk') };
    if (score <= 6) return { color: '#f59e0b', label: t('medium_risk') };
    return { color: '#ef4444', label: t('high_risk') };
  };

  const { color, label } = getColor();
  const rotation = -90 + (percentage / 100) * 180;

  return (
    <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
      <h3 className="font-semibold text-sm mb-3">{t('risk_meter')}</h3>
      <div className="flex flex-col items-center">
        <div className="relative w-40 h-20 overflow-hidden">
          <svg viewBox="0 0 200 100" className="w-full h-full">
            <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke={theme === 'dark' ? '#374151' : '#e5e7eb'} strokeWidth="16" strokeLinecap="round" />
            <path
              d="M 20 100 A 80 80 0 0 1 180 100"
              fill="none"
              stroke={color}
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={`${percentage * 2.51} 251`}
              className="transition-all duration-1000"
            />
            <g transform={`rotate(${rotation}, 100, 100)`}>
              <line x1="100" y1="100" x2="100" y2="30" stroke={theme === 'dark' ? '#fff' : '#111'} strokeWidth="2" />
              <circle cx="100" cy="100" r="5" fill={color} />
            </g>
          </svg>
        </div>
        <div className="mt-2 text-center">
          <span className="text-2xl font-bold" style={{ color }}>{score}</span>
          <span className="text-gray-400 text-sm">/10</span>
        </div>
        <span className="text-xs font-medium mt-1 px-3 py-1 rounded-full" style={{ backgroundColor: `${color}20`, color }}>
          {label}
        </span>
      </div>
    </div>
  );
}
