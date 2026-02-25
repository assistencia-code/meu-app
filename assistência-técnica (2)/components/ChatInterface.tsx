
import React, { useState, useRef, useEffect } from 'react';
import { KnowledgeCase, ChatMessage, GeneralGuideline, OperationalProcedure } from '../types';
import { Send, User, RefreshCw, AlertCircle, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { createSupportChat } from '../services/geminiService';
import { GenerateContentResponse } from '@google/genai';

interface ChatInterfaceProps {
  cases: KnowledgeCase[];
  guidelines: GeneralGuideline[];
  procedures: OperationalProcedure[];
  avatarUrl?: string;
}

// Componente do Avatar do Opçãozinho (SVG direto no código)
// Aparece caso a imagem 'opcaozinho.jpg' não exista na pasta public
const OpcaozinhoAvatar = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full bg-emerald-100" xmlns="http://www.w3.org/2000/svg">
    {/* Fundo */}
    <circle cx="50" cy="50" r="50" fill="#d1fae5" />
    
    {/* Camiseta */}
    <path d="M20 90 Q50 100 80 90 L80 100 L20 100 Z" fill="#16a34a" />
    <path d="M20 90 Q50 60 80 90" fill="#16a34a" />
    
    {/* Pescoço */}
    <rect x="40" y="70" width="20" height="15" fill="#fcd3b3" />
    
    {/* Rosto */}
    <circle cx="50" cy="55" r="28" fill="#fcd3b3" />
    
    {/* Orelhas */}
    <circle cx="24" cy="58" r="6" fill="#fcd3b3" />
    <circle cx="76" cy="58" r="6" fill="#fcd3b3" />
    
    {/* Sorriso */}
    <path d="M40 62 Q50 70 60 62" stroke="#8c5837" strokeWidth="3" fill="none" strokeLinecap="round" />
    
    {/* Olhos */}
    <circle cx="40" cy="50" r="3" fill="#3f2e22" />
    <circle cx="60" cy="50" r="3" fill="#3f2e22" />
    
    {/* Sobrancelhas */}
    <path d="M36 44 Q40 42 44 44" stroke="#8c5837" strokeWidth="2" fill="none" />
    <path d="M56 44 Q60 42 64 44" stroke="#8c5837" strokeWidth="2" fill="none" />
    
    {/* Boné Verde */}
    <path d="M20 45 Q50 10 80 45" fill="#16a34a" /> {/* Copa do boné */}
    <path d="M20 45 Q50 55 80 45" fill="#15803d" /> {/* Aba base */}
    <path d="M20 45 Q50 30 80 45 L90 50 Q50 65 10 50 Z" fill="#16a34a" /> {/* Aba frente */}
    <circle cx="50" cy="28" r="3" fill="#15803d" /> {/* Botão do boné */}
    
    {/* Logo no Boné (Simulado) */}
    <circle cx="50" cy="38" r="5" fill="white" opacity="0.8" />
  </svg>
);

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ cases, guidelines, procedures, avatarUrl }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Olá! Eu sou o Opçãozinho. Como posso te ajudar?',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // We keep a reference to the active chat session
  const chatSessionRef = useRef<any>(null);
  
  // Separator defined in the prompt
  const SEPARATOR = "|||EXPLICAÇÃO|||";

  // Initialize chat when component mounts or cases/guidelines/procedures change
  useEffect(() => {
    try {
      chatSessionRef.current = createSupportChat(cases, guidelines, procedures);
    } catch (e) {
      console.error("Failed to init chat", e);
    }
  }, [cases, guidelines, procedures]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleReset = () => {
    setMessages([{
      id: 'welcome-reset',
      role: 'model',
      text: 'Conversa reiniciada. Como posso te ajudar?',
      timestamp: new Date()
    }]);
    try {
      chatSessionRef.current = createSupportChat(cases, guidelines, procedures);
    } catch (e) {
        console.error("Failed to reset chat", e);
    }
  };

  const toggleReasoning = (msgId: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === msgId 
        ? { ...msg, showReasoning: !msg.showReasoning }
        : msg
    ));
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue;
    setInputValue('');
    setIsLoading(true);

    // Add user message
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: userText,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      if (!chatSessionRef.current) {
        chatSessionRef.current = createSupportChat(cases, guidelines, procedures);
      }

      // Prepare a placeholder for the AI response
      const botMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, {
        id: botMsgId,
        role: 'model',
        text: '', // Start empty
        timestamp: new Date()
      }]);

      const result = await chatSessionRef.current.sendMessageStream({ message: userText });
      
      let fullText = '';
      
      for await (const chunk of result) {
        const chunkText = (chunk as GenerateContentResponse).text || '';
        fullText += chunkText;
        
        // Logic to split text and reasoning in real-time
        const parts = fullText.split(SEPARATOR);
        const mainText = parts[0].trim();
        const reasoningText = parts.length > 1 ? parts[1].trim() : undefined;

        setMessages(prev => prev.map(msg => 
          msg.id === botMsgId 
            ? { ...msg, text: mainText, reasoning: reasoningText }
            : msg
        ));
      }

    } catch (error) {
      console.error('Error generating response:', error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: 'Desculpe, ocorreu um erro ao processar sua solicitação. Verifique sua chave de API ou tente novamente.',
        timestamp: new Date(),
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper para renderizar a imagem ou o SVG de fallback
  const renderAvatar = () => (
    <>
      <img 
        src={avatarUrl || "opcaozinho.jpg"} 
        alt="Opçãozinho" 
        className="w-full h-full object-cover object-top absolute inset-0 transition-opacity duration-300 bg-white"
        onError={(e) => {
          // Se a imagem falhar (404), tornamos ela transparente para mostrar o SVG que está atrás
          e.currentTarget.style.opacity = '0';
        }}
      />
      {/* O SVG fica por trás (z-index menor implícito na ordem) e aparece se a imagem falhar/carregar transparente */}
      <div className="w-full h-full flex items-center justify-center bg-emerald-50 absolute inset-0 -z-10">
         <OpcaozinhoAvatar />
      </div>
    </>
  );

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      {/* Header */}
      <div className="bg-green-600 p-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-white p-0.5 rounded-full w-12 h-12 overflow-hidden border-2 border-white/30 relative">
            {renderAvatar()}
          </div>
          <div>
            <h3 className="text-white font-bold text-lg leading-tight">Opçãozinho</h3>
            <p className="text-green-100 text-xs font-medium">
              Assistente de Trocas e Devoluções
            </p>
          </div>
        </div>
        <button 
          onClick={handleReset}
          className="text-white/80 hover:text-white hover:bg-white/10 p-2 rounded-full transition-all"
          title="Reiniciar conversa"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {/* Avatar na mensagem */}
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 mt-1 overflow-hidden border border-slate-200 relative
              ${msg.role === 'user' ? 'bg-slate-700' : 'bg-white'}`}>
              {msg.role === 'user' ? (
                <User className="w-6 h-6 text-white" />
              ) : (
                renderAvatar()
              )}
            </div>
            
            <div className={`max-w-[85%] lg:max-w-[75%] p-4 rounded-2xl shadow-sm text-sm leading-relaxed
              ${msg.role === 'user' 
                ? 'bg-white text-slate-800 rounded-tr-none border border-slate-100' 
                : 'bg-white text-slate-800 rounded-tl-none border border-green-100 ring-1 ring-green-50'
              } ${msg.isError ? 'border-red-200 bg-red-50 text-red-800' : ''}`}>
              
              {msg.isError && <AlertCircle className="w-4 h-4 inline mr-2 mb-1" />}
              
              <div className="whitespace-pre-wrap text-base">{msg.text}</div>
              
              {/* Reasoning Section (Only for model messages that have reasoning) */}
              {msg.role === 'model' && msg.reasoning && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <button 
                    onClick={() => toggleReasoning(msg.id)}
                    className="flex items-center gap-2 text-xs font-semibold text-green-600 hover:text-green-800 transition-colors bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg w-full sm:w-auto"
                  >
                    <Info className="w-3.5 h-3.5" />
                    Explicação Técnica
                    {msg.showReasoning ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
                  </button>
                  
                  {msg.showReasoning && (
                    <div className="mt-3 p-3 bg-slate-50 rounded-lg text-xs text-slate-600 border border-slate-200 animate-in fade-in slide-in-from-top-1">
                      <p className="font-semibold text-slate-700 mb-1">Motivo da decisão:</p>
                      {msg.reasoning}
                    </div>
                  )}
                </div>
              )}

              <span className="text-[10px] text-slate-400 mt-2 block opacity-70 text-right">
                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}
        
        {isLoading && (
            <div className="flex items-start gap-3">
                 <div className="w-10 h-10 rounded-full bg-white border border-green-100 flex items-center justify-center flex-shrink-0 mt-1 overflow-hidden relative">
                    {renderAvatar()}
                 </div>
                 <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-green-100 shadow-sm">
                    <div className="flex gap-1">
                        <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce"></span>
                        <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce delay-100"></span>
                        <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce delay-200"></span>
                    </div>
                 </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100">
        <form onSubmit={handleSendMessage} className="relative">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Descreva o problema..."
            disabled={isLoading}
            className="w-full pl-4 pr-16 py-4 rounded-xl bg-white border border-slate-300 focus:bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all text-slate-900 placeholder:text-slate-400"
          />
          
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:hover:bg-green-600 transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
        <p className="text-center text-xs text-slate-400 mt-2">
            O Opçãozinho pode cometer erros. Sempre verifique a política oficial da empresa.
        </p>
      </div>
    </div>
  );
};
