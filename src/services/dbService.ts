import { supabase } from '../lib/supabase';
import { Profile, Project, Conversation, Message, Memory, ProjectStatus } from '../types';

export const dbService = {
  // Profiles
  async getProfile(userId: string): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      if (error.code !== 'PGRST116' && error.code !== 'PGRST205') {
        console.error('Error fetching profile from Supabase:', error);
      }
      return null;
    }
    return data;
  },

  async updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        user_id: userId,
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error updating profile in Supabase:', error);
      }
      throw error;
    }
    return data;
  },

  // Projects
  async getProjects(userId: string): Promise<Project[]> {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) {
      if (error.code === 'PGRST205') throw error; // Let App.tsx catch and set banner
      console.error('Error fetching projects from Supabase:', error);
      throw error;
    }
    return data || [];
  },

  async getProjectById(projectId: string, userId: string): Promise<Project | null> {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .eq('user_id', userId)
      .single();

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error fetching project by ID:', error);
      }
      return null;
    }
    return data;
  },

  async createProject(userId: string, name: string, description: string, status: ProjectStatus = 'active'): Promise<Project> {
    const newProject: Partial<Project> = {
      user_id: userId,
      name,
      description: description || null,
      status,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('projects')
      .insert([newProject])
      .select()
      .single();

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error creating project in Supabase:', error);
      }
      throw error;
    }
    return data;
  },

  async updateProject(projectId: string, userId: string, updates: Partial<Project>): Promise<Project> {
    const { data, error } = await supabase
      .from('projects')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', projectId)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error updating project in Supabase:', error);
      }
      throw error;
    }
    return data;
  },

  async deleteProject(projectId: string, userId: string): Promise<void> {
    // Unlink conversations first
    await supabase
      .from('conversations')
      .update({ project_id: null })
      .eq('project_id', projectId)
      .eq('user_id', userId);

    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId)
      .eq('user_id', userId);

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error deleting project in Supabase:', error);
      }
      throw error;
    }
  },

  // Conversations
  async getConversations(userId: string, projectId?: string): Promise<Conversation[]> {
    let query = supabase
      .from('conversations')
      .select('*, project:projects(*)')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    const { data, error } = await query;
    if (error) {
      if (error.code === 'PGRST205') throw error;
      console.error('Error fetching conversations from Supabase:', error);
      throw error;
    }
    return data || [];
  },

  async createConversation(userId: string, title: string = 'New Conversation', projectId?: string | null): Promise<Conversation> {
    const newConv: Partial<Conversation> = {
      user_id: userId,
      title,
      project_id: projectId || null,
      summary: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('conversations')
      .insert([newConv])
      .select('*, project:projects(*)')
      .single();

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error creating conversation in Supabase:', error);
      }
      throw error;
    }
    return data;
  },

  async updateConversation(conversationId: string, userId: string, updates: Partial<Conversation>): Promise<Conversation> {
    const { data, error } = await supabase
      .from('conversations')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', conversationId)
      .eq('user_id', userId)
      .select('*, project:projects(*)')
      .single();

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error updating conversation in Supabase:', error);
      }
      throw error;
    }
    return data;
  },

  async deleteConversation(conversationId: string, userId: string): Promise<void> {
    // Delete associated messages first to maintain data integrity
    await supabase
      .from('messages')
      .delete()
      .eq('conversation_id', conversationId)
      .eq('user_id', userId);

    const { error } = await supabase
      .from('conversations')
      .delete()
      .eq('id', conversationId)
      .eq('user_id', userId);

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error deleting conversation in Supabase:', error);
      }
      throw error;
    }
  },

  async searchConversations(userId: string, query: string): Promise<Conversation[]> {
    const q = query.trim().toLowerCase();
    if (!q) {
      return this.getConversations(userId);
    }

    // Search conversation title or summary
    const { data, error } = await supabase
      .from('conversations')
      .select('*, project:projects(*)')
      .eq('user_id', userId)
      .or(`title.ilike.%${q}%,summary.ilike.%${q}%`)
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Error searching conversations in Supabase:', error);
      // Fallback to client-side filtering of regular list
      const all = await this.getConversations(userId);
      return all.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          (c.summary && c.summary.toLowerCase().includes(q))
      );
    }
    return data || [];
  },

  // Messages
  async getMessages(conversationId: string, userId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error fetching messages from Supabase:', error);
      }
      throw error;
    }
    return data || [];
  },

  async createMessage(conversationId: string, userId: string, role: 'user' | 'assistant' | 'system', content: string): Promise<Message> {
    const newMsg: Partial<Message> = {
      conversation_id: conversationId,
      user_id: userId,
      role,
      content,
      created_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('messages')
      .insert([newMsg])
      .select()
      .single();

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error creating message in Supabase:', error);
      }
      throw error;
    }

    // Touch the conversation updated_at
    await supabase
      .from('conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId)
      .eq('user_id', userId);

    return data;
  },

  // Memories (Phase 4 Cross-Chat Persistent Memory Engine)
  async getMemories(userId: string, projectId?: string | null): Promise<Memory[]> {
    let query = supabase
      .from('memories')
      .select('*, source_conversation:conversations(id, title), project:projects(id, name)')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    const { data, error } = await query;
    if (error) {
      if (error.code === 'PGRST205') throw error;
      console.error('Error fetching memories from Supabase:', error);
      throw error;
    }
    return data || [];
  },

  async createMemory(userId: string, memory: Partial<Memory>): Promise<Memory> {
    const newRecord = {
      user_id: userId,
      content: memory.content || '',
      type: memory.type || 'preference',
      source_conversation_id: memory.source_conversation_id || null,
      source_message_id: memory.source_message_id || null,
      project_id: memory.project_id || null,
      importance: typeof memory.importance === 'number' ? memory.importance : 0.5,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('memories')
      .insert([newRecord])
      .select('*, source_conversation:conversations(id, title), project:projects(id, name)')
      .single();

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error creating memory in Supabase:', error);
      }
      throw error;
    }
    return data;
  },

  async updateMemory(memoryId: string, userId: string, updates: Partial<Memory>): Promise<Memory> {
    const payload = {
      ...updates,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('memories')
      .update(payload)
      .eq('id', memoryId)
      .eq('user_id', userId)
      .select('*, source_conversation:conversations(id, title), project:projects(id, name)')
      .single();

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error updating memory in Supabase:', error);
      }
      throw error;
    }
    return data;
  },

  async touchMemoryUpdatedAt(memoryId: string, userId: string): Promise<void> {
    const timestamp = new Date().toISOString();
    await supabase
      .from('memories')
      .update({ updated_at: timestamp })
      .eq('id', memoryId)
      .eq('user_id', userId);
  },

  async deleteMemory(memoryId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('memories')
      .delete()
      .eq('id', memoryId)
      .eq('user_id', userId);

    if (error) {
      if (error.code !== 'PGRST205') {
        console.error('Error deleting memory from Supabase:', error);
      }
      throw error;
    }
  },
};
