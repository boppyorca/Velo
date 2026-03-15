import { ChevronRight } from "lucide-react";

const trendingStocks = [
  { ticker: "AMD", name: "AMD", price: 178, change: -4.45, color: "#ED1C24" },
  { ticker: "NKE", name: "Nike Inc", price: 67.62, change: 2.24, color: "#111" },
  { ticker: "KO", name: "Coca-Cola", price: 60.88, change: -0.25, color: "#F40009" },
  { ticker: "AAPL", name: "Apple", price: 192.53, change: 1.12, color: "#555" },
];

const marketStats = [
  { label: "Market Capitalization", value: "95.09B USD" },
  { label: "Revenue (TTM)", value: "46.44B USD" },
  { label: "Net Income (TTM)", value: "2.90B USD" },
  { label: "P/E Ratio (TTM)", value: "33.02" },
];

const TrendingCard = () => (
  <div className="space-y-4">
    <div className="bg-card rounded-lg p-5 card-shadow">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-prompt font-semibold text-card-foreground">Trending</h3>
        <button className="flex items-center gap-1 text-xs text-card-foreground/60 hover:text-card-foreground">
          View all <ChevronRight size={14} />
        </button>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
        {trendingStocks.map((s) => (
          <div
            key={s.ticker}
            className="min-w-[140px] bg-card-foreground/5 rounded-lg p-3 flex-shrink-0"
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold" style={{ background: s.color, color: "#fff" }}>
                {s.ticker[0]}
              </div>
              <div>
                <p className="text-xs font-semibold text-card-foreground">{s.ticker}</p>
                <p className="text-[10px] text-card-foreground/50">{s.name}</p>
              </div>
            </div>
            {/* Mini sparkline placeholder */}
            <div className="h-8 mb-2">
              <svg viewBox="0 0 100 30" className="w-full h-full">
                <polyline
                  points={Array.from({ length: 20 }, (_, i) => `${i * 5},${15 + Math.sin(i * 0.8 + (s.change > 0 ? 0 : 2)) * 10}`).join(" ")}
                  fill="none"
                  stroke={s.change > 0 ? "hsl(100, 62%, 52%)" : "hsl(354, 78%, 56%)"}
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <p className="text-sm font-bold text-card-foreground">${s.price.toFixed(2)}</p>
            <p className={`text-xs font-medium ${s.change > 0 ? "text-positive" : "text-negative"}`}>
              {s.change > 0 ? "+" : ""}{s.change.toFixed(2)}%
            </p>
          </div>
        ))}
      </div>
    </div>

    <div className="grid grid-cols-2 gap-3">
      {marketStats.map((stat) => (
        <div key={stat.label} className="bg-card rounded-lg p-4 card-shadow">
          <p className="text-lg font-prompt font-bold text-card-foreground">{stat.value}</p>
          <p className="text-xs text-card-foreground/50">{stat.label}</p>
        </div>
      ))}
    </div>
  </div>
);

export default TrendingCard;
