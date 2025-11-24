import React, { useState, useRef } from 'react';
import { SearchIcon, SparklesIcon } from '../utils/icons';

interface WatchlistInputProps {
  onAnalyze: (tickers: string[]) => void;
  isLoading: boolean;
}

const SUGGESTIONS = [
  { label: 'Tech Giants', tickers: 'AAPL, GOOGL, MSFT, NVDA' },
  { label: 'Indian Market', tickers: 'RELIANCE.NS, TCS.NS, INFY.NS, HDFCBANK.NS' },
  { label: 'Crypto', tickers: 'BTC-USD, ETH-USD, SOL-USD' },
];

export const WatchlistInput: React.FC<WatchlistInputProps> = ({ onAnalyze, isLoading }) => {
  const [input, setInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    // Split by comma, newline, or space, filter empty
    const tickers = input.split(/[\n,]+/).map(t => t.trim()).filter(Boolean);
    onAnalyze(tickers);
  };

  const handleSuggestion = (tickers: string) => {
    setInput(tickers);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      // Basic parsing for CSV or TXT files from TradingView/Zerodha
      // 1. Try to split by lines
      const lines = text.split(/\r?\n/);
      const extractedTickers: string[] = [];

      lines.forEach(line => {
        // Skip empty lines
        if (!line.trim()) return;
        
        // Strategy: Look for standard ticker formats
        // TradingView export often looks like "NASDAQ:AAPL" or just "AAPL" in a CSV column.
        
        // Remove common CSV artifacts like quotes
        const cleanLine = line.replace(/['"]+/g, '');
        
        // If it's a CSV, usually the first column is the ticker
        const parts = cleanLine.split(',');
        let potentialTicker = parts[0].trim();

        // If it contains a colon (Exchange:Ticker), take the part after the colon or keep it as is
        // Gemini handles "NASDAQ:AAPL" fine, but "AAPL" is safer if exchange is obscure.
        // Let's keep it clean.
        if (potentialTicker.includes(':')) {
           potentialTicker = potentialTicker.split(':')[1];
        }

        // Basic validation: 1-6 chars, mostly letters (crypto has -, Indian stocks have .NS)
        if (/^[A-Z0-9.-]{1,12}$/.test(potentialTicker)) {
            extractedTickers.push(potentialTicker);
        }
      });

      if (extractedTickers.length > 0) {
        // Join with commas and add to existing input or replace
        const uniqueTickers = Array.from(new Set(extractedTickers)).join(', ');
        setInput(uniqueTickers);
      } else {
        alert("Could not find valid tickers in the file. Please paste them manually.");
      }
    };
    reader.readAsText(file);
    
    // Reset input so same file can be selected again
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="w-full max-w-3xl mx-auto mb-12">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl">
        <div className="flex justify-between items-center mb-4">
             <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <SparklesIcon className="w-5 h-5 text-indigo-400" />
                <span>Load Watchlist</span>
            </h2>
            <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1 transition-colors"
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                Import from TradingView/Zerodha
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept=".csv,.txt" 
                className="hidden" 
            />
        </div>
       
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste symbols (e.g. AAPL, TSLA) or import a file..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all resize-none h-32 font-mono text-sm"
            />
            <div className="absolute bottom-3 right-3 text-xs text-slate-600">
                {input.length > 0 ? `${input.split(/[\n,]+/).filter(t => t.trim()).length} symbols` : ''}
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex flex-wrap gap-2">
                <span className="text-xs text-slate-500 py-1.5">Quick Load:</span>
                {SUGGESTIONS.map((s) => (
                    <button
                        key={s.label}
                        type="button"
                        onClick={() => handleSuggestion(s.tickers)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors border border-slate-700"
                    >
                        {s.label}
                    </button>
                ))}
            </div>

            <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium text-sm transition-all shadow-lg shadow-indigo-500/20 ${
                isLoading || !input.trim()
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:scale-105 active:scale-95'
                }`}
            >
                {isLoading ? (
                    <>Processing...</>
                ) : (
                    <>
                    <SearchIcon className="w-4 h-4" />
                    Analyze Watchlist
                    </>
                )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};