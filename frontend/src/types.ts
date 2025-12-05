export interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

export interface APIKey {
  id: number;
  provider: string;
  base_url: string | null;
  model_name: string | null;
  created_at: string;
}

export interface Chat {
  id: number;
  provider: string;
  model_name: string;
  question: string;
  answer: string;
  created_at: string;
}

export interface APIKeyCreate {
  provider: string;
  api_key: string;
  base_url?: string;
  model_name?: string;
}

export interface ChatCreate {
  provider: string;
  model_name: string;
  question: string;
}

