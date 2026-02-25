
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { 
  UploadCloud, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  Image as ImageIcon, 
  ExternalLink, 
  RefreshCw, 
  Plus,
  Clock,
  Trash2,
  Info,
  Users,
  Mail as MailIcon,
  HelpCircle
} from 'lucide-react';
import { Manufacturer } from '../types';

// --- TYPES ---

interface GeneratedEmailData {
  manufacturer?: string; // Added field for auto-extraction
  subject: string;
  htmlBody: string;
  plainTextPreview: string;
}

type BatchItemStatus = 'pending' | 'processing' | 'success' | 'error';

interface BatchItem {
  id: string;
  file: File;
  status: BatchItemStatus;
  data?: GeneratedEmailData;
  errorMessage?: string;
}

interface EmailAppProps {
  /**
   * Se true, remove o cabeçalho global e ajusta o layout para caber dentro de um container pai.
   * @default false
   */
  embedded?: boolean;
  manufacturers?: Manufacturer[];
  onSaveManufacturer?: (name: string, email: string, cc?: string) => void;
}

// --- SERVICE (GEMINI) ---

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    manufacturer: {
      type: Type.STRING,
      description: "The extracted brand name found within the PDF.",
    },
    subject: {
      type: Type.STRING,
      description: "Format: SOLICITAÇÃO - [Nº] - [CLIENTE]",
    },
    htmlBody: {
      type: Type.STRING,
      description: "HTML body with tables for Gmail.",
    },
    plainTextPreview: {
      type: Type.STRING,
      description: "Short summary.",
    },
  },
  required: ["subject", "htmlBody", "plainTextPreview"],
};

const extractEmailFromPdf = async (base64Pdf: string, knownBrands: string[] = []): Promise<GeneratedEmailData> => {
  const model = "gemini-3-flash-preview"; 

  // Create a string of known brands for the prompt context
  const brandsContext = knownBrands.length > 0 
    ? `KNOWN BRANDS LIST: ${knownBrands.join(', ')}.`
    : '';

  const prompt = `
    Extract data from this "LISTA DE CONTROLE DE ASSISTÊNCIA" PDF for an email.
    
    0. **Manufacturer (Fabricante)**:
       - **STRATEGY 1**: Look at the field labeled "FORNECEDOR:". If it contains a clear brand name (e.g. "MAMFLEX"), use it.
       - **STRATEGY 2**: Look at the **"PRODUTO"** column/description. Identify the BRAND name within the product description.
       - **CONTEXT**: ${brandsContext}
       - If the description contains a known brand (e.g., "ROUPEIRO *VIERO*"), use that.
       - Clean up the name: Remove "IND", "COM", "LTDA", "ME", "MOVEIS" (unless part of the brand like "QMOV").
       - Example: "VIERO MOVEIS LTDA" -> "Viero". "COLCHAO MAMFLEX" -> "Mamflex".
       - Return only the Brand Name (Capitalized).

    1. **Subject**: 
       - Format: "SOLICITAÇÃO - [Nº ASSISTÊNCIA] - [CLIENTE NAME]"
       - **CRITICAL INSTRUCTION FOR CLIENT NAME**: 
         - Locate the field labeled "CLIENTE:". 
         - Extract the text **EXACTLY** as it appears next to "CLIENTE:".
         - **PRESERVE ALL ACCENTS AND SPECIAL CHARACTERS**: You MUST output "OPÇÃO" instead of "OPCAO", "MÓVEIS" instead of "MOVEIS", "Ç" instead of "C". Do not normalize text to ASCII.
         - **NO DUPLICATION**: Do NOT repeat numbers or IDs found in the name. Do not append the city (CIDADE) or other fields to the client name unless they are physically written on the same line as "CLIENTE:".
         - Example Subject Output: "SOLICITAÇÃO - 189044 - 13 OPÇÃO MÓVEIS - ITU"
    
    2. **HTML Body**:
       - Start with <p>BOA TARDE</p>.
       - <p><strong>Subject Line</strong> (The exact subject generated above)</p>
       - HTML Table of "Produtos" (Extract exactly as shown, preserve accents).
       - HTML Table of "Peças da Assistência" (Extract exactly as shown, preserve accents).
       
       **Table Style (Inline Only - Gmail Compatible)**:
       - <table style="border-collapse:collapse;width:100%;font-family:Arial;font-size:13px;border:1px solid #ddd;margin-bottom:15px;">
       - <th style="background:#555;color:#fff;padding:8px;text-align:left;border:1px solid #ddd;">
       - <td style="padding:8px;border:1px solid #ddd;color:#333;">
    
    3. **Plain Text**: Summary of the request.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { text: prompt },
          { inlineData: { mimeType: "application/pdf", data: base64Pdf } },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as GeneratedEmailData;
    } else {
      throw new Error("No extracted text.");
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    let errorMessage = "Falha ao processar PDF.";
    
    if (typeof error === 'object' && error !== null) {
      const msg = 'message' in error ? (error as any).message : '';
      const stringError = JSON.stringify(error);

      if (msg.includes("429") || msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED") || stringError.includes("429")) {
        errorMessage = "Limite de requisições excedido. Aguardando...";
      } else if (msg.includes("404") || msg.includes("NOT_FOUND")) {
        errorMessage = "Modelo não encontrado.";
      } else if (msg) {
        errorMessage = `Erro: ${msg}`;
      }
    }
    throw new Error(errorMessage);
  }
};

// --- SUB-COMPONENTS ---

const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { 
  variant?: 'primary' | 'secondary' | 'outline', 
  isLoading?: boolean, 
  icon?: React.ReactNode 
}> = ({ children, variant = 'primary', isLoading = false, icon, className = '', ...props }) => {
  
  const baseStyle = "inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-green-700 hover:bg-green-800 text-white focus:ring-green-500 border border-transparent",
    secondary: "bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 focus:ring-green-500",
    outline: "bg-transparent text-green-700 border border-green-700 hover:bg-green-50 focus:ring-green-500"
  };

  return (
    <button 
      className={`${baseStyle} ${variants[variant]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" /> : icon ? <span className="mr-2">{icon}</span> : null}
      {children}
    </button>
  );
};

const FileUpload: React.FC<{ onFilesSelect: (files: File[]) => void; isLoading: boolean }> = ({ onFilesSelect, isLoading }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const validFiles: File[] = [];
      Array.from(e.dataTransfer.files).forEach((file: File) => {
        if (file.type === 'application/pdf') validFiles.push(file);
      });

      if (validFiles.length > 0) onFilesSelect(validFiles);
      else alert("Por favor, envie apenas arquivos PDF.");
    }
  }, [onFilesSelect]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelect(Array.from(e.target.files));
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative border-2 border-dashed rounded-lg p-10 text-center transition-colors duration-200 ease-in-out cursor-pointer group
        ${isDragging ? 'border-green-600 bg-green-50' : 'border-gray-300 hover:border-green-600 hover:bg-gray-50'}
        ${isLoading ? 'opacity-50 pointer-events-none' : ''}
      `}
    >
      <input
        type="file"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        onChange={handleInputChange}
        accept="application/pdf"
        multiple
        disabled={isLoading}
      />
      
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className={`p-4 rounded-full ${isDragging ? 'bg-green-100' : 'bg-gray-100'} group-hover:bg-green-100 transition-colors`}>
          <UploadCloud className={`w-8 h-8 ${isDragging ? 'text-green-700' : 'text-gray-500'} group-hover:text-green-700`} />
        </div>
        <div>
          <p className="text-lg font-medium text-gray-700">
            {isDragging ? 'Solte os PDFs aqui' : 'Arraste e solte seus PDFs aqui'}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            Você pode selecionar múltiplos arquivos
          </p>
        </div>
      </div>
    </div>
  );
};

// Helper for image conversion
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const BatchItemRow: React.FC<{ 
  item: BatchItem; 
  manufacturers: Manufacturer[];
  onSaveManufacturer: (name: string, email: string, cc?: string) => void;
}> = ({ item, manufacturers, onSaveManufacturer }) => {
  const [isCompleted, setIsCompleted] = useState(false);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  
  // Manufacturer Logic
  const [mfrName, setMfrName] = useState('');
  const [mfrEmail, setMfrEmail] = useState('');
  const [mfrCc, setMfrCc] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-fill from Extracted Data (Gemini)
  useEffect(() => {
    // Se o processamento for bem-sucedido e o nome do fabricante ainda estiver vazio
    if (item.status === 'success' && item.data?.manufacturer && !mfrName) {
      setMfrName(item.data.manufacturer);
    }
  }, [item.status, item.data, mfrName]);

  // Auto-fill email/cc if manufacturer exists in Saved List
  useEffect(() => {
    if (!mfrName) return;
    const match = manufacturers.find(m => m.name.toLowerCase().trim() === mfrName.toLowerCase().trim());
    if (match) {
        setMfrEmail(match.email);
        setMfrCc(match.cc || '');
    } else {
        // Se não encontrar, limpa o email para evitar enviar para o fabricante errado,
        // mas APENAS se o usuário não tiver digitado nada no email manualmente
        // (A lógica aqui é simplificada: se mudou o nome e não achou, pode limpar ou manter, 
        // vamos manter o que está se não achou match, ou limpar se quiser forçar novo cadastro)
        // Para melhor UX, não limpamos automaticamente se não houver match, permitindo cadastro manual.
    }
  }, [mfrName, manufacturers]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files);
      setSelectedImages(prev => [...prev, ...newFiles]);
    }
  };

  const handleAction = async () => {
    if (item.status !== 'success' || !item.data) return;

    // SAVE NEW MANUFACTURER LOGIC
    if (mfrName.trim() && mfrEmail.trim()) {
        const existing = manufacturers.find(m => m.name.toLowerCase() === mfrName.trim().toLowerCase());
        // Only save if it's new or email/cc changed
        if (!existing || existing.email !== mfrEmail.trim() || existing.cc !== mfrCc.trim()) {
            onSaveManufacturer(mfrName.trim(), mfrEmail.trim(), mfrCc.trim());
        }
    }

    try {
      setIsProcessingImages(true);
      
      let finalHtml = item.data.htmlBody;

      // Add Images Gallery to HTML
      if (selectedImages.length > 0) {
        finalHtml += `<br/><br/><hr/><p style="font-family: Arial, sans-serif; color: #444; font-size: 14px;"><strong>Fotos (Galeria):</strong></p>`;
        finalHtml += `<div style="font-size: 0; line-height: 0;">`;
        
        for (const imgFile of selectedImages) {
          try {
            const base64Str = await fileToBase64(imgFile);
            finalHtml += `
              <div style="display: inline-block; width: 160px; vertical-align: top; margin: 0 10px 10px 0; border: 1px solid #e0e0e0; padding: 5px; background-color: #f9f9f9; border-radius: 4px;">
                <div style="width: 150px; height: 150px; overflow: hidden; display: flex; align-items: center; justify-content: center; background-color: #fff;">
                    <img src="${base64Str}" alt="${imgFile.name}" style="max-width: 150px; max-height: 150px; display: block; margin: auto;" />
                </div>
                <p style="font-family: Arial, sans-serif; font-size: 11px; color: #666; margin: 5px 0 0 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 150px; line-height: 1.4;">
                  ${imgFile.name}
                </p>
              </div>
            `;
          } catch (e) {
            console.error("Error converting image", e);
          }
        }
        finalHtml += `</div>`;
        finalHtml += `<p style="font-family: Arial, sans-serif; font-size: 11px; color: #888; margin-top: 5px;">* Imagens inseridas via Solicitação de Assistência</p>`;
      }

      // Create Blobs for Clipboard
      const blob = new Blob([finalHtml], { type: 'text/html' });
      const plainTextContent = item.data.plainTextPreview + (selectedImages.length > 0 ? `\n\n[+ ${selectedImages.length} Fotos inseridas na galeria abaixo]` : "");
      const plainTextBlob = new Blob([plainTextContent], { type: 'text/plain' });
      
      const clipboardItem = new ClipboardItem({
        'text/html': blob,
        'text/plain': plainTextBlob,
      });
      
      await navigator.clipboard.write([clipboardItem]);
      
      // Open Gmail
      const subject = encodeURIComponent(item.data.subject);
      const recipient = mfrEmail ? encodeURIComponent(mfrEmail) : '';
      const cc = mfrCc ? encodeURIComponent(mfrCc) : '';
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${subject}&to=${recipient}&cc=${cc}`;
      window.open(gmailUrl, '_blank');

      setIsCompleted(true);
      setIsProcessingImages(false);

    } catch (err) {
      console.error(err);
      setIsProcessingImages(false);
      alert("Erro ao copiar. Se as imagens forem muito pesadas, tente enviar menos fotos.");
    }
  };

  return (
    <div className={`bg-white border rounded-lg p-4 flex flex-col items-start gap-4 shadow-sm transition-all ${isCompleted ? 'border-gray-100 opacity-75' : 'border-gray-200 hover:shadow-md'}`}>
      
      {/* Top Row: Info */}
      <div className="flex items-center space-x-4 w-full overflow-hidden">
        <div className="flex-shrink-0">
          {item.status === 'pending' && <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400"><Clock className="w-5 h-5" /></div>}
          {item.status === 'processing' && <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600"><Loader2 className="w-5 h-5 animate-spin" /></div>}
          {item.status === 'success' && !isCompleted && <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600"><CheckCircle2 className="w-5 h-5" /></div>}
          {item.status === 'success' && isCompleted && <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-500"><CheckCircle2 className="w-5 h-5" /></div>}
          {item.status === 'error' && <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center text-red-600"><AlertCircle className="w-5 h-5" /></div>}
        </div>

        <div className="min-w-0 flex-grow">
          <div className="flex items-center gap-2">
            <FileText className="w-3 h-3 text-gray-400 flex-shrink-0" />
            <p className={`text-sm font-medium truncate max-w-xs ${isCompleted ? 'text-gray-500 line-through' : 'text-gray-900'}`} title={item.file.name}>
              {item.file.name}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center text-xs text-gray-500 gap-2 mt-1">
             <span>
                {item.status === 'success' && (isCompleted ? 'Processado' : item.data?.subject)}
                {item.status === 'processing' && 'Extraindo dados...'}
                {item.status === 'error' && (item.errorMessage || 'Falha')}
             </span>
             
             {/* Badge for images */}
             {selectedImages.length > 0 && item.status === 'success' && !isCompleted && (
               <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                  <ImageIcon className="mr-1 h-3 w-3" />
                  {selectedImages.length} foto(s)
               </span>
             )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Controls */}
      {item.status === 'success' && (
      <div className="w-full bg-slate-50 p-3 rounded-lg border border-slate-100 flex flex-col md:flex-row items-end md:items-center gap-3">
          
          {/* MANUFACTURER INPUTS */}
          <div className="flex-grow w-full grid grid-cols-1 md:grid-cols-3 gap-2">
             <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                    list={`mfr-list-${item.id}`}
                    type="text" 
                    placeholder="Fabricante" 
                    value={mfrName}
                    onChange={(e) => setMfrName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md bg-white focus:ring-1 focus:ring-green-500 focus:border-green-500 outline-none"
                    disabled={isCompleted}
                />
                <datalist id={`mfr-list-${item.id}`}>
                    {manufacturers.map((m, idx) => (
                        <option key={idx} value={m.name} />
                    ))}
                </datalist>
             </div>
             <div className="relative">
                <MailIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                    type="email" 
                    placeholder="E-mail do Fabricante" 
                    value={mfrEmail}
                    onChange={(e) => setMfrEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md bg-white focus:ring-1 focus:ring-green-500 focus:border-green-500 outline-none"
                    disabled={isCompleted}
                />
             </div>
             <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                    type="text" 
                    placeholder="CC (separe por vírgula)" 
                    value={mfrCc}
                    onChange={(e) => setMfrCc(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-md bg-white focus:ring-1 focus:ring-green-500 focus:border-green-500 outline-none"
                    disabled={isCompleted}
                    title="Separe múltiplos e-mails com vírgula"
                />
             </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
             {!isCompleted && (
              <div className="flex flex-col items-end">
                <input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  className="hidden" 
                  ref={fileInputRef}
                  onChange={handleImageSelect}
                />
                <Button 
                  variant="outline" 
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs px-2 h-9 border-dashed bg-white"
                  title="Anexar fotos ao corpo do email"
                  icon={<Plus className="w-4 h-4" />}
                >
                  {selectedImages.length > 0 ? 'Fotos' : 'Add Fotos'}
                </Button>
                
                {/* Dica sobre anexos */}
                <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400">
                    <HelpCircle className="w-3 h-3" />
                    <span>Fotos vão no corpo (inline)</span>
                </div>
              </div>
            )}

            <div className={!isCompleted ? "mt-auto" : ""}>
                <Button 
                    onClick={handleAction} 
                    variant={isCompleted ? "secondary" : "primary"}
                    isLoading={isProcessingImages}
                    className={isCompleted ? "bg-gray-100 text-gray-500 border-gray-200 hover:bg-gray-100" : ""}
                    icon={!isCompleted ? <ExternalLink className="w-4 h-4" /> : undefined}
                >
                    {isCompleted ? "Concluído" : "Copiar & Abrir Gmail"}
                </Button>
            </div>
          </div>
      </div>
      )}

      {item.status === 'error' && (
          <div className="w-full flex justify-end">
             <span className="text-xs text-red-500 font-medium px-3 py-2 bg-red-50 rounded flex items-center">
                <AlertCircle className="w-3 h-3 mr-1"/> Erro
             </span>
          </div>
      )}
    </div>
  );
};

// --- MAIN COMPONENT ---

export const EmailApp: React.FC<EmailAppProps> = ({ 
    embedded = false, 
    manufacturers = [], 
    onSaveManufacturer = () => {} 
}) => {
  const [queue, setQueue] = useState<BatchItem[]>([]);
  const [showMfrList, setShowMfrList] = useState(false);
  
  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const processFileItem = async (item: BatchItem) => {
    try {
      setQueue(prev => prev.map(i => i.id === item.id ? { ...i, status: 'processing' } : i));

      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve, reject) => {
        reader.onload = () => {
           const result = reader.result as string;
           resolve(result.split(',')[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(item.file);
      });

      const base64Data = await base64Promise;
      
      // Pass the list of known manufacturer names to the prompt
      const knownBrands = manufacturers.map(m => m.name);
      const data = await extractEmailFromPdf(base64Data, knownBrands);

      setQueue(prev => prev.map(i => i.id === item.id ? { ...i, status: 'success', data } : i));

    } catch (err: any) {
      console.error(`Error processing file ${item.file.name}:`, err);
      setQueue(prev => prev.map(i => i.id === item.id ? { ...i, status: 'error', errorMessage: err.message || "Erro desconhecido" } : i));
    }
  };

  const handleFilesSelect = async (files: File[]) => {
    const newItems: BatchItem[] = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      status: 'pending'
    }));

    setQueue(newItems);

    for (const item of newItems) {
      await processFileItem(item);
      await delay(2000); // 2s delay to prevent 429 errors
    }
  };

  const handleReset = () => {
    setQueue([]);
  };

  const successCount = queue.filter(i => i.status === 'success').length;
  const isProcessing = queue.some(i => i.status === 'processing' || i.status === 'pending');

  const containerClass = embedded 
    ? "w-full h-full bg-transparent flex flex-col font-sans" 
    : "min-h-screen bg-gray-50 flex flex-col font-sans";
  
  const mainClass = embedded
    ? "flex-grow space-y-6"
    : "flex-grow p-6 max-w-4xl mx-auto space-y-8 w-full";

  return (
    <div className={containerClass}>
      {/* Header - Only show if NOT embedded */}
      {!embedded && (
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
               <div className="bg-green-700 rounded-lg p-2 text-white">
                 <FileText className="w-6 h-6" />
               </div>
               <div>
                 <h1 className="text-xl font-bold text-gray-900 tracking-tight leading-none">Solicitação de Assistência</h1>
                 <span className="text-xs text-gray-500 font-medium">Processamento em Lote</span>
               </div>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className={mainClass}>
        {embedded && (
          <div className="flex items-center space-x-2 mb-4">
            <h2 className="text-lg font-bold text-gray-800">Solicitação de Assistência</h2>
          </div>
        )}

        {/* INSTRUCTIONS PANEL */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 shadow-sm">
            <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-3 text-sm uppercase tracking-wide">
              <Info className="w-4 h-4 text-emerald-600" /> 
              Como funciona?
            </h3>
            <ol className="list-decimal list-inside text-sm text-slate-600 space-y-2 ml-1">
              <li>
                <strong>Baixe o PDF</strong> da Assistência (Imprimir <span className="text-slate-400">→</span> Selecionar impressora <span className="text-slate-400">→</span> Guardar como PDF).
              </li>
              <li>
                <strong>Arraste os PDFs</strong> para a área abaixo (você pode processar vários de uma vez).
              </li>
              <li>
                O sistema tentará identificar o <strong>Fabricante</strong> automaticamente através do nome do produto (ex: "Multiuso Notavel" &rarr; Notavel).
              </li>
              <li>
                Clique em <strong>"Copiar & Abrir Gmail"</strong>. O app gera o assunto, copia o corpo e abre o Gmail já com o destinatário preenchido.
              </li>
            </ol>
        </div>

        {queue.length === 0 ? (
          <div className="space-y-6">
            <div className={`bg-white rounded-lg shadow p-8 text-center ${embedded ? 'border border-gray-200 shadow-sm' : ''}`}>
              {!embedded && <h2 className="text-2xl font-bold text-gray-800 mb-2">E-mails</h2>}
              <p className="text-gray-500 mb-8 max-w-xl mx-auto">
                Envie <strong>vários PDFs</strong> de uma só vez. O sistema processará todos sequencialmente.
              </p>
              
              <FileUpload onFilesSelect={handleFilesSelect} isLoading={false} />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                Arquivos Processados ({successCount}/{queue.length})
              </h2>
              {!isProcessing && (
                <Button variant="secondary" onClick={handleReset} icon={<RefreshCw className="w-4 h-4"/>}>
                  Processar Novos
                </Button>
              )}
            </div>

            <div className="grid gap-3">
              {queue.map(item => (
                <BatchItemRow 
                    key={item.id} 
                    item={item} 
                    manufacturers={manufacturers}
                    onSaveManufacturer={onSaveManufacturer}
                />
              ))}
            </div>
          </div>
        )}

        {/* MANUFACTURER LIST SECTION */}
        <div className="mt-8 pt-8 border-t border-gray-200">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <Users className="w-5 h-5 text-gray-500" />
                    Lista de Fornecedores
                </h3>
                <button 
                    onClick={() => setShowMfrList(!showMfrList)}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                >
                    {showMfrList ? 'Ocultar Lista' : 'Mostrar Lista'}
                </button>
            </div>

            {showMfrList && (
                <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fabricante</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">E-mail</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cópia (CC)</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {manufacturers.length > 0 ? (
                                    manufacturers.map((m, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{m.name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{m.email}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{m.cc || '-'}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={3} className="px-6 py-4 text-center text-sm text-gray-500">
                                            Nenhum fabricante cadastrado ainda.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>

      </main>

      {/* Footer - Only show if NOT embedded */}
      {!embedded && (
        <footer className="bg-white border-t border-gray-200 mt-auto py-6">
          <div className="max-w-4xl mx-auto px-4 text-center text-gray-400 text-sm">
            &copy; {new Date().getFullYear()} Solicitação de Assistência. Powered by Google Gemini.
          </div>
        </footer>
      )}
    </div>
  );
};

export default EmailApp;
