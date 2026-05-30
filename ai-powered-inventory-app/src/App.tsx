import { useInventoryStore } from "./store/inventoryStore";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import Products from "./components/Products";
import Movements from "./components/Movements";
import Reports from "./components/Reports";
import AiChat from "./components/AiChat";
import { Bell, Menu, X } from "lucide-react";
import { useState } from "react";

export default function App() {
  const { activeTab, products, setChatOpen } = useInventoryStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const lowStock = products.filter((p) => p.quantity <= p.minStock).length;

  const tabLabels: Record<string, string> = {
    dashboard: "Dashboard",
    products: "Produtos",
    movements: "Movimentações",
    reports: "Relatórios",
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar - Desktop */}
      <div className="hidden lg:flex flex-shrink-0">
        <Sidebar />
      </div>

      {/* Sidebar - Mobile */}
      <div
        className={`fixed left-0 top-0 h-full z-50 lg:hidden transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h1 className="text-lg font-bold text-gray-900">
                {tabLabels[activeTab]}
              </h1>
              <p className="text-xs text-gray-400 hidden sm:block">
                {new Date().toLocaleDateString("pt-BR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <button
              onClick={() => setChatOpen(true)}
              className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors"
              title="Alertas de estoque"
            >
              <Bell size={20} className="text-gray-500" />
              {lowStock > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {lowStock}
                </span>
              )}
            </button>

            {/* User Avatar */}
            <div className="flex items-center gap-2.5 bg-gray-50 rounded-xl px-3 py-2">
              <div className="w-7 h-7 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white text-xs font-bold">A</span>
              </div>
              <span className="text-sm font-medium text-gray-700 hidden sm:block">
                Admin
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {activeTab === "dashboard" && <Dashboard />}
          {activeTab === "products" && <Products />}
          {activeTab === "movements" && <Movements />}
          {activeTab === "reports" && <Reports />}
        </main>
      </div>

      {/* AI Chat */}
      <AiChat />
    </div>
  );
}
