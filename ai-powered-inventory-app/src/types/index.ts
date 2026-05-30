export type Category =
  | "Eletrônicos"
  | "Alimentos"
  | "Vestuário"
  | "Ferramentas"
  | "Limpeza"
  | "Escritório"
  | "Outros";

export interface Product {
  id: string;
  name: string;
  category: Category;
  quantity: number;
  minStock: number;
  price: number;
  supplier: string;
  lastUpdated: string;
  sku: string;
}

export interface Movement {
  id: string;
  productId: string;
  productName: string;
  type: "entrada" | "saida" | "ajuste";
  quantity: number;
  date: string;
  reason: string;
  user: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}
