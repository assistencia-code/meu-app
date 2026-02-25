import React, { useState } from 'react';
import { Copy, Check, MessageSquareQuote, Search } from 'lucide-react';

interface ResponseItem {
  label: string;
  text: string;
  hint?: string;
}

interface ResponseCategory {
  category: string;
  items: ResponseItem[];
}

const RESPONSES: ResponseCategory[] = [
  {
    category: "Status e Processos",
    items: [
      { label: "Solicitação à Fábrica", text: "Pedido à fábrica e impresso para separação", hint: "Mudar para: Ag. Retorno de Fábrica" },
      { label: "Embalagem (Jéssica)", text: "Peça embalada e controle entregue", hint: "Mudar para: Pendente" },
      { label: "Recebimento (Rodrigo)", text: "Controle recebido, assistência seguirá na próxima carga", hint: "Mudar para: Pendente" },
      { label: "Separação/Box", text: "Seguiu na carga do motorista x", hint: "Mudar para: Ag. Entrega" },
      { label: "Recebimento na Assistência", text: "Recebido na assistência", hint: "Mudar para: Ag. Retorno de Fábrica" },
      { label: "Embalado no Escritório", text: "Mercadoria embalada no escritório", hint: "Mudar para: Pendente" },
      { label: "Reimpressão", text: "Reimpresso para localização", hint: "" },
      { label: "Entrega Frustrada", text: "Motorista não conseguiu realizar entrega pois estava fora da rota. Será feita a entrega na próxima carga", hint: "" },
    ]
  },
  {
    category: "Motoristas (Cargas)",
    items: [
      { label: "Júnior", text: "Seguiu na carga do motorista Júnior" },
      { label: "Miyagi", text: "Seguiu na carga do motorista Miyagi" },
      { label: "Álvaro", text: "Seguiu na carga do motorista Álvaro" },
      { label: "Depósito", text: "Seguiu na carga do motorista do Depósito" },
      { label: "José Eduardo", text: "Seguiu na carga do motorista José Eduardo" },
      { label: "Rodrigo Júlio", text: "Seguiu na carga do motorista Rodrigo Júlio" },
      { label: "Rodrigo Henrique", text: "Seguiu na carga do motorista Rodrigo Henrique" },
    ]
  },
  {
    category: "Transportadoras",
    items: [
      { label: "Dominalog", text: "Seguiu via Dominalog" },
      { label: "Granado", text: "Seguiu via Granado" },
      { label: "Jadlog", text: "Seguiu via Jadlog" },
      { label: "Lima", text: "Seguiu via Lima" },
      { label: "Jet", text: "Seguiu via Jet" },
      { label: "RX", text: "Seguiu via RX" },
    ]
  },
  {
    category: "Observações de Transferência",
    items: [
      { label: "Transferência (Geral)", text: "Transferência realizada com a autorização do Evandro para atender à assistência xxxxxx" },
      { label: "Reclame Aqui", text: "Cliente abriu reclamação no Reclameaqui" },
      { label: "Transferência p/ Assistência", text: "Transferência xxxxxx realizada com a autorização do Evandro para atender à Ass" },
    ]
  },
  {
    category: "Tipos de Troca (Confirmação)",
    items: [
      { label: "Mesmo Produto", text: "Troca pelo mesmo produto = DV de Mercadoria com Defeito" },
      { label: "Outro Produto", text: "Troca por outro produto = DV de Troca de Mercadoria" },
      { label: "Reembolso", text: "Reembolso da compra = DV de Reembolso do Cliente" },
    ]
  },
  {
    category: "Modelos de E-mail / Mensagens",
    items: [
      { label: "Prosseguir Assistência", text: "Bom dia,\nPode prosseguir com o processo de assistência, por gentileza, mencionar o numero do chamado. \nAtt" },
      { label: "Pedido Fábrica", text: "Bom dia,\nPedido a Fabrica e impresso para localização." },
      { label: "Solicitação Fiscal (Val)", text: "Bom dia Val! tudo bem? Na separação de hoje tem um produto que vai por xxxxxx, vc consegue emitir a NF pra mim, por favor?\n\nASS 188178\nA: 03CM L:19CM C:193CM 2KG Quantidade de volume: 1\nProduto: 52029 BELICHE ARAUNA ROBUSTA PLUS 088 AMENDOA (BLQ)\nPeça: Escada menor, Barra, Escada maior e Parafuso da escada" },
    ]
  }
];

export const CannedResponses: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredResponses = RESPONSES.map(cat => ({
    ...cat,
    items: cat.items.filter(item => 
      item.label.toLowerCase().includes(searchTerm.toLowerCase()) || 
      item.text.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(cat => cat.items.length > 0);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300 pb-20">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
            <MessageSquareQuote className="w-8 h-8 text-emerald-600" />
            Respostas Prontas
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Copie rapidamente textos padrão para usar no sistema ou e-mail.
          </p>
        </div>
        
        <div className="relative w-full md:w-64">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
           <input 
             type="text" 
             placeholder="Filtrar respostas..." 
             value={searchTerm}
             onChange={(e) => setSearchTerm(e.target.value)}
             className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
           />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredResponses.map((category, catIdx) => (
          <div key={catIdx} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden break-inside-avoid">
            <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 font-bold text-slate-700 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              {category.category}
            </div>
            <div className="divide-y divide-slate-50">
              {category.items.map((item, itemIdx) => {
                const uniqueId = `${catIdx}-${itemIdx}`;
                const isCopied = copiedId === uniqueId;
                
                return (
                  <div key={uniqueId} className="p-4 hover:bg-slate-50 transition-colors group">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-emerald-600 mb-1">{item.label}</p>
                        <p className="text-sm text-slate-700 whitespace-pre-wrap font-medium">{item.text}</p>
                        {item.hint && (
                          <div className="mt-2 text-xs text-amber-600 bg-amber-50 inline-block px-2 py-1 rounded border border-amber-100">
                             💡 {item.hint}
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => handleCopy(item.text, uniqueId)}
                        className={`flex-shrink-0 p-2 rounded-lg border transition-all duration-200 ${
                          isCopied 
                            ? 'bg-emerald-100 border-emerald-200 text-emerald-700' 
                            : 'bg-white border-slate-200 text-slate-400 hover:text-emerald-600 hover:border-emerald-200 group-hover:shadow-sm'
                        }`}
                        title="Copiar texto"
                      >
                        {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
