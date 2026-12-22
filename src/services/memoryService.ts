import { Memory, MemoryType } from '../types';
import { dbService } from './dbService';

// Common English stop words to ignore during lexical relevance tokenization
const STOP_WORDS = new Set([
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are',
  'aren\'t', 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both',
  'but', 'by', 'can', 'cannot', 'could', 'did', 'do', 'does', 'doing', 'down', 'during', 'each',
  'few', 'for', 'from', 'further', 'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers',
  'herself', 'him', 'himself', 'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself',
  'let', 'lets', 'me', 'more', 'most', 'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on',
  'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own',
  'same', 'she', 'should', 'so', 'some', 'such', 'than', 'that', 'the', 'their', 'theirs',
  'them', 'themselves', 'then', 'there', 'these', 'they', 'this', 'those', 'through', 'to',
  'too', 'under', 'until', 'up', 'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which',
  'while', 'who', 'whom', 'why', 'with', 'would', 'you', 'your', 'yours', 'yourself',
  'yourselves', 'tell', 'explain', 'help', 'please', 'works', 'just', 'like', 'want'
]);

/**
 * Tokenize a text string into normalized stems/keywords
 */
function tokenizeText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

/**
 * Simple keyword stem / root matching
 * e.g. "designs" -> "design", "colors" -> "color"
 */
function normalizeStem(word: string): string {
  if (word.endsWith('ing') && word.length > 5) return word.slice(0, -3);
  if (word.endsWith('ies') && word.length > 5) return word.slice(0, -3) + 'y';
  if (word.endsWith('es') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && word.length > 3) return word.slice(0, -1);
  return word;
}

interface RelevanceParams {
  userId: string;
  currentQuery: string;
  projectId?: string | null;
  limit?: number;
}

interface ExtractionParams {
  userMessage: string;
  assistantReply: string;
  conversationId: string;
  userId: string;
  projectId?: string | null;
  sourceMessageId?: string | null;
  projectName?: string;
}

export const memoryService = {
  /**
   * Finds relevant persistent memories for the current user interaction.
   * Strictly relevance-based: unrelated messages (e.g. "Explain photosynthesis")
   * will receive 0 memories.
   */
  async getRelevantMemories({
    userId,
    currentQuery,
    projectId,
    limit = 4,
  }: RelevanceParams): Promise<Memory[]> {
    if (!currentQuery || !currentQuery.trim() || !userId) {
      return [];
    }

    // 1. Fetch user's stored memories
    const allMemories = await dbService.getMemories(userId);
    if (!allMemories || allMemories.length === 0) {
      return [];
    }

    // 2. Tokenize and stem user's query
    const queryTokens = tokenizeText(currentQuery);
    if (queryTokens.length === 0) {
      return [];
    }

    const queryStems = new Set(queryTokens.map(normalizeStem));

    // Special category hints in the query
    const mentionsStyleOrDesign = queryStems.has('design') || queryStems.has('style') || queryStems.has('color') || queryStems.has('visual') || queryStems.has('brand') || queryStems.has('look');
    const mentionsTechOrBackend = queryStems.has('database') || queryStems.has('backend') || queryStems.has('stack') || queryStems.has('server') || queryStems.has('architecture') || queryStems.has('supabase');

    // 3. Score each memory based on keyword presence, category match, and recency
    const scored: Array<{ memory: Memory; score: number }> = [];

    for (const memory of allMemories) {
      const memoryTokens = tokenizeText(memory.content);
      const memoryStems = memoryTokens.map(normalizeStem);

      let tokenMatches = 0;
      for (const stem of memoryStems) {
        if (queryStems.has(stem)) {
          tokenMatches += 1;
        }
      }

      // If no direct token match exists, check category-level relevance
      let categoryBonus = 0;
      if (mentionsStyleOrDesign && (memory.type === 'preference' || memory.content.toLowerCase().includes('color') || memory.content.toLowerCase().includes('style') || memory.content.toLowerCase().includes('design'))) {
        categoryBonus += 1.5;
      }
      if (mentionsTechOrBackend && (memory.type === 'decision' || memory.content.toLowerCase().includes('supabase') || memory.content.toLowerCase().includes('database') || memory.content.toLowerCase().includes('backend'))) {
        categoryBonus += 1.5;
      }

      // Project context boost if memory belongs to current project and query has ANY contextual relevance
      let projectBonus = 0;
      if (projectId && memory.project_id === projectId && (tokenMatches > 0 || categoryBonus > 0)) {
        projectBonus += 1.0;
      }

      // If query mentions project name explicitly (e.g. "Tplana" or memory mentions "Tplana")
      const mentionsBrandOrProject = queryStems.has('tplana') || (memory.project?.name && queryStems.has(memory.project.name.toLowerCase()));
      if (mentionsBrandOrProject && (memory.content.toLowerCase().includes('tplana') || memory.type === 'project_fact' || memory.type === 'preference')) {
        tokenMatches += 2.0;
      }

      const totalScore = tokenMatches * 2.0 + categoryBonus + projectBonus;

      // Strict relevance threshold: must have at least 1 strong match point
      // Unrelated queries like "Explain photosynthesis" have totalScore = 0 and are omitted.
      if (totalScore >= 1.5) {
        scored.push({ memory, score: totalScore });
      }
    }

    if (scored.length === 0) {
      return [];
    }

    // 4. Sort primarily by score descending, then by updated_at descending (newer memories take precedence)
    scored.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      return new Date(b.memory.updated_at).getTime() - new Date(a.memory.updated_at).getTime();
    });

    // 5. Conflict Resolution: deduplicate overlapping topics, keeping the newest one
    const resolved: Memory[] = [];
    const seenThemes = new Set<string>();

    for (const item of scored) {
      // Basic theme key from type + primary keywords
      const primaryKeywords = tokenizeText(item.memory.content).slice(0, 3).sort().join('-');
      const themeKey = `${item.memory.type}:${primaryKeywords}`;

      if (!seenThemes.has(themeKey)) {
        seenThemes.add(themeKey);
        resolved.push(item.memory);
      }

      if (resolved.length >= limit) {
        break;
      }
    }

    return resolved;
  },

  /**
   * Background memory extraction:
   * Analyzes the interaction, verifies if information is durable/worth remembering,
   * performs duplicate checking, and persists to Supabase.
   */
  async extractAndSaveMemories({
    userMessage,
    assistantReply,
    conversationId,
    userId,
    projectId,
    sourceMessageId,
    projectName,
  }: ExtractionParams): Promise<Memory[]> {
    try {
      if (!userMessage || !assistantReply || !userId) {
        return [];
      }

      // Fetch user's existing memories to send for duplicate checking
      const existingMemories = await dbService.getMemories(userId);

      const response = await fetch('/api/ai/extract-memory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage,
          assistantReply,
          existingMemories: existingMemories.map((m) => ({
            id: m.id,
            content: m.content,
            type: m.type,
            importance: m.importance,
          })),
          projectContext: projectName ? { projectName } : undefined,
        }),
      });

      if (!response.ok) {
        console.warn('Memory extraction endpoint returned non-OK status:', response.status);
        return [];
      }

      const data = await response.json();
      if (!data.shouldRemember || !Array.isArray(data.memories) || data.memories.length === 0) {
        return [];
      }

      const results: Memory[] = [];

      for (const item of data.memories) {
        const { action, existingMemoryId, type, content, importance } = item;

        if (action === 'noop' && existingMemoryId) {
          // Information already preserved; update timestamp to reflect recency
          await dbService.touchMemoryUpdatedAt(existingMemoryId, userId);
        } else if (action === 'update' && existingMemoryId) {
          // Update the existing memory record with newer user preference/fact
          const updated = await dbService.updateMemory(existingMemoryId, userId, {
            content,
            type: (type as MemoryType) || 'preference',
            importance: typeof importance === 'number' ? importance : 0.6,
            source_conversation_id: conversationId,
            source_message_id: sourceMessageId || null,
          });
          results.push(updated);
        } else {
          // Genuinely new memory
          const created = await dbService.createMemory(userId, {
            content,
            type: (type as MemoryType) || 'preference',
            importance: typeof importance === 'number' ? importance : 0.5,
            source_conversation_id: conversationId,
            source_message_id: sourceMessageId || null,
            project_id: projectId || null,
          });
          results.push(created);
        }
      }

      return results;
    } catch (err) {
      // Memory failure must NEVER crash or block the application
      console.warn('Silent memory extraction background warning:', err);
      return [];
    }
  },
};
