import React, { useState } from 'react';
import { analyzeWatchlist } from './services/geminiService';
import { AnalysisResult, StockData } from './types';
import { WatchlistInput } from './components/WatchlistInput';
import { StockCard } from './components/StockCard';
import { GroundingSources } from './components/GroundingSources';
import { StockAnalysisModal } from './components/StockAnalysisModal';
import { LoaderIcon } from './utils/icons';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedStock, setSelectedStock] = useState<StockData | null>(null);

  const handleAnalyze = async (tickers: string[]) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeWatchlist(tickers);
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to analyze stocks. Please check your API key and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      {/* Hero Header */}
      <header className="relative overflow-hidden bg-slate-900 border-b border-white/5 pb-12 pt-16">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950/0 to-slate-950/0 pointer-events-none" />
        <div className="container mx-auto px-4 relative z-10 text-center">
            <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4">
              Market<span className="text-indigo-400">Watch</span> AI
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Real-time analysis, charts, and deep fundamentals powered by Gemini 2.5 & Google Search Grounding.
            </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 -mt-8 relative z-20">
        
        <WatchlistInput onAnalyze={handleAnalyze} isLoading={loading} />

        {error && (
            <div className="max-w-3xl mx-auto p-4 mb-8 bg-rose-950/30 border border-rose-900/50 rounded-xl text-rose-300 text-center">
                {error}
            </div>
        )}

        {loading && (
            <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                <LoaderIcon className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
                <p className="text-slate-400 font-medium">Gathering market intelligence...</p>
                <p className="text-slate-600 text-sm mt-2">Fetching live prices, charts, and fundamentals via Google</p>
            </div>
        )}

        {result && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                
                {/* Stats Summary */}
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-white">Market Analysis</h2>
                    <span className="text-xs font-mono text-slate-500 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
                        Updated just now
                    </span>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                    {result.structuredData.map((stock, index) => (
                        <StockCard 
                            key={index} 
                            data={stock} 
                            onOpenDetails={setSelectedStock}
                        />
                    ))}
                </div>

                {/* Empty State / Fallback if parsing failed but we have text */}
                {result.structuredData.length === 0 && result.rawText && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 mb-12">
                         <h3 className="text-xl font-bold text-white mb-6">Detailed Report</h3>
                         <div className="prose prose-invert max-w-none prose-p:text-slate-300 prose-headings:text-indigo-300">
                            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                                {result.rawText}
                            </pre>
                         </div>
                    </div>
                )}

                {/* Sources Section (Grounding) */}
                <div className="max-w-4xl mx-auto">
                    <GroundingSources metadata={result.groundingMetadata} />
                </div>
            </div>
        )}
      </main>

      {/* Analysis Modal */}
      {selectedStock && (
        <StockAnalysisModal 
            stock={selectedStock} 
            onClose={() => setSelectedStock(null)} 
        />
      )}
    </div>
  );
};

export default App;
