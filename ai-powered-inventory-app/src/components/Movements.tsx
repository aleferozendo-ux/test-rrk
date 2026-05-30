import { useState } from "react";
import {
  Plus,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Search,
  X,
  ArrowLeftRight,
} from "lucide-react";
import { useInventoryStore } from "../store/inventoryStore";

export default function Movements() {
  const { movements, products, addMovement } = useInventoryStore();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    productId: "",
    type: "entrada" as "entrada" | "saida" | "ajuste",
    quantity: 1,
    reason: "",
    user: "Admin",
  });

  const filtered = movements.filter((m) => {
    const matchSearch = m.productName
      .toLowerCase()
      .includes(search.toLowerCase()) || m.reason.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "todos" || m.type === typeFilter;
    return matchSearch && matchType;
  });

  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const product = products.find((p) => p.id === form.productId);
    if (!product) return;
    addMovement({
      ...form,
      productName: product.name,
    });
    setModalOpen(false);
    setForm({
      productId: "",
      type: "entrada",
      quantity: 1,
      reason: "",
      user: "Admin",
    });
  }

  const typeConfig = {
    entrada: {
      label: "Entrada",
      icon: TrendingUp,
      color: "text-green-600",
      bg: "bg-green-100",
      badge: "bg-green-100 text-green-700",
    },
    saida: {
      label: "Saída",
      icon: TrendingDown,
      color: "text-red-600",
      bg: "bg-red-100",
      badge: "bg-red-100 text-red-700",
    },
    ajuste: {
      label: "Ajuste",
      icon: RefreshCw,
      color: "text-blue-600",
      bg: "bg-blue-100",
      badge: "bg-blue-100 text-blue-700",
    },
  };

  const totalEntradas = movements
    .filter((m) => m.type === "entrada")
    .reduce((s, m) => s + m.quantity, 0);
  const totalSaidas = movements
    .filter((m) => m.type === "saida")
    .reduce((s, m) => s + m.quantity, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Movimentações</h2>
          <p className="text-gray-500 text-sm mt-1">
            {movements.length} registros no histórico
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-medium text-sm transition-colors shadow-lg shadow-indigo-500/25"
        >
          <Plus size={18} />
          Nova Movimentação
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-xl">
            <TrendingUp size={20} className="text-green-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Entradas</p>
            <p className="text-xl font-bold text-gray-900">{totalEntradas.toLocaleString("pt-BR")}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-red-100 p-3 rounded-xl">
            <TrendingDown size={20} className="text-red-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Saídas</p>
            <p className="text-xl font-bold text-gray-900">{totalSaidas.toLocaleString("pt-BR")}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="bg-indigo-100 p-3 rounded-xl">
            <ArrowLeftRight size={20} className="text-indigo-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">Registros</p>
            <p className="text-xl font-bold text-gray-900">{movements.length}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por produto ou motivo…"
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex gap-2">
          {["todos", "entrada", "saida", "ajuste"].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-colors capitalize ${
                typeFilter === t
                  ? "bg-indigo-600 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {t === "todos" ? "Todos" : t === "saida" ? "Saída" : t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Tipo
                </th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Produto
                </th>
                <th className="text-right px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Quantidade
                </th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Motivo
                </th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Usuário
                </th>
                <th className="text-left px-5 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Data
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-gray-400">
                    <ArrowLeftRight
                      size={40}
                      className="mx-auto mb-3 opacity-30"
                    />
                    <p className="text-sm">Nenhuma movimentação encontrada</p>
                  </td>
                </tr>
              ) : (
                sorted.map((m) => {
                  const cfg = typeConfig[m.type];
                  const Icon = cfg.icon;
                  return (
                    <tr
                      key={m.id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${cfg.badge}`}
                        >
                          <Icon size={12} />
                          {cfg.label}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-900">
                          {m.productName}
                        </p>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <span
                          className={`text-sm font-bold ${
                            m.type === "entrada"
                              ? "text-green-600"
                              : m.type === "saida"
                              ? "text-red-600"
                              : "text-blue-600"
                          }`}
                        >
                          {m.type === "entrada"
                            ? "+"
                            : m.type === "saida"
                            ? "-"
                            : "~"}
                          {m.quantity}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-600">{m.reason}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-500">{m.user}</p>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-sm text-gray-500">{m.date}</p>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">
                Nova Movimentação
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={18} className="text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Produto *
                </label>
                <select
                  required
                  value={form.productId}
                  onChange={(e) =>
                    setForm({ ...form, productId: e.target.value })
                  }
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="">Selecione um produto…</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (Qtd atual: {p.quantity})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Tipo *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["entrada", "saida", "ajuste"] as const).map((t) => {
                    const cfg = typeConfig[t];
                    const Icon = cfg.icon;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setForm({ ...form, type: t })}
                        className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 text-xs font-medium transition-all ${
                          form.type === t
                            ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                            : "border-gray-200 text-gray-600 hover:border-gray-300"
                        }`}
                      >
                        <Icon size={18} />
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Quantidade *
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Motivo *
                </label>
                <input
                  required
                  value={form.reason}
                  onChange={(e) =>
                    setForm({ ...form, reason: e.target.value })
                  }
                  placeholder="Ex: Venda para cliente, Compra de reposição…"
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl font-medium text-sm hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium text-sm transition-colors"
                >
                  Registrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
