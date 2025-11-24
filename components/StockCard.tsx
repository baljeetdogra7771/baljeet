import React from 'react';
import { StockData } from '../types';
import { TrendingUpIcon, TrendingDownIcon, MinusIcon } from '../utils/icons';

interface StockCardProps {
  data: StockData;
  onOpenDetails?: (data: StockData) => void;
}

export const StockCard: React.FC<StockCardProps> = ({ data, onOpenDetails }) => {
  const isPositive = data.sentiment.toLowerCase().includes('positive') || data.change.includes('+');
  const isNegative = data.sentiment.toLowerCase().includes('negative') || (data.change.includes('-') && !data.change.includes('+'));
  
  const finalIsPositive = isPositive && !isNegative;
  const finalIsNegative = isNegative && !isPositive;

  let Icon = MinusIcon;
  let colorClass = 'text-slate-400';
  let bgClass = 'bg-slate-800/50';
  let borderClass = 'border-slate-700';

  if (finalIsPositive) {
    Icon = TrendingUpIcon;
    colorClass = 'text-emerald-400';
    bgClass = 'bg-emerald-950/10';
    borderClass = 'border-emerald-900/50';
  } else if (finalIsNegative) {
    Icon = TrendingDownIcon;
    colorClass = 'text-rose-400';
    bgClass = 'bg-rose-950/10';
    borderClass = 'border-rose-900/50';
  }

  // Helper for safe detail display
  const f = data.fundamentals || {};

  return (
    <div className={`relative flex flex-col p-6 rounded-2xl border ${borderClass} ${bgClass} backdrop-blur-sm shadow-xl transition-all hover:shadow-2xl hover:scale-[1.01] duration-300`}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-white tracking-tight">{data.symbol}</h3>
          <p className="text-slate-400 text-sm font-mono mt-1">Current Price</p>
          <div className="text-2xl font-bold text-slate-100">{data.price}</div>
        </div>
        <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${colorClass} bg-slate-950/30 border border-white/5`}>
            <Icon className="w-4 h-4" />
            <span>{data.change}</span>
        </div>
      </div>

      <div className="mb-4">
        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Today's Driver</h4>
        <p className="text-slate-300 text-sm leading-relaxed line-clamp-2">
          {data.summary}
        </p>
      </div>

      {/* Mini Fundamentals Grid */}
      <div className="grid grid-cols-2 gap-2 mb-4 py-3 border-y border-white/5">
        <div>
            <span className="text-[10px] text-slate-500 uppercase">Mkt Cap</span>
            <div className="text-xs font-mono text-slate-300 truncate">{f.marketCap || 'N/A'}</div>
        </div>
        <div>
            <span className="text-[10px] text-slate-500 uppercase">P/E Ratio</span>
            <div className="text-xs font-mono text-slate-300 truncate">{f.stockPE || 'N/A'}</div>
        </div>
        <div>
            <span className="text-[10px] text-slate-500 uppercase">ROE</span>
            <div className="text-xs font-mono text-slate-300 truncate">{f.roe || 'N/A'}</div>
        </div>
        <div>
            <span className="text-[10px] text-slate-500 uppercase">High/Low</span>
            <div className="text-xs font-mono text-slate-300 truncate">{f.highLow || 'N/A'}</div>
        </div>
      </div>

      <div className="mt-auto flex gap-2">
        <button 
            onClick={() => onOpenDetails?.(data)}
            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>
            Charts & Fundamentals
        </button>
      </div>
    </div>
  );
};
