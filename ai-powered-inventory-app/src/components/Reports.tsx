import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useInventoryStore } from "../store/inventoryStore";
import { TrendingUp, TrendingDown, Package, DollarSign } from "lucide-react";

const COLORS = ["#6366f1", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#ec4899"];

export default function Reports() {
  const { products, movements } = useInventoryStore();

  // Category distribution
  const catValue: Record<string, number> = {};
  const catQty: Record<string, number> = {};
  products.forEach((p) => {
    catValue[p.category] = (catValue[p.category] || 0) + p.price * p.quantity;
    catQty[p.category] = (catQty[p.category] || 0) + p.quantity;
  });

  const catBarData = Object.entries(catValue)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }));

  void catQty; // used only for health chart via products directly

  // Movement timeline (group by date)
  const movByDate: Record<string, { entradas: number; saidas: number }> = {};
  movements.forEach((m) => {
    if (!movByDate[m.date]) movByDate[m.date] = { entradas: 0, saidas: 0 };
    if (m.type === "entrada") movByDate[m.date].entradas += m.quantity;
    if (m.type === "saida") movByDate[m.date].saidas += m.quantity;
  });
  const lineData = Object.entries(movByDate)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, v]) => ({ date: date.slice(5), ...v }));

  // Stock health
  const okProducts = products.filter((p) => p.quantity > p.minStock).length;
  const lowProducts = products.filter((p) => p.quantity <= p.minStock && p.quantity > 0).length;
  const zeroProducts = products.filter((p) => p.quantity === 0).length;

  const healthData = [
    { name: "Normal", value: okProducts, color: "#10b981" },
    { name: "Baixo", value: lowProducts, color: "#f59e0b" },
    { name: "Zerado", value: zeroProducts, color: "#ef4444" },
  ];

  const totalValue = products.reduce((s, p) => s + p.price * p.quantity, 0);
  const avgPrice =
    products.length > 0
      ? products.reduce((s, p) => s + p.price, 0) / products.length
      : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Relatórios</h2>
        <p className="text-gray-500 text-sm mt-1">
          Análises detalhadas do seu inventário
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Valor Total",
            value: `R$ ${totalValue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
            icon: DollarSign,
            color: "bg-indigo-500",
          },
          {
            label: "Preço Médio",
            value: `R$ ${avgPrice.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
            icon: TrendingUp,
            color: "bg-cyan-500",
          },
          {
            label: "Produtos OK",
            value: `${okProducts} / ${products.length}`,
            icon: Package,
            color: "bg-green-500",
          },
          {
            label: "Movimentações",
            value: movements.length,
            icon: TrendingDown,
            color: "bg-purple-500",
          },
        ].map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4"
          >
            <div className={`${color} p-3 rounded-xl text-white flex-shrink-0`}>
              <Icon size={20} />
            </div>
            <div>
              <p className="text-xs text-gray-500">{label}</p>
              <p className="text-lg font-bold text-gray-900">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Category Value Bar */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-base font-semibold text-gray-800 mb-4">
            Valor em Estoque por Categoria
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={catBarData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `R$${(v/1000).toFixed(0)}k`} />
              <Tooltip
                formatter={(v: unknown) => [
                  `R$ ${Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
                  "Valor",
                ]}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {catBarData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Health Pie */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-base font-semibold text-gray-800 mb-4">
            Saúde do Estoque
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={healthData}
                cx="50%"
                cy="45%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
              >
                {healthData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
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
          <div className="mt-2 space-y-2">
            {healthData.map((h) => (
              <div key={h.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: h.color }}
                  />
                  <span className="text-gray-600">{h.name}</span>
                </div>
                <span className="font-semibold text-gray-900">{h.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Movement Timeline */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-base font-semibold text-gray-800 mb-4">
          Linha do Tempo de Movimentações
        </h3>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={lineData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="entradas"
              stroke="#10b981"
              strokeWidth={2}
              dot={{ r: 4 }}
              name="Entradas"
            />
            <Line
              type="monotone"
              dataKey="saidas"
              stroke="#ef4444"
              strokeWidth={2}
              dot={{ r: 4 }}
              name="Saídas"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-base font-semibold text-gray-800 mb-4">
          Produtos por Valor em Estoque
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left pb-3 text-xs font-semibold text-gray-500 uppercase">Produto</th>
                <th className="text-left pb-3 text-xs font-semibold text-gray-500 uppercase">Categoria</th>
                <th className="text-right pb-3 text-xs font-semibold text-gray-500 uppercase">Qtd</th>
                <th className="text-right pb-3 text-xs font-semibold text-gray-500 uppercase">Preço Unit.</th>
                <th className="text-right pb-3 text-xs font-semibold text-gray-500 uppercase">Valor Total</th>
                <th className="text-right pb-3 text-xs font-semibold text-gray-500 uppercase">% Estoque</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {[...products]
                .sort((a, b) => b.price * b.quantity - a.price * a.quantity)
                .map((p) => {
                  const pValue = p.price * p.quantity;
                  const pct = totalValue > 0 ? (pValue / totalValue) * 100 : 0;
                  return (
                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 text-sm font-medium text-gray-900">{p.name}</td>
                      <td className="py-3 text-sm text-gray-500">{p.category}</td>
                      <td className="py-3 text-sm text-right text-gray-700">{p.quantity}</td>
                      <td className="py-3 text-sm text-right text-gray-700">
                        R$ {p.price.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 text-sm font-semibold text-right text-gray-900">
                        R$ {pValue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <div className="w-16 bg-gray-100 rounded-full h-1.5">
                            <div
                              className="bg-indigo-500 h-1.5 rounded-full"
                              style={{ width: `${Math.min(pct, 100)}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500 w-10 text-right">
                            {pct.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
