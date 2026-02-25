
import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { AppView, KnowledgeCase, GeneralGuideline, OperationalProcedure, Manufacturer } from './types';
import { KnowledgeBase } from './components/KnowledgeBase';
import { ChatInterface } from './components/ChatInterface';
import { Settings } from './components/Settings';
import { EmailApp } from './components/EmailApp'; 
import { CannedResponses } from './components/CannedResponses'; 
import { StatCard } from './components/StatCard';
import { Database, CheckCircle, PieChart, ClipboardList, Settings2, ExternalLink, RefreshCw, Calculator, Wrench, StickyNote, Mail, AlertCircle, ShoppingCart, Lock, CircleDollarSign, Truck } from 'lucide-react';
import { INITIAL_CASES, INITIAL_GUIDELINES, INITIAL_PROCEDURES, INITIAL_MANUFACTURERS } from './data/initialData';

// --- CONFIGURAÇÃO PERMANENTE DE URLS ---
const DEFAULT_URLS = {
  CALCULATOR: 'https://analisedv.lovable.app',
  MAINTENANCE: 'https://assistembaladas.lovable.app',
  NOTES: 'https://notasop.lovable.app',
  ECOMMERCE: 'https://docs.google.com/spreadsheets/d/1xmtxj2C9GE2R8TEubdKONGvYp71FrZhfxuIBZWfaT_I/edit?pli=1&gid=797476375#gid=797476375',
  VALE_FRETE: 'https://docs.google.com/spreadsheets/d/11b2tGbDhCWyskqcIa83U3VJPWIEv9xhSVgXnID8wzNA?authuser=assistencia%40opcaomoveis.com.br&usp=drive_fs',
  SEPARATION: 'https://docs.google.com/spreadsheets/d/18HXExQcReUF_8moaulns4u9ZppVSwTg2MK9_2QjSftw/edit?pli=1&gid=592152252#gid=592152252',
};

// --- OPTIMIZED HOOK FOR PERSISTENCE (DEBOUNCED) ---
function useLocalStorage<T>(primaryKey: string, initialValue: T, fallbackKeys: string[] = []): [T, React.Dispatch<React.SetStateAction<T>>] {
  // Initialize state function - runs only once on mount
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(primaryKey);
      if (item) {
        return JSON.parse(item);
      }
    } catch (error) {
      console.warn(`Error reading primary key “${primaryKey}”:`, error);
    }

    for (const key of fallbackKeys) {
      try {
        const item = window.localStorage.getItem(key);
        if (item) {
          console.log(`Recovering data from old key: ${key}`);
          return JSON.parse(item);
        }
      } catch (error) {
        console.warn(`Error checking fallback key “${key}”:`, error);
      }
    }

    return initialValue;
  });

  // Debounced Save Logic
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handler = setTimeout(() => {
      try {
        window.localStorage.setItem(primaryKey, JSON.stringify(storedValue));
      } catch (error) {
        console.warn(`Error setting localStorage key “${primaryKey}”:`, error);
      }
    }, 1000); // Wait 1s after last change before writing to disk

    return () => {
      clearTimeout(handler);
    };
  }, [primaryKey, storedValue]);

  return [storedValue, setStoredValue];
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.CHAT);
  
  // PWA Install Prompt State
  const [installPrompt, setInstallPrompt] = useState<any>(null);

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    installPrompt.userChoice.then((choiceResult: any) => {
      if (choiceResult.outcome === 'accepted') {
        setInstallPrompt(null);
      }
    });
  };
  
  // DATA STATES
  const [cases, setCases] = useLocalStorage<KnowledgeCase[]>(
    'furniture_support_cases', 
    INITIAL_CASES, 
    ['furniture_support_cases_v2']
  );

  const [guidelines, setGuidelines] = useLocalStorage<GeneralGuideline[]>(
    'furniture_support_guidelines', 
    INITIAL_GUIDELINES, 
    ['furniture_support_guidelines_v2']
  );

  const [procedures, setProcedures] = useLocalStorage<OperationalProcedure[]>(
    'furniture_support_procedures', 
    INITIAL_PROCEDURES, 
    ['furniture_support_procedures_v2']
  );

  const [manufacturers, setManufacturers] = useLocalStorage<Manufacturer[]>(
    'furniture_support_manufacturers',
    INITIAL_MANUFACTURERS,
    ['opcaozinho_manufacturers']
  );

  // Sync manufacturers from code (initialData.ts) to state/localStorage
  useEffect(() => {
    setManufacturers(prev => {
      const merged = [...prev];
      let hasChanges = false;

      INITIAL_MANUFACTURERS.forEach(initMfr => {
        const index = merged.findIndex(m => m.name.toLowerCase() === initMfr.name.toLowerCase());
        
        if (index >= 0) {
          // Exists: Check if needs update
          if (merged[index].email !== initMfr.email || merged[index].cc !== initMfr.cc) {
            merged[index] = { ...merged[index], ...initMfr };
            hasChanges = true;
          }
        } else {
          // New from code: Add it
          merged.push(initMfr);
          hasChanges = true;
        }
      });

      if (hasChanges) {
        return merged.sort((a, b) => a.name.localeCompare(b.name));
      }
      return prev;
    });
  }, []);
  
  // URL STATES
  const [calcUrl, setCalcUrl] = useLocalStorage<string>('dv_calc_url', DEFAULT_URLS.CALCULATOR);
  const [app2Url, setApp2Url] = useLocalStorage<string>('ext_app_2_url', DEFAULT_URLS.MAINTENANCE);
  const [app3Url, setApp3Url] = useLocalStorage<string>('ext_app_3_url', DEFAULT_URLS.NOTES);
  const [ecommerceUrl, setEcommerceUrl] = useLocalStorage<string>('ecommerce_url', DEFAULT_URLS.ECOMMERCE);
  const [valeFreteUrl, setValeFreteUrl] = useLocalStorage<string>('vale_frete_url', DEFAULT_URLS.VALE_FRETE);
  const [separationUrl, setSeparationUrl] = useLocalStorage<string>('separation_url', DEFAULT_URLS.SEPARATION);

  const [avatarUrl, setAvatarUrl] = useLocalStorage<string>('bot_avatar_url', 'opcaozinho.jpg');
  
  const [tempUrl, setTempUrl] = useState('');

  useEffect(() => {
    setTempUrl('');
  }, [currentView]);

  // Handlers
  const handleAddCase = (newCase: KnowledgeCase) => setCases(prev => [newCase, ...prev]);
  const handleDeleteCase = (id: string) => setCases(prev => prev.filter(c => c.id !== id));
  const handleAddGuideline = (newGuideline: GeneralGuideline) => setGuidelines(prev => [newGuideline, ...prev]);
  const handleDeleteGuideline = (id: string) => setGuidelines(prev => prev.filter(g => g.id !== id));
  const handleAddProcedure = (newProcedure: OperationalProcedure) => setProcedures(prev => [newProcedure, ...prev]);
  const handleDeleteProcedure = (id: string) => setProcedures(prev => prev.filter(p => p.id !== id));

  const handleSaveManufacturer = (name: string, email: string, cc?: string) => {
    setManufacturers(prev => {
        // Remove existing if any (to update)
        const filtered = prev.filter(m => m.name.toLowerCase() !== name.toLowerCase());
        const newlist = [...filtered, { name, email, cc }].sort((a, b) => a.name.localeCompare(b.name));
        return newlist;
    });
  };

  const handleExportData = () => {
    // Inclui manufacturers no backup
    const data = { cases, guidelines, procedures, manufacturers, timestamp: new Date().toISOString(), version: '1.1' };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `backup-assistencia-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportData = (file: File): Promise<void> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target?.result as string);
                if (!Array.isArray(json.cases) || !Array.isArray(json.guidelines)) throw new Error("Inválido");
                setCases(json.cases);
                setGuidelines(json.guidelines);
                setProcedures(json.procedures);
                // Importa fabricantes se existirem no backup
                if (Array.isArray(json.manufacturers)) {
                   setManufacturers(json.manufacturers);
                }
                resolve();
            } catch (err) {
                reject(err);
            }
        };
        reader.readAsText(file);
    });
  };

  const handleEmergencyRestore = (type: 'CASES' | 'GUIDELINES' | 'PROCEDURES' | 'MANUFACTURERS', data: any[]) => {
    if (type === 'CASES') setCases(data);
    if (type === 'GUIDELINES') setGuidelines(data);
    if (type === 'PROCEDURES') setProcedures(data);
    if (type === 'MANUFACTURERS') setManufacturers(data);
  };

  const renderExternalIntegration = (
    title: string, 
    savedUrl: string, 
    setSavedUrl: React.Dispatch<React.SetStateAction<string>>,
    IconComponent: any,
    instructionText?: string
  ) => {
    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (tempUrl.trim()) setSavedUrl(tempUrl);
    };

    return (
        <div className="h-full flex flex-col animate-in zoom-in-95 duration-300">
            {!savedUrl ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8">
                    <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-100 max-w-md w-full text-center">
                        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Settings2 className="w-8 h-8" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-2">Configurar {title}</h2>
                        <form onSubmit={handleSave} className="space-y-4 mt-6">
                            <input 
                                type="url" required placeholder="https://..." value={tempUrl}
                                onChange={(e) => setTempUrl(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                            <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-colors">
                                Salvar Integração
                            </button>
                        </form>
                    </div>
                </div>
            ) : (
                <>
                    <div className="mb-4 flex flex-col xl:flex-row justify-between items-start xl:items-center bg-white p-3 rounded-xl shadow-sm border border-slate-100 gap-3">
                        <div className="flex items-center gap-4 flex-wrap">
                            <h2 className="font-bold text-slate-700 flex items-center gap-2 whitespace-nowrap">
                                <div className="w-8 h-8 bg-slate-100 text-slate-600 rounded-lg flex items-center justify-center">
                                    <IconComponent className="w-4 h-4" />
                                </div>
                                {title}
                            </h2>
                        </div>
                        <div className="flex items-center gap-2 w-full xl:w-auto justify-end ml-auto">
                            <button onClick={() => setSavedUrl('')} className="p-2 text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Settings2 className="w-4 h-4" /></button>
                            <button onClick={() => {const iframe = document.getElementById(`frame-${title}`) as HTMLIFrameElement; if (iframe) iframe.src = iframe.src;}} className="p-2 text-xs font-medium text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><RefreshCw className="w-4 h-4" /></button>
                            <a href={savedUrl} target="_blank" rel="noreferrer" className="p-2 text-xs font-medium text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"><ExternalLink className="w-4 h-4" /></a>
                        </div>
                    </div>
                    <div className="flex-1 bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 relative flex flex-col">
                         {instructionText && (
                             <div className="bg-amber-50 px-4 py-3 border-b border-amber-100 flex items-start gap-3">
                                 <CircleDollarSign className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                                 <span className="text-sm font-medium text-amber-900 leading-snug">{instructionText}</span>
                             </div>
                         )}
                        <iframe 
                            id={`frame-${title}`} src={savedUrl} title={`Integrated App ${title}`}
                            className="w-full h-full border-0 flex-1"
                            sandbox="allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; geolocation; microphone; camera"
                            allowFullScreen
                        />
                    </div>
                </>
            )}
        </div>
    );
  };

  const renderContent = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
             <div className="mb-8 flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
                  <p className="text-slate-500">Visão geral da sua base de conhecimento.</p>
                </div>
                <button onClick={() => setCurrentView(AppView.SETTINGS)} className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors">Configurações</button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total de Casos" value={cases.length} icon={Database} color="bg-green-600" />
                <StatCard title="Manuais & Tutoriais" value={procedures.length} icon={ClipboardList} color="bg-slate-600" />
                <StatCard title="Regras Ativas" value={guidelines.length} icon={CheckCircle} color="bg-amber-500" />
                <StatCard title="Fabricantes" value={manufacturers.length} icon={Mail} color="bg-blue-500" />
             </div>
          </div>
        );
      case AppView.KNOWLEDGE_BASE:
        return (
          <div className="h-full flex flex-col animate-in slide-in-from-right-4 duration-300">
            <div className="mb-4">
              <button onClick={() => setCurrentView(AppView.SETTINGS)} className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium mb-2">← Voltar</button>
            </div>
            <KnowledgeBase 
                cases={cases} guidelines={guidelines} procedures={procedures}
                onAddCase={handleAddCase} onDeleteCase={handleDeleteCase}
                onAddGuideline={handleAddGuideline} onDeleteGuideline={handleDeleteGuideline}
                onAddProcedure={handleAddProcedure} onDeleteProcedure={handleDeleteProcedure}
            />
          </div>
        );
      case AppView.CHAT:
        return (
          <div className="h-[calc(100vh-2rem)] animate-in slide-in-from-bottom-4 duration-300">
             <ChatInterface cases={cases} guidelines={guidelines} procedures={procedures} avatarUrl={avatarUrl} />
          </div>
        );
      case AppView.SEPARATION: return renderExternalIntegration('Separação', separationUrl, setSeparationUrl, Truck);
      case AppView.CANNED_RESPONSES: return <div className="h-full overflow-y-auto"><CannedResponses /></div>;
      case AppView.SETTINGS:
        return (
          <div className="h-full animate-in slide-in-from-bottom-4 duration-300">
            <Settings 
                onExport={handleExportData} 
                onImport={handleImportData} 
                onEmergencyRestore={handleEmergencyRestore} 
                onChangeView={setCurrentView} 
                avatarUrl={avatarUrl} 
                onSaveAvatar={setAvatarUrl}
                // Passando dados atuais para o gerador de código
                currentCases={cases}
                currentGuidelines={guidelines}
                currentProcedures={procedures}
                currentManufacturers={manufacturers}
            />
          </div>
        );
      case AppView.CALCULATOR: return renderExternalIntegration('DV Calc', calcUrl, setCalcUrl, Calculator);
      case AppView.APP_2: return renderExternalIntegration('Controle de Assistências', app2Url, setApp2Url, Wrench);
      case AppView.APP_3: return renderExternalIntegration('Anotações', app3Url, setApp3Url, StickyNote);
      case AppView.ECOMMERCE: return renderExternalIntegration('E-commerce', ecommerceUrl, setEcommerceUrl, ShoppingCart);
      case AppView.VALE_FRETE: return renderExternalIntegration('Vale Frete', valeFreteUrl, setValeFreteUrl, CircleDollarSign, "Frete fixo de R$70,00 até R$700,00. Acima disso, 10% do valor.");
      case AppView.APP_EMAIL: 
        return <EmailApp 
            manufacturers={manufacturers} 
            onSaveManufacturer={handleSaveManufacturer} 
        />;
      default: return null;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} installApp={installPrompt ? handleInstallApp : undefined} />
      <main className="flex-1 overflow-hidden relative">
        <div className="h-full overflow-y-auto p-4 lg:p-8 scrollbar-hide print:p-0 print:overflow-visible">
           {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
