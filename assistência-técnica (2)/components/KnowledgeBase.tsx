
import React, { useState } from 'react';
import { KnowledgeCase, GeneralGuideline, OperationalProcedure } from '../types';
import { Plus, Trash2, Search, Tag, Save, Book, FileText, ClipboardList } from 'lucide-react';

interface KnowledgeBaseProps {
  cases: KnowledgeCase[];
  guidelines: GeneralGuideline[];
  procedures: OperationalProcedure[];
  onAddCase: (newCase: KnowledgeCase) => void;
  onDeleteCase: (id: string) => void;
  onAddGuideline: (newGuideline: GeneralGuideline) => void;
  onDeleteGuideline: (id: string) => void;
  onAddProcedure: (newProcedure: OperationalProcedure) => void;
  onDeleteProcedure: (id: string) => void;
}

type Tab = 'CASES' | 'GUIDELINES' | 'PROCEDURES';

export const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ 
  cases, guidelines, procedures, onAddCase, onDeleteCase, onAddGuideline, onDeleteGuideline, onAddProcedure, onDeleteProcedure 
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('CASES');
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Case Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [resolution, setResolution] = useState('');
  const [tagInput, setTagInput] = useState('');

  // Guideline Form State
  const [gTitle, setGTitle] = useState('');
  const [gContent, setGContent] = useState('');

  // Procedure Form State
  const [pTitle, setPTitle] = useState('');
  const [pContent, setPContent] = useState('');

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setShowForm(false);
    setSearchTerm('');
  };

  const handleSubmitCase = (e: React.FormEvent) => {
    e.preventDefault();
    const newCase: KnowledgeCase = {
      id: Date.now().toString(),
      title,
      description,
      resolution,
      tags: tagInput.split(',').map(t => t.trim()).filter(t => t),
      dateAdded: new Date().toLocaleDateString('pt-BR')
    };
    onAddCase(newCase);
    setShowForm(false);
    setTitle(''); setDescription(''); setResolution(''); setTagInput('');
  };

  const handleSubmitGuideline = (e: React.FormEvent) => {
    e.preventDefault();
    const newGuideline: GeneralGuideline = {
      id: Date.now().toString(),
      title: gTitle,
      content: gContent
    };
    onAddGuideline(newGuideline);
    setShowForm(false);
    setGTitle(''); setGContent('');
  };

  const handleSubmitProcedure = (e: React.FormEvent) => {
    e.preventDefault();
    const newProcedure: OperationalProcedure = {
      id: Date.now().toString(),
      title: pTitle,
      content: pContent
    };
    onAddProcedure(newProcedure);
    setShowForm(false);
    setPTitle(''); setPContent('');
  };

  const filteredCases = cases.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.tags.some(t => t.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const filteredGuidelines = guidelines.filter(g => 
    g.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    g.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProcedures = procedures.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderFormTitle = () => {
    switch (activeTab) {
      case 'CASES': return 'Adicionar Novo Caso';
      case 'GUIDELINES': return 'Adicionar Nova Regra';
      case 'PROCEDURES': return 'Adicionar Novo Manual/Procedimento';
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header & Tabs */}
      <div className="flex flex-col gap-6 mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Conhecimento & Regras</h2>
            <p className="text-slate-500 text-sm">Gerencie o aprendizado e as políticas da IA.</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-all"
          >
            {showForm ? 'Cancelar' : <><Plus className="w-4 h-4" /> {activeTab === 'CASES' ? 'Novo' : activeTab === 'GUIDELINES' ? 'Nova Regra' : 'Novo Manual'}</>}
          </button>
        </div>

        <div className="flex gap-2 border-b border-slate-200 overflow-x-auto">
          <button
            onClick={() => handleTabChange('CASES')}
            className={`px-4 py-2 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'CASES' ? 'border-green-600 text-green-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <Book className="w-4 h-4" /> Casos Resolvidos
          </button>
          <button
            onClick={() => handleTabChange('GUIDELINES')}
            className={`px-4 py-2 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'GUIDELINES' ? 'border-green-600 text-green-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <FileText className="w-4 h-4" /> Diretrizes (Regras)
          </button>
           <button
            onClick={() => handleTabChange('PROCEDURES')}
            className={`px-4 py-2 text-sm font-medium flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${activeTab === 'PROCEDURES' ? 'border-slate-600 text-slate-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            <ClipboardList className="w-4 h-4" /> Manuais & Procedimentos
          </button>
        </div>
      </div>

      {/* Forms Area */}
      {showForm && (
        <div className="mb-8 bg-white p-6 rounded-2xl shadow-lg border border-green-100 animate-in fade-in slide-in-from-top-4">
          <h3 className="text-lg font-semibold text-green-900 mb-4 flex items-center gap-2">
            <Save className="w-5 h-5" /> {renderFormTitle()}
          </h3>
          
          {activeTab === 'CASES' && (
            <form onSubmit={handleSubmitCase} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Título do Problema</label>
                  <input required type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Cadeira chegou com perna quebrada" className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Tags (separadas por vírgula)</label>
                  <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} placeholder="Ex: transporte, quebra, madeira" className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-green-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Descrição Detalhada</label>
                <textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Descreva o que aconteceu..." className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-green-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-emerald-700 mb-1">Solução Aplicada</label>
                <textarea required value={resolution} onChange={(e) => setResolution(e.target.value)} rows={3} placeholder="Qual foi a resolução oficial?" className="w-full px-4 py-2 rounded-lg border border-emerald-300 bg-white focus:ring-2 focus:ring-emerald-500 outline-none" />
              </div>
              <div className="flex justify-end">
                <button type="submit" className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium shadow-md">Salvar Caso</button>
              </div>
            </form>
          )}

          {activeTab === 'GUIDELINES' && (
            <form onSubmit={handleSubmitGuideline} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Título da Regra</label>
                <input required type="text" value={gTitle} onChange={(e) => setGTitle(e.target.value)} placeholder="Ex: Procedimento Apolo Spuma" className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-green-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Conteúdo da Regra/Política</label>
                <textarea required value={gContent} onChange={(e) => setGContent(e.target.value)} rows={5} placeholder="Descreva a regra OBRIGATÓRIA que a IA deve seguir..." className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-green-500 outline-none" />
              </div>
              <div className="flex justify-end">
                <button type="submit" className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium shadow-md">Salvar Diretriz</button>
              </div>
            </form>
          )}

          {activeTab === 'PROCEDURES' && (
             <form onSubmit={handleSubmitProcedure} className="space-y-4">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 mb-4">
                <p className="text-xs text-slate-600">Use esta área para ensinar à IA como realizar tarefas, transferências, uso do sistema, etc.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Título do Procedimento</label>
                <input required type="text" value={pTitle} onChange={(e) => setPTitle(e.target.value)} placeholder="Ex: Como transferir um chamado" className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-slate-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Passo a Passo / Instrução</label>
                <textarea required value={pContent} onChange={(e) => setPContent(e.target.value)} rows={5} placeholder="Descreva o passo a passo..." className="w-full px-4 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-slate-500 outline-none" />
              </div>
              <div className="flex justify-end">
                <button type="submit" className="bg-slate-700 hover:bg-slate-800 text-white px-6 py-2 rounded-lg font-medium shadow-md">Salvar Manual</button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar..."
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-green-500 outline-none shadow-sm transition-all"
        />
      </div>

      {/* List Area */}
      <div className="flex-1 overflow-y-auto pb-20 custom-scrollbar">
        {activeTab === 'CASES' && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredCases.length === 0 ? (
              <div className="col-span-full text-center py-12 text-slate-400">
                <Book className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>Nenhum caso encontrado.</p>
              </div>
            ) : (
              filteredCases.map((c) => (
                <div key={c.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 hover:shadow-md transition-all flex flex-col relative group">
                  <button onClick={() => onDeleteCase(c.id)} className="absolute top-3 right-3 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="mb-3">
                    <h4 className="font-bold text-slate-800 text-lg leading-tight mb-1">{c.title}</h4>
                    <p className="text-xs text-slate-400">{c.dateAdded}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg mb-3 flex-grow">
                    <p className="text-sm text-slate-600 line-clamp-4">{c.description}</p>
                  </div>
                  <div className="border-t border-slate-100 pt-3">
                    <p className="text-xs font-bold text-emerald-600 mb-2 uppercase tracking-wide">Resolução:</p>
                    <p className="text-sm text-slate-700">{c.resolution}</p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {c.tags.map(tag => (
                      <span key={tag} className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-green-50 text-green-700">
                        <Tag className="w-3 h-3 mr-1" /> {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
        
        {activeTab === 'GUIDELINES' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGuidelines.length === 0 ? (
              <div className="col-span-full text-center py-12 text-slate-400">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>Nenhuma diretriz encontrada.</p>
              </div>
            ) : (
              filteredGuidelines.map((g) => (
                <div key={g.id} className="bg-amber-50 p-6 rounded-xl shadow-sm border border-amber-100 hover:shadow-md transition-all relative group">
                  <button onClick={() => onDeleteGuideline(g.id)} className="absolute top-4 right-4 text-amber-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <div className="flex items-start gap-3 mb-4">
                     <div className="bg-amber-100 p-2 rounded-lg">
                        <FileText className="w-6 h-6 text-amber-600" />
                     </div>
                     <div>
                        <h4 className="font-bold text-slate-800 text-lg">{g.title}</h4>
                        <span className="text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">Regra Global</span>
                     </div>
                  </div>
                  <div className="prose prose-sm prose-slate max-w-none">
                    <p className="whitespace-pre-wrap text-slate-700">{g.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'PROCEDURES' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProcedures.length === 0 ? (
              <div className="col-span-full text-center py-12 text-slate-400">
                <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>Nenhum procedimento encontrado.</p>
              </div>
            ) : (
              filteredProcedures.map((p) => (
                <div key={p.id} className="bg-slate-50 p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-all relative group">
                  <button onClick={() => onDeleteProcedure(p.id)} className="absolute top-4 right-4 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Trash2 className="w-5 h-5" />
                  </button>
                  <div className="flex items-start gap-3 mb-4">
                     <div className="bg-slate-200 p-2 rounded-lg">
                        <ClipboardList className="w-6 h-6 text-slate-600" />
                     </div>
                     <div>
                        <h4 className="font-bold text-slate-800 text-lg">{p.title}</h4>
                        <span className="text-xs font-semibold text-slate-600 bg-slate-200 px-2 py-0.5 rounded-full">Manual Operacional</span>
                     </div>
                  </div>
                  <div className="prose prose-sm prose-slate max-w-none">
                    <p className="whitespace-pre-wrap text-slate-700">{p.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
