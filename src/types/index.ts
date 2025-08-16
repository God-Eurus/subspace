export interface Chat {
  id: string;
  topic: string | null; // Changed from title, can be null
  created_at: string;   // Dates are transferred as strings
}

export interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  displayName?: string;
}