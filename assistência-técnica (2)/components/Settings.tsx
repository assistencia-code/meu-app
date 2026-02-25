
import React, { useRef, useState, useEffect } from 'react';
import { Download, Upload, AlertTriangle, CheckCircle, Database, Search, RefreshCw, Lock, LayoutDashboard, BookOpen, ArrowRight, User, Image as ImageIcon, Trash2, Code, Copy, FileCode } from 'lucide-react';
import { AppView, KnowledgeCase, GeneralGuideline, OperationalProcedure, Manufacturer } from '../types';

interface SettingsProps {
  onExport: () => void;
  onImport: (file: File) => Promise<void>;
  onEmergencyRestore: (type: 'CASES' | 'GUIDELINES' | 'PROCEDURES', data: any[]) => void;
  onChangeView: (view: AppView) => void;
  avatarUrl: string;
  onSaveAvatar: (url: string) => void;
  
  // Dados atuais para geração de código
  currentCases?: KnowledgeCase[];
  currentGuidelines?: GeneralGuideline[];
  currentProcedures?: OperationalProcedure[];
  currentManufacturers?: Manufacturer[];
}

interface StorageItem {
  key: string;
  type: 'CASES' | 'GUIDELINES' | 'PROCEDURES' | 'UNKNOWN';
  count: number;
  data: any[];
}

export const Settings: React.FC<SettingsProps> = ({ 
    onExport, 
    onImport, 
    onEmergencyRestore, 
    onChangeView, 
    avatarUrl, 
    onSaveAvatar,
    currentCases = [],
    currentGuidelines = [],
    currentProcedures = [],
    currentManufacturers = []
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'ERROR'>('IDLE');
  const [message, setMessage] = useState('');
  
  // Code Generation State
  const [showCode, setShowCode] = useState(false);
  
  // Avatar UI state
  const [tempAvatarUrl, setTempAvatarUrl] = useState(avatarUrl);
  
  // PIN Logic
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');

  // States for Recovery Scanner
  const [scannedItems, setScannedItems] = useState<StorageItem[]>([]);
  const [showRecovery, setShowRecovery] = useState(false);

  // Reset authentication when component mounts
  useEffect(() => {
    setIsAuthenticated(false);
    setPin('');
  }, []);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === '1143') {
        setIsAuthenticated(true);
        setPinError('');
    } else {
        setPinError('PIN incorreto. Tente novamente.');
        setPin('');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatus('LOADING');
    setMessage('Lendo arquivo...');

    try {
      await onImport(file);
      setStatus('SUCCESS');
      setMessage('Base de conhecimento atualizada com sucesso!');
      setTimeout(() => setStatus('IDLE'), 3000);
    } catch (error) {
      console.error(error);
      setStatus('ERROR');
      setMessage('Erro ao ler arquivo. Verifique se é um backup válido do Opçãozinho.');
    }

    // Reset input
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  // --- AVATAR LOGIC ---
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setTempAvatarUrl(result);
        onSaveAvatar(result);
        setMessage('Foto de perfil atualizada!');
        setStatus('SUCCESS');
        setTimeout(() => setStatus('IDLE'), 3000);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarUrlSave = () => {
    onSaveAvatar(tempAvatarUrl);
    setMessage('Link da foto salvo!');
    setStatus('SUCCESS');
    setTimeout(() => setStatus('IDLE'), 3000);
  };

  const handleResetAvatar = () => {
    const defaultPath = `opcaozinho.jpg?t=${new Date().getTime()}`;
    setTempAvatarUrl(defaultPath);
    onSaveAvatar(defaultPath);
    setMessage('Redefinido para o arquivo da pasta!');
    setStatus('SUCCESS');
    setTimeout(() => setStatus('IDLE'), 3000);
  };

  // --- SOURCE CODE GENERATOR ---
  const generateSourceCode = () => {
    const code = `
import { KnowledgeCase, GeneralGuideline, OperationalProcedure, Manufacturer } from '@/types';

// --- ARQUIVO MESTRE DE DADOS ---
// Edite este arquivo para adicionar manuais que devem aparecer permanentemente para todos os usuários.
// DICA SOBRE IDs: O 'id' pode ser qualquer string única. Você pode inventar um número (ex: "9001", "9002") ou usar a data atual.

export const INITIAL_CASES: KnowledgeCase[] = ${JSON.stringify(currentCases, null, 2)};

export const INITIAL_GUIDELINES: GeneralGuideline[] = ${JSON.stringify(currentGuidelines, null, 2)};

export const INITIAL_PROCEDURES: OperationalProcedure[] = ${JSON.stringify(currentProcedures, null, 2)};

export const INITIAL_MANUFACTURERS: Manufacturer[] = ${JSON.stringify(currentManufacturers, null, 2)};
`;
    return code.trim();
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(generateSourceCode());
    setMessage('Código copiado! Cole no arquivo initialData.ts');
    setStatus('SUCCESS');
    setTimeout(() => setStatus('IDLE'), 3000);
  };

  // --- RECOVERY LOGIC ---
  const scanStorage = () => {
    const items: StorageItem[] = [];
    
    // Iterate over all localStorage keys
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;

      try {
        const value = localStorage.getItem(key);
        if (!value) continue;

        const parsed = JSON.parse(value);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Detect Type based on content
          const firstItem = parsed[0];
          let type: 'CASES' | 'GUIDELINES' | 'PROCEDURES' | 'UNKNOWN' = 'UNKNOWN';
          
          if (firstItem.description && firstItem.resolution) type = 'CASES';
          else if (firstItem.content && (key.includes('guidelines') || key.includes('regras'))) type = 'GUIDELINES';
          else if (firstItem.content && (key.includes('procedures') || key.includes('manuais'))) type = 'PROCEDURES';
          // Fallback detection
          else if (firstItem.title && firstItem.content) type = 'PROCEDURES'; // Ambiguous, assume procedure
          
          if (type !== 'UNKNOWN') {
            items.push({
              key,
              type,
              count: parsed.length,
              data: parsed
            });
          }
        }
      } catch (e) {
        // Not a JSON or not relevant
      }
    }
    setScannedItems(items);
    setShowRecovery(true);
  };

  const handleRestoreItem = (item: StorageItem) => {
    if (confirm(`Tem certeza que deseja restaurar ${item.count} itens de "${item.key}"? Isso substituirá os dados atuais dessa categoria.`)) {
        onEmergencyRestore(item.type as any, item.data);
        alert('Dados restaurados com sucesso! Verifique a aba Base de Conhecimento.');
    }
  };

  // --- RENDER LOCK SCREEN ---
  if (!isAuthenticated) {
    return (
        <div className="h-full flex items-center justify-center animate-in zoom-in-95 duration-300">
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 max-w-sm w-full text-center">
                <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Lock className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Acesso Restrito</h2>
                <p className="text-slate-500 mb-6 text-sm">
                    Esta área contém configurações sensíveis e o gerenciamento da base de conhecimento.
                </p>
                
                <form onSubmit={handlePinSubmit} className="space-y-4">
                    <div className="relative">
                        <input 
                            type="password" 
                            inputMode="numeric"
                            maxLength={4}
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            placeholder="Digite o PIN (4 dígitos)"
                            className="w-full px-4 py-3 text-center text-lg tracking-widest rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-red-500 outline-none"
                            autoFocus
                        />
                    </div>
                    
                    {pinError && (
                        <p className="text-red-500 text-xs font-semibold animate-pulse">{pinError}</p>
                    )}

                    <button 
                        type="submit"
                        className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-xl transition-colors"
                    >
                        Desbloquear
                    </button>
                </form>
            </div>
        </div>
    );
  }

  // --- RENDER SETTINGS CONTENT ---
  return (
    <div className="animate-in fade-in zoom-in-95 duration-300 pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Painel Administrativo</h1>
        <p className="text-slate-500">Gerenciamento de dados e estatísticas.</p>
      </div>

      {/* --- ADMIN NAVIGATION --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        <button 
            onClick={() => onChangeView(AppView.DASHBOARD)}
            className="group bg-gradient-to-br from-slate-600 to-slate-700 p-6 rounded-2xl shadow-lg shadow-slate-200 text-left relative overflow-hidden transition-all hover:scale-[1.02]"
        >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <LayoutDashboard className="w-24 h-24 text-white" />
            </div>
            <div className="relative z-10 text-white">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4 backdrop-blur-sm">
                    <LayoutDashboard className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold mb-1">Dashboard</h3>
                <p className="text-slate-200 text-sm mb-4">Visualizar estatísticas e métricas de uso.</p>
                <div className="inline-flex items-center text-xs font-bold bg-white/20 px-3 py-1 rounded-full backdrop-blur-md group-hover:bg-white/30 transition-colors">
                    Acessar <ArrowRight className="w-3 h-3 ml-1" />
                </div>
            </div>
        </button>

        <button 
             onClick={() => onChangeView(AppView.KNOWLEDGE_BASE)}
             className="group bg-gradient-to-br from-emerald-500 to-green-600 p-6 rounded-2xl shadow-lg shadow-green-200 text-left relative overflow-hidden transition-all hover:scale-[1.02]"
        >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <BookOpen className="w-24 h-24 text-white" />
            </div>
            <div className="relative z-10 text-white">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center mb-4 backdrop-blur-sm">
                    <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold mb-1">Base de Casos</h3>
                <p className="text-green-100 text-sm mb-4">Gerenciar casos, regras e manuais da IA.</p>
                <div className="inline-flex items-center text-xs font-bold bg-white/20 px-3 py-1 rounded-full backdrop-blur-md group-hover:bg-white/30 transition-colors">
                    Gerenciar <ArrowRight className="w-3 h-3 ml-1" />
                </div>
            </div>
        </button>
      </div>

      <div className="border-t border-slate-200 my-8"></div>

      {/* --- SOURCE CODE GENERATOR (NEW) --- */}
      <div className="mb-8 bg-blue-50 border border-blue-100 rounded-2xl p-6">
        <div className="flex items-start gap-4 mb-4">
            <div className="bg-blue-100 p-2 rounded-lg text-blue-700 mt-1">
                <Code className="w-6 h-6" />
            </div>
            <div>
                <h2 className="text-xl font-bold text-slate-800">Persistência Permanente (Modo Desenvolvedor)</h2>
                <p className="text-sm text-slate-600 mb-2">
                    Como navegadores não podem alterar arquivos no disco por segurança, esta ferramenta gera o código TypeScript com 
                    <strong> todos os dados atuais (Casos, Regras e Manuais)</strong> para você salvar manualmente.
                </p>
            </div>
        </div>

        {!showCode ? (
             <button 
                onClick={() => setShowCode(true)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
                <FileCode className="w-5 h-5" />
                Gerar Código para 'data/initialData.ts'
            </button>
        ) : (
            <div className="bg-white rounded-xl border border-blue-200 overflow-hidden shadow-sm">
                <div className="bg-slate-800 px-4 py-2 flex justify-between items-center">
                    <span className="text-xs font-mono text-slate-300">src/data/initialData.ts</span>
                    <button 
                        onClick={handleCopyCode}
                        className="text-white hover:bg-white/20 px-3 py-1 rounded text-xs font-bold flex items-center gap-2 transition-colors"
                    >
                        <Copy className="w-3 h-3" /> COPIAR TUDO
                    </button>
                </div>
                <div className="relative">
                    <textarea 
                        readOnly
                        value={generateSourceCode()}
                        className="w-full h-64 p-4 font-mono text-xs text-slate-600 resize-y outline-none bg-slate-50"
                        spellCheck={false}
                    />
                </div>
                <div className="p-3 bg-blue-50 text-blue-800 text-xs text-center font-medium border-t border-blue-100">
                    Copie o código acima e substitua todo o conteúdo do arquivo <code>data/initialData.ts</code>
                </div>
            </div>
        )}
      </div>

      <div className="border-t border-slate-200 my-8"></div>

      {/* --- AVATAR SETTINGS --- */}
      <div className="mb-8 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-full">
                <User className="w-6 h-6" />
            </div>
            <div>
                <h2 className="text-xl font-bold text-slate-800">Aparência do Assistente</h2>
                <p className="text-slate-500 text-sm">Personalize a foto do Opçãozinho.</p>
            </div>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-shrink-0 relative">
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-slate-100 shadow-md">
                    <img 
                        src={tempAvatarUrl || 'opcaozinho.jpg'} 
                        alt="Preview" 
                        className="w-full h-full object-cover"
                        // Adicionando um fallback mais robusto para a pré-visualização
                        onError={(e) => { 
                            const target = e.currentTarget;
                            // Se a URL com timestamp falhar, tenta sem timestamp
                            if (target.src.includes('?t=')) {
                                target.src = 'opcaozinho.jpg';
                            } else {
                                // Se ainda falhar, esconde para mostrar o fallback
                                target.style.display = 'none'; 
                            }
                        }}
                    />
                     {/* SVG Fallback para quando a imagem não carrega no preview */}
                     <div className="absolute inset-0 flex items-center justify-center bg-emerald-100 -z-10">
                        <User className="w-12 h-12 text-emerald-600 opacity-50" />
                     </div>
                </div>
                <div className="absolute -bottom-2 -right-2 bg-purple-600 text-white p-2 rounded-full border-2 border-white">
                    <ImageIcon className="w-4 h-4" />
                </div>
            </div>

            <div className="flex-grow w-full space-y-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <p className="text-sm text-slate-600 mb-3">
                        Para usar a foto definitiva que você colocou na pasta do projeto (<code>opcaozinho.jpg</code>), clique no botão abaixo.
                    </p>
                    <button 
                        onClick={handleResetAvatar}
                        className="flex items-center gap-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
                    >
                        <RefreshCw className="w-4 h-4" />
                        Usar Imagem Padrão (Arquivo)
                    </button>
                </div>
                
                <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-slate-500">OU personalize apenas aqui</span>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Upload Temporário</label>
                    <input 
                        type="file" 
                        ref={avatarInputRef}
                        accept="image/*"
                        onChange={handleAvatarFileChange}
                        className="block w-full text-sm text-slate-500
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-full file:border-0
                        file:text-sm file:font-semibold
                        file:bg-purple-50 file:text-purple-700
                        hover:file:bg-purple-100 cursor-pointer"
                    />
                </div>
                
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={tempAvatarUrl}
                        onChange={(e) => setTempAvatarUrl(e.target.value)}
                        placeholder="https://..."
                        className="flex-grow px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-purple-500 outline-none"
                    />
                    <button 
                        onClick={handleAvatarUrlSave}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                        Salvar
                    </button>
                </div>
            </div>
        </div>
      </div>
      
      <div className="border-t border-slate-200 my-8"></div>
      
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Database className="w-5 h-5 text-slate-500" />
            Backup e Restauração
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Card de Exportação */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-start gap-4">
          <div className="p-4 rounded-full bg-slate-100 text-slate-600 mb-2">
            <Download className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800">Exportar Dados (Backup)</h3>
          <p className="text-slate-600 text-sm mb-4">
            Baixe um arquivo contendo todos os casos, regras e procedimentos que você criou.
          </p>
          <button 
            onClick={onExport}
            className="mt-auto w-full bg-slate-800 hover:bg-slate-900 text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            Baixar Backup (.json)
          </button>
        </div>

        {/* Card de Importação */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-start gap-4">
          <div className="p-4 rounded-full bg-emerald-100 text-emerald-600 mb-2">
            <Upload className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-800">Restaurar Dados</h3>
          <p className="text-slate-600 text-sm mb-4">
            Carregue um arquivo de backup (.json) vindo de outro computador.
            <br/>
            <span className="text-red-500 font-semibold text-xs flex items-center gap-1 mt-2">
               <AlertTriangle className="w-3 h-3" /> Substitui os dados atuais.
            </span>
          </p>
          
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden" 
          />
          
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="mt-auto w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <Upload className="w-4 h-4" />
            Carregar Arquivo
          </button>
        </div>
      </div>

      {/* EMERGENCY RECOVERY SECTION */}
      <div className="bg-red-50 border border-red-100 rounded-2xl p-6">
        <div className="flex items-start gap-4 mb-6">
            <div className="bg-red-100 p-2 rounded-lg text-red-600 mt-1">
                <Search className="w-6 h-6" />
            </div>
            <div>
                <h3 className="font-bold text-slate-800 text-lg">Zona de Recuperação de Dados</h3>
                <p className="text-sm text-slate-600">
                    Seus dados sumiram? Use esta ferramenta para escanear a memória do navegador em busca de versões antigas ou arquivos perdidos.
                </p>
            </div>
        </div>

        {!showRecovery ? (
             <button 
                onClick={scanStorage}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg shadow-red-200"
            >
                <Search className="w-5 h-5" />
                Escanear Memória do Navegador
            </button>
        ) : (
            <div className="bg-white rounded-xl border border-red-100 overflow-hidden">
                <div className="p-4 bg-red-100 border-b border-red-200 flex justify-between items-center">
                    <h4 className="font-bold text-red-800">Arquivos Encontrados ({scannedItems.length})</h4>
                    <button onClick={scanStorage} className="text-red-700 hover:text-red-900">
                        <RefreshCw className="w-4 h-4" />
                    </button>
                </div>
                {scannedItems.length === 0 ? (
                    <div className="p-8 text-center text-slate-500">
                        Nenhum dado compatível encontrado na memória.
                    </div>
                ) : (
                    <div className="divide-y divide-red-50">
                        {scannedItems.map((item, idx) => (
                            <div key={idx} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-red-50/50 transition-colors">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="font-mono text-xs font-bold bg-slate-100 px-2 py-1 rounded text-slate-600">{item.key}</span>
                                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                            item.type === 'CASES' ? 'bg-green-100 text-green-700' :
                                            item.type === 'GUIDELINES' ? 'bg-amber-100 text-amber-700' :
                                            'bg-blue-100 text-blue-700'
                                        }`}>
                                            {item.type === 'CASES' ? 'CASOS' : item.type === 'GUIDELINES' ? 'DIRETRIZES' : 'MANUAIS'}
                                        </span>
                                    </div>
                                    <p className="text-sm text-slate-600">Contém <strong>{item.count}</strong> itens.</p>
                                </div>
                                <button 
                                    onClick={() => handleRestoreItem(item)}
                                    className="bg-white border border-red-200 text-red-600 hover:bg-red-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                >
                                    Restaurar Estes Dados
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )}
      </div>

      {/* Info Card sobre Dados Permanentes */}
      <div className="mt-8 bg-amber-50 border border-amber-100 rounded-2xl p-6 flex items-start gap-4">
        <div className="bg-amber-100 p-2 rounded-lg text-amber-700 mt-1">
             <Database className="w-6 h-6" />
        </div>
        <div>
            <h4 className="font-bold text-slate-800 text-lg mb-1">Lembrete Importante</h4>
            <p className="text-sm text-slate-700 mb-3">
               Use o botão "Gerar Código" acima sempre que fizer alterações que deseja manter permanentemente.
               Cole o resultado no arquivo <code>src/data/initialData.ts</code>.
            </p>
        </div>
      </div>

      {/* Status Messages */}
      {status !== 'IDLE' && (
         <div className={`fixed bottom-8 right-8 p-4 rounded-xl shadow-lg border flex items-center gap-3 animate-in slide-in-from-bottom-5
            ${status === 'SUCCESS' ? 'bg-white border-green-200 text-green-700' : ''}
            ${status === 'ERROR' ? 'bg-white border-red-200 text-red-700' : ''}
            ${status === 'LOADING' ? 'bg-white border-blue-200 text-blue-700' : ''}
         `}>
            {status === 'SUCCESS' && <CheckCircle className="w-5 h-5" />}
            {status === 'ERROR' && <AlertTriangle className="w-5 h-5" />}
            {status === 'LOADING' && <div className="w-5 h-5 rounded-full border-2 border-current border-t-transparent animate-spin"></div>}
            <span className="font-medium">{message}</span>
         </div>
      )}
    </div>
  );
};
