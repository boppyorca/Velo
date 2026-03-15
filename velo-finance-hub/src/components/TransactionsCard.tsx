import { ChevronRight, Wallet } from "lucide-react";
import { useState } from "react";

const transactions = [
  { ticker: "TSLA", name: "Tesla", qty: 3, total: -525, color: "#E8354A" },
  { ticker: "AAPL", name: "Apple", qty: 7, total: -1050, color: "#555" },
  { ticker: "MCD", name: "McDonald's", qty: 4, total: -1120, color: "#FFC72C" },
  { ticker: "AMD", name: "AMD", qty: 6, total: -660, color: "#ED1C24" },
  { ticker: "SNCLD", name: "Soundcloud", qty: 12, total: -300, color: "#FF5500" },
];

const TransactionsCard = () => {
  const [tab, setTab] = useState<"Bought" | "Sold">("Bought");

  return (
    <div className="space-y-4">
      <div className="bg-card rounded-lg p-5 card-shadow">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-prompt font-semibold text-card-foreground">My Transactions</h3>
          <button className="flex items-center gap-1 text-xs text-card-foreground/60 hover:text-card-foreground">
            View all <ChevronRight size={14} />
          </button>
        </div>

        <div className="flex bg-card-foreground/5 rounded-lg p-1 mb-4">
          {(["Bought", "Sold"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-all ${
                tab === t ? "bg-card-foreground text-card shadow-sm" : "text-card-foreground/50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="space-y-1">
          {transactions.map((t) => (
            <div key={t.ticker} className="flex items-center gap-3 py-2.5 border-b border-card-foreground/5 last:border-0">
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold text-card"
                style={{ background: t.color }}
              >
                {t.ticker[0]}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-card-foreground">{t.ticker}</p>
                <p className="text-[11px] text-card-foreground/40">{t.name}</p>
              </div>
              <div className="text-right text-xs text-card-foreground/50">
                <p>+{t.qty}</p>
                <p>Quantity</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-card-foreground">-${Math.abs(t.total).toLocaleString()}.00</p>
                <p className="text-[11px] text-card-foreground/40">Total</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Web3 Wallet mini card */}
      <div className="bg-card rounded-lg p-4 card-shadow border-l-4 border-wallet-accent">
        <div className="flex items-center gap-2 mb-2">
          <Wallet size={16} className="text-wallet-accent" />
          <h4 className="text-sm font-semibold text-card-foreground">Connected Wallet</h4>
        </div>
        <p className="text-xs text-card-foreground/50 font-mono">0x1a2B...c4D5</p>
        <p className="text-xs text-card-foreground/70 mt-1">12 tokens · $4,231.50</p>
      </div>
    </div>
  );
};

export default TransactionsCard;
