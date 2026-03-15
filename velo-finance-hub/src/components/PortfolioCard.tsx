import { Plus, ArrowUp, TrendingUp } from "lucide-react";

const allocationData = [
  { label: "Stocks", pct: 60, amount: "$50,592.74", color: "bg-secondary" },
  { label: "Crypto", pct: 20, amount: "$16,864.25", color: "bg-wallet-accent" },
  { label: "Funds", pct: 12, amount: "$10,118.55", color: "bg-signal-hold" },
  { label: "Other", pct: 8, amount: "$6,745.70", color: "bg-muted" },
];

const aiSignals = [
  { ticker: "NVDA", signal: "BUY", confidence: 92 },
  { ticker: "AMZN", signal: "BUY", confidence: 85 },
  { ticker: "GOOGL", signal: "BUY", confidence: 78 },
];

const PortfolioCard = () => (
  <div className="space-y-4">
    <div className="bg-card rounded-lg p-5 card-shadow">
      <div className="flex items-center justify-between mb-1">
        <h3 className="font-prompt font-semibold text-card-foreground">My Portfolio</h3>
        <button className="flex items-center gap-1.5 bg-card-foreground text-card rounded-lg px-3 py-1.5 text-xs font-medium">
          <Plus size={14} /> Deposit
        </button>
      </div>

      <div className="flex items-end gap-4">
        <div>
          <p className="text-3xl font-prompt font-bold text-card-foreground">$84,321.24</p>
          <p className="flex items-center gap-1 text-sm text-positive mt-1">
            <ArrowUp size={14} /> 8.2% <span className="text-card-foreground/50">this month</span>
          </p>
        </div>
        <div className="flex-1 space-y-2">
          {allocationData.map((a) => (
            <div key={a.label} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5">
                <div className={`w-2.5 h-2.5 rounded-sm ${a.color}`} />
                <span className="text-card-foreground/70">{a.label}</span>
                <span className="text-card-foreground/40">{a.pct}%</span>
              </div>
              <span className="text-card-foreground font-medium">{a.amount}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Allocation bar */}
      <div className="flex h-3 rounded-full overflow-hidden mt-4 mb-1">
        {allocationData.map((a) => (
          <div key={a.label} className={`${a.color}`} style={{ width: `${a.pct}%` }} />
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-card-foreground/40">
        <span>Asset Allocation</span>
        <span>Total: 16</span>
      </div>

      <button className="w-full mt-4 border border-card-foreground/20 rounded-lg py-2.5 text-sm font-medium text-card-foreground hover:bg-card-foreground/5 transition-colors">
        Manage Portfolio
      </button>
    </div>

    <div className="grid grid-cols-2 gap-3">
      <div className="bg-card rounded-lg p-4 card-shadow">
        <p className="text-xs text-card-foreground/50 mb-1">Cash Available</p>
        <p className="text-xl font-prompt font-bold text-card-foreground">$22,310.44</p>
        <span className="inline-flex items-center gap-1 text-xs text-positive bg-positive/10 rounded px-1.5 py-0.5 mt-1">
          <ArrowUp size={10} /> $1,600
        </span>
      </div>
      <div className="bg-card rounded-lg p-4 card-shadow">
        <p className="text-xs text-card-foreground/50 mb-1">Unrealized P&L</p>
        <p className="text-xl font-prompt font-bold text-positive">+$18,411.00</p>
      </div>
      <div className="bg-card rounded-lg p-4 card-shadow">
        <p className="text-xs text-card-foreground/50 mb-1">Dividends Received (YTD)</p>
        <p className="text-xl font-prompt font-bold text-card-foreground">$3,230.80</p>
        <span className="inline-flex items-center gap-1 text-xs text-positive mt-1">
          <ArrowUp size={10} /> 4.26%
        </span>
      </div>
      <div className="bg-card rounded-lg p-4 card-shadow">
        <p className="text-xs text-card-foreground/50 mb-1">YTD Performance</p>
        <p className="text-xl font-prompt font-bold text-positive">+32.8%</p>
      </div>
    </div>

    {/* AI Signal Summary */}
    <div className="bg-card rounded-lg p-5 card-shadow">
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp size={16} className="text-positive" />
        <h3 className="font-prompt font-semibold text-card-foreground text-sm">AI Signals Today</h3>
      </div>
      {aiSignals.map((s) => (
        <div key={s.ticker} className="flex items-center justify-between py-2 border-b border-card-foreground/5 last:border-0">
          <span className="font-semibold text-sm text-card-foreground">{s.ticker}</span>
          <span className="text-xs font-bold bg-positive/10 text-positive px-2 py-0.5 rounded-full">{s.signal}</span>
          <span className="text-xs text-card-foreground/50">{s.confidence}% conf.</span>
        </div>
      ))}
    </div>
  </div>
);

export default PortfolioCard;
