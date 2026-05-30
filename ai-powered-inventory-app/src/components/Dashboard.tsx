import {
  Package,
  TrendingDown,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useInventoryStore } from "../store/inventoryStore";

const COLORS = [
  "#6366f1",
  "#8b5cf6",
  "#06b6d4",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
];

export default function Dashboard() {
  const { products, movements } = useInventoryStore();

  const totalValue = products.reduce((s, p) => s + p.price * p.quantity, 0);
  const totalItems = products.reduce((s, p) => s + p.quantity, 0);
  const lowStock = products.filter((p) => p.quantity <= p.minStock && p.quantity > 0);
  const zeroStock = products.filter((p) => p.quantity === 0);

  // Category pie data
  const catMap: Record<string, number> = {};
  products.forEach((p) => {
    catMap[p.category] = (catMap[p.category] || 0) + p.quantity;
  });
  const pieData = Object.entries(catMap).map(([name, value]) => ({ name, value }));

  // Bar chart - top 6 products by value
  const barData = [...products]
    .sort((a, b) => b.price * b.quantity - a.price * a.quantity)
    .slice(0, 6)
    .map((p) => ({
      name: p.name.length > 16 ? p.name.slice(0, 16) + "…" : p.name,
      valor: parseFloat((p.price * p.quantity).toFixed(2)),
    }));

  // Recent movements
  const recent = [...movements]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const statCards = [
    {
      label: "Valor Total em Estoque",
      value: `R$ ${totalValue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: "bg-indigo-500",
      sub: `${products.length} produtos`,
    },
    {
      label: "Total de Itens",
      value: totalItems.toLocaleString("pt-BR"),
      icon: Package,
      color: "bg-cyan-500",
      sub: "unidades em estoque",
    },
    {
      label: "Estoque Baixo",
      value: lowStock.length,
      icon: TrendingDown,
      color: "bg-amber-500",
      sub: "precisam de reposição",
    },
    {
      label: "Sem Estoque",
      value: zeroStock.length,
      icon: AlertTriangle,
      color: "bg-red-500",
      sub: "produtos zerados",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-500 text-sm mt-1">Visão geral do seu estoque</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, sub }) => (
          <div
            key={label}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-start gap-4"
          >
            <div className={`${color} p-3 rounded-xl text-white flex-shrink-0`}>
              <Icon size={22} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
              <p className="text-xs text-gray-400 mt-1">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Bar Chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-base font-semibold text-gray-800 mb-4">
            Top Produtos por Valor em Estoque
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} margin={{ top: 4, right: 10, left: 0, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis
                tickFormatter={(v) =>
                  `R$${(v / 1000).toFixed(0)}k`
                }
                tick={{ fontSize: 11 }}
              />
              <Tooltip
                formatter={(v: unknown) =>
                  [`R$ ${Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`, "Valor"]
                }
              />
              <Bar dataKey="valor" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-base font-semibold text-gray-800 mb-4">
            Itens por Categoria
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="45%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend
                formatter={(value) => (
                  <span className="text-xs text-gray-600">{value}</span>
                )}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Alerts + Recent Movements */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Alerts */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-base font-semibold text-gray-800 mb-4">
            Alertas de Estoque
          </h3>
          <div className="space-y-3">
            {lowStock.length === 0 && zeroStock.length === 0 ? (
              <div className="flex items-center gap-3 text-green-600 bg-green-50 rounded-xl p-4">
                <CheckCircle size={20} />
                <span className="text-sm font-medium">
                  Todos os produtos estão dentro dos limites!
                </span>
              </div>
            ) : (
              <>
                {zeroStock.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 bg-red-50 rounded-xl p-3"
                  >
                    <XCircle size={18} className="text-red-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-red-500">Estoque ZERADO</p>
                    </div>
                    <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                      0 un.
                    </span>
                  </div>
                ))}
                {lowStock.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 bg-amber-50 rounded-xl p-3"
                  >
                    <AlertTriangle
                      size={18}
                      className="text-amber-500 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-amber-600">
                        Mínimo: {p.minStock} un.
                      </p>
                    </div>
                    <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                      {p.quantity} un.
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Recent Movements */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-base font-semibold text-gray-800 mb-4">
            Movimentações Recentes
          </h3>
          <div className="space-y-3">
            {recent.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0"
              >
                <div
                  className={`p-2 rounded-lg flex-shrink-0 ${
                    m.type === "entrada"
                      ? "bg-green-100 text-green-600"
                      : m.type === "saida"
                      ? "bg-red-100 text-red-600"
                      : "bg-blue-100 text-blue-600"
                  }`}
                >
                  {m.type === "entrada" ? (
                    <TrendingUp size={14} />
                  ) : (
                    <TrendingDown size={14} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {m.productName}
                  </p>
                  <p className="text-xs text-gray-400">{m.reason}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p
                    className={`text-sm font-bold ${
                      m.type === "entrada" ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {m.type === "entrada" ? "+" : "-"}
                    {m.quantity}
                  </p>
                  <p className="text-xs text-gray-400">{m.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
