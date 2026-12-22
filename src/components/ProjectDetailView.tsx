import React, { useState } from 'react';
import {
  ArrowLeft,
  FolderKanban,
  MessageSquare,
  Cpu,
  Workflow,
  CheckCircle2,
  FileBox,
  Plus,
  Clock,
  Calendar,
  ChevronRight,
  Brain,
} from 'lucide-react';
import { Project, ProjectDetailTab, Conversation, ProjectStatus } from '../types';
import { dbService } from '../services/dbService';
import { useAuth } from '../context/AuthContext';

interface ProjectDetailViewProps {
  project: Project;
  conversations: Conversation[];
  onBack: () => void;
  onStartProjectChat: (projectId: string) => void;
  onSelectConversation: (conversationId: string) => void;
  onUpdateProject: (updated: Project) => void;
}

export const ProjectDetailView: React.FC<ProjectDetailViewProps> = ({
  project,
  conversations,
  onBack,
  onStartProjectChat,
  onSelectConversation,
  onUpdateProject,
}) => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<ProjectDetailTab>('overview');
  const [status, setStatus] = useState<ProjectStatus>(project.status);

  const projectConversations = conversations.filter((c) => c.project_id === project.id);

  const handleStatusChange = async (newStatus: ProjectStatus) => {
    if (!user) return;
    try {
      const updated = await dbService.updateProject(project.id, user.id, { status: newStatus });
      setStatus(newStatus);
      onUpdateProject(updated);
    } catch (err) {
      console.error('Failed to update project status:', err);
    }
  };

  const tabs: Array<{ id: ProjectDetailTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: FolderKanban },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'memory', label: 'Memory', icon: Brain },
    { id: 'workflow', label: 'Workflow', icon: Workflow },
    { id: 'decisions', label: 'Decisions', icon: CheckCircle2 },
    { id: 'assets', label: 'Assets', icon: FileBox },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6 animate-in fade-in duration-200 select-none">
      {/* Back button & Breadcrumb */}
      <div className="flex items-center gap-3">
        <button
          onClick={onBack}
          className="p-2 rounded-xl text-slate-500 hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#161B26] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-xs text-slate-400">Projects</span>
        <span className="text-xs text-slate-300 dark:text-slate-700">/</span>
        <span className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
          {project.name}
        </span>
      </div>

      {/* Project Banner / Header Card matching image_3.png */}
      <div className="bg-white dark:bg-[#161B26] rounded-2xl p-6 sm:p-7 border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
                {project.name}
              </h1>
              <select
                value={status}
                onChange={(e) => handleStatusChange(e.target.value as ProjectStatus)}
                className="text-xs font-semibold px-2.5 py-1 rounded-xl border border-[#E2E8F0] dark:border-[#252D3D] bg-[#F8FAFC] dark:bg-[#1A2234] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-hidden focus:border-blue-500 cursor-pointer"
              >
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
              {project.description || 'No description provided. Add context to help Tplana remember.'}
            </p>
          </div>

          <button
            onClick={() => onStartProjectChat(project.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white text-xs font-semibold shadow-xs cursor-pointer active:scale-[0.98] transition-all self-start shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Start Project Chat</span>
          </button>
        </div>

        {/* Project Meta tags */}
        <div className="flex items-center gap-6 text-xs text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>Created {new Date(project.created_at).toLocaleDateString()}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Updated {new Date(project.updated_at).toLocaleDateString()}</span>
          </span>
        </div>
      </div>

      {/* Tabs navigation */}
      <div className="flex items-center gap-1 border-b border-[#E2E8F0] dark:border-[#252D3D] overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer shrink-0 ${
                isActive
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-slate-500 hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.id === 'chat' && projectConversations.length > 0 && (
                <span className="text-[10px] bg-slate-100 dark:bg-[#1A2234] px-1.5 py-0.5 rounded-full font-bold">
                  {projectConversations.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Quick stats row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Conversations
                </p>
                <p className="text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1">
                  {projectConversations.length}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">Persisted in Supabase</p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Decisions Captured
                </p>
                <p className="text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1">
                  2
                </p>
                <p className="text-[11px] text-slate-500 mt-1">Locked in project memory</p>
              </div>

              <div className="p-5 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Linked Workflows
                </p>
                <p className="text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] mt-1">
                  1
                </p>
                <p className="text-[11px] text-slate-500 mt-1">7-stage active pipeline</p>
              </div>
            </div>

            {/* Linked Conversations List */}
            <div className="bg-white dark:bg-[#161B26] rounded-2xl p-6 border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-blue-500" />
                  <span>Project Conversations</span>
                </h3>
                <button
                  onClick={() => onStartProjectChat(project.id)}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  + New Chat
                </button>
              </div>

              {projectConversations.length === 0 ? (
                <div className="py-8 text-center space-y-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No conversations linked to this project yet.
                  </p>
                  <button
                    onClick={() => onStartProjectChat(project.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Start first project conversation</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {projectConversations.map((conv) => (
                    <div
                      key={conv.id}
                      onClick={() => onSelectConversation(conv.id)}
                      className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#252D3D] hover:border-blue-500/40 bg-[#F8FAFC] dark:bg-[#1A2234] hover:bg-slate-100 dark:hover:bg-[#1F2739] transition-colors flex items-center justify-between cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                          {conv.title}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Last activity: {new Date(conv.updated_at).toLocaleDateString()}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* CHAT TAB */}
        {activeTab === 'chat' && (
          <div className="bg-white dark:bg-[#161B26] rounded-2xl p-6 border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Conversations in {project.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Every conversation here shares continuous memory and context.
                </p>
              </div>
              <button
                onClick={() => onStartProjectChat(project.id)}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>New Project Chat</span>
              </button>
            </div>

            {projectConversations.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-xs">
                No conversations yet. Start a chat above to record project ideas.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {projectConversations.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => onSelectConversation(c.id)}
                    className="p-4 rounded-xl border border-[#E2E8F0] dark:border-[#252D3D] hover:border-blue-500/40 bg-[#F8FAFC] dark:bg-[#1A2234] transition-all cursor-pointer space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                        {c.title}
                      </h4>
                      <span className="text-[10px] text-slate-400">
                        {new Date(c.updated_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      {c.summary || 'Open conversation to view synthesized decisions and insights.'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MEMORY TAB */}
        {activeTab === 'memory' && (
          <div className="bg-white dark:bg-[#161B26] rounded-2xl p-6 border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Project Memory &amp; Knowledge Base
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tplana's memory foundation stores structured preferences and key facts extracted from conversations.
            </p>

            {project.description ? (
              <div className="p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/50 space-y-1">
                <p className="text-xs font-bold text-blue-900 dark:text-blue-300">
                  Project Scope &amp; Context
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {project.description}
                </p>
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-400 space-y-2">
                <p>No memory items captured for this project yet.</p>
                <p className="text-[11px]">As you discuss requirements and choices in conversations, Tplana will remember them here.</p>
              </div>
            )}
          </div>
        )}

        {/* WORKFLOW TAB */}
        {activeTab === 'workflow' && (
          <div className="bg-white dark:bg-[#161B26] rounded-2xl p-6 border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Project Workflow Stages
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Stage roadmaps for {project.name}.
            </p>
            <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0] dark:border-[#252D3D] space-y-2">
              <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Active Pipeline: 7 Stages
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                1. Product reference (Done) → 2. Creative direction (Done) → 3. Storyboard (In Progress) → 4. Scene generation → 5. Animation → 6. Edit → 7. Final export
              </p>
            </div>
          </div>
        )}

        {/* DECISIONS TAB */}
        {activeTab === 'decisions' && (
          <div className="bg-white dark:bg-[#161B26] rounded-2xl p-6 border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Decision History
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Decisions captured during conversations to avoid revisiting resolved choices.
            </p>
            <div className="space-y-2">
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0] dark:border-[#252D3D]">
                <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Visual style: Realistic &amp; Premium
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Brand palette with gold accents and high-contrast composition.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0] dark:border-[#252D3D]">
                <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Scene-by-scene generation approach
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Sequential generation of 3-second shots before stitching for maximum fidelity.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ASSETS TAB */}
        {activeTab === 'assets' && (
          <div className="bg-white dark:bg-[#161B26] rounded-2xl p-6 border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Project Assets
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Media, references, and generated assets connected with this project.
            </p>
            <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0] dark:border-[#252D3D]">
              <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                tiger-nut-bottle-render.png
              </p>
              <p className="text-[11px] text-slate-400">3.4 MB • Image</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
