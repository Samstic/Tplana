import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Sparkles,
  Bot,
  User as UserIcon,
  Copy,
  Check,
  FolderKanban,
  Edit2,
  Trash2,
  PanelRightClose,
  PanelRightOpen,
  ChevronDown,
  Brain,
  MessageSquare,
  ExternalLink,
  Plus,
  AlertCircle,
  RotateCcw,
  Menu,
} from 'lucide-react';
import { Conversation, Message, Project, Memory } from '../types';
import { dbService } from '../services/dbService';
import { aiService } from '../services/aiService';
import { memoryService } from '../services/memoryService';
import { useAuth } from '../context/AuthContext';
import { deriveConversationTitle } from '../utils/titleGenerator';
import { TplanaLogo } from './TplanaLogo';

interface ChatViewProps {
  conversationId: string | null;
  initialProjectId?: string | null;
  projects: Project[];
  conversations: Conversation[];
  memories?: Memory[];
  onSelectConversation: (id: string) => void;
  onNewChat: (projectId?: string) => void;
  onDeleteConversation?: (id: string) => void;
  onConversationCreated?: (newConv: Conversation) => void;
  onConversationUpdated?: (updatedConv: Conversation) => void;
  onMemoriesUpdated?: () => void;
  onOpenMobileHistory?: () => void;
}

/**
 * Lightweight text renderer that formats bold text, bullet points, and code blocks
 * cleanly while strictly avoiding unsafe HTML injection.
 */
const FormattedMessage: React.FC<{ content: string; isUser: boolean }> = ({ content, isUser }) => {
  if (isUser) {
    return <div className="whitespace-pre-wrap">{content}</div>;
  }

  // Split content into code blocks vs regular paragraphs
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-3 leading-relaxed">
      {parts.map((part, idx) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const lines = part.slice(3, -3).trim().split('\n');
          const lang = lines[0]?.match(/^[a-zA-Z0-9_-]+$/) ? lines.shift() : '';
          const codeText = lines.join('\n');

          return (
            <div
              key={idx}
              className="my-2.5 rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-[#252D3D] bg-[#0F172A] text-slate-200 text-xs font-mono"
            >
              {lang && (
                <div className="px-3 py-1.5 bg-[#1E293B] border-b border-[#334155] text-[10px] uppercase tracking-wider text-slate-400 font-semibold flex items-center justify-between">
                  <span>{lang}</span>
                </div>
              )}
              <pre className="p-3.5 overflow-x-auto select-text whitespace-pre">
                <code>{codeText}</code>
              </pre>
            </div>
          );
        }

        // Regular paragraph: handle lists and basic bold markdown
        const paragraphs = part.split(/\n\n+/);

        return (
          <div key={idx} className="space-y-2.5">
            {paragraphs.map((p, pIdx) => {
              const trimmed = p.trim();
              if (!trimmed) return null;

              // If it's a bulleted list
              const lines = trimmed.split('\n');
              const isList = lines.every(
                (l) => l.trim().startsWith('- ') || l.trim().startsWith('* ') || /^\d+\.\s/.test(l.trim())
              );

              if (isList) {
                return (
                  <ul key={pIdx} className="space-y-1.5 pl-4 list-disc marker:text-blue-500">
                    {lines.map((l, lIdx) => {
                      const cleanLine = l.replace(/^[-*]\s+|\d+\.\s+/, '');
                      return (
                        <li key={lIdx} className="text-xs sm:text-sm">
                          {renderInlineMarkdown(cleanLine)}
                        </li>
                      );
                    })}
                  </ul>
                );
              }

              // Standard paragraph
              return (
                <p key={pIdx} className="text-xs sm:text-sm">
                  {renderInlineMarkdown(trimmed)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

function renderInlineMarkdown(text: string): React.ReactNode {
  // Parse `code` and **bold**
  const segments = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);

  return segments.map((seg, i) => {
    if (seg.startsWith('`') && seg.endsWith('`') && seg.length > 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-[#1E2638] text-blue-600 dark:text-blue-400 font-mono text-[11px]"
        >
          {seg.slice(1, -1)}
        </code>
      );
    }
    if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
      return (
        <strong key={i} className="font-bold text-[#0F172A] dark:text-white">
          {seg.slice(2, -2)}
        </strong>
      );
    }
    return seg;
  });
}

export const ChatView: React.FC<ChatViewProps> = ({
  conversationId,
  initialProjectId,
  projects,
  conversations,
  memories = [],
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  onConversationCreated,
  onConversationUpdated,
  onMemoriesUpdated,
  onOpenMobileHistory,
}) => {
  const { user } = useAuth();

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [inputText, setInputText] = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const [streamingContent, setStreamingContent] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<{
    text: string;
    convId: string;
    projectId?: string | null;
  } | null>(null);

  // Local draft active project (used before or during conversation)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(initialProjectId || null);

  // UI state
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  const [projectSelectorOpen, setProjectSelectorOpen] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom smoothly
  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    scrollToBottom('smooth');
  }, [messages, streamingContent, aiThinking]);

  // Load conversation and real messages when conversationId changes
  useEffect(() => {
    let isCurrent = true;

    async function loadActiveConversation() {
      if (!conversationId) {
        // Genuinely clean, empty new conversation state
        setConversation(null);
        setMessages([]);
        setTitleInput('');
        setAiError(null);
        setStreamingContent(null);
        setAiThinking(false);
        setSelectedProjectId(initialProjectId || null);
        setLoading(false);
        return;
      }

      if (!user) return;

      setLoading(true);
      setAiError(null);
      setStreamingContent(null);
      setAiThinking(false);

      const found = conversations.find((c) => c.id === conversationId) || null;
      setConversation(found);
      setTitleInput(found?.title || '');
      setSelectedProjectId(found?.project_id || null);

      try {
        const msgs = await dbService.getMessages(conversationId, user.id);
        if (isCurrent) {
          setMessages(msgs);
        }
      } catch (err) {
        console.error('Failed to load conversation messages:', err);
      } finally {
        if (isCurrent) {
          setLoading(false);
        }
      }
    }

    loadActiveConversation();

    return () => {
      isCurrent = false;
    };
  }, [conversationId, user]);

  // Focus textarea when conversation is loaded
  useEffect(() => {
    if (!loading) {
      textareaRef.current?.focus();
    }
  }, [loading, conversationId]);

  // Active project calculation
  const currentProjectId = conversation?.project_id || selectedProjectId;
  const activeProject = projects.find((p) => p.id === currentProjectId);
  const relatedProjectConversations = activeProject
    ? conversations.filter(
        (c) => c.project_id === activeProject.id && c.id !== conversation?.id
      )
    : [];

  const activeProjectMemories = activeProject
    ? memories.filter((m) => m.project_id === activeProject.id)
    : [];

  // Core Send Message Handler with Real-Time Streaming and Persistence
  const handleSendMessage = async (
    e?: React.FormEvent,
    starterPrompt?: string
  ) => {
    if (e) e.preventDefault();
    if (!user) return;

    const promptText = (starterPrompt || inputText).trim();
    if (!promptText || aiThinking || streamingContent !== null) return;

    setInputText('');
    setAiError(null);
    setLastFailedPrompt(null);

    let currentConv = conversation;
    let currentConvId = currentConv?.id;

    try {
      // 1. If this is a draft chat, initialize the real conversation with a derived title
      if (!currentConvId) {
        const derivedTitle = deriveConversationTitle(promptText);
        currentConv = await dbService.createConversation(
          user.id,
          derivedTitle,
          selectedProjectId
        );
        currentConvId = currentConv.id;
        setConversation(currentConv);
        setTitleInput(currentConv.title);
        onConversationCreated?.(currentConv);
      }

      // 2. Persist user message to Supabase
      const savedUserMsg = await dbService.createMessage(
        currentConvId,
        user.id,
        'user',
        promptText
      );

      // Add to local message list immediately
      const updatedMessages = [...messages, savedUserMsg];
      setMessages(updatedMessages);

      // 3. Prepare full conversation history for multi-turn Gemini context
      const historyForAI = updatedMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // Active project context
      const projectPayload = activeProject
        ? {
            projectId: activeProject.id,
            projectName: activeProject.name,
            projectDescription: activeProject.description || undefined,
          }
        : undefined;

      // 4. Retrieve relevant memories for this specific user interaction
      let relevantMemories: Memory[] = [];
      try {
        relevantMemories = await memoryService.getRelevantMemories({
          userId: user.id,
          currentQuery: promptText,
          projectId: activeProject?.id || null,
        });
      } catch (memErr) {
        console.warn('Silent memory retrieval warning:', memErr);
      }

      // 5. Stream response from Gemini
      setAiThinking(true);
      setStreamingContent('');

      await aiService.streamMessage(
        {
          messages: historyForAI,
          projectContext: projectPayload,
          relevantMemories: relevantMemories.map((m) => ({
            id: m.id,
            type: m.type,
            content: m.content,
            importance: m.importance,
          })),
        },
        {
          onChunk: (chunkText) => {
            setAiThinking(false);
            setStreamingContent((prev) => (prev || '') + chunkText);
          },
          onDone: async (finalText) => {
            try {
              // 6. Save assistant response to Supabase
              const savedAssistantMsg = await dbService.createMessage(
                currentConvId!,
                user.id,
                'assistant',
                finalText
              );

              setMessages((prev) => [...prev, savedAssistantMsg]);
              setStreamingContent(null);
              setAiThinking(false);

              // Update conversation timestamp and inform parent
              if (currentConv) {
                const updated = {
                  ...currentConv,
                  updated_at: new Date().toISOString(),
                };
                setConversation(updated);
                onConversationUpdated?.(updated);
              }

              // 7. Background durable memory extraction (non-blocking)
              memoryService
                .extractAndSaveMemories({
                  userMessage: promptText,
                  assistantReply: finalText,
                  conversationId: currentConvId!,
                  userId: user.id,
                  projectId: activeProject?.id || null,
                  sourceMessageId: savedUserMsg.id,
                  projectName: activeProject?.name,
                })
                .then((newOrUpdated) => {
                  if (newOrUpdated && newOrUpdated.length > 0 && onMemoriesUpdated) {
                    onMemoriesUpdated();
                  }
                })
                .catch((extErr) => {
                  console.warn('Background memory extraction notice:', extErr);
                });
            } catch (saveErr) {
              console.error('Failed to save assistant response:', saveErr);
            }
          },
        }
      );
    } catch (err: any) {
      console.error('Failed to generate AI response:', err);
      setAiThinking(false);
      setStreamingContent(null);
      setAiError(
        err.message ||
          'Something went wrong while generating the response. Please try again.'
      );
      if (currentConvId) {
        setLastFailedPrompt({
          text: promptText,
          convId: currentConvId,
          projectId: selectedProjectId,
        });
      }
    }
  };

  // Retry previous failed message
  const handleRetry = async () => {
    if (!lastFailedPrompt || !user) return;
    const { text, convId, projectId } = lastFailedPrompt;

    setAiError(null);
    setAiThinking(true);
    setStreamingContent('');

    try {
      const activeProj = projects.find((p) => p.id === projectId);
      const historyForAI = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      await aiService.streamMessage(
        {
          messages: historyForAI,
          projectContext: activeProj
            ? {
                projectId: activeProj.id,
                projectName: activeProj.name,
                projectDescription: activeProj.description || undefined,
              }
            : undefined,
        },
        {
          onChunk: (chunkText) => {
            setAiThinking(false);
            setStreamingContent((prev) => (prev || '') + chunkText);
          },
          onDone: async (finalText) => {
            try {
              const savedAssistantMsg = await dbService.createMessage(
                convId,
                user.id,
                'assistant',
                finalText
              );
              setMessages((prev) => [...prev, savedAssistantMsg]);
              setStreamingContent(null);
              setAiThinking(false);
              setLastFailedPrompt(null);

              if (conversation) {
                const updated = {
                  ...conversation,
                  updated_at: new Date().toISOString(),
                };
                setConversation(updated);
                onConversationUpdated?.(updated);
              }
            } catch (saveErr) {
              console.error('Failed to save retried assistant message:', saveErr);
            }
          },
          onError: (streamErr) => {
            console.error('Retry failed:', streamErr);
            setStreamingContent(null);
            setAiThinking(false);
            setAiError(
              streamErr.message ||
                'Something went wrong while generating the response. Try again.'
            );
          },
        }
      );
    } catch (err: any) {
      console.error('Retry failed:', err);
      setStreamingContent(null);
      setAiThinking(false);
      setAiError(
        err.message ||
          'Something went wrong while generating the response. Try again.'
      );
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(id);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  const handleSaveTitle = async () => {
    if (!titleInput.trim() || !conversation || !user) {
      setEditingTitle(false);
      return;
    }
    try {
      const updated = await dbService.updateConversation(conversation.id, user.id, {
        title: titleInput.trim(),
      });
      setConversation(updated);
      onConversationUpdated?.(updated);
      setEditingTitle(false);
    } catch (err) {
      console.error('Failed to rename conversation:', err);
    }
  };

  const handleAssignProject = async (projectId: string | null) => {
    setSelectedProjectId(projectId);
    setProjectSelectorOpen(false);

    if (conversation && user) {
      try {
        const updated = await dbService.updateConversation(conversation.id, user.id, {
          project_id: projectId,
        });
        setConversation(updated);
        onConversationUpdated?.(updated);
      } catch (err) {
        console.error('Failed to assign project to conversation:', err);
      }
    }
  };

  return (
    <div className="flex-1 flex h-full min-w-0 bg-[#F8FAFC] dark:bg-[#0B0F19] select-none transition-colors">
      {/* Main Conversation Stream */}
      <div className="flex-1 flex flex-col h-full min-w-0">
        {/* Chat Header matching image_3.png */}
        <div className="h-14 px-4 sm:px-6 bg-white dark:bg-[#0B0F19] border-b border-[#E2E8F0] dark:border-[#252D3D] flex items-center justify-between shrink-0 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile History Open Button */}
            {onOpenMobileHistory && (
              <button
                onClick={onOpenMobileHistory}
                className="md:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#161B26] cursor-pointer"
                title="Chats"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}

            {/* Rename / Title display */}
            {editingTitle ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  autoFocus
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  onBlur={handleSaveTitle}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                  className="text-xs font-semibold px-2 py-1 rounded-lg border border-blue-500 bg-white dark:bg-[#161B26] text-[#0F172A] dark:text-white focus:outline-hidden"
                />
                <button
                  onClick={handleSaveTitle}
                  className="p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/60 rounded-md cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group min-w-0">
                <h2
                  onClick={() => conversation && setEditingTitle(true)}
                  className={`text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate transition-colors ${
                    conversation ? 'cursor-pointer hover:text-blue-600' : ''
                  }`}
                  title={conversation ? 'Click to rename conversation' : undefined}
                >
                  {conversation?.title || 'New Conversation'}
                </h2>
                {conversation && (
                  <button
                    onClick={() => setEditingTitle(true)}
                    className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-0.5 cursor-pointer"
                    title="Rename conversation"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            {/* Project Context Pill with selector dropdown */}
            <div className="relative">
              <button
                onClick={() => setProjectSelectorOpen(!projectSelectorOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#F1F5F9] dark:bg-[#161B26] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#1A2234] transition-colors cursor-pointer border border-[#E2E8F0] dark:border-[#252D3D]"
                title="Assign to project"
              >
                <FolderKanban className="w-3.5 h-3.5 text-blue-500" />
                <span className="truncate max-w-[120px]">
                  {activeProject ? activeProject.name : 'No Project'}
                </span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {projectSelectorOpen && (
                <div className="absolute left-0 mt-2 w-56 rounded-xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] shadow-xl p-1 z-30 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-2.5 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    Project Context
                  </div>
                  <button
                    onClick={() => handleAssignProject(null)}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1A2234] flex items-center justify-between cursor-pointer"
                  >
                    <span>None (Standalone)</span>
                    {!activeProject && <Check className="w-3.5 h-3.5 text-blue-500" />}
                  </button>
                  {projects.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => handleAssignProject(p.id)}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#0F172A] dark:text-[#F8FAFC] hover:bg-slate-100 dark:hover:bg-[#1A2234] flex items-center justify-between cursor-pointer"
                    >
                      <span className="truncate">{p.name}</span>
                      {activeProject?.id === p.id && (
                        <Check className="w-3.5 h-3.5 text-blue-500" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNewChat(activeProject?.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white shadow-xs transition-all cursor-pointer active:scale-[0.98]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Chat</span>
            </button>

            {conversationId && onDeleteConversation && (
              <button
                onClick={() => onDeleteConversation(conversationId)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                title="Delete this conversation"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => setShowRightPanel(!showRightPanel)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#161B26] transition-colors cursor-pointer"
              title={showRightPanel ? 'Hide Context Panel' : 'Show Context Panel'}
            >
              {showRightPanel ? (
                <PanelRightClose className="w-4 h-4" />
              ) : (
                <PanelRightOpen className="w-4 h-4 text-blue-500" />
              )}
            </button>
          </div>
        </div>

        {/* Message Stream Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <div className="w-7 h-7 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : messages.length === 0 && !streamingContent ? (
            /* Empty Chat State with Center of Attraction Tplana Logo */
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4 py-8">
              <div className="py-2">
                <TplanaLogo
                  size="xl"
                  showWordmark={true}
                  centerAttraction={true}
                  stacked={true}
                />
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  What are we working on?
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
                  {activeProject
                    ? `Linked to project "${activeProject.name}". Decisions and technical context will be automatically preserved.`
                    : 'Ask anything, explore ideas, or formulate architectures. Tplana maintains your project memory.'}
                </p>
              </div>

              {/* Starter Prompts */}
              <div className="w-full space-y-2 pt-2">
                {[
                  'Help me formulate our project goals and architecture',
                  'Plan the sequential steps for our workflow roadmap',
                  'Draft the technical specifications and decisions',
                ].map((starter, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(undefined, starter)}
                    className="w-full text-left p-3 rounded-xl border border-[#E2E8F0] dark:border-[#252D3D] hover:border-blue-500/50 bg-white dark:bg-[#161B26] text-xs text-slate-700 dark:text-slate-300 transition-colors shadow-xs cursor-pointer flex items-center justify-between group"
                  >
                    <span>{starter}</span>
                    <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 shrink-0 transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6 max-w-3xl mx-auto">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                        <Bot className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`relative group max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 space-y-1.5 shadow-xs leading-relaxed text-xs sm:text-sm ${
                        isUser
                          ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-tr-xs'
                          : 'bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] text-[#0F172A] dark:text-[#F8FAFC] rounded-tl-xs'
                      }`}
                    >
                      <FormattedMessage content={msg.content} isUser={isUser} />

                      <div
                        className={`flex items-center justify-between text-[10px] pt-1 ${
                          isUser ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        <span>
                          {new Date(msg.created_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>

                        <button
                          onClick={() => handleCopyMessage(msg.id, msg.content)}
                          className={`opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity cursor-pointer ${
                            isUser
                              ? 'hover:bg-white/20 text-white'
                              : 'hover:bg-slate-100 dark:hover:bg-[#1A2234] text-slate-500'
                          }`}
                          title="Copy message"
                        >
                          {copiedMsgId === msg.id ? (
                            <Check className="w-3 h-3 text-emerald-300" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isUser && (
                      <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-[#161B26] text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                        <UserIcon className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Streaming Assistant Response in Real Time */}
              {streamingContent !== null && (
                <div className="flex items-start gap-3.5 justify-start">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 shadow-xs mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="relative max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tl-xs p-4 bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] text-[#0F172A] dark:text-[#F8FAFC] shadow-xs leading-relaxed text-xs sm:text-sm space-y-1.5">
                    <FormattedMessage content={streamingContent} isUser={false} />
                    <span className="inline-block w-2 h-4 bg-blue-600 animate-pulse ml-0.5 align-middle" />
                  </div>
                </div>
              )}

              {/* AI Thinking State before first token arrives */}
              {aiThinking && streamingContent === null && (
                <div className="flex items-start gap-3.5 justify-start">
                  <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 shadow-xs">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="rounded-2xl rounded-tl-xs p-4 bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] text-slate-500 text-xs flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce" />
                    <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
                    <div className="w-2 h-2 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
                    <span className="ml-1 text-slate-400 font-medium">Tplana is thinking...</span>
                  </div>
                </div>
              )}

              {/* Graceful Error Banner with Visible Retry Button */}
              {aiError && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200 text-xs shadow-xs">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <div className="flex-1 space-y-2">
                    <p className="font-semibold text-rose-800 dark:text-rose-300">
                      {aiError}
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      {lastFailedPrompt && (
                        <button
                          onClick={handleRetry}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Retry Generation</span>
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setAiError(null);
                          setLastFailedPrompt(null);
                        }}
                        className="px-2.5 py-1.5 rounded-lg text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 text-xs cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Bar matching image_3.png */}
        <div className="p-4 md:p-6 border-t border-[#E2E8F0] dark:border-[#252D3D] bg-white/80 dark:bg-[#0B0F19]/80 backdrop-blur-xs shrink-0">
          <form
            onSubmit={handleSendMessage}
            className="max-w-3xl mx-auto rounded-2xl border border-[#E2E8F0] dark:border-[#252D3D] bg-white dark:bg-[#161B26] p-2 shadow-xs focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all"
          >
            <textarea
              ref={textareaRef}
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={aiThinking || streamingContent !== null}
              placeholder={
                activeProject
                  ? `Message Tplana (${activeProject.name})...`
                  : 'Message Tplana workspace...'
              }
              className="w-full px-3 py-1.5 text-xs sm:text-sm bg-transparent border-0 focus:outline-hidden text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-slate-400 resize-none disabled:opacity-60"
            />

            <div className="flex items-center justify-between pt-1 px-1">
              <span className="text-[11px] text-slate-400">
                Shift+Enter for newline
              </span>

              <button
                type="submit"
                disabled={!inputText.trim() || aiThinking || streamingContent !== null}
                className="p-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 disabled:opacity-40 text-white transition-all shadow-xs cursor-pointer active:scale-[0.98]"
                title="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right Contextual Panel matching image_3.png */}
      {showRightPanel && (
        <aside className="hidden lg:flex flex-col w-80 h-full bg-white dark:bg-[#0B0F19] border-l border-[#E2E8F0] dark:border-[#252D3D] shrink-0 p-5 space-y-6 overflow-y-auto transition-colors select-none">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#252D3D] pb-4">
            <h3 className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-wider uppercase flex items-center gap-1.5">
              <FolderKanban className="w-3.5 h-3.5 text-blue-500" />
              <span>Project Context</span>
            </h3>
            <span className="text-[10px] bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 font-semibold px-2 py-0.5 rounded-full">
              {activeProject ? 'Active' : 'Standalone'}
            </span>
          </div>

          {activeProject ? (
            <div className="space-y-6">
              {/* Active Project Card */}
              <div className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] space-y-2 shadow-xs">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-[#0F172A] dark:text-[#F8FAFC] text-xs">
                    {activeProject.name}
                  </h4>
                  <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-100 dark:bg-emerald-950/80 px-1.5 py-0.5 rounded capitalize">
                    {activeProject.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {activeProject.description || 'Continuous project memory and workflow active.'}
                </p>
              </div>

              {/* Key Memory Section (Real data for active project) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-1.5">
                    <Brain className="w-3.5 h-3.5 text-blue-500" />
                    <span>Key Memory</span>
                  </span>
                  {activeProjectMemories.length > 0 && (
                    <span className="text-[10px] text-slate-400 font-medium">
                      {activeProjectMemories.length} saved
                    </span>
                  )}
                </div>

                {activeProjectMemories.length === 0 ? (
                  <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#161B26] border border-[#E2E8F0]/60 dark:border-[#252D3D]/60 text-xs text-slate-400 leading-relaxed">
                    No memories saved yet for this project. Meaningful facts and preferences will be recorded here automatically.
                  </div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {activeProjectMemories.slice(0, 5).map((mem) => (
                      <div
                        key={mem.id}
                        className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#161B26] border border-[#E2E8F0]/60 dark:border-[#252D3D]/60 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                            {mem.type.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">
                          {mem.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Related Conversations (Real data only, no fabricated records) */}
              <div className="space-y-2.5">
                <span className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
                  <span>Related Conversations</span>
                </span>

                {relatedProjectConversations.length === 0 ? (
                  <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#161B26] border border-[#E2E8F0]/60 dark:border-[#252D3D]/60 text-xs text-slate-400">
                    No other conversations in this project yet.
                  </div>
                ) : (
                  <div className="space-y-1 text-xs">
                    {relatedProjectConversations.map((rel) => (
                      <div
                        key={rel.id}
                        onClick={() => onSelectConversation(rel.id)}
                        className="p-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#161B26] border border-[#E2E8F0]/60 dark:border-[#252D3D]/60 hover:border-blue-500/40 cursor-pointer flex items-center justify-between transition-colors"
                      >
                        <span className="truncate text-slate-700 dark:text-slate-300">
                          {rel.title}
                        </span>
                        <ExternalLink className="w-3 h-3 text-slate-400 shrink-0 ml-1" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 space-y-3">
              <FolderKanban className="w-10 h-10 text-slate-300 dark:text-slate-700 mx-auto" />
              <div>
                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  No Project Assigned
                </h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                  Assign this chat to a project to activate dedicated project context and unified workflow tracking.
                </p>
              </div>
            </div>
          )}
        </aside>
      )}
    </div>
  );
};
