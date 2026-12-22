export type ProjectStatus = 'active' | 'paused' | 'completed' | 'archived';

export interface Profile {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  created_at: string;
  updated_at: string;
  // Optional client-side computed metrics
  conversations_count?: number;
  decisions_count?: number;
  assets_count?: number;
}

export interface Conversation {
  id: string;
  user_id: string;
  project_id: string | null;
  title: string;
  summary: string | null;
  created_at: string;
  updated_at: string;
  project?: Project;
}

export type MessageRole = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  conversation_id: string;
  user_id: string;
  role: MessageRole;
  content: string;
  created_at: string;
}

export type NavItem = 'home' | 'chats' | 'projects' | 'memory' | 'workflows' | 'assets' | 'settings';

export interface ProjectAsset {
  id: string;
  name: string;
  type: 'image' | 'document' | 'video' | 'other';
  size: string;
  url?: string;
  project_id?: string | null;
  created_at: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export type ProjectDetailTab = 'overview' | 'chat' | 'memory' | 'workflow' | 'decisions' | 'assets';

export type SettingsTab = 'account' | 'appearance' | 'ai' | 'memory' | 'notifications' | 'privacy' | 'about';

export type MemoryType =
  | 'preference'
  | 'project_fact'
  | 'decision'
  | 'goal'
  | 'workflow'
  | 'personal_context';

export interface Memory {
  id: string;
  user_id: string;
  content: string;
  type: MemoryType;
  source_conversation_id?: string | null;
  source_message_id?: string | null;
  project_id?: string | null;
  importance: number;
  created_at: string;
  updated_at: string;
  source_conversation?: {
    id: string;
    title: string;
  };
  project?: {
    id: string;
    name: string;
  };
}

export interface AIServiceRequest {
  messages: Array<{ role: MessageRole; content: string }>;
  projectContext?: {
    projectId?: string;
    projectName?: string;
    projectDescription?: string;
  };
  relevantMemories?: Array<{
    id?: string;
    type: string;
    content: string;
    importance?: number;
  }>;
}

export interface AIServiceResponse {
  content: string;
  model?: string;
}

