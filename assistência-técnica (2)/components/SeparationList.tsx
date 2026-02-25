
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { SeparationData, SeparationItem } from '../types';
import { Printer, ChevronLeft, ChevronRight, Save, Calendar, ArrowDownToLine, Split, Box as BoxIcon, Truck } from 'lucide-react';

interface SeparationListProps {
  data: SeparationData;
  onSave: (date: string, items: SeparationItem[]) => void;
}

const FIXED_ROWS_COUNT = 28; 

// --- ISOLATED ROW COMPONENT FOR PERFORMANCE ---
// This prevents the entire 28-row table from re-rendering when you type in a single cell.
const SeparationRow = React.memo(({ 
    item, 
    index, 
    isLastRow, 
    onInputChange, 
    onToggleStatus, 
    onMergeDown, 
    onUnmerge 
}: { 
    item: SeparationItem, 
    index: number,
    isLastRow: boolean,
    onInputChange: (index: number, field: keyof SeparationItem, value: string) => void,
    onToggleStatus: (index: number) => void,
    onMergeDown: (index: number, field: 'cidade' | 'motorista' | 'box') => void,
    onUnmerge: (index: number, field: 'cidade' | 'motorista' | 'box') => void
}) => {
    return (
        <tr className="hover:bg-slate-50 h-12 leading-none group-row">
            {/* CIDADE */}
            {!item.cidadeHidden && (
                <td className="border border-black relative p-0 align-middle group bg-white" rowSpan={item.cidadeRowSpan || 1}>
                    <div className="absolute inset-0 flex items-center justify-center p-1 pointer-events-none">
                        <textarea 
                            className="w-full bg-white uppercase text-center resize-none outline-none overflow-hidden text-base pointer-events-auto text-black"
                            rows={1}
                            style={{ lineHeight: '1.1', maxHeight: '100%', margin: 0, padding: 0 }}
                            value={item.cidade}
                            onChange={(e) => onInputChange(index, 'cidade', e.target.value)}
                        />
                    </div>
                    {/* Botões de Mesclagem */}
                    <div className="absolute right-0 top-0 bottom-0 w-8 flex flex-col justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 border-l z-10 pointer-events-auto">
                        {(item.cidadeRowSpan || 1) > 1 && (
                            <button onClick={() => onUnmerge(index, 'cidade')} className="h-1/2 hover:bg-red-100 text-red-600 flex items-center justify-center" title="Desmesclar"><Split className="w-4 h-4" /></button>
                        )}
                        {!isLastRow && (
                            <button onClick={() => onMergeDown(index, 'cidade')} className={`h-1/2 hover:bg-blue-100 text-blue-600 flex items-center justify-center ${(item.cidadeRowSpan || 1) > 1 ? '' : 'h-full'}`} title="Mesclar"><ArrowDownToLine className="w-4 h-4" /></button>
                        )}
                    </div>
                </td>
            )}

            {/* ASS */}
            <td className="border border-black p-0 align-middle bg-white">
                <input type="text" className="w-full h-full px-1 text-center outline-none bg-white uppercase text-base text-black" value={item.ass} onChange={(e) => onInputChange(index, 'ass', e.target.value)}/>
            </td>

            {/* CHECKBOX */}
            <td className="border border-black p-0 align-middle cursor-pointer hover:bg-slate-100 text-center bg-white" onClick={() => onToggleStatus(index)}>
                <div className={`w-full h-full flex items-center justify-center ${item.status === 'BOX' ? 'bg-yellow-300' : item.status === 'DELIVERING' ? 'bg-green-400' : 'bg-transparent'}`}>
                    {item.status === 'BOX' && <BoxIcon className="w-5 h-5 text-yellow-800 opacity-50" />}
                    {item.status === 'DELIVERING' && <Truck className="w-5 h-5 text-green-900 opacity-50" />}
                </div>
            </td>

            {/* FORNECEDOR */}
            <td className="border border-black p-0 align-middle bg-white">
                <input type="text" className="w-full h-full px-1 text-center outline-none bg-white uppercase text-base text-black" value={item.fornecedor} onChange={(e) => onInputChange(index, 'fornecedor', e.target.value)}/>
            </td>

            {/* PRODUTO */}
            <td className="border border-black p-0 align-middle bg-white">
                <input type="text" className="w-full h-full px-1 text-left outline-none bg-white uppercase text-base text-black" value={item.produto} onChange={(e) => onInputChange(index, 'produto', e.target.value)}/>
            </td>

            {/* BOX */}
            {!item.boxHidden && (
                <td className="border border-black relative p-0 align-middle group bg-white" rowSpan={item.boxRowSpan || 1}>
                    <input 
                        type="text" 
                        className="w-full h-full px-1 text-center outline-none bg-white uppercase text-base absolute inset-0 text-black"
                        value={item.box} 
                        onChange={(e) => onInputChange(index, 'box', e.target.value)}
                    />
                    <div className="absolute right-0 top-0 bottom-0 w-6 flex flex-col justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 border-l z-10 pointer-events-auto">
                        {(item.boxRowSpan || 1) > 1 && (
                             <button onClick={() => onUnmerge(index, 'box')} className="h-1/2 hover:bg-red-100 text-red-600 flex items-center justify-center"><Split className="w-3 h-3" /></button>
                        )}
                        {!isLastRow && (
                             <button onClick={() => onMergeDown(index, 'box')} className={`h-1/2 hover:bg-blue-100 text-blue-600 flex items-center justify-center ${(item.boxRowSpan || 1) > 1 ? '' : 'h-full'}`}><ArrowDownToLine className="w-3 h-3" /></button>
                        )}
                    </div>
                </td>
            )}

            {/* MOTORISTA */}
            {!item.motoristaHidden && (
                <td className="border border-black relative p-0 align-middle group bg-white" rowSpan={item.motoristaRowSpan || 1}>
                    <input 
                        type="text" 
                        className="w-full h-full px-1 text-center outline-none bg-white uppercase text-base absolute inset-0 text-black" 
                        value={item.motorista} 
                        onChange={(e) => onInputChange(index, 'motorista', e.target.value)}
                    />
                    <div className="absolute right-0 top-0 bottom-0 w-6 flex flex-col justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 border-l z-10 pointer-events-auto">
                         {(item.motoristaRowSpan || 1) > 1 && (
                            <button onClick={() => onUnmerge(index, 'motorista')} className="h-1/2 hover:bg-red-100 text-red-600 flex items-center justify-center"><Split className="w-3 h-3" /></button>
                        )}
                        {!isLastRow && (
                            <button onClick={() => onMergeDown(index, 'motorista')} className={`h-1/2 hover:bg-blue-100 text-blue-600 flex items-center justify-center ${(item.motoristaRowSpan || 1) > 1 ? '' : 'h-full'}`}><ArrowDownToLine className="w-3 h-3" /></button>
                        )}
                    </div>
                </td>
            )}
        </tr>
    );
});

export const SeparationList: React.FC<SeparationListProps> = ({ data, onSave }) => {
  const getToday = () => new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(getToday());

  const generateRows = (existingItems: SeparationItem[]) => {
    const rows = Array(FIXED_ROWS_COUNT).fill(null).map((_, index) => {
        const existing = existingItems[index];
        if (existing) return existing;
        return {
          id: `row-${index}-${Math.random().toString(36).substr(2, 9)}`,
          cidade: '', ass: '', fornecedor: '', produto: '', box: '', motorista: '', status: 'NONE',
          cidadeRowSpan: 1, cidadeHidden: false, motoristaRowSpan: 1, motoristaHidden: false, boxRowSpan: 1, boxHidden: false
        } as SeparationItem;
    });
    return rows;
  };

  const [items, setItems] = useState<SeparationItem[]>(() => generateRows(data[getToday()] || []));

  useEffect(() => {
    const dayItems = data[selectedDate] || [];
    setItems(generateRows(dayItems));
  }, [selectedDate, data]);

  const statusMessage = useMemo(() => {
    const activeItems = items.filter(i => i.ass.trim() !== '' || i.produto.trim() !== '');
    if (activeItems.length === 0) return null;
    const allBox = activeItems.every(i => i.status === 'BOX');
    const allDelivering = activeItems.every(i => i.status === 'DELIVERING');
    if (allBox) return { type: 'BOX', text: 'Todas as Assistências já estão no Box!', colorClass: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: BoxIcon };
    if (allDelivering) return { type: 'DELIVERING', text: 'Todas as Assistências estão Aguardando Entrega!', colorClass: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: Truck };
    return null;
  }, [items]);

  const handleDateChange = (offset: number) => {
    const date = new Date(selectedDate);
    date.setDate(date.getDate() + offset);
    setSelectedDate(date.toISOString().split('T')[0]);
  };

  // useCallback is crucial here to keep the function reference stable for React.memo
  const handleInputChange = useCallback((index: number, field: keyof SeparationItem, value: string) => {
    setItems(prevItems => {
        const newItems = [...prevItems];
        newItems[index] = { ...newItems[index], [field]: value };
        return newItems;
    });
  }, []);

  const toggleStatus = useCallback((index: number) => {
    setItems(prevItems => {
        const newItems = [...prevItems];
        const current = newItems[index].status || 'NONE';
        let next: SeparationItem['status'] = 'NONE';
        if (current === 'NONE') next = 'BOX';
        else if (current === 'BOX') next = 'DELIVERING';
        else next = 'NONE';
        newItems[index].status = next;
        return newItems;
    });
  }, []);

  const mergeDown = useCallback((index: number, field: 'cidade' | 'motorista' | 'box') => {
    setItems(prevItems => {
        const currentItem = prevItems[index];
        let spanKey: 'cidadeRowSpan' | 'motoristaRowSpan' | 'boxRowSpan';
        let hiddenKey: 'cidadeHidden' | 'motoristaHidden' | 'boxHidden';

        if (field === 'cidade') { spanKey = 'cidadeRowSpan'; hiddenKey = 'cidadeHidden'; }
        else if (field === 'motorista') { spanKey = 'motoristaRowSpan'; hiddenKey = 'motoristaHidden'; }
        else { spanKey = 'boxRowSpan'; hiddenKey = 'boxHidden'; }

        const currentSpan = currentItem[spanKey] || 1;
        const nextItemIndex = index + currentSpan;

        if (nextItemIndex >= prevItems.length) return prevItems;

        const newItems = [...prevItems];
        newItems[index] = { ...newItems[index], [spanKey]: currentSpan + 1 };
        newItems[nextItemIndex] = { ...newItems[nextItemIndex], [hiddenKey]: true, [field]: newItems[index][field] };
        return newItems;
    });
  }, []);

  const unmerge = useCallback((index: number, field: 'cidade' | 'motorista' | 'box') => {
    setItems(prevItems => {
        const currentItem = prevItems[index];
        let spanKey: 'cidadeRowSpan' | 'motoristaRowSpan' | 'boxRowSpan';
        let hiddenKey: 'cidadeHidden' | 'motoristaHidden' | 'boxHidden';

        if (field === 'cidade') { spanKey = 'cidadeRowSpan'; hiddenKey = 'cidadeHidden'; }
        else if (field === 'motorista') { spanKey = 'motoristaRowSpan'; hiddenKey = 'motoristaHidden'; }
        else { spanKey = 'boxRowSpan'; hiddenKey = 'boxHidden'; }

        const currentSpan = currentItem[spanKey] || 1;
        if (currentSpan <= 1) return prevItems;

        const newItems = [...prevItems];
        const lastMergedIndex = index + currentSpan - 1;
        newItems[index] = { ...newItems[index], [spanKey]: currentSpan - 1 };
        newItems[lastMergedIndex] = { ...newItems[lastMergedIndex], [hiddenKey]: false };
        return newItems;
    });
  }, []);

  const handleSaveData = () => {
    try {
      onSave(selectedDate, items);
      alert('Salvo com sucesso!');
    } catch (e) {
      console.error(e);
      alert('Erro ao salvar.');
    }
  };

  const formatDateDisplay = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
  };

  const handlePrint = (e: React.MouseEvent) => {
    e.preventDefault();
    const tableRows = items.map((item) => {
        const cidadeCell = !item.cidadeHidden ? `<td rowspan="${item.cidadeRowSpan || 1}" class="merge-cell"><div class="content">${item.cidade || ''}</div></td>` : '';
        const boxCell = !item.boxHidden ? `<td rowspan="${item.boxRowSpan || 1}" class="merge-cell"><div class="content">${item.box || ''}</div></td>` : '';
        const motoristaCell = !item.motoristaHidden ? `<td rowspan="${item.motoristaRowSpan || 1}" class="merge-cell"><div class="content">${item.motorista || ''}</div></td>` : '';
        let statusClass = '';
        if (item.status === 'BOX') statusClass = 'status-box';
        if (item.status === 'DELIVERING') statusClass = 'status-delivering';

        return `
            <tr>
                ${cidadeCell}
                <td>${item.ass || ''}</td>
                <td class="${statusClass}"></td>
                <td>${item.fornecedor || ''}</td>
                <td>${item.produto || ''}</td>
                ${boxCell}
                ${motoristaCell}
            </tr>
        `;
    }).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <title>Lista de Separação - ${formatDateDisplay(selectedDate)}</title>
        <style>
          @page { size: A4 landscape; margin: 5mm; }
          body { font-family: Arial, Helvetica, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; margin: 0; padding: 0; background: white; color: #000; }
          .container { width: 100%; margin: 0 auto; }
          .header { display: flex; border: 1px solid #000; border-bottom: none; margin-bottom: 0; height: 12mm; background-color: #eee; }
          .header-title { flex-grow: 1; padding: 0; text-align: center; font-weight: bold; font-size: 16px; border-right: 1px solid #000; display: flex; align-items: center; justify-content: center; text-transform: uppercase; }
          .header-date { width: 180px; padding: 0; text-align: center; font-weight: bold; font-size: 16px; display: flex; align-items: center; justify-content: center; }
          table { width: 100%; border-collapse: collapse; border: 1px solid #000; table-layout: fixed; }
          th { background-color: #ccc; font-size: 10px; font-weight: bold; text-transform: uppercase; padding: 0; border: 1px solid #000; height: 8mm; vertical-align: middle; }
          tr { height: 6.3mm; }
          td { border: 1px solid #000; padding: 0 2px; text-align: center; vertical-align: middle; font-size: 10px; text-transform: uppercase; overflow: hidden; white-space: nowrap; }
          col.c-cidade { width: 13%; } col.c-ass { width: 8%; } col.c-check { width: 4%; } col.c-forn { width: 15%; } col.c-prod { width: 38%; } col.c-box { width: 7%; } col.c-moto { width: 15%; }
          .status-box { background-color: #ffff00 !important; -webkit-print-color-adjust: exact; }
          .status-delivering { background-color: #00ff00 !important; -webkit-print-color-adjust: exact; }
          .merge-cell { position: relative; padding: 0; }
          .content { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; white-space: pre-wrap; line-height: 1; padding: 1px; overflow: hidden; }
        </style>
      </head>
      <body>
        <div class="container">
            <div class="header">
                <div class="header-title">Separação de Assistência Técnica</div>
                <div class="header-date">${formatDateDisplay(selectedDate)}</div>
            </div>
            <table>
                <colgroup>
                    <col class="c-cidade"><col class="c-ass"><col class="c-check"><col class="c-forn"><col class="c-prod"><col class="c-box"><col class="c-moto">
                </colgroup>
                <thead>
                    <tr><th>Cidade</th><th>Ass</th><th></th><th>Fornecedor</th><th>Produto</th><th>Box</th><th>Motorista</th></tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        </div>
        <script>window.onload = function() { setTimeout(function() { window.print(); }, 500); }</script>
      </body>
      </html>
    `;
    const printWindow = window.open('', '_blank', 'width=1200,height=800');
    if (printWindow) { printWindow.document.open(); printWindow.document.write(htmlContent); printWindow.document.close(); }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* HEADER */}
      <div className="mb-6 flex flex-col gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 shadow-sm flex-shrink-0">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
                <div className="flex items-center bg-white rounded-lg border border-slate-300 shadow-sm">
                    <button onClick={() => handleDateChange(-1)} className="p-2 hover:bg-slate-100 text-slate-600"><ChevronLeft className="w-5 h-5"/></button>
                    <div className="px-4 py-2 font-mono font-bold text-slate-700 flex items-center gap-2 border-x border-slate-300 min-w-[140px] justify-center">
                    <Calendar className="w-4 h-4 text-slate-400" />{formatDateDisplay(selectedDate)}</div>
                    <button onClick={() => handleDateChange(1)} className="p-2 hover:bg-slate-100 text-slate-600"><ChevronRight className="w-5 h-5"/></button>
                </div>
                <button onClick={() => setSelectedDate(getToday())} className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 underline">Ir para Hoje</button>
                {statusMessage && (
                    <div className={`ml-4 px-4 py-2 rounded-lg border flex items-center gap-2 font-bold text-sm animate-in fade-in slide-in-from-left-4 ${statusMessage.colorClass}`}>
                        <statusMessage.icon className="w-4 h-4" />{statusMessage.text}
                    </div>
                )}
            </div>
            <div className="flex items-center gap-2">
                <button onClick={handleSaveData} className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"><Save className="w-4 h-4" /> Salvar</button>
                <button onClick={handlePrint} type="button" className="flex items-center gap-2 bg-slate-700 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm cursor-pointer"><Printer className="w-4 h-4" /> Imprimir Lista</button>
            </div>
        </div>
      </div>

      {/* EDITABLE AREA */}
      <div className="flex-1 overflow-auto bg-slate-100">
        <div className="p-4 min-w-[1000px]">
            <div className="bg-white shadow-lg p-4 w-full">
                <div className="border-2 border-black flex mb-[1px]">
                    <div className="flex-grow bg-gray-300 border-r-2 border-black p-2 font-bold text-center uppercase text-xl flex items-center justify-center h-16">SEPARAÇÃO DE ASSISTÊNCIA TÉCNICA</div>
                    <div className="w-64 bg-gray-300 p-2 font-bold text-center text-xl flex items-center justify-center h-16">{formatDateDisplay(selectedDate)}</div>
                </div>
                <table className="w-full border-collapse border-2 border-black table-fixed">
                    <thead>
                        <tr className="bg-gray-300 text-sm font-bold uppercase leading-tight text-center">
                            <th className="w-[13%] border border-black p-0.5 h-10 align-middle">CIDADE</th>
                            <th className="w-[8%] border border-black p-0.5 h-10 align-middle">ASS</th>
                            <th className="w-[4%] border border-black p-0.5 h-10 align-middle"></th>
                            <th className="w-[15%] border border-black p-0.5 h-10 align-middle">FORNECEDOR</th>
                            <th className="w-[38%] border border-black p-0.5 h-10 align-middle">PRODUTO</th>
                            <th className="w-[7%] border border-black p-0.5 h-10 align-middle">BOX</th>
                            <th className="w-[15%] border border-black p-0.5 h-10 align-middle">MOTORISTA</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map((item, index) => (
                            <SeparationRow 
                                key={item.id}
                                item={item}
                                index={index}
                                isLastRow={index + (item.cidadeRowSpan || 1) >= items.length}
                                onInputChange={handleInputChange}
                                onToggleStatus={toggleStatus}
                                onMergeDown={mergeDown}
                                onUnmerge={unmerge}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      </div>
    </div>
  );
};
