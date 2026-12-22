import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  MessageSquare,
  MoreVertical,
  Edit2,
  Trash2,
  FolderKanban,
  Check,
  X,
} from 'lucide-react';
import { Conversation, Project } from '../types';

interface ConversationHistoryProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  projects: Project[];
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onRenameConversation: (id: string, newTitle: string) => Promise<void>;
  onDeleteConversation: (id: string) => Promise<void>;
  className?: string;
  onCloseMobile?: () => void;
}

export const ConversationHistory: React.FC<ConversationHistoryProps> = ({
  conversations,
  activeConversationId,
  projects,
  onSelectConversation,
  onNewChat,
  onRenameConversation,
  onDeleteConversation,
  className = '',
  onCloseMobile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitleInput, setEditTitleInput] = useState('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filter conversations by search
  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const q = searchQuery.toLowerCase().trim();
    return conversations.filter((c) => {
      const matchTitle = c.title.toLowerCase().includes(q);
      const matchSummary = c.summary ? c.summary.toLowerCase().includes(q) : false;
      const projectName = projects.find((p) => p.id === c.project_id)?.name.toLowerCase() || '';
      const matchProject = projectName.includes(q);
      return matchTitle || matchSummary || matchProject;
    });
  }, [conversations, searchQuery, projects]);

  // Group conversations by real timestamp: Today, Yesterday, Earlier
  const groupedConversations = useMemo(() => {
    const now = new Date();
    const todayStr = now.toDateString();

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    const groups: {
      today: Conversation[];
      yesterday: Conversation[];
      earlier: Conversation[];
    } = {
      today: [],
      yesterday: [],
      earlier: [],
    };

    filteredConversations.forEach((conv) => {
      const convDate = new Date(conv.updated_at);
      const convDateStr = convDate.toDateString();

      if (convDateStr === todayStr) {
        groups.today.push(conv);
      } else if (convDateStr === yesterdayStr) {
        groups.yesterday.push(conv);
      } else {
        groups.earlier.push(conv);
      }
    });

    return groups;
  }, [filteredConversations]);

  const handleStartRename = (conv: Conversation, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(conv.id);
    setEditTitleInput(conv.title);
    setActiveMenuId(null);
  };

  const handleConfirmRename = async (id: string, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editTitleInput.trim()) {
      setEditingId(null);
      return;
    }
    try {
      await onRenameConversation(id, editTitleInput.trim());
    } finally {
      setEditingId(null);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setDeletingId(id);
      await onDeleteConversation(id);
    } finally {
      setDeletingId(null);
      setActiveMenuId(null);
    }
  };

  const renderConversationGroup = (title: string, items: Conversation[]) => {
    if (items.length === 0) return null;

    return (
      <div key={title} className="space-y-1">
        <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          {title}
        </div>

        <div className="space-y-0.5">
          {items.map((conv) => {
            const isActive = conv.id === activeConversationId;
            const project = projects.find((p) => p.id === conv.project_id);
            const isEditing = editingId === conv.id;
            const isMenuOpen = activeMenuId === conv.id;

            if (isEditing) {
              return (
                <form
                  key={conv.id}
                  onSubmit={(e) => handleConfirmRename(conv.id, e)}
                  className="px-2 py-1.5 flex items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <input
                    type="text"
                    autoFocus
                    value={editTitleInput}
                    onChange={(e) => setEditTitleInput(e.target.value)}
                    className="w-full text-xs font-medium px-2 py-1 rounded-lg border border-blue-500 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden"
                  />
                  <button
                    type="submit"
                    className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/60"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="p-1 rounded-md text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </form>
              );
            }

            return (
              <div
                key={conv.id}
                onClick={() => {
                  onSelectConversation(conv.id);
                  if (onCloseMobile) onCloseMobile();
                }}
                className={`group relative flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-semibold'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1 pr-1">
                  <MessageSquare
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <span className="truncate">{conv.title || 'Untitled'}</span>
                  {project && (
                    <span
                      className="shrink-0 text-[10px] px-1.5 py-0.2 rounded-sm bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400 max-w-[80px] truncate"
                      title={`Project: ${project.name}`}
                    >
                      {project.name}
                    </span>
                  )}
                </div>

                {/* Quick actions on hover */}
                <div className="relative shrink-0 flex items-center">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveMenuId(isMenuOpen ? null : conv.id);
                    }}
                    className={`p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-opacity ${
                      isMenuOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                    title="Conversation options"
                  >
                    <MoreVertical className="w-3.5 h-3.5" />
                  </button>

                  {/* Dropdown Menu */}
                  {isMenuOpen && (
                    <div
                      className="absolute right-0 top-6 w-32 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-1 z-40 animate-in fade-in zoom-in-95 duration-100"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={(e) => handleStartRename(conv, e)}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-left cursor-pointer"
                      >
                        <Edit2 className="w-3 h-3 text-slate-400" />
                        <span>Rename</span>
                      </button>
                      <button
                        onClick={(e) => handleDelete(conv.id, e)}
                        disabled={deletingId === conv.id}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg text-left cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{deletingId === conv.id ? 'Deleting...' : 'Delete'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className={`flex flex-col h-full min-h-0 ${className}`}>
      {/* New Chat Button */}
      <div className="p-3 pb-2 shrink-0">
        <button
          onClick={() => {
            onNewChat();
            if (onCloseMobile) onCloseMobile();
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Chat</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="px-3 py-1.5 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-blue-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Conversation List Scrollable Area */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-4">
        {conversations.length === 0 ? (
          <div className="px-4 py-8 text-center space-y-2">
            <p className="text-xs text-slate-400">No conversations yet</p>
            <p className="text-[11px] text-slate-400/80">
              Start a new chat to begin working with Tplana.
            </p>
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-slate-400">
            No chats match &ldquo;{searchQuery}&rdquo;
          </div>
        ) : (
          <>
            {renderConversationGroup('Today', groupedConversations.today)}
            {renderConversationGroup('Yesterday', groupedConversations.yesterday)}
            {renderConversationGroup('Earlier', groupedConversations.earlier)}
          </>
        )}
      </div>
    </div>
  );
};
