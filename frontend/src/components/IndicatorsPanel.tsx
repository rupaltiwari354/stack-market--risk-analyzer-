import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import type { Indicators } from '../types';

interface Props {
  indicators: Indicators;
}

export default function IndicatorsPanel({ indicators }: Props) {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const cardClass = `p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-700/30' : 'bg-gray-50'}`;
  const labelClass = 'text-xs text-gray-400';
  const valueClass = 'text-sm font-semibold mt-0.5';

  const getRsiColor = (rsi: number) => {
    if (rsi > 70) return 'text-red-400';
    if (rsi < 30) return 'text-green-400';
    return 'text-amber-400';
  };

  return (
    <div className={`p-4 rounded-xl border ${theme === 'dark' ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}>
      <h3 className="font-semibold text-sm mb-3">{t('technical_indicators')}</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        <div className={cardClass}>
          <div className={labelClass}>{t('sma')} 20</div>
          <div className={valueClass}>{indicators.sma_20 ? `$${indicators.sma_20}` : 'N/A'}</div>
        </div>
        <div className={cardClass}>
          <div className={labelClass}>{t('sma')} 50</div>
          <div className={valueClass}>{indicators.sma_50 ? `$${indicators.sma_50}` : 'N/A'}</div>
        </div>
        <div className={cardClass}>
          <div className={labelClass}>{t('sma')} 200</div>
          <div className={valueClass}>{indicators.sma_200 ? `$${indicators.sma_200}` : 'N/A'}</div>
        </div>
        <div className={cardClass}>
          <div className={labelClass}>{t('rsi')} (14)</div>
          <div className={`${valueClass} ${getRsiColor(indicators.rsi)}`}>
            {indicators.rsi}
            <span className="text-xs ml-1 text-gray-400">
              {indicators.rsi > 70 ? '(Overbought)' : indicators.rsi < 30 ? '(Oversold)' : '(Neutral)'}
            </span>
          </div>
        </div>
        <div className={cardClass}>
          <div className={labelClass}>{t('macd')}</div>
          <div className={valueClass}>
            <span className={indicators.macd.histogram > 0 ? 'text-green-400' : 'text-red-400'}>
              {indicators.macd.line}
            </span>
          </div>
          <div className="text-xs text-gray-400 mt-0.5">
            {t('signal')}: {indicators.macd.signal} | {t('histogram')}: {indicators.macd.histogram}
          </div>
        </div>
        <div className={cardClass}>
          <div className={labelClass}>{t('bollinger')}</div>
          <div className="text-xs mt-1 space-y-0.5">
            <div>{t('upper')}: <span className="font-medium">${indicators.bollinger_bands.upper ?? 'N/A'}</span></div>
            <div>{t('middle')}: <span className="font-medium">${indicators.bollinger_bands.middle ?? 'N/A'}</span></div>
            <div>{t('lower')}: <span className="font-medium">${indicators.bollinger_bands.lower ?? 'N/A'}</span></div>
          </div>
        </div>
        <div className={cardClass}>
          <div className={labelClass}>{t('stochastic')}</div>
          <div className={valueClass}>
            K: {indicators.stochastic.k ?? 'N/A'} / D: {indicators.stochastic.d ?? 'N/A'}
          </div>
        </div>
        <div className={cardClass}>
          <div className={labelClass}>{t('atr')}</div>
          <div className={valueClass}>{indicators.atr}</div>
        </div>
      </div>
    </div>
  );
}
