import TopNav from "@/components/TopNav";
import { Wallet, ArrowUpRight, ArrowDownLeft, ExternalLink } from "lucide-react";

const tokens = [
  { name: "Ethereum", symbol: "ETH", balance: "2.45", usd: "$8,120.50", change: 3.2, icon: "⟠" },
  { name: "Bitcoin", symbol: "BTC", balance: "0.12", usd: "$7,890.00", change: 1.8, icon: "₿" },
  { name: "Solana", symbol: "SOL", balance: "45.0", usd: "$3,150.00", change: -2.4, icon: "◎" },
  { name: "Chainlink", symbol: "LINK", balance: "120", usd: "$1,680.00", change: 5.1, icon: "⬡" },
  { name: "Pepe", symbol: "PEPE", balance: "5,000,000", usd: "$420.50", change: 12.8, icon: "🐸" },
];

const txHistory = [
  { type: "send", token: "ETH", amount: "-0.5", date: "Mar 12, 2026", hash: "0xabc...def1" },
  { type: "receive", token: "SOL", amount: "+10.0", date: "Mar 11, 2026", hash: "0x123...456a" },
  { type: "send", token: "LINK", amount: "-25.0", date: "Mar 10, 2026", hash: "0x789...bcd2" },
  { type: "receive", token: "BTC", amount: "+0.02", date: "Mar 9, 2026", hash: "0xdef...gh34" },
];

const memecoins = [
  { rank: 1, token: "PEPE", price: "$0.0000084", change: 12.8, volume: "$1.2B", mcap: "$3.5B" },
  { rank: 2, token: "DOGE", price: "$0.082", change: -3.4, volume: "$890M", mcap: "$11.2B" },
  { rank: 3, token: "SHIB", price: "$0.0000095", change: 6.2, volume: "$650M", mcap: "$5.6B" },
  { rank: 4, token: "BONK", price: "$0.0000023", change: -8.1, volume: "$320M", mcap: "$1.4B" },
  { rank: 5, token: "WIF", price: "$0.42", change: 15.3, volume: "$210M", mcap: "$420M" },
];

const Web3Page = () => (
  <div className="min-h-screen bg-background">
    <TopNav />
    <div className="pt-14 max-w-[1440px] mx-auto px-6 py-6 space-y-6">
      {/* Wallet connector */}
      <div className="bg-card rounded-lg p-6 card-shadow flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-wallet-accent/20 flex items-center justify-center">
            <Wallet size={24} className="text-wallet-accent" />
          </div>
          <div>
            <h3 className="font-prompt font-semibold text-card-foreground">MetaMask Wallet</h3>
            <p className="text-sm text-card-foreground/50 font-mono">0x1a2B3c4D5e6F7g8H9i0J...kLmN</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-prompt font-bold text-card-foreground">$21,261.00</p>
          <p className="text-sm text-card-foreground/50">12 tokens</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Token holdings */}
        <div className="bg-card rounded-lg p-5 card-shadow">
          <h3 className="font-prompt font-semibold text-card-foreground mb-4">Token Holdings</h3>
          <div className="space-y-1">
            {tokens.map((t) => (
              <div key={t.symbol} className="flex items-center gap-3 py-3 border-b border-card-foreground/5 last:border-0">
                <div className="w-9 h-9 rounded-full bg-card-foreground/5 flex items-center justify-center text-lg">
                  {t.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-card-foreground">{t.name}</p>
                  <p className="text-xs text-card-foreground/40">{t.balance} {t.symbol}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-card-foreground">{t.usd}</p>
                  <p className={`text-xs font-medium ${t.change >= 0 ? "text-positive" : "text-negative"}`}>
                    {t.change >= 0 ? "+" : ""}{t.change}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Transaction history */}
        <div className="bg-card rounded-lg p-5 card-shadow">
          <h3 className="font-prompt font-semibold text-card-foreground mb-4">Transaction History</h3>
          <div className="space-y-1">
            {txHistory.map((tx, i) => (
              <div key={i} className="flex items-center gap-3 py-3 border-b border-card-foreground/5 last:border-0">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center ${tx.type === "send" ? "bg-negative/10" : "bg-positive/10"}`}>
                  {tx.type === "send" ? (
                    <ArrowUpRight size={16} className="text-negative" />
                  ) : (
                    <ArrowDownLeft size={16} className="text-positive" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-card-foreground">{tx.type === "send" ? "Sent" : "Received"} {tx.token}</p>
                  <p className="text-xs text-card-foreground/40">{tx.date}</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${tx.type === "send" ? "text-negative" : "text-positive"}`}>{tx.amount} {tx.token}</p>
                  <button className="text-xs text-card-foreground/40 hover:text-card-foreground flex items-center gap-1">
                    {tx.hash} <ExternalLink size={10} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Trending memecoins */}
      <div className="bg-card rounded-lg p-5 card-shadow overflow-x-auto">
        <h3 className="font-prompt font-semibold text-card-foreground mb-4">Trending Memecoins</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-card-foreground/40 text-xs border-b border-card-foreground/10">
              <th className="pb-2 pr-4">#</th>
              <th className="pb-2 pr-4">Token</th>
              <th className="pb-2 pr-4 text-right">Price</th>
              <th className="pb-2 pr-4 text-right">24h %</th>
              <th className="pb-2 pr-4 text-right">Volume</th>
              <th className="pb-2 text-right">Market Cap</th>
            </tr>
          </thead>
          <tbody>
            {memecoins.map((m) => (
              <tr key={m.rank} className="border-b border-card-foreground/5 last:border-0">
                <td className="py-3 pr-4 text-card-foreground/50">{m.rank}</td>
                <td className="py-3 pr-4 font-bold text-card-foreground">{m.token}</td>
                <td className="py-3 pr-4 text-right text-card-foreground">{m.price}</td>
                <td className={`py-3 pr-4 text-right font-medium ${m.change >= 0 ? "text-positive" : "text-negative"}`}>
                  {m.change >= 0 ? "+" : ""}{m.change}%
                </td>
                <td className="py-3 pr-4 text-right text-card-foreground/60">{m.volume}</td>
                <td className="py-3 text-right text-card-foreground/60">{m.mcap}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

export default Web3Page;
