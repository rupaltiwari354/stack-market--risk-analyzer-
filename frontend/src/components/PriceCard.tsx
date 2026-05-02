import { useTheme } from '../context/ThemeContext';
import { TrendingUp, TrendingDown } from 'lucide-react';
import type { Stock } from '../types';

interface Props {
  stock: Stock;
  onClick?: () => void;
}

export default function PriceCard({ stock, onClick }: Props) {
  const { theme } = useTheme();
  const isUp = stock.change >= 0;

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-xl border cursor-pointer transition-all hover:scale-[1.02] hover:shadow-lg
        ${theme === 'dark'
          ? 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
          : 'bg-white border-gray-200 hover:border-gray-300'
        }`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="font-bold text-sm">{stock.symbol}</span>
        <span className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full
          ${isUp ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
          {isUp ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {stock.change_percent.toFixed(2)}%
        </span>
      </div>
      <div className="text-xl font-bold">${stock.price.toFixed(2)}</div>
      <div className="text-xs text-gray-400 mt-1 truncate">{stock.name}</div>
    </div>
  );
}
