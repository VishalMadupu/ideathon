export interface ChatMessage {
  role: "user" | "model";
  parts: { text: string }[];
  timestamp?: string;
}

export interface JournalSession {
  id: string;
  title: string;
  createdAt: string;
  messages: ChatMessage[];
  mood?: string;
  tags?: string[];
}
