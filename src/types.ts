export type AIModel = "gemini" | "gemini-lite" | "gemini-thinking" | "gemini-search" | "gpt4o" | "mistral" | "groq" | "combined";

export interface User {
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
  theme?: string;
  language?: string;
  isBanned?: boolean;
}

export interface Message {
  id: string;
  sessionId: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  aiModel?: AIModel;
  timestamp: any;
  replyTo?: string;
  reactions?: string[];
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  createdAt: any;
  updatedAt: any;
}

export interface Group {
  id?: string;
  name: string;
  creatorId: string;
  memberCount: number;
  lastMessage?: string;
  updatedAt: any;
  createdAt?: any;
}

export interface GroupMessage {
  id?: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: any;
}

export interface Post {
  id?: string;
  userId: string;
  userName: string;
  userPhoto?: string;
  content: string;
  likes: number;
  type: 'user' | 'news' | 'ai';
  timestamp: any;
}
