import {
  LayoutDashboard,
  Package,
  ArrowLeftRight,
  BarChart3,
  Bot,
  Boxes,
} from "lucide-react";
import { useInventoryStore } from "../store/inventoryStore";

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "products", label: "Produtos", icon: Package },
  { id: "movements", label: "Movimentações", icon: ArrowLeftRight },
  { id: "reports", label: "Relatórios", icon: BarChart3 },
] as const;

export default function Sidebar() {
  const { activeTab, setActiveTab, setChatOpen, isChatOpen, products } =
    useInventoryStore();
  const lowStock = products.filter((p) => p.quantity <= p.minStock).length;

  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col h-full shadow-2xl">
      {/* Logo */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-xl">
            <Boxes size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">StockAI</h1>
            <p className="text-xs text-gray-400">Controle Inteligente</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === id
                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/25"
                : "text-gray-400 hover:bg-gray-800 hover:text-white"
            }`}
          >
            <Icon size={18} />
            {label}
            {id === "products" && lowStock > 0 && (
              <span className="ml-auto bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {lowStock}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* AI Chat Button */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={() => setChatOpen(!isChatOpen)}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium text-sm transition-all duration-200 shadow-lg"
        >
          <Bot size={18} />
          <span>Assistente IA</span>
          <span className="ml-auto flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
          </span>
        </button>
      </div>
    </aside>
  );
}
