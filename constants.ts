import { Product } from './types';

// Simulate a database of products found in Alagoas supermarkets
export const MOCK_PRODUCTS: Product[] = [
  // Leite
  { id: '1', name: 'Leite UHT Integral Camponesa 1L', price: 4.89, unit: 'un', store: 'Unicompra', location: 'Ponta Verde', lastUpdated: '10 min atrás', category: 'Laticínios' },
  { id: '2', name: 'Leite UHT Integral Camponesa 1L', price: 5.29, unit: 'un', store: 'Palato', location: 'Farol', lastUpdated: '2 horas atrás', category: 'Laticínios' },
  { id: '3', name: 'Leite UHT Desnatado Betânia 1L', price: 4.59, unit: 'un', store: 'Assaí Atacadista', location: 'Tabuleiro', lastUpdated: '1 hora atrás', category: 'Laticínios' },
  
  // Arroz
  { id: '4', name: 'Arroz Parboilizado Tio João 1kg', price: 6.99, unit: 'kg', store: 'GBarbosa', location: 'Stella Maris', lastUpdated: '30 min atrás', category: 'Grãos' },
  { id: '5', name: 'Arroz Branco Emoções 1kg', price: 5.89, unit: 'kg', store: 'Atacadão', location: 'Barro Duro', lastUpdated: '5 min atrás', category: 'Grãos' },

  // Café
  { id: '6', name: 'Café Maratá Tradicional 250g', price: 8.49, unit: 'un', store: 'Supermercado São Domingos', location: 'Centro', lastUpdated: '1 dia atrás', category: 'Bebidas' },
  { id: '7', name: 'Café Santa Clara Premium 250g', price: 9.90, unit: 'un', store: 'Palato', location: 'Ponta Verde', lastUpdated: '15 min atrás', category: 'Bebidas' },

  // Carnes
  { id: '8', name: 'Carne Bovina Patinho', price: 38.90, unit: 'kg', store: 'Bompreço', location: 'Pajuçara', lastUpdated: '45 min atrás', category: 'Açougue' },
  { id: '9', name: 'Carne de Sol', price: 42.00, unit: 'kg', store: 'Mercado da Produção', location: 'Levada', lastUpdated: '2 horas atrás', category: 'Açougue' },
  { id: '10', name: 'Frango Inteiro Congelado', price: 12.50, unit: 'kg', store: 'Assaí Atacadista', location: 'Tabuleiro', lastUpdated: '10 min atrás', category: 'Açougue' },

  // Bebidas
  { id: '11', name: 'Cerveja Heineken 330ml', price: 5.49, unit: 'un', store: 'Carrefour', location: 'Shopping Maceió', lastUpdated: 'Agora', category: 'Bebidas' },
  { id: '12', name: 'Refrigerante Coca-Cola 2L', price: 8.99, unit: 'un', store: 'Unicompra', location: 'Jatiúca', lastUpdated: '20 min atrás', category: 'Bebidas' },

  // Higiene
  { id: '13', name: 'Sabonete Dove Original', price: 3.20, unit: 'un', store: 'Farmácia Pague Menos', location: 'Ponta Verde', lastUpdated: '3 horas atrás', category: 'Higiene' },
  { id: '14', name: 'Papel Higiênico Neve 12un', price: 22.90, unit: 'pct', store: 'GBarbosa', location: 'Cruz das Almas', lastUpdated: '1 hora atrás', category: 'Higiene' },
];

export const STORES = Array.from(new Set(MOCK_PRODUCTS.map(p => p.store)));
export const CATEGORIES = Array.from(new Set(MOCK_PRODUCTS.map(p => p.category)));

export const COMMON_SEARCH_TERMS = [
  "Arroz", "Feijão", "Açúcar", "Café", "Leite", "Manteiga", "Margarina", "Óleo", "Azeite",
  "Macarrão", "Farinha", "Cuscuz", "Biscoito", "Pão", "Torrada",
  "Carne", "Frango", "Peixe", "Ovos", "Queijo", "Presunto", "Iogurte",
  "Sabão", "Detergente", "Amaciante", "Água Sanitária", "Papel Higiênico", "Sabonete", "Shampoo", "Pasta de Dente",
  "Cerveja", "Refrigerante", "Suco", "Água Mineral",
  "Tomate", "Cebola", "Batata", "Banana", "Maçã"
];

export const QUICK_CATEGORIES = [
  { label: "Básico", term: "Arroz" },
  { label: "Açougue", term: "Carne Bovina" },
  { label: "Frango", term: "Frango" },
  { label: "Laticínios", term: "Leite" },
  { label: "Bebidas", term: "Cerveja" },
  { label: "Limpeza", term: "Sabão em Pó" },
  { label: "Higiene", term: "Sabonete" },
  { label: "Hortifruti", term: "Tomate" }
];