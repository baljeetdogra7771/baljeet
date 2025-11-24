import React from 'react';
import { StockData, StockFundamentals } from '../types';
import { TradingViewWidget } from './TradingViewWidget';
import { MinusIcon } from '../utils/icons';

interface StockAnalysisModalProps {
  stock: StockData | null;
  onClose: () => void;
}

export const StockAnalysisModal: React.FC<StockAnalysisModalProps> = ({ stock, onClose }) => {
  if (!stock) return null;

  const f = stock.fundamentals || {};
  
  // Mapping of keys to readable labels
  const metricLabels: Record<string, string> = {
    marketCap: "Market Cap",
    currentPrice: "Current Price",
    highLow: "High / Low",
    stockPE: "Stock P/E",
    bookValue: "Book Value",
    dividendYield: "Dividend Yield",
    roce: "ROCE",
    roe: "ROE",
    faceValue: "Face Value",
    priceToBook: "Price to Book",
    eps: "EPS",
    promoterHolding: "Promoter Holding",
    debt: "Debt",
    profitGrowth: "Profit Growth",
    industryPE: "Industry PE",
    roe3Yr: "ROE 3Yr",
    pledgedPercentage: "Pledged %",
    profitVar3Yrs: "Profit Var 3Yrs",
    npAnn: "NP Ann",
    freeCashFlow3Yrs: "Free Cash Flow 3Y",
    salesGrowth3Years: "Sales Growth 3Y",
    returnOver3Years: "Return 3Yrs",
    opm: "OPM",
    pat: "PAT",
    pegRatio: "PEG Ratio",
    intrinsicValue: "Intrinsic Value",
    marketCapToSales: "M.Cap to Sales"
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 w-full max-w-7xl h-[90vh] rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-slate-700 bg-slate-900">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                {stock.symbol} 
                <span className="text-lg font-normal text-slate-400">Analysis</span>
            </h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-0 lg:flex">
            
            {/* Left/Top: Chart */}
            <div className="h-[400px] lg:h-full lg:w-2/3 border-b lg:border-b-0 lg:border-r border-slate-700 bg-slate-950">
               <TradingViewWidget symbol={stock.symbol} />
            </div>

            {/* Right/Bottom: Fundamentals */}
            <div className="lg:w-1/3 p-6 bg-slate-900 overflow-y-auto">
                <h3 className="text-lg font-semibold text-indigo-400 mb-4 sticky top-0 bg-slate-900 pb-2 border-b border-slate-800">Fundamentals</h3>
                
                <div className="grid grid-cols-2 gap-4">
                    {Object.entries(metricLabels).map(([key, label]) => {
                        const value = f[key as keyof StockFundamentals] || "N/A";
                        return (
                            <div key={key} className="flex flex-col">
                                <span className="text-xs text-slate-500 uppercase">{label}</span>
                                <span className={`text-sm font-medium ${value === "N/A" ? "text-slate-600" : "text-slate-200"}`}>
                                    {value}
                                </span>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-8 pt-6 border-t border-slate-800">
                    <h4 className="text-sm font-semibold text-slate-400 mb-2">Detailed News Context</h4>
                    <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-line">
                        {stock.quarterlyNews}
                    </p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
