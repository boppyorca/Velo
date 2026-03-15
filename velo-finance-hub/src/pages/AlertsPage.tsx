import TopNav from "@/components/TopNav";
import { useState } from "react";
import { Bell, Trash2, Search, Plus } from "lucide-react";
import { useAlertsStore } from "@/store";

const AlertsPage = () => {
  const { alerts, addAlert, toggleAlert, deleteAlert } = useAlertsStore();
  const [search, setSearch] = useState("");
  const [condition, setCondition] = useState<"above" | "below">("above");
  const [price, setPrice] = useState("");
  const [emailNotif, setEmailNotif] = useState(true);

  const handleCreate = () => {
    if (search && price) {
      addAlert({ asset: search.toUpperCase(), condition, price: `$${price}`, enabled: true });
      setSearch("");
      setPrice("");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <div className="pt-14 max-w-[1440px] mx-auto px-6 py-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-card rounded-lg p-6 card-shadow">
            <div className="flex items-center gap-2 mb-5">
              <Plus size={18} className="text-positive" />
              <h3 className="font-prompt font-semibold text-card-foreground">Create Alert</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs text-card-foreground/50 block mb-1.5">Asset</label>
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-card-foreground/30" />
                  <input
                    type="text"
                    placeholder="Search stock or token..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-card-foreground/5 border border-card-foreground/10 rounded-lg pl-9 pr-4 py-2.5 text-sm text-card-foreground placeholder:text-card-foreground/30 outline-none focus:ring-2 focus:ring-positive/30"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-card-foreground/50 block mb-1.5">Condition</label>
                <div className="flex bg-card-foreground/5 rounded-lg p-1">
                  {(["above", "below"] as const).map((c) => (
                    <button
                      key={c}
                      onClick={() => setCondition(c)}
                      className={`flex-1 py-2 rounded-md text-sm font-medium capitalize transition-all ${
                        condition === c ? "bg-card-foreground text-card shadow-sm" : "text-card-foreground/50"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-card-foreground/50 block mb-1.5">Target Price</label>
                <input
                  type="text"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-card-foreground/5 border border-card-foreground/10 rounded-lg px-4 py-2.5 text-sm text-card-foreground placeholder:text-card-foreground/30 outline-none focus:ring-2 focus:ring-positive/30"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-card-foreground/60">Email notifications</span>
                <button
                  onClick={() => setEmailNotif(!emailNotif)}
                  className={`w-10 h-6 rounded-full transition-colors relative ${emailNotif ? "bg-positive" : "bg-card-foreground/20"}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-card absolute top-1 transition-transform ${emailNotif ? "translate-x-5" : "translate-x-1"}`} />
                </button>
              </div>

              <button
                onClick={handleCreate}
                className="w-full bg-positive text-primary-foreground rounded-lg py-2.5 text-sm font-bold hover:opacity-90 transition-opacity"
              >
                Create Alert
              </button>
            </div>
          </div>

          <div className="bg-card rounded-lg p-6 card-shadow">
            <div className="flex items-center gap-2 mb-5">
              <Bell size={18} className="text-card-foreground/60" />
              <h3 className="font-prompt font-semibold text-card-foreground">Active Alerts</h3>
              <span className="text-xs bg-card-foreground/10 text-card-foreground/60 px-2 py-0.5 rounded-full ml-auto">
                {alerts.filter((a) => a.enabled).length} active
              </span>
            </div>

            <div className="space-y-1">
              {alerts.map((a) => (
                <div key={a.id} className="flex items-center gap-3 py-3 border-b border-card-foreground/5 last:border-0">
                  <span className="text-sm font-bold text-card-foreground bg-card-foreground/5 px-2.5 py-1 rounded-lg">
                    {a.asset}
                  </span>
                  <span className="text-sm text-card-foreground/50 flex-1">
                    Price {a.condition} {a.price}
                  </span>
                  <button
                    onClick={() => toggleAlert(a.id)}
                    className={`w-10 h-6 rounded-full transition-colors relative ${a.enabled ? "bg-positive" : "bg-card-foreground/20"}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-card absolute top-1 transition-transform ${a.enabled ? "translate-x-5" : "translate-x-1"}`} />
                  </button>
                  <button onClick={() => deleteAlert(a.id)} className="text-card-foreground/30 hover:text-negative transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsPage;
