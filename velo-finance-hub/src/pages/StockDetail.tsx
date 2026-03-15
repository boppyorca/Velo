import TopNav from "@/components/TopNav";
import StockChart from "@/components/StockChart";
import { ArrowUp, TrendingUp } from "lucide-react";

const StockDetail = () => {
  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <div className="pt-14">
        <StockChart ticker="MSFT" showPrediction={true} showFundamentals={true} />

        <div className="max-w-[1440px] mx-auto px-6 py-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* AI Signal Card */}
          <div className="bg-card rounded-lg p-6 card-shadow">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp size={20} className="text-positive" />
              <h3 className="font-prompt font-semibold text-card-foreground text-lg">AI Signal</h3>
            </div>

            <div className="flex items-center gap-3 mb-5">
              <span className="bg-positive text-primary-foreground font-bold text-sm px-4 py-1.5 rounded-full">BUY</span>
              <span className="text-card-foreground/50 text-sm">Microsoft Corporation (MSFT)</span>
            </div>

            <div className="space-y-4 mb-5">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-card-foreground/60">Confidence</span>
                  <span className="text-card-foreground font-bold">78%</span>
                </div>
                <div className="h-2 bg-card-foreground/10 rounded-full overflow-hidden">
                  <div className="h-full bg-positive rounded-full" style={{ width: "78%" }} />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-sm text-card-foreground/60">Risk Level</span>
                <span className="bg-wallet-accent/20 text-wallet-accent text-xs font-semibold px-2.5 py-0.5 rounded-full">Medium</span>
              </div>

              <p className="text-sm text-card-foreground/60 italic">
                "Strong momentum with improving fundamentals and bullish technical patterns suggest upside potential over the next 7 days."
              </p>
            </div>

            <div className="flex gap-3">
              <button className="flex-1 bg-card-foreground text-card rounded-lg py-2.5 text-sm font-medium hover:opacity-90 transition-opacity">
                Add to Portfolio
              </button>
              <button className="flex-1 border border-card-foreground/20 rounded-lg py-2.5 text-sm font-medium text-card-foreground hover:bg-card-foreground/5 transition-colors">
                Add to Watchlist
              </button>
            </div>
          </div>

          {/* Key Metrics */}
          <div className="space-y-4">
            <div className="bg-card rounded-lg p-5 card-shadow">
              <h3 className="font-prompt font-semibold text-card-foreground mb-3">Key Metrics</h3>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "52W High", value: "$540.74" },
                  { label: "52W Low", value: "$362.90" },
                  { label: "Avg Volume", value: "16.6B" },
                  { label: "Market Cap", value: "3.62T" },
                  { label: "EPS (TTM)", value: "$12.41" },
                  { label: "Div Yield", value: "0.74%" },
                ].map((m) => (
                  <div key={m.label}>
                    <p className="text-xs text-card-foreground/50">{m.label}</p>
                    <p className="text-sm font-bold text-card-foreground">{m.value}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-card rounded-lg p-5 card-shadow">
              <h3 className="font-prompt font-semibold text-card-foreground mb-2">AI Predictions</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-card-foreground/60">7-Day Target</span>
                  <div className="flex items-center gap-1">
                    <ArrowUp size={14} className="text-positive" />
                    <span className="text-sm font-bold text-positive">$552.30</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-card-foreground/60">30-Day Target</span>
                  <div className="flex items-center gap-1">
                    <ArrowUp size={14} className="text-positive" />
                    <span className="text-sm font-bold text-positive">$578.10</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StockDetail;
