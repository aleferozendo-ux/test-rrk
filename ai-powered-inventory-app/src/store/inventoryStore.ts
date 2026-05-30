import { create } from "zustand";
import { Product, Movement, ChatMessage } from "../types";

const initialProducts: Product[] = [
  {
    id: "1",
    name: "Notebook Dell Inspiron",
    category: "Eletrônicos",
    quantity: 12,
    minStock: 5,
    price: 3499.9,
    supplier: "Dell Brasil",
    lastUpdated: "2025-01-10",
    sku: "NOTE-DELL-001",
  },
  {
    id: "2",
    name: "Mouse Logitech MX Master",
    category: "Eletrônicos",
    quantity: 3,
    minStock: 10,
    price: 349.9,
    supplier: "Logitech",
    lastUpdated: "2025-01-08",
    sku: "MOUS-LOG-002",
  },
  {
    id: "3",
    name: "Café Gourmet 500g",
    category: "Alimentos",
    quantity: 45,
    minStock: 20,
    price: 32.9,
    supplier: "Café Premium Ltda",
    lastUpdated: "2025-01-12",
    sku: "CAFE-GOUR-003",
  },
  {
    id: "4",
    name: "Camiseta Polo G",
    category: "Vestuário",
    quantity: 2,
    minStock: 15,
    price: 89.9,
    supplier: "Moda Brasil",
    lastUpdated: "2025-01-05",
    sku: "CAM-POL-004",
  },
  {
    id: "5",
    name: "Chave de Fenda Phillips",
    category: "Ferramentas",
    quantity: 30,
    minStock: 8,
    price: 24.9,
    supplier: "Tramontina",
    lastUpdated: "2025-01-11",
    sku: "FERR-CFP-005",
  },
  {
    id: "6",
    name: "Detergente Líquido 5L",
    category: "Limpeza",
    quantity: 8,
    minStock: 10,
    price: 18.5,
    supplier: "Ypê",
    lastUpdated: "2025-01-09",
    sku: "LIMP-DET-006",
  },
  {
    id: "7",
    name: "Resma Papel A4",
    category: "Escritório",
    quantity: 60,
    minStock: 25,
    price: 29.9,
    supplier: "Chamex",
    lastUpdated: "2025-01-13",
    sku: "ESC-PAP-007",
  },
  {
    id: "8",
    name: "Teclado Mecânico RGB",
    category: "Eletrônicos",
    quantity: 7,
    minStock: 6,
    price: 499.9,
    supplier: "HyperX",
    lastUpdated: "2025-01-07",
    sku: "TEC-MEC-008",
  },
];

const initialMovements: Movement[] = [
  {
    id: "m1",
    productId: "1",
    productName: "Notebook Dell Inspiron",
    type: "entrada",
    quantity: 5,
    date: "2025-01-10",
    reason: "Compra de reposição",
    user: "Admin",
  },
  {
    id: "m2",
    productId: "2",
    productName: "Mouse Logitech MX Master",
    type: "saida",
    quantity: 7,
    date: "2025-01-08",
    reason: "Venda para cliente",
    user: "Admin",
  },
  {
    id: "m3",
    productId: "4",
    productName: "Camiseta Polo G",
    type: "saida",
    quantity: 13,
    date: "2025-01-05",
    reason: "Venda em atacado",
    user: "Admin",
  },
  {
    id: "m4",
    productId: "3",
    productName: "Café Gourmet 500g",
    type: "entrada",
    quantity: 30,
    date: "2025-01-12",
    reason: "Compra programada",
    user: "Admin",
  },
  {
    id: "m5",
    productId: "6",
    productName: "Detergente Líquido 5L",
    type: "saida",
    quantity: 2,
    date: "2025-01-09",
    reason: "Uso interno",
    user: "Admin",
  },
];

interface InventoryStore {
  products: Product[];
  movements: Movement[];
  chatMessages: ChatMessage[];
  isChatOpen: boolean;
  isAiThinking: boolean;
  activeTab: "dashboard" | "products" | "movements" | "reports";

  // Actions
  addProduct: (product: Omit<Product, "id" | "lastUpdated">) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addMovement: (movement: Omit<Movement, "id" | "date">) => void;
  sendChatMessage: (content: string) => void;
  setChatOpen: (open: boolean) => void;
  setActiveTab: (tab: InventoryStore["activeTab"]) => void;
}

function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

function generateAiResponse(
  userMessage: string,
  products: Product[],
  movements: Movement[]
): string {
  const msg = userMessage.toLowerCase();

  // Análise do estoque
  const lowStockProducts = products.filter((p) => p.quantity <= p.minStock);
  const criticalProducts = products.filter((p) => p.quantity === 0);
  const totalValue = products.reduce(
    (sum, p) => sum + p.price * p.quantity,
    0
  );
  const totalItems = products.reduce((sum, p) => sum + p.quantity, 0);

  // Categorias
  const categories: Record<string, { qty: number; value: number }> = {};
  products.forEach((p) => {
    if (!categories[p.category]) categories[p.category] = { qty: 0, value: 0 };
    categories[p.category].qty += p.quantity;
    categories[p.category].value += p.price * p.quantity;
  });

  // Movimentações recentes
  const recentMoves = [...movements]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  if (
    msg.includes("estoque crítico") ||
    msg.includes("critico") ||
    msg.includes("crítico") ||
    msg.includes("zerado") ||
    msg.includes("zero")
  ) {
    if (criticalProducts.length === 0) {
      return "✅ **Ótima notícia!** Nenhum produto está com estoque zerado no momento. Continue monitorando para manter esse bom resultado!";
    }
    return `🚨 **Produtos com estoque ZERADO:**\n\n${criticalProducts
      .map((p) => `• **${p.name}** (SKU: ${p.sku}) - Fornecedor: ${p.supplier}`)
      .join("\n")}\n\n⚡ Recomendo realizar pedidos de reposição imediatamente para evitar ruptura de vendas.`;
  }

  if (
    msg.includes("baixo estoque") ||
    msg.includes("abaixo") ||
    msg.includes("repor") ||
    msg.includes("reposição") ||
    msg.includes("reabastecer")
  ) {
    if (lowStockProducts.length === 0) {
      return "✅ **Todos os produtos estão acima do estoque mínimo!** Nenhuma ação imediata necessária.";
    }
    return `⚠️ **Produtos abaixo do estoque mínimo (${lowStockProducts.length} itens):**\n\n${lowStockProducts
      .map(
        (p) =>
          `• **${p.name}** — Atual: ${p.quantity} | Mínimo: ${p.minStock} | Falta: ${p.minStock - p.quantity} unid. | Fornecedor: ${p.supplier}`
      )
      .join(
        "\n"
      )}\n\n📋 **Sugestão:** Emita ordens de compra para esses itens o quanto antes para garantir continuidade operacional.`;
  }

  if (
    msg.includes("valor") ||
    msg.includes("patrimônio") ||
    msg.includes("total") ||
    msg.includes("quanto vale")
  ) {
    return `💰 **Resumo Financeiro do Estoque:**\n\n• **Valor total em estoque:** R$ ${totalValue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}\n• **Total de itens:** ${totalItems.toLocaleString("pt-BR")} unidades\n• **Produtos cadastrados:** ${products.length}\n\n📊 **Por categoria:**\n${Object.entries(categories)
      .sort((a, b) => b[1].value - a[1].value)
      .map(
        ([cat, data]) =>
          `• ${cat}: R$ ${data.value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} (${data.qty} unid.)`
      )
      .join("\n")}`;
  }

  if (
    msg.includes("movimentação") ||
    msg.includes("movimentações") ||
    msg.includes("histórico") ||
    msg.includes("últimas") ||
    msg.includes("recente")
  ) {
    return `📦 **Últimas movimentações registradas:**\n\n${recentMoves
      .map(
        (m) =>
          `• [${m.date}] **${m.type.toUpperCase()}** — ${m.productName}: ${m.quantity} unid. | Motivo: ${m.reason}`
      )
      .join("\n")}\n\n_Acesse a aba "Movimentações" para ver o histórico completo._`;
  }

  if (
    msg.includes("categoria") ||
    msg.includes("categorias") ||
    msg.includes("segmento")
  ) {
    return `📂 **Distribuição por Categoria:**\n\n${Object.entries(categories)
      .sort((a, b) => b[1].qty - a[1].qty)
      .map(
        ([cat, data]) =>
          `• **${cat}:** ${data.qty} unidades — R$ ${data.value.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`
      )
      .join("\n")}\n\n💡 A categoria com maior valor em estoque é **${
      Object.entries(categories).sort((a, b) => b[1].value - a[1].value)[0][0]
    }**.`;
  }

  if (
    msg.includes("produto mais caro") ||
    msg.includes("maior preço") ||
    msg.includes("mais valioso")
  ) {
    const sorted = [...products].sort((a, b) => b.price - a.price);
    return `💎 **Top 3 produtos mais caros:**\n\n${sorted
      .slice(0, 3)
      .map(
        (p, i) =>
          `${i + 1}. **${p.name}** — R$ ${p.price.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} (${p.quantity} em estoque)`
      )
      .join("\n")}`;
  }

  if (
    msg.includes("fornecedor") ||
    msg.includes("fornecedores") ||
    msg.includes("supplier")
  ) {
    const suppliers: Record<string, number> = {};
    products.forEach((p) => {
      suppliers[p.supplier] = (suppliers[p.supplier] || 0) + 1;
    });
    return `🏭 **Fornecedores cadastrados:**\n\n${Object.entries(suppliers)
      .map(([s, count]) => `• **${s}** — ${count} produto(s)`)
      .join("\n")}`;
  }

  if (
    msg.includes("ajuda") ||
    msg.includes("help") ||
    msg.includes("o que você") ||
    msg.includes("pode fazer") ||
    msg.includes("comandos")
  ) {
    return `🤖 **Olá! Sou o StockAI, seu assistente de estoque!**\n\nPosso te ajudar com:\n\n📊 **Análises:**\n• "Mostre o valor total do estoque"\n• "Quais categorias temos?"\n• "Qual o produto mais caro?"\n\n⚠️ **Alertas:**\n• "Quais produtos precisam de reposição?"\n• "Tem algum estoque crítico ou zerado?"\n\n📦 **Histórico:**\n• "Mostre as últimas movimentações"\n• "Histórico recente"\n\n🏭 **Fornecedores:**\n• "Liste os fornecedores"\n\nPergunte à vontade! 😊`;
  }

  if (
    msg.includes("olá") ||
    msg.includes("ola") ||
    msg.includes("oi") ||
    msg.includes("bom dia") ||
    msg.includes("boa tarde") ||
    msg.includes("boa noite")
  ) {
    return `👋 **Olá! Bem-vindo ao StockAI!**\n\nSou seu assistente inteligente de controle de estoque. Atualmente você tem:\n\n• 📦 **${products.length} produtos** cadastrados\n• ⚠️ **${lowStockProducts.length} produtos** abaixo do estoque mínimo\n• 💰 **R$ ${totalValue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}** em estoque\n\nComo posso te ajudar hoje? Digite "ajuda" para ver o que posso fazer!`;
  }

  if (msg.includes("relatório") || msg.includes("relatorio") || msg.includes("resumo")) {
    return `📋 **RELATÓRIO GERAL DO ESTOQUE**\n\n**📦 Inventário:**\n• Total de produtos: ${products.length}\n• Total de itens: ${totalItems.toLocaleString("pt-BR")} unidades\n• Valor total: R$ ${totalValue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}\n\n**⚠️ Alertas:**\n• Produtos abaixo do mínimo: ${lowStockProducts.length}\n• Produtos zerados: ${criticalProducts.length}\n\n**📂 Categorias:** ${Object.keys(categories).length} categorias ativas\n\n**📅 Movimentações:** ${movements.length} registros no histórico\n\n💡 **Recomendação:** ${lowStockProducts.length > 0 ? `Priorize a reposição de ${lowStockProducts.length} produto(s) que estão abaixo do estoque mínimo.` : "Estoque em boas condições! Continue monitorando regularmente."}`;
  }

  // Busca por produto específico
  const foundProduct = products.find(
    (p) =>
      p.name.toLowerCase().includes(msg) ||
      p.sku.toLowerCase().includes(msg) ||
      msg.includes(p.name.toLowerCase())
  );

  if (foundProduct) {
    const status =
      foundProduct.quantity === 0
        ? "🔴 ZERADO"
        : foundProduct.quantity <= foundProduct.minStock
        ? "🟡 BAIXO"
        : "🟢 OK";
    return `🔍 **Produto encontrado:**\n\n• **Nome:** ${foundProduct.name}\n• **SKU:** ${foundProduct.sku}\n• **Categoria:** ${foundProduct.category}\n• **Quantidade:** ${foundProduct.quantity} unidades ${status}\n• **Estoque Mínimo:** ${foundProduct.minStock}\n• **Preço:** R$ ${foundProduct.price.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}\n• **Fornecedor:** ${foundProduct.supplier}\n• **Última atualização:** ${foundProduct.lastUpdated}`;
  }

  return `🤔 Não entendi bem sua pergunta. Aqui estão algumas coisas que posso te ajudar:\n\n• "Quais produtos precisam de **reposição**?"\n• "Mostre o **valor total** do estoque"\n• "Tem estoque **crítico**?"\n• "**Últimas movimentações**"\n• "**Relatório** geral"\n\nOu pergunte sobre um produto específico pelo nome! Digite **"ajuda"** para mais opções.`;
}

export const useInventoryStore = create<InventoryStore>((set, get) => ({
  products: initialProducts,
  movements: initialMovements,
  chatMessages: [
    {
      id: "welcome",
      role: "assistant",
      content:
        "👋 **Olá! Sou o StockAI!**\n\nEstou aqui para te ajudar a gerenciar seu estoque de forma inteligente. Posso analisar seus dados, alertar sobre produtos em falta e muito mais!\n\nDigite **\"ajuda\"** para ver tudo que posso fazer. 🚀",
      timestamp: new Date().toISOString(),
    },
  ],
  isChatOpen: false,
  isAiThinking: false,
  activeTab: "dashboard",

  addProduct: (productData) => {
    const newProduct: Product = {
      ...productData,
      id: generateId(),
      lastUpdated: new Date().toISOString().split("T")[0],
    };
    set((state) => ({ products: [...state.products, newProduct] }));
  },

  updateProduct: (id, updates) => {
    set((state) => ({
      products: state.products.map((p) =>
        p.id === id
          ? { ...p, ...updates, lastUpdated: new Date().toISOString().split("T")[0] }
          : p
      ),
    }));
  },

  deleteProduct: (id) => {
    set((state) => ({
      products: state.products.filter((p) => p.id !== id),
    }));
  },

  addMovement: (movementData) => {
    const newMovement: Movement = {
      ...movementData,
      id: generateId(),
      date: new Date().toISOString().split("T")[0],
    };

    set((state) => {
      const updatedProducts = state.products.map((p) => {
        if (p.id === movementData.productId) {
          let newQty = p.quantity;
          if (movementData.type === "entrada") newQty += movementData.quantity;
          else if (movementData.type === "saida")
            newQty = Math.max(0, newQty - movementData.quantity);
          else newQty = movementData.quantity;
          return {
            ...p,
            quantity: newQty,
            lastUpdated: new Date().toISOString().split("T")[0],
          };
        }
        return p;
      });

      return {
        movements: [newMovement, ...state.movements],
        products: updatedProducts,
      };
    });
  },

  sendChatMessage: (content) => {
    const userMessage: ChatMessage = {
      id: generateId(),
      role: "user",
      content,
      timestamp: new Date().toISOString(),
    };

    set((state) => ({
      chatMessages: [...state.chatMessages, userMessage],
      isAiThinking: true,
    }));

    setTimeout(() => {
      const { products, movements } = get();
      const aiContent = generateAiResponse(content, products, movements);
      const aiMessage: ChatMessage = {
        id: generateId(),
        role: "assistant",
        content: aiContent,
        timestamp: new Date().toISOString(),
      };

      set((state) => ({
        chatMessages: [...state.chatMessages, aiMessage],
        isAiThinking: false,
      }));
    }, 1000 + Math.random() * 800);
  },

  setChatOpen: (open) => set({ isChatOpen: open }),
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
