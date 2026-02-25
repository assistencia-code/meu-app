
export interface KnowledgeCase {
  id: string;
  title: string;
  description: string;
  resolution: string;
  tags: string[];
  dateAdded: string;
}

export interface GeneralGuideline {
  id: string;
  title: string;
  content: string;
}

export interface OperationalProcedure {
  id: string;
  title: string;
  content: string;
}

export interface Manufacturer {
  name: string;
  email: string;
  cc?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  reasoning?: string; // O texto da explicação técnica
  showReasoning?: boolean; // Controle da UI para mostrar/ocultar
  timestamp: Date;
  isError?: boolean;
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  KNOWLEDGE_BASE = 'KNOWLEDGE_BASE',
  CHAT = 'CHAT',
  CANNED_RESPONSES = 'CANNED_RESPONSES',
  SETTINGS = 'SETTINGS',
  CALCULATOR = 'CALCULATOR',
  APP_2 = 'APP_2',
  APP_3 = 'APP_3',
  APP_EMAIL = 'APP_EMAIL',
  ECOMMERCE = 'ECOMMERCE',
  VALE_FRETE = 'VALE_FRETE',
  SEPARATION = 'SEPARATION',
}

export interface Stats {
  totalCases: number;
  tagsDistribution: Record<string, number>;
}

export interface SeparationItem {
  id: string;
  cidade: string;
  ass: string;
  fornecedor: string;
  produto: string;
  box: string;
  motorista: string;
  
  // Status da Conferência
  status?: 'NONE' | 'BOX' | 'DELIVERING';

  // Controle de Mesclagem
  cidadeRowSpan?: number;
  cidadeHidden?: boolean;
  motoristaRowSpan?: number;
  motoristaHidden?: boolean;
  boxRowSpan?: number;
  boxHidden?: boolean;
}

export interface SeparationData {
  [date: string]: SeparationItem[]; // Chave é a data YYYY-MM-DD
}
