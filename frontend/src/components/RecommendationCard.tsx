import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import { ThumbsUp, Minus, ThumbsDown } from 'lucide-react';
import type { Recommendation } from '../types';

interface Props {
  recommendation: Recommendation;
}

export default function RecommendationCard({ recommendation }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const config = {
    BUY: { icon: ThumbsUp, color: '#22c55e', bg: 'bg-green-500/10', text: t('buy') },
    HOLD: { icon: Minus, color: '#f59e0b', bg: 'bg-amber-500/10', text: t('hold') },
    SELL: { icon: ThumbsDown, color: '#ef4444', bg: 'bg-red-500/10', text: t('sell') },
  }[recommendation.action];

  const Icon = config.icon;

  return (
    <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
      <h3 className="font-semibold text-sm mb-3">{t('recommendation')}</h3>

      <div className="flex items-center gap-3 mb-4">
        <div className={`p-3 rounded-xl ${config.bg}`}>
          <Icon size={28} style={{ color: config.color }} />
        </div>
        <div>
          <div className="text-2xl font-bold" style={{ color: config.color }}>{config.text}</div>
          <div className="text-xs text-gray-400">{t('confidence')}: {recommendation.confidence}%</div>
        </div>
      </div>

      <div className="mb-3">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-gray-400">{t('confidence')}</span>
          <span className="font-medium">{recommendation.confidence}%</span>
        </div>
        <div className={`h-2 rounded-full ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'}`}>
          <div
            className="h-full rounded-full transition-all duration-1000"
            style={{ width: `${recommendation.confidence}%`, backgroundColor: config.color }}
          />
        </div>
      </div>

      <div>
        <h4 className="text-xs font-medium text-gray-400 mb-2">{t('reasons')}</h4>
        <ul className="space-y-1.5">
          {recommendation.reasons.map((reason, i) => (
            <li key={i} className="flex items-start gap-2 text-xs">
              <span className="mt-1 w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: config.color }} />
              <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>{reason}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
