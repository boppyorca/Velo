import TopNav from "@/components/TopNav";
import { ArrowUp, ArrowDown, Download } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis } from "recharts";
import { usePortfolioStore } from "@/store";

const pieData = [
  { name: "Stocks", value: 60, color: "hsl(213, 100%, 82%)" },
  { name: "Crypto", value: 20, color: "hsl(35, 80%, 52%)" },
  { name: "Funds", value: 12, color: "hsl(190, 70%, 60%)" },
  { name: "Other", value: 8, color: "hsl(240, 4%, 56%)" },
];

const growthData = Array.from({ length: 12 }, (_, i) => ({
  month: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][i],
  value: 55000 + Math.random() * 30000,
}));

const Portfolio = () => {
  const { holdings, cashAvailable } = usePortfolioStore();

  const totalValue = holdings.reduce((sum, h) => sum + h.shares * h.current, 0) + cashAvailable;
  const totalInvested = holdings.reduce((sum, h) => sum + h.shares * h.avgCost, 0);
  const todayPl = holdings.reduce((sum, h) => sum + h.shares * (h.current - h.avgCost) * 0.015, 0);
  const bestPerformer = holdings.reduce((best, h) => {
    const pct = ((h.current - h.avgCost) / h.avgCost) * 100;
    return pct > ((best.current - best.avgCost) / best.avgCost) * 100 ? h : best;
  }, holdings[0]);

  const stats = [
    { label: "Total Value", value: `$${totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, change: "+8.2%", positive: true },
    { label: "Today's P&L", value: `${todayPl >= 0 ? "+" : ""}$${Math.abs(todayPl).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, change: "+1.5%", positive: todayPl >= 0 },
    { label: "Total Invested", value: `$${totalInvested.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, change: null, positive: true },
    { label: "Best Performer", value: bestPerformer ? `${bestPerformer.ticker} +${(((bestPerformer.current - bestPerformer.avgCost) / bestPerformer.avgCost) * 100).toFixed(0)}%` : "-", change: null, positive: true },
  ];

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <div className="pt-14 max-w-[1440px] mx-auto px-6 py-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-card rounded-lg p-5 card-shadow">
              <p className="text-xs text-card-foreground/50 mb-1">{s.label}</p>
              <p className="text-2xl font-prompt font-bold text-card-foreground">{s.value}</p>
              {s.change && (
                <span className={`inline-flex items-center gap-1 text-xs mt-1 ${s.positive ? "text-positive" : "text-negative"}`}>
                  {s.positive ? <ArrowUp size={10} /> : <ArrowDown size={10} />} {s.change}
                </span>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-card rounded-lg p-5 card-shadow overflow-x-auto">
            <h3 className="font-prompt font-semibold text-card-foreground mb-4">Holdings</h3>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-card-foreground/40 text-xs border-b border-card-foreground/10">
                  <th className="pb-2 pr-4">Ticker</th>
                  <th className="pb-2 pr-4">Name</th>
                  <th className="pb-2 pr-4 text-right">Shares</th>
                  <th className="pb-2 pr-4 text-right">Avg Cost</th>
                  <th className="pb-2 pr-4 text-right">Current</th>
                  <th className="pb-2 pr-4 text-right">Value</th>
                  <th className="pb-2 pr-4 text-right">P&L</th>
                  <th className="pb-2 text-right">P&L%</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((h) => {
                  const value = h.shares * h.current;
                  const pl = h.shares * (h.current - h.avgCost);
                  const plPct = ((h.current - h.avgCost) / h.avgCost) * 100;
                  return (
                    <tr key={h.ticker} className="border-b border-card-foreground/5 last:border-0">
                      <td className="py-3 pr-4 font-bold text-card-foreground">{h.ticker}</td>
                      <td className="py-3 pr-4 text-card-foreground/60">{h.name}</td>
                      <td className="py-3 pr-4 text-right text-card-foreground">{h.shares}</td>
                      <td className="py-3 pr-4 text-right text-card-foreground/60">${h.avgCost.toFixed(2)}</td>
                      <td className="py-3 pr-4 text-right text-card-foreground">${h.current.toFixed(2)}</td>
                      <td className="py-3 pr-4 text-right text-card-foreground font-medium">${value.toLocaleString()}</td>
                      <td className={`py-3 pr-4 text-right font-medium ${pl >= 0 ? "text-positive" : "text-negative"}`}>
                        {pl >= 0 ? "+" : ""}${pl.toFixed(2)}
                      </td>
                      <td className={`py-3 text-right font-bold ${plPct >= 0 ? "text-positive" : "text-negative"}`}>
                        {plPct >= 0 ? "+" : ""}{plPct.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="space-y-4">
            <div className="bg-card rounded-lg p-5 card-shadow">
              <h3 className="font-prompt font-semibold text-card-foreground mb-3 text-sm">Allocation</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" strokeWidth={0}>
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1 mt-2">
                {pieData.map((p) => (
                  <div key={p.name} className="flex items-center gap-2 text-xs">
                    <div className="w-2.5 h-2.5 rounded-sm" style={{ background: p.color }} />
                    <span className="text-card-foreground/60">{p.name}</span>
                    <span className="ml-auto text-card-foreground font-medium">{p.value}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-card rounded-lg p-5 card-shadow">
              <h3 className="font-prompt font-semibold text-card-foreground mb-3 text-sm">Growth</h3>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={growthData}>
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: "hsl(240, 4%, 56%)" }} axisLine={false} tickLine={false} />
                    <YAxis hide />
                    <Line type="monotone" dataKey="value" stroke="hsl(100, 62%, 52%)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button className="flex items-center gap-2 bg-card text-card-foreground rounded-lg px-5 py-2.5 text-sm font-medium card-shadow hover:opacity-90 transition-opacity">
            <Download size={16} /> Export Portfolio
          </button>
        </div>
      </div>
    </div>
  );
};

export default Portfolio;
