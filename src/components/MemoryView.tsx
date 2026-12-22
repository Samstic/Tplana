import React, { useState } from 'react';
import {
  Brain,
  MessageSquare,
  Search,
  Filter,
  Trash2,
  Edit3,
  Check,
  X,
  ArrowRight,
  FolderKanban,
  Clock,
  Sparkles,
} from 'lucide-react';
import { Memory, MemoryType, Project } from '../types';

interface MemoryViewProps {
  memories: Memory[];
  projects: Project[];
  onStartConversation?: () => void;
  onOpenConversation?: (conversationId: string) => void;
  onUpdateMemory?: (memoryId: string, updates: Partial<Memory>) => Promise<void>;
  onDeleteMemory?: (memoryId: string) => Promise<void>;
}

const MEMORY_TYPE_CONFIG: Record<
  MemoryType,
  { label: string; bg: string; text: string; border: string }
> = {
  preference: {
    label: 'Preference',
    bg: 'bg-blue-50 dark:bg-blue-950/40',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-900/50',
  },
  project_fact: {
    label: 'Project Fact',
    bg: 'bg-indigo-50 dark:bg-indigo-950/40',
    text: 'text-indigo-700 dark:text-indigo-300',
    border: 'border-indigo-200 dark:border-indigo-900/50',
  },
  decision: {
    label: 'Decision',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-900/50',
  },
  goal: {
    label: 'Goal',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-900/50',
  },
  workflow: {
    label: 'Workflow',
    bg: 'bg-purple-50 dark:bg-purple-950/40',
    text: 'text-purple-700 dark:text-purple-300',
    border: 'border-purple-200 dark:border-purple-900/50',
  },
  personal_context: {
    label: 'Personal Context',
    bg: 'bg-teal-50 dark:bg-teal-950/40',
    text: 'text-teal-700 dark:text-teal-300',
    border: 'border-teal-200 dark:border-teal-900/50',
  },
};

function formatMemoryDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffMins < 5) return 'Updated recently';
  if (diffMins < 60) return `Updated ${diffMins}m ago`;
  if (diffHours < 24) return `Updated ${diffHours}h ago`;
  return `Updated on ${date.toLocaleDateString()}`;
}

export const MemoryView: React.FC<MemoryViewProps> = ({
  memories,
  projects,
  onStartConversation,
  onOpenConversation,
  onUpdateMemory,
  onDeleteMemory,
}) => {
  const [selectedType, setSelectedType] = useState<'all' | MemoryType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [editType, setEditType] = useState<MemoryType>('preference');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter memories
  const filteredMemories = memories.filter((mem) => {
    if (selectedType !== 'all' && mem.type !== selectedType) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesContent = mem.content.toLowerCase().includes(q);
      const matchesType = mem.type.toLowerCase().includes(q);
      const matchesSource = mem.source_conversation?.title.toLowerCase().includes(q);
      const matchesProject = mem.project?.name.toLowerCase().includes(q);
      return matchesContent || matchesType || matchesSource || matchesProject;
    }
    return true;
  });

  const handleStartEdit = (memory: Memory) => {
    setEditingId(memory.id);
    setEditContent(memory.content);
    setEditType(memory.type);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  const handleSaveEdit = async (memoryId: string) => {
    if (!editContent.trim() || !onUpdateMemory) return;
    try {
      setIsSubmitting(true);
      await onUpdateMemory(memoryId, {
        content: editContent.trim(),
        type: editType,
      });
      setEditingId(null);
      setEditContent('');
    } catch (err) {
      console.error('Failed to update memory:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (memoryId: string) => {
    if (!onDeleteMemory) return;
    try {
      setDeletingId(memoryId);
      await onDeleteMemory(memoryId);
    } catch (err) {
      console.error('Failed to delete memory:', err);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-7 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
              Memory
            </h1>
            {memories.length > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-[#1E2638] text-slate-600 dark:text-slate-300 border border-[#E2E8F0] dark:border-[#2A344A]">
                {memories.length} {memories.length === 1 ? 'saved item' : 'saved items'}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Durable cross-conversation facts, preferences, decisions, and workflow contexts.
          </p>
        </div>

        {memories.length > 0 && onStartConversation && (
          <button
            onClick={onStartConversation}
            className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>New Chat</span>
          </button>
        )}
      </div>

      {/* When no memories exist at all */}
      {memories.length === 0 ? (
        <div className="p-12 sm:p-16 rounded-3xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] text-center max-w-xl mx-auto space-y-5 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto border border-blue-100 dark:border-blue-900/40">
            <Brain className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Nothing has been saved yet.
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-md mx-auto">
              As you work with Tplana, meaningful information can become part of your long-term context.
            </p>
          </div>
          {onStartConversation && (
            <button
              onClick={onStartConversation}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
            >
              <span>Start Conversation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        /* When memories exist: Search + Categories + List */
        <div className="space-y-6">
          {/* Controls bar: search input & category chips */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search memories, categories, or projects..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>

            {/* Filter pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
              <button
                onClick={() => setSelectedType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  selectedType === 'all'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold shadow-xs'
                    : 'bg-white dark:bg-[#161B26] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-[#E2E8F0] dark:border-[#252D3D]'
                }`}
              >
                All ({memories.length})
              </button>
              {(
                [
                  'preference',
                  'project_fact',
                  'decision',
                  'goal',
                  'workflow',
                  'personal_context',
                ] as MemoryType[]
              ).map((type) => {
                const count = memories.filter((m) => m.type === type).length;
                const config = MEMORY_TYPE_CONFIG[type];
                return (
                  <button
                    key={type}
                    onClick={() => setSelectedType(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                      selectedType === type
                        ? 'bg-blue-600 text-white font-semibold shadow-xs'
                        : 'bg-white dark:bg-[#161B26] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-[#E2E8F0] dark:border-[#252D3D]'
                    }`}
                  >
                    {config.label} {count > 0 && `(${count})`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* List of memories */}
          {filteredMemories.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] text-center space-y-2">
              <Search className="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                No memories match your query
              </p>
              <p className="text-[11px] text-slate-400">
                Try clearing search terms or selecting a different category filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {filteredMemories.map((memory) => {
                const isEditing = editingId === memory.id;
                const isDeleting = deletingId === memory.id;
                const typeConfig =
                  MEMORY_TYPE_CONFIG[memory.type] || MEMORY_TYPE_CONFIG.preference;
                const formattedDate = formatMemoryDate(memory.updated_at);

                return (
                  <div
                    key={memory.id}
                    className={`p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] hover:border-slate-300 dark:hover:border-slate-700 shadow-xs transition-all space-y-3 ${
                      isDeleting ? 'opacity-40 pointer-events-none' : ''
                    }`}
                  >
                    {/* Card Top: Type badge, Project tag, Timestamp, Edit & Delete actions */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${typeConfig.bg} ${typeConfig.text} ${typeConfig.border}`}
                        >
                          {typeConfig.label}
                        </span>

                        {memory.project?.name && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-[#1E2638] text-slate-600 dark:text-slate-400 border border-[#E2E8F0] dark:border-[#2A344A]">
                            <FolderKanban className="w-3 h-3" />
                            <span>{memory.project.name}</span>
                          </span>
                        )}

                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{formattedDate}</span>
                        </span>
                      </div>

                      {/* Action buttons */}
                      {!isEditing && (
                        <div className="flex items-center gap-1 shrink-0">
                          {onUpdateMemory && (
                            <button
                              onClick={() => handleStartEdit(memory)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E2638] transition-colors cursor-pointer"
                              title="Edit memory"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {onDeleteMemory && (
                            <button
                              onClick={() => handleDelete(memory.id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                              title="Delete memory"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Content Section / Inline Edit */}
                    {isEditing ? (
                      <div className="space-y-3 pt-1">
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                            Memory Text
                          </label>
                          <textarea
                            value={editContent}
                            onChange={(e) => setEditContent(e.target.value)}
                            rows={3}
                            className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-[#121620] border border-[#E2E8F0] dark:border-[#2A344A] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                          />
                        </div>

                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-500">Category:</span>
                            <select
                              value={editType}
                              onChange={(e) => setEditType(e.target.value as MemoryType)}
                              className="px-2 py-1 text-xs rounded-lg bg-slate-50 dark:bg-[#121620] border border-[#E2E8F0] dark:border-[#2A344A] text-[#0F172A] dark:text-[#F8FAFC]"
                            >
                              <option value="preference">Preference</option>
                              <option value="project_fact">Project Fact</option>
                              <option value="decision">Decision</option>
                              <option value="goal">Goal</option>
                              <option value="workflow">Workflow</option>
                              <option value="personal_context">Personal Context</option>
                            </select>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={handleCancelEdit}
                              disabled={isSubmitting}
                              className="px-3 py-1.5 text-xs rounded-lg border border-[#E2E8F0] dark:border-[#2A344A] text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1E2638] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSaveEdit(memory.id)}
                              disabled={isSubmitting || !editContent.trim()}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Save changes</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] leading-relaxed font-normal">
                        {memory.content}
                      </p>
                    )}

                    {/* Source Conversation footer */}
                    {memory.source_conversation?.title && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <div className="flex items-center gap-1.5 truncate">
                          <MessageSquare className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>Source conversation:</span>
                          <span className="font-medium text-[#0F172A] dark:text-[#F8FAFC] truncate">
                            {memory.source_conversation.title}
                          </span>
                        </div>

                        {onOpenConversation && memory.source_conversation_id && (
                          <button
                            onClick={() => onOpenConversation(memory.source_conversation_id!)}
                            className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline font-medium shrink-0 ml-2 cursor-pointer"
                          >
                            <span>Open chat</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
