import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Search, Loader2, Info, ChevronRight, X, AlertCircle } from 'lucide-react';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import SettingsModal, { ApiConfig } from './components/SettingsModal';
import CartSidebar from './components/CartSidebar';
import { MOCK_PRODUCTS, COMMON_SEARCH_TERMS, QUICK_CATEGORIES } from './constants';
import { Product, AiSuggestion } from './types';
import { generateSmartShoppingList } from './services/geminiService';
import { searchSefazProducts, DEFAULT_API_URL } from './services/sefazApi';

const App: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [cart, setCart] = useState<Product[]>([]);
  const [isSmartMode, setIsSmartMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  
  // Abort controller to cancel stale requests
  const abortControllerRef = useRef<AbortController | null>(null);

  // Settings & API State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [apiConfig, setApiConfig] = useState<ApiConfig>({
    useRealApi: false,
    apiToken: '',
    apiUrl: DEFAULT_API_URL,
    enableCorsProxy: false,
    proxyProvider: 'corsproxy'
  });

  // Calculate Price Statistics for the "Thermometer"
  const priceStats = useMemo(() => {
    if (filteredProducts.length === 0) return undefined;
    const prices = filteredProducts.map(p => p.price);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
      avg: prices.reduce((a, b) => a + b, 0) / prices.length
    };
  }, [filteredProducts]);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedConfig = localStorage.getItem('eplus_api_config');
    if (savedConfig) {
      setApiConfig(JSON.parse(savedConfig));
    }
  }, []);

  const handleSaveSettings = (config: ApiConfig) => {
    setApiConfig(config);
    localStorage.setItem('eplus_api_config', JSON.stringify(config));
    // Reset search when switching modes
    setSearchTerm('');
    setFilteredProducts(config.useRealApi ? [] : MOCK_PRODUCTS);
    setErrorMsg('');
  };
  
  // AI State
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<AiSuggestion | null>(null);

  // Core Search Logic
  const performSearch = useCallback(async (term: string) => {
    // Basic validation
    if (!term.trim()) {
      setFilteredProducts(apiConfig.useRealApi ? [] : MOCK_PRODUCTS);
      return;
    }
    if (term.trim().length < 3) {
      if (apiConfig.useRealApi) {
        setErrorMsg("Digite pelo menos 3 letras para pesquisar.");
        setFilteredProducts([]);
      }
      return;
    }

    setShowSuggestions(false); // Hide suggestions when searching

    if (apiConfig.useRealApi) {
      if (!apiConfig.apiToken) {
        setErrorMsg("Token da API não configurado. Vá em configurações.");
        return;
      }
      
      // Cancel previous request if exists
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      // Create new controller
      const newController = new AbortController();
      abortControllerRef.current = newController;

      setIsLoading(true);
      setErrorMsg('');
      
      try {
        const results = await searchSefazProducts(
            term, 
            apiConfig.apiToken, 
            apiConfig.apiUrl, 
            apiConfig.enableCorsProxy,
            apiConfig.proxyProvider,
            newController.signal
        );
        // Sort by price ascending
        const sorted = [...results].sort((a, b) => a.price - b.price);
        setFilteredProducts(sorted);
        if (results.length === 0) setErrorMsg("Nenhum produto encontrado. Tente um termo mais simples.");
      } catch (err: any) {
        if (err.name === 'AbortError') {
            console.log("Search aborted");
            return; // Don't update UI state for aborted requests
        }
        console.error(err);
        setErrorMsg(err.message || "Erro ao conectar na API.");
        setFilteredProducts([]);
      } finally {
        // Only turn off loading if this is still the active request
        if (abortControllerRef.current === newController) {
             setIsLoading(false);
        }
      }
    } else {
      // Mock Search
      const termLower = term.toLowerCase();
      const results = MOCK_PRODUCTS.filter(
        p => 
          p.name.toLowerCase().includes(termLower) || 
          p.store.toLowerCase().includes(termLower) ||
          p.category.toLowerCase().includes(termLower)
      );
      results.sort((a, b) => a.price - b.price);
      setFilteredProducts(results);
    }
  }, [apiConfig]);

  // Debounce search input for Real API
  useEffect(() => {
    if (isSmartMode) return;

    const timeoutId = setTimeout(() => {
        if (searchTerm.length >= 3) {
            performSearch(searchTerm);
        }
    }, apiConfig.useRealApi ? 800 : 300);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, isSmartMode, performSearch, apiConfig.useRealApi]);


  const handleAddToCart = (product: Product) => {
    setCart(prev => [...prev, product]);
    setIsCartOpen(true); // Open cart to give feedback
  };

  const handleRemoveFromCart = (id: string) => {
      setCart(prev => prev.filter(item => item.id !== id));
  };

  const handleSuggestionClick = (term: string) => {
    setSearchTerm(term);
    setShowSuggestions(false);
    performSearch(term);
  };

  const handleCategoryClick = (term: string) => {
    setSearchTerm(term);
    performSearch(term);
  };

  const handleAiSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsAiLoading(true);
    setAiSuggestion(null);
    setErrorMsg('');

    try {
      // 1. Get AI Breakdown
      const suggestion = await generateSmartShoppingList(aiPrompt);
      setAiSuggestion(suggestion);

      // 2. Find matching products
      const matches: Product[] = [];
      
      // Process suggestions sequentially
      for (const item of suggestion.suggestedItems) {
        if (apiConfig.useRealApi) {
           if (!apiConfig.apiToken) continue;
           try {
             if(item.searchTerm.length < 3) continue;

             const apiResults = await searchSefazProducts(
                 item.searchTerm, 
                 apiConfig.apiToken, 
                 apiConfig.apiUrl,
                 apiConfig.enableCorsProxy,
                 apiConfig.proxyProvider
             );
             if (apiResults.length > 0) {
               apiResults.sort((a, b) => a.price - b.price);
               matches.push(apiResults[0]); // Take cheapest
             }
           } catch (e) {
             console.warn(`Failed to fetch ${item.searchTerm}`, e);
           }
        } else {
           // Mock Search
           const keywords = item.searchTerm.toLowerCase().split(' ');
           const productMatches = MOCK_PRODUCTS.filter(p => 
             keywords.some(k => p.name.toLowerCase().includes(k) || p.category.toLowerCase().includes(k))
           );
           if (productMatches.length > 0) {
             productMatches.sort((a, b) => a.price - b.price);
             matches.push(productMatches[0]);
           }
        }
      }

      setFilteredProducts(matches);
      if (matches.length === 0) setErrorMsg("Não foi possível encontrar produtos correspondentes para sua lista.");

    } catch (error) {
      alert("Desculpe, não consegui processar seu pedido. Tente novamente.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const clearAiMode = () => {
    setAiPrompt('');
    setAiSuggestion(null);
    setSearchTerm('');
    setFilteredProducts(apiConfig.useRealApi ? [] : MOCK_PRODUCTS);
    setErrorMsg('');
  };

  // Filter suggestions
  const currentSuggestions = searchTerm.length > 0 
    ? COMMON_SEARCH_TERMS.filter(t => t.toLowerCase().includes(searchTerm.toLowerCase())).slice(0, 6)
    : [];

  return (
    <div className="min-h-screen flex flex-col text-gray-800" onClick={() => setShowSuggestions(false)}>
      <Header 
        cartCount={cart.length} 
        isSmartMode={isSmartMode}
        onToggleSmartMode={() => {
            setIsSmartMode(!isSmartMode);
            if(isSmartMode) clearAiMode();
        }}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Cart Sidebar */}
      <div 
        className="fixed right-4 bottom-4 z-40 bg-blue-600 text-white p-4 rounded-full shadow-lg cursor-pointer hover:bg-blue-700 transition-all md:hidden"
        onClick={() => setIsCartOpen(true)}
      >
          <div className="relative">
             <span className="absolute -top-3 -right-3 bg-red-500 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">{cart.length}</span>
             <Search size={24} className="opacity-0" /> {/* Spacer */}
             <div className="absolute inset-0 flex items-center justify-center">🛍️</div>
          </div>
      </div>

      <CartSidebar 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onRemove={handleRemoveFromCart}
      />

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        onSave={handleSaveSettings}
        currentConfig={apiConfig}
      />

      <main className="flex-grow container mx-auto px-4 py-8">
        
        {/* Intro / Banner */}
        {!isSmartMode && !searchTerm && !apiConfig.useRealApi && (
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 md:p-10 mb-8 text-white shadow-xl animate-fade-in relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
            <div className="relative z-10">
                <h2 className="text-2xl md:text-3xl font-bold mb-2">Compare e Economize em Alagoas</h2>
                <p className="text-blue-100 max-w-xl mb-4">
                Encontre o menor preço, monte sua lista inteligente e saiba exatamente onde comprar.
                </p>
                <button 
                onClick={() => setIsSettingsOpen(true)}
                className="bg-white text-blue-600 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-blue-50 transition-colors"
                >
                Configurar Acesso Oficial
                </button>
            </div>
          </div>
        )}

        {/* Real API Badge */}
        {apiConfig.useRealApi && !isSmartMode && (
          <div className="flex justify-center mb-6">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
              <div className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
              Conectado à SEFAZ {apiConfig.enableCorsProxy && `(Via Proxy)`}
            </span>
          </div>
        )}

        {/* Search Interfaces */}
        <div className="max-w-3xl mx-auto mb-10" onClick={e => e.stopPropagation()}>
          {isSmartMode ? (
            <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-purple-100 transition-all">
              <div className="flex items-center space-x-2 text-purple-600 mb-4 font-semibold">
                <SparklesIcon className="w-5 h-5" />
                <span>Assistente de Compras Inteligente</span>
              </div>
              <form onSubmit={handleAiSearch}>
                <label className="block text-gray-600 mb-2 text-sm">
                  O que você planeja fazer? (Ex: "Churrasco para 5 pessoas")
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="Descreva sua necessidade..."
                    className="flex-grow p-4 bg-gray-50 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                  />
                  <button 
                    type="submit"
                    disabled={isAiLoading}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 rounded-xl font-medium transition-colors flex items-center justify-center disabled:opacity-50"
                  >
                    {isAiLoading ? <Loader2 className="animate-spin" /> : <ChevronRight />}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <>
                <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        {isLoading ? (
                        <Loader2 className="text-blue-500 animate-spin" />
                        ) : (
                        <Search className="text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                        )}
                    </div>
                    <input 
                        ref={searchInputRef}
                        type="text" 
                        placeholder={apiConfig.useRealApi ? "Digite o nome do produto..." : "Busque por produto (Simulação)..."}
                        className={`w-full pl-12 pr-4 py-4 rounded-full border-2 shadow-sm focus:shadow-xl focus:outline-none transition-all text-lg ${
                        apiConfig.useRealApi 
                            ? 'border-blue-100 focus:border-blue-500 bg-blue-50/20' 
                            : 'border-transparent bg-white focus:border-blue-500'
                        }`}
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setShowSuggestions(true);
                        }}
                        onFocus={() => setShowSuggestions(true)}
                        autoComplete="off"
                    />
                    
                    {/* Autocomplete Suggestions */}
                    {showSuggestions && currentSuggestions.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-20">
                            {currentSuggestions.map((term, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSuggestionClick(term)}
                                    className="w-full text-left px-4 py-3 hover:bg-blue-50 text-gray-700 text-sm border-b border-gray-50 last:border-0 transition-colors flex items-center"
                                >
                                    <Search size={14} className="mr-2 text-gray-400" />
                                    {term}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Quick Categories */}
                <div className="mt-4 flex flex-wrap gap-2 justify-center">
                    {QUICK_CATEGORIES.map((cat, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleCategoryClick(cat.term)}
                            className="px-3 py-1 bg-white border border-gray-200 rounded-full text-xs text-gray-600 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm"
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>
            </>
          )}
        </div>

        {/* AI Suggestions Panel */}
        {isSmartMode && aiSuggestion && (
            <div className="mb-8 p-4 bg-purple-50 rounded-xl border border-purple-100 animate-fade-in">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="font-bold text-purple-800 mb-2">Sugestão para: "{aiSuggestion.originalQuery}"</h3>
                    </div>
                    <button onClick={clearAiMode} className="text-purple-400 hover:text-purple-600">
                        <X size={20} />
                    </button>
                </div>
                <div className="flex flex-wrap gap-2">
                    {aiSuggestion.suggestedItems.map((item, idx) => (
                        <span key={idx} className="bg-white text-purple-700 px-3 py-1 rounded-full text-xs border border-purple-200 shadow-sm">
                            {item.searchTerm}
                        </span>
                    ))}
                </div>
            </div>
        )}

        {/* Error Message */}
        {errorMsg && (
          <div className="max-w-3xl mx-auto mb-8 p-4 bg-red-50 text-red-700 rounded-xl flex items-center space-x-2 border border-red-200 animate-in slide-in-from-top-2">
            <AlertCircle size={20} className="flex-shrink-0" />
            <span className="text-sm md:text-base break-words">{errorMsg}</span>
          </div>
        )}

        {/* Results Grid */}
        <div className="mb-4 flex items-center justify-between text-sm text-gray-500">
            <span>{filteredProducts.length} produtos encontrados</span>
            <div className="flex items-center space-x-2">
                 <button 
                    onClick={() => setIsCartOpen(true)}
                    className="hidden md:flex items-center space-x-1 text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                 >
                    <span>Ver Carrinho ({cart.length})</span>
                    <ChevronRight size={14} />
                 </button>
            </div>
        </div>

        {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onAdd={handleAddToCart}
                  stats={priceStats}
                />
            ))}
            </div>
        ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                <Search className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg">
                  {searchTerm ? "Nenhum produto encontrado." : "O que você quer economizar hoje?"}
                </p>
            </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 mt-auto">
        <div className="container mx-auto px-4 text-center">
            <p className="text-xs text-gray-400 max-w-2xl mx-auto">
                {apiConfig.useRealApi 
                  ? "Modo API Oficial SEFAZ-AL." 
                  : "Modo Demonstração."}
                <br/>
                Economiza+ Alagoas AI © 2024
            </p>
        </div>
      </footer>
    </div>
  );
};

// Simple icon wrapper for Sparkles to use in the smart mode card
const SparklesIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    </svg>
);

export default App;