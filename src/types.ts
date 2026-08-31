export interface ChatMessage {
  role: "user" | "model";
  parts: { text: string }[];
  timestamp?: string;
}

export interface JournalLocation {
  lat: number;
  lng: number;
  placeName: string;
  address?: string;
  city?: string;
  country?: string;
  weatherSummary?: string;
  temperature?: string;
}

export type JournalMood = "Reflective" | "Grateful" | "Breakthrough" | "Mindful" | "Anxious" | "Energized" | "Peaceful";

export interface JournalSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  history: ChatMessage[];
  location?: JournalLocation;
  mood?: JournalMood;
  tags?: string[];
  pinned?: boolean;
  cognitiveScore?: number; // 0-100 mental clarity score
  summary?: string;
  customTitle?: boolean;
}

export type ThemeId = "midnight" | "cyberpunk" | "emerald" | "obsidian" | "solar";

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  description: string;
  bgGradient: string;
  primaryColor: string;
  accentColor: string;
  sidebarBg: string;
  cardBg: string;
  borderClass: string;
  badgeClass: string;
  buttonClass: string;
  glowColor: string;
}

export type AvatarId = "zen-lotus" | "cyber-neural" | "cosmic-voyager" | "emerald-guardian" | "phoenix-spirit" | "stoic-monolith";

export interface AvatarConfig {
  id: AvatarId;
  name: string;
  tagline: string;
  iconName: string;
  colorScheme: string;
  bgGradient: string;
}

export type UserRole = "admin" | "coach" | "member";

export interface UserProfile {
  name: string;
  email: string;
  avatarId: AvatarId;
  role: UserRole;
  themeId: ThemeId;
  bio?: string;
  aiPersona: "empathetic" | "socratic" | "stoic" | "cbt";
  encryptionLevel: "AES-256-GCM" | "Quantum-Safe-Hybrid";
  autoLockMinutes: number;
  notificationWebhookEnabled: boolean;
}

export type NotificationChannelType = "slack" | "discord" | "webhook" | "email";

export interface NotificationChannel {
  id: string;
  type: NotificationChannelType;
  name: string;
  webhookUrl: string;
  active: boolean;
  triggerOn: ("breakthrough" | "crisis_alert" | "daily_digest" | "location_pin")[];
}

export interface NotificationLog {
  id: string;
  timestamp: number;
  channelName: string;
  channelType: NotificationChannelType;
  eventType: string;
  status: "delivered" | "simulated" | "failed";
  preview: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: number;
  actor: string;
  action: string;
  severity: "info" | "warning" | "security";
  details: string;
  ipAddress?: string;
}

export interface CognitiveMetric {
  date: string;
  clarity: number;
  gratitude: number;
  stressRelief: number;
  mindfulnessScore: number;
}
