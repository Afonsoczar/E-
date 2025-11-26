import React, { useState, useEffect } from 'react';
import { X, Save, ShieldAlert, Globe, Radio, Server } from 'lucide-react';
import { DEFAULT_API_URL } from '../services/sefazApi';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: ApiConfig) => void;
  currentConfig: ApiConfig;
}

export interface ApiConfig {
  useRealApi: boolean;
  apiToken: string;
  apiUrl: string;
  enableCorsProxy: boolean;
  proxyProvider?: 'corsproxy' | 'thingproxy';
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, onSave, currentConfig }) => {
  const [useRealApi, setUseRealApi] = useState(currentConfig.useRealApi);
  const [apiToken, setApiToken] = useState(currentConfig.apiToken);
  const [apiUrl, setApiUrl] = useState(currentConfig.apiUrl);
  const [enableCorsProxy, setEnableCorsProxy] = useState(currentConfig.enableCorsProxy || false);
  const [proxyProvider, setProxyProvider] = useState<'corsproxy' | 'thingproxy'>(currentConfig.proxyProvider || 'corsproxy');

  // Sync state when opening
  useEffect(() => {
    if (isOpen) {
      setUseRealApi(currentConfig.useRealApi);
      setApiToken(currentConfig.apiToken);
      setApiUrl(currentConfig.apiUrl || DEFAULT_API_URL);
      setEnableCorsProxy(currentConfig.enableCorsProxy || false);
      setProxyProvider(currentConfig.proxyProvider || 'corsproxy');
    }
  }, [isOpen, currentConfig]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave({ useRealApi, apiToken, apiUrl, enableCorsProxy, proxyProvider });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-fade-in max-h-[90vh] overflow-y-auto">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-800">Configurações da API</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Toggle Switch */}
          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <span className="font-medium text-gray-800">Usar Dados Reais (API)</span>
              <span className="text-xs text-gray-500">Conectar ao servidor oficial</span>
            </div>
            <button 
              onClick={() => setUseRealApi(!useRealApi)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                useRealApi ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                useRealApi ? 'translate-x-6' : 'translate-x-1'
              }`} />
            </button>
          </div>

          {useRealApi && (
            <div className="space-y-4 pt-2 border-t border-gray-100">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">AppToken</label>
                <input
                  type="password"
                  value={apiToken}
                  onChange={(e) => setApiToken(e.target.value)}
                  placeholder="Cole seu token aqui..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm"
                />
                <p className="text-[10px] text-blue-600 mt-1">
                  Nota: Removemos espaços e quebras de linha automaticamente ao salvar.
                </p>
                <p className="text-[10px] text-red-500 mt-0.5 font-medium">
                  Se receber erro "Autorização não encontrada", verifique se o token foi copiado integralmente.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Endpoint URL</label>
                <div className="relative">
                  <Globe className="absolute left-3 top-2.5 text-gray-400" size={16} />
                  <input
                    type="text"
                    value={apiUrl}
                    onChange={(e) => setApiUrl(e.target.value)}
                    placeholder={DEFAULT_API_URL}
                    className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none text-sm font-mono"
                  />
                </div>
              </div>

              {/* CORS Proxy Section */}
              <div className="bg-purple-50 border border-purple-100 rounded-lg p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-purple-900 flex items-center gap-2">
                    <Radio size={16} className={enableCorsProxy ? "text-purple-600" : "text-gray-400"} />
                    Ativar Proxy de Teste (CORS)
                  </label>
                  <input 
                    type="checkbox" 
                    checked={enableCorsProxy} 
                    onChange={(e) => setEnableCorsProxy(e.target.checked)}
                    className="accent-purple-600 h-4 w-4"
                  />
                </div>
                
                {enableCorsProxy && (
                  <div className="pl-6 border-l-2 border-purple-200 ml-1">
                    <label className="block text-xs font-semibold text-purple-800 mb-1">Provedor Proxy</label>
                    <div className="flex items-center space-x-2 bg-white p-1 rounded border border-purple-100">
                      <Server size={14} className="text-purple-400 ml-2" />
                      <select 
                        value={proxyProvider}
                        onChange={(e) => setProxyProvider(e.target.value as any)}
                        className="w-full text-sm p-1 bg-transparent focus:outline-none text-gray-700"
                      >
                        <option value="corsproxy">CORSProxy.io (Rápido)</option>
                        <option value="thingproxy">ThingProxy (Alternativo)</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start space-x-2">
                <ShieldAlert className="text-yellow-600 flex-shrink-0 mt-0.5" size={16} />
                <p className="text-xs text-yellow-700">
                  Aviso: Nunca use proxies públicos para dados bancários ou senhas.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-gray-50 flex justify-end">
          <button 
            onClick={handleSave}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Save size={18} />
            <span>Salvar Alterações</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;