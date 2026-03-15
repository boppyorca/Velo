'use client';

import { Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Line, ComposedChart } from "recharts";

const generateChartData = () => {
  const data = [];
  let price = 420;
  const months = ["Sep", "Oct", "Nov", "Dec", "2024", "Feb", "Mar", "Apr", "May", "Jun"];
  for (let i = 0; i < 120; i++) {
    price += (Math.random() - 0.48) * 8;
    price = Math.max(380, Math.min(560, price));
    const prediction = i > 100 ? price + (Math.random() * 30 + 10) : undefined;
    data.push({
      date: months[Math.floor(i / 12)] || "Jun",
      price: Math.round(price * 100) / 100,
      prediction,
      volume: Math.floor(Math.random() * 20000000),
    });
  }
  return data;
};

const chartData = generateChartData();

const fundamentals = [
  { label: "Market Capitalization", value: "3.62T USD" },
  { label: "Dividend Yield (Indicated)", value: "0.74%" },
  { label: "Price/Earnings (TTM)", value: "35.00" },
  { label: "Net Income (FY)", value: "101.83B USD" },
  { label: "Revenue (FY)", value: "281.72B USD" },
  { label: "Shares Outstanding", value: "7.32B" },
  { label: "Beta (1Y)", value: "0.97" },
];

interface StockChartProps {
  ticker?: string;
  showPrediction?: boolean;
  showFundamentals?: boolean;
}

const StockChart = ({ ticker = "MSFT", showPrediction = true, showFundamentals = true }: StockChartProps) => {
  const timeframes = ["4H", "1D", "7D", "1M", "1Y", "All"];

  return (
    <div className="relative w-full" style={{ height: "55vh" }}>
      {/* Stock selector pill */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
        <button className="text-muted-foreground hover:text-foreground">
          <svg width="20" height="14" viewBox="0 0 20 14" fill="currentColor"><rect y="0" width="20" height="2" rx="1"/><rect y="6" width="20" height="2" rx="1"/><rect y="12" width="20" height="2" rx="1"/></svg>
        </button>
        <div className="flex items-center gap-2 bg-muted/60 backdrop-blur rounded-lg px-4 py-2">
          <div className="w-5 h-5 bg-gradient-to-br from-blue-500 to-green-500 rounded" />
          <span className="text-foreground text-sm font-medium">
            {ticker === "MSFT" ? "Microsoft Corporation" : ticker} ({ticker})
          </span>
          <span className="text-muted-foreground">·</span>
          <span className="text-secondary text-xs font-medium bg-secondary/20 px-2 py-0.5 rounded">NASDAQ</span>
        </div>
      </div>

      {/* Timeframe buttons */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1 bg-muted/60 backdrop-blur rounded-lg p-1">
        {timeframes.map((tf, i) => (
          <button
            key={tf}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              i === 3 ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {tf}
          </button>
        ))}
      </div>

      {/* Fundamentals overlay */}
      {showFundamentals && (
        <div className="absolute top-16 left-4 z-10 space-y-1">
          {fundamentals.map((f) => (
            <div key={f.label} className="text-xs">
              <span className="text-muted-foreground">{f.label}</span>{" "}
              <span className="text-foreground font-semibold">{f.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Chart */}
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={chartData} margin={{ top: 60, right: 60, bottom: 20, left: 20 }}>
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(0, 0%, 100%)" stopOpacity={0.08} />
              <stop offset="100%" stopColor="hsl(0, 0%, 100%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(240, 4%, 56%)", fontSize: 11 }}
            interval={11}
          />
          <YAxis
            domain={["auto", "auto"]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(240, 4%, 56%)", fontSize: 11 }}
            orientation="right"
          />
          <Tooltip
            contentStyle={{
              background: "hsl(240, 4%, 16%)",
              border: "1px solid hsl(240, 4%, 24%)",
              borderRadius: "8px",
              color: "#fff",
              fontSize: "12px",
            }}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke="hsl(0, 0%, 100%)"
            strokeWidth={1.5}
            fill="url(#chartGradient)"
          />
          {showPrediction && (
            <Line
              type="monotone"
              dataKey="prediction"
              stroke="hsl(100, 62%, 52%)"
              strokeWidth={1.5}
              strokeDasharray="6 4"
              dot={false}
              connectNulls={false}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>

      {/* Volume bars at bottom */}
      <div className="absolute bottom-8 left-20 right-16 h-12 flex items-end gap-px opacity-30">
        {chartData.slice(-60).map((d, i) => (
          <div
            key={i}
            className="flex-1 bg-foreground/40"
            style={{ height: `${(d.volume / 20000000) * 100}%` }}
          />
        ))}
      </div>
    </div>
  );
};

export default StockChart;
