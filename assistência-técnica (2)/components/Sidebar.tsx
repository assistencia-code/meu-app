
import React from 'react';
import { MessageSquareText, Box, Settings, Wrench, StickyNote, Mail, ShoppingCart, MessageSquareQuote, CircleDollarSign, Calculator, Truck, Download } from 'lucide-react';
import { AppView } from '../types';

interface SidebarProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  installApp?: () => void;
}

const SidebarComponent: React.FC<SidebarProps> = ({ currentView, onChangeView, installApp }) => {
  const navItems = [
    { id: AppView.CHAT, label: 'Assistente IA', icon: MessageSquareText },
    { id: AppView.SEPARATION, label: 'Separação', icon: Truck },
    { id: AppView.CALCULATOR, label: 'Calculadora DV', icon: Calculator },
    { id: AppView.APP_2, label: 'Controle de Assistências', icon: Wrench },
    { id: AppView.APP_3, label: 'Anotações', icon: StickyNote },
    { id: AppView.ECOMMERCE, label: 'E-commerce', icon: ShoppingCart },
    { id: AppView.APP_EMAIL, label: 'E-mail para Solicitação', icon: Mail },
    { id: AppView.CANNED_RESPONSES, label: 'Respostas Prontas', icon: MessageSquareQuote },
    { id: AppView.VALE_FRETE, label: 'Vale Frete', icon: CircleDollarSign },
    { id: AppView.SETTINGS, label: 'Configurações', icon: Settings },
  ];

  return (
    <aside className="w-20 lg:w-64 bg-emerald-950 text-white flex flex-col h-full transition-all duration-300 shadow-xl z-20 print:hidden">
      <div className="h-20 flex items-center justify-center lg:justify-start lg:px-6 border-b border-emerald-900/50">
        <Box className="w-8 h-8 text-emerald-400 flex-shrink-0" />
        <span className="hidden lg:block ml-3 font-bold text-lg tracking-tight truncate text-emerald-50">Assistência Técnica</span>
      </div>

      <nav className="flex-1 py-6 space-y-1 px-2 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`w-full flex items-center justify-center lg:justify-start lg:px-4 py-3 rounded-xl transition-colors duration-200 group
                ${isActive 
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/50' 
                  : 'text-emerald-100/60 hover:bg-emerald-900 hover:text-white'
                }`}
            >
              <Icon className={`w-6 h-6 flex-shrink-0 ${isActive ? 'text-white' : 'text-emerald-200/50 group-hover:text-white'}`} />
              <span className="hidden lg:block ml-3 font-medium text-sm text-left">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-emerald-900/50">
        {installApp && (
          <button 
            onClick={installApp}
            className="w-full flex items-center justify-center lg:justify-start lg:px-4 py-3 mb-2 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-100 transition-colors animate-pulse"
            title="Instalar Aplicativo no Computador"
          >
            <Download className="w-5 h-5 flex-shrink-0" />
            <span className="hidden lg:block ml-3 font-bold text-sm">Instalar App</span>
          </button>
        )}
        
        <div className="hidden lg:block p-3 bg-emerald-900/30 rounded-lg border border-emerald-900/30">
          <p className="text-xs text-emerald-200/50 mb-1">Status do Sistema</p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
            <span className="text-xs font-semibold text-emerald-300">Online</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export const Sidebar = React.memo(SidebarComponent);
