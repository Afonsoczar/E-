export interface Product {
  id: string;
  name: string;
  price: number;
  unit: string;
  store: string;
  location: string;
  lastUpdated: string;
  category: string;
  image?: string;
}

export interface ShoppingItem {
  product: Product;
  quantity: number;
}

export interface AiShoppingListRequest {
  query: string;
}

export interface AiSuggestion {
  originalQuery: string;
  suggestedItems: {
    searchTerm: string;
    quantityEstimate: string;
    reason: string;
  }[];
}
