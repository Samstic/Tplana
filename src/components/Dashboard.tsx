import React, { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  FolderKanban,
  MessageSquare,
  Plus,
  Clock,
  Brain,
  Workflow,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { Project, Conversation, Memory } from '../types';
import { useAuth } from '../context/AuthContext';

interface DashboardProps {
  projects: Project[];
  conversations: Conversation[];
  memories?: Memory[];
  onStartChat: (initialPrompt: string, projectId?: string) => void;
  onSelectConversation: (conversationId: string) => void;
  onSelectProject: (projectId: string) => void;
  onOpenNewProjectModal: () => void;
  onNavigateToTab: (tab: 'projects' | 'chats' | 'memory' | 'workflows') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  projects,
  conversations,
  memories = [],
  onStartChat,
  onSelectConversation,
  onSelectProject,
  onOpenNewProjectModal,
  onNavigateToTab,
}) => {
  const { user, profile } = useAuth();
  const [quickPrompt, setQuickPrompt] = useState('');

  const displayName = profile?.display_name || user?.user_metadata?.full_name || 'Seyon';
  const firstName = displayName.split(' ')[0];

  // Dynamic greeting based on current local hour
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const handlePromptSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPrompt.trim()) return;
    onStartChat(quickPrompt.trim());
    setQuickPrompt('');
  };

  const activeProjects = projects.filter((p) => p.status === 'active');
  const recentConversations = conversations.slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in duration-200">
      {/* 1. Hero / Greeting matching image_3.png */}
      <div className="space-y-1.5">
        <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <span>{getGreeting()}, {firstName}</span>
          <span>👋</span>
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
          What are we working on today?
        </h1>
      </div>

      {/* 2. Omnibar Search / Prompt Bar matching image_3.png */}
      <form
        onSubmit={handlePromptSubmit}
        className="relative flex items-center bg-white dark:bg-[#161B26] rounded-2xl border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs p-2 focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500 transition-all"
      >
        <div className="pl-3 pr-2 text-blue-500">
          <Sparkles className="w-5 h-5" />
        </div>
        <input
          type="text"
          value={quickPrompt}
          onChange={(e) => setQuickPrompt(e.target.value)}
          placeholder="Ask Tplana anything..."
          className="w-full py-2.5 px-2 bg-transparent text-[#0F172A] dark:text-[#F8FAFC] placeholder-slate-400 text-sm focus:outline-hidden"
        />
        <button
          type="submit"
          disabled={!quickPrompt.trim()}
          className="p-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 disabled:opacity-40 text-white transition-all shrink-0 cursor-pointer shadow-xs active:scale-[0.98]"
          title="Send message"
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* 3. Active Projects Section matching image_3.png */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
            Active Projects
          </h2>
          <button
            onClick={() => onNavigateToTab('projects')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View all</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {activeProjects.length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-[#E2E8F0] dark:border-[#252D3D] bg-white dark:bg-[#161B26] text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-xl bg-slate-100 dark:bg-[#1A2234] text-slate-500 dark:text-slate-400 flex items-center justify-center">
              <FolderKanban className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                No active projects yet
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
                Create a project to give your conversations continuous memory and workflow structure.
              </p>
            </div>
            <button
              onClick={onOpenNewProjectModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white text-xs font-semibold rounded-xl shadow-xs active:scale-[0.98] transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Project</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeProjects.map((project) => {
              const convCount = conversations.filter((c) => c.project_id === project.id).length;
              const decisionsCount = project.decisions_count ?? Math.min(convCount * 2, 8);

              return (
                <div
                  key={project.id}
                  onClick={() => onSelectProject(project.id)}
                  className="group bg-white dark:bg-[#161B26] rounded-2xl p-4 border border-[#E2E8F0] dark:border-[#252D3D] hover:border-blue-500/40 shadow-xs hover:shadow-sm transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    {/* Visual Card Banner / Thumbnail */}
                    <div className="w-full h-24 rounded-xl bg-slate-100 dark:bg-[#1A2234] border border-[#E2E8F0]/80 dark:border-[#252D3D] flex items-center justify-center overflow-hidden relative">
                      <FolderKanban className="w-8 h-8 text-slate-400 dark:text-slate-500 group-hover:text-blue-500 transition-colors" />
                    </div>

                    <div>
                      <h3 className="font-bold text-[#0F172A] dark:text-[#F8FAFC] text-sm group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                        {project.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {convCount} conversations • {decisionsCount} decisions
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Quick Add Project Card */}
            <button
              onClick={onOpenNewProjectModal}
              className="rounded-2xl border-2 border-dashed border-[#E2E8F0] dark:border-[#252D3D] hover:border-blue-500/50 p-5 flex flex-col items-center justify-center gap-2 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer bg-white/50 dark:bg-[#161B26]/50 min-h-[140px]"
            >
              <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#1A2234] flex items-center justify-center text-slate-500">
                <Plus className="w-4 h-4" />
              </div>
              <span className="text-xs font-semibold">New Project</span>
            </button>
          </div>
        )}
      </section>

      {/* 4. Bottom Two-Column: Continue Where You Left Off + Recent Memory */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Continue Where You Left Off (2 Columns) */}
        <section className="lg:col-span-2 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
              Continue Where You Left Off
            </h2>
            <button
              onClick={() => onNavigateToTab('chats')}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>All chats</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentConversations.length === 0 ? (
            <div className="p-6 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] text-center space-y-2">
              <MessageSquare className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                No recent conversations
              </p>
              <p className="text-[11px] text-slate-400">
                Start typing in the bar above to launch your first conversation.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentConversations.map((conv) => {
                const convDate = new Date(conv.updated_at);
                const isToday = new Date().toDateString() === convDate.toDateString();
                const formattedTime = convDate.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                });
                const dateLabel = isToday ? `Today, ${formattedTime}` : convDate.toLocaleDateString();
                const project = projects.find((p) => p.id === conv.project_id);

                return (
                  <div
                    key={conv.id}
                    onClick={() => onSelectConversation(conv.id)}
                    className="p-3.5 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] hover:border-blue-500/40 shadow-xs hover:shadow-sm transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-[#1A2234] text-slate-600 dark:text-slate-400 flex items-center justify-center shrink-0">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                          {conv.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                          {project && (
                            <>
                              <span className="font-medium text-slate-600 dark:text-slate-300 truncate max-w-[140px]">
                                {project.name}
                              </span>
                              <span>•</span>
                            </>
                          )}
                          <span>{dateLabel}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[11px] text-slate-400 group-hover:text-blue-500 transition-colors">
                        Continue
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Memory Panel (1 Column) */}
        <section className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
              Recent Memory
            </h2>
            {memories.length > 0 && (
              <span className="text-xs font-semibold text-slate-400">
                {memories.length} saved
              </span>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs space-y-4">
            {memories.length === 0 ? (
              <div className="py-4 text-center space-y-2">
                <Brain className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
                <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Nothing has been saved yet.
                </p>
                <p className="text-[11px] text-slate-400 max-w-[220px] mx-auto leading-relaxed">
                  Meaningful facts and decisions from your chats will be preserved here.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {memories.slice(0, 3).map((mem) => (
                  <div
                    key={mem.id}
                    className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0]/60 dark:border-[#252D3D]/60 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                        {mem.type.replace('_', ' ')}
                      </span>
                      {mem.project?.name && (
                        <span className="text-[10px] text-slate-400 truncate max-w-[100px]">
                          {mem.project.name}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#0F172A] dark:text-[#F8FAFC] leading-snug line-clamp-2">
                      {mem.content}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => onNavigateToTab('memory')}
              className="w-full py-2 text-center text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Open Memory Workspace →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
