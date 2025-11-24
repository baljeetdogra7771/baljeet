export interface StockFundamentals {
  marketCap?: string;
  currentPrice?: string;
  highLow?: string;
  stockPE?: string;
  bookValue?: string;
  dividendYield?: string;
  roce?: string;
  roe?: string;
  faceValue?: string;
  priceToBook?: string;
  eps?: string;
  promoterHolding?: string;
  debt?: string;
  profitGrowth?: string;
  industryPE?: string;
  roe3Yr?: string;
  pledgedPercentage?: string;
  profitVar3Yrs?: string;
  npAnn?: string;
  freeCashFlow3Yrs?: string;
  salesGrowth3Years?: string;
  returnOver3Years?: string;
  opm?: string;
  pat?: string;
  pegRatio?: string;
  intrinsicValue?: string;
  marketCapToSales?: string;
}

export interface StockData {
  symbol: string;
  price: string;
  change: string;
  sentiment: 'Positive' | 'Negative' | 'Neutral';
  summary: string;
  quarterlyNews: string;
  fundamentals: StockFundamentals;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface GroundingMetadata {
  groundingChunks: GroundingChunk[];
  groundingSupports?: any[];
  searchEntryPoint?: any;
}

export interface AnalysisResult {
  rawText: string;
  structuredData: StockData[];
  groundingMetadata?: GroundingMetadata;
}