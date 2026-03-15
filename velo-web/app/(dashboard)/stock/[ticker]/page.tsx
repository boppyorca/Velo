'use client';

import { use } from 'react';
import StockChart from '@/components/charts/StockChart';

interface StockPageProps {
  params: Promise<{ ticker: string }>;
}

export default function StockPage({ params }: StockPageProps) {
  const { ticker } = use(params);
  
  return (
    <div className="max-w-[1440px] mx-auto px-6 py-6">
      <StockChart ticker={ticker} showPrediction showFundamentals />
      
      {/* AI Signal Card */}
      <div className="bg-card rounded-lg p-5 card-shadow mt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-positive text-primary-foreground font-bold px-4 py-1.5 rounded-full">
              BUY
            </div>
            <div>
              <p className="text-sm text-card-foreground/70">AI Confidence</p>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-32 h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-positive" style={{ width: '78%' }} />
                </div>
                <span className="text-sm font-medium text-card-foreground">78%</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="bg-wallet-accent/20 text-wallet-accent px-3 py-1 rounded-full text-sm font-medium">
              Medium Risk
            </span>
            <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium">
              Add to Portfolio
            </button>
            <button className="border border-border text-card-foreground px-4 py-2 rounded-lg text-sm font-medium">
              Add to Watchlist
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
