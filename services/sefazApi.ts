import { Product } from '../types';

// Official Endpoint from PDF (Page 5 & 6)
export const DEFAULT_API_URL = "http://api.sefaz.al.gov.br/sfz-economiza-alagoas-api/api/public/produto/pesquisa";

// Default to Maceió IBGE code if no location provided
const DEFAULT_IBGE_CODE = 2704302; 

// Cache configuration
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes
const searchCache = new Map<string, { data: Product[], timestamp: number }>();

// Helper to sanitize query for legacy databases
const normalizeQuery = (text: string): string => {
  return text
    .normalize('NFD').replace(/[\u0300-\u036f]/g, "") // Remove accents (Feijão -> Feijao)
    .replace(/-/g, ' ') // Replace dashes with spaces (Coca-cola -> Coca cola)
    .replace(/[^a-zA-Z0-9 ]/g, '') // Remove other special chars
    .toUpperCase()
    .trim();
};

export const searchSefazProducts = async (
  query: string, 
  token: string, 
  baseUrl: string = DEFAULT_API_URL,
  useCorsProxy: boolean = false,
  proxyProvider: 'corsproxy' | 'thingproxy' = 'corsproxy',
  signal?: AbortSignal
): Promise<Product[]> => {
  try {
    // Validation per API Error: "Descrição do produto deve conter de 3 a 50 caracteres."
    if (!query || query.trim().length < 3) {
        throw new Error("A pesquisa deve conter pelo menos 3 caracteres.");
    }

    const cleanQuery = normalizeQuery(query);
    const cacheKey = `${cleanQuery}-${baseUrl}`;

    // 1. Check Cache (Only if not aborted)
    if (!signal?.aborted) {
        const cachedEntry = searchCache.get(cacheKey);
        if (cachedEntry && (Date.now() - cachedEntry.timestamp < CACHE_TTL)) {
            console.log("Serving from cache:", cleanQuery);
            return cachedEntry.data;
        }
    }

    // Aggressively remove all whitespace/newlines from token to prevent paste errors
    const cleanToken = token.replace(/\s+/g, '');

    // The PDF specifies a POST request with a JSON body.
    const requestBody = {
      produto: {
        descricao: cleanQuery 
      },
      estabelecimento: {
        municipio: {
          codigoIBGE: DEFAULT_IBGE_CODE
        }
      },
      dias: 7, // Using 7 days (1 week) to ensure recent prices. Max is 10.
      pagina: 1,
      registrosPorPagina: 100,
      // Undocumented fallback: Inject token in body in case headers are stripped by proxy/firewall
      appToken: cleanToken
    };

    let finalUrl = baseUrl;

    // Proxy Configuration
    if (useCorsProxy) {
        if (proxyProvider === 'thingproxy') {
            finalUrl = `https://thingproxy.freeboard.io/fetch/${baseUrl}`;
        } else {
            // corsproxy.io simply takes the url as a param
            finalUrl = `https://corsproxy.io/?${encodeURIComponent(baseUrl)}`;
        }
    }
    
    console.log(`Fetching from: ${finalUrl} (Term: ${cleanQuery})`);

    const response = await fetch(finalUrl, {
      method: 'POST',
      signal: signal, // Connect the AbortController
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'AppToken': cleanToken, // Header strictly per Page 5 of PDF
        'app-token': cleanToken, // Redundant lowercase header
        'Accept': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate', // Force fresh request
        'Pragma': 'no-cache'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      let errorMessage = `Erro HTTP ${response.status}`;
      try {
        const errorData = await response.json();
        if (errorData.message) {
            errorMessage = `SEFAZ: ${errorData.message}`;
        } else if (errorData.error) {
            errorMessage = `SEFAZ: ${errorData.error}`;
        }
      } catch (e) {
        const errorText = await response.text();
        if (errorText) errorMessage = `Erro: ${errorText.substring(0, 100)}`;
      }
      
      console.error("API Error Details:", errorMessage);
      
      if (errorMessage.includes('Autorização') || response.status === 403 || response.status === 401) {
          throw new Error(`${errorMessage} (Verifique se o Token foi copiado corretamente sem caracteres extras)`);
      }
      
      throw new Error(errorMessage);
    }

    const data: any = await response.json();
    
    // Parse response
    const items = data.conteudo || [];

    const parsedResults = items.map((item: any, index: number) => {
      const prod = item.produto || {};
      const estab = item.estabelecimento || {};
      const venda = prod.venda || {};
      const end = estab.endereco || {};

      return {
        id: prod.cod_barras || prod.gtin || `sefaz-${index}`,
        name: prod.descricao || 'Produto sem nome',
        price: parseFloat(venda.valorVenda || 0),
        unit: prod.unidadeMedida || 'un',
        store: estab.nomeFantasia || estab.razaoSocial || 'Mercado Local',
        location: end.bairro || end.municipio || 'Alagoas',
        lastUpdated: venda.dataVenda 
          ? new Date(venda.dataVenda).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute:'2-digit' }) 
          : 'Recentemente',
        category: getCategoryFromNcm(prod.ncm),
        image: undefined
      };
    });

    // 2. Save to Cache
    if (parsedResults.length > 0) {
      searchCache.set(cacheKey, { data: parsedResults, timestamp: Date.now() });
    }

    return parsedResults;

  } catch (error: any) {
    if (error.name === 'AbortError') {
        throw error; // Allow component to handle abort
    }
    console.error("Failed to fetch from SEFAZ:", error);
    
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
        throw new Error("Erro de Rede ou Bloqueio CORS. Certifique-se de ativar o Proxy nas configurações.");
    }
    throw error;
  }
};

// Helper to deduce a category from NCM code
function getCategoryFromNcm(ncm: string): string {
  if (!ncm) return 'Geral';
  const prefix = ncm.substring(0, 2);
  
  const categories: {[key: string]: string} = {
    '02': 'Carnes',
    '03': 'Peixes',
    '04': 'Laticínios',
    '07': 'Hortifruti',
    '08': 'Frutas',
    '09': 'Café/Chá',
    '10': 'Cereais',
    '11': 'Farinhas',
    '15': 'Óleos',
    '16': 'Conservas',
    '17': 'Açúcares',
    '19': 'Padaria',
    '20': 'Vegetais',
    '21': 'Molhos/Sopas',
    '22': 'Bebidas',
    '33': 'Higiene',
    '34': 'Limpeza'
  };

  return categories[prefix] || 'Diversos';
}