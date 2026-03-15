import TopNav from "@/components/TopNav";
import StockChart from "@/components/StockChart";
import TrendingCard from "@/components/TrendingCard";
import PortfolioCard from "@/components/PortfolioCard";
import TransactionsCard from "@/components/TransactionsCard";

const Index = () => (
  <div className="min-h-screen bg-background">
    <TopNav />
    <div className="pt-14">
      <StockChart />
      <div className="max-w-[1440px] mx-auto px-6 py-6 grid grid-cols-1 md:grid-cols-3 gap-5">
        <TrendingCard />
        <PortfolioCard />
        <TransactionsCard />
      </div>
    </div>
  </div>
);

export default Index;
