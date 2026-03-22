export type Language = 'English' | 'Mandarin Chinese' | 'Hindi' | 'Spanish' | 'French';

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

export interface ChatSession {
  id: string;
  name: string;
  messages: Message[];
  timestamp: number;
}
