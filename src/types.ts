export type Role = 'user' | 'model';

export interface Message {
  role: Role;
  content: string;
  timestamp: number;
}

export interface UserPreferences {
  language?: string;
  goal?: string;
  level?: 'beginner' | 'intermediate' | 'advanced';
}

export interface AppState {
  messages: Message[];
  preferences: UserPreferences;
  isTyping: boolean;
}
