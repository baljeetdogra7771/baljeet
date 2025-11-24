import React, { useEffect, useRef } from 'react';

interface TradingViewWidgetProps {
  symbol: string;
}

export const TradingViewWidget: React.FC<TradingViewWidgetProps> = ({ symbol }) => {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;

    // Clear previous widget
    container.current.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    
    // Try to guess exchange if possible, or just send symbol. 
    // TradingView often resolves "RELIANCE" to NSE:RELIANCE automatically if context is clear or unique.
    // If symbol has .NS (Yahoo style), map to NSE:.
    let tvSymbol = symbol.toUpperCase();
    if (tvSymbol.endsWith(".NS")) {
        tvSymbol = `NSE:${tvSymbol.replace(".NS", "")}`;
    } else if (tvSymbol.endsWith(".BO")) {
        tvSymbol = `BSE:${tvSymbol.replace(".BO", "")}`;
    }

    script.innerHTML = JSON.stringify({
      "autosize": true,
      "symbol": tvSymbol,
      "interval": "D",
      "timezone": "Etc/UTC",
      "theme": "dark",
      "style": "1",
      "locale": "en",
      "enable_publishing": false,
      "allow_symbol_change": true,
      "calendar": false,
      "support_host": "https://www.tradingview.com"
    });

    container.current.appendChild(script);

    return () => {
        // Cleanup not strictly necessary as we clear innerHTML on mount
    };
  }, [symbol]);

  return (
    <div className="tradingview-widget-container h-full w-full" ref={container} style={{ height: "100%", width: "100%" }}>
      <div className="tradingview-widget-container__widget" style={{ height: "100%", width: "100%" }}></div>
    </div>
  );
};
