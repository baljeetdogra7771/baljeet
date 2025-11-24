import { GoogleGenAI } from "@google/genai";
import { AnalysisResult, StockData, GroundingMetadata, StockFundamentals } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// A robust prompt to get news + detailed fundamentals
const SYSTEM_INSTRUCTION = `
You are an expert financial analyst. Your task is to provide real-time stock market analysis using Google Search.
For every stock symbol provided, you must:

1.  **Price & Sentiment**: Get current price, today's change %, and sentiment.
2.  **Current Driver**: 2-sentence summary of why it's moving TODAY.
3.  **3-4 Month Context**: Summarize major news from the last 3-4 months (QuarterlyNews).
4.  **Fundamentals**: Search for the latest financial data. You MUST try to find values for the following keys. If a specific value is not found, use "N/A".
    *   Market Cap, Current Price, High / Low, Stock P/E, Book Value, Dividend Yield, ROCE, ROE, Face Value, Price to book value, EPS, Promoter holding, Debt, Profit growth, Industry PE, ROE 3Yr, Pledged percentage, Profit Var 3Yrs, NP Ann, Free Cash Flow 3Yrs, Sales growth 3Years, Return over 3years, OPM, Profit after tax, PEG Ratio, Intrinsic Value, Market Cap to Sales.

You MUST format the output for EACH stock strictly using these delimiters:

---STOCK_START---
Symbol: [Ticker Symbol]
Price: [Price]
Change: [Change %]
Sentiment: [Positive/Negative/Neutral]
Summary: [Today's Driver]
QuarterlyNews: [3-4 Month Context]
FundamentalsJSON:
{
  "marketCap": "...",
  "currentPrice": "...",
  "highLow": "...",
  "stockPE": "...",
  "bookValue": "...",
  "dividendYield": "...",
  "roce": "...",
  "roe": "...",
  "faceValue": "...",
  "priceToBook": "...",
  "eps": "...",
  "promoterHolding": "...",
  "debt": "...",
  "profitGrowth": "...",
  "industryPE": "...",
  "roe3Yr": "...",
  "pledgedPercentage": "...",
  "profitVar3Yrs": "...",
  "npAnn": "...",
  "freeCashFlow3Yrs": "...",
  "salesGrowth3Years": "...",
  "returnOver3Years": "...",
  "opm": "...",
  "pat": "...",
  "pegRatio": "...",
  "intrinsicValue": "...",
  "marketCapToSales": "..."
}
---STOCK_END---

If you find general market news, put it at the end.
`;

export const analyzeWatchlist = async (tickers: string[]): Promise<AnalysisResult> => {
  if (!tickers.length) throw new Error("No tickers provided");

  const prompt = `Analyze the following watchlist: ${tickers.join(", ")}. Use Google Search to get the latest data, historical context (3-4 months), and DETAILED fundamentals (Market Cap, PE, ROE, etc).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    const text = response.text || "";
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata as GroundingMetadata | undefined;

    const structuredData = parseStockResponse(text);

    return {
      rawText: text,
      structuredData,
      groundingMetadata,
    };
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

function parseStockResponse(text: string): StockData[] {
  const stocks: StockData[] = [];
  const stockBlocks = text.split("---STOCK_START---");

  for (const block of stockBlocks) {
    if (!block.includes("---STOCK_END---")) continue;

    const content = block.split("---STOCK_END---")[0];
    
    const symbolMatch = content.match(/Symbol:\s*(.+)/);
    const priceMatch = content.match(/Price:\s*(.+)/);
    const changeMatch = content.match(/Change:\s*(.+)/);
    const sentimentMatch = content.match(/Sentiment:\s*(.+)/);
    const summaryMatch = content.match(/Summary:\s*([\s\S]+?)(?=QuarterlyNews:|$)/);
    const quarterlyMatch = content.match(/QuarterlyNews:\s*([\s\S]+?)(?=FundamentalsJSON:|$)/);
    
    // Extract JSON block
    let fundamentals: StockFundamentals = {};
    const jsonMatch = content.match(/FundamentalsJSON:\s*(\{[\s\S]*?\})/);
    
    if (jsonMatch) {
      try {
        fundamentals = JSON.parse(jsonMatch[1]);
      } catch (e) {
        console.error("Failed to parse fundamentals JSON", e);
      }
    }

    if (symbolMatch && priceMatch && changeMatch) {
      stocks.push({
        symbol: symbolMatch[1].trim(),
        price: priceMatch[1].trim(),
        change: changeMatch[1].trim(),
        sentiment: (sentimentMatch ? sentimentMatch[1].trim() : "Neutral") as any,
        summary: summaryMatch ? summaryMatch[1].trim() : "No summary available.",
        quarterlyNews: quarterlyMatch ? quarterlyMatch[1].trim() : "No recent data available.",
        fundamentals: fundamentals
      });
    }
  }

  return stocks;
}
