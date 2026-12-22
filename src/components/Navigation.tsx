import React, { useState } from 'react';
import {
  Home,
  MessageSquare,
  FolderKanban,
  Brain,
  Workflow,
  FolderArchive,
  Settings,
  LogOut,
  Moon,
  Sun,
  Database,
  X,
  Search,
} from 'lucide-react';
import { NavItem, Conversation, Project } from '../types';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { TplanaLogo } from './TplanaLogo';
import { ConversationHistory } from './ConversationHistory';
import { ThemeToggle } from './ThemeToggle';

interface NavigationProps {
  currentTab: NavItem;
  onSelectTab: (tab: NavItem) => void;
  conversations: Conversation[];
  activeConversationId: string | null;
  projects: Project[];
  memoryCount?: number;
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onRenameConversation: (id: string, newTitle: string) => Promise<void>;
  onDeleteConversation: (id: string) => Promise<void>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenSupabaseModal: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({
  currentTab,
  onSelectTab,
  conversations,
  activeConversationId,
  projects,
  memoryCount = 0,
  onSelectConversation,
  onNewChat,
  onRenameConversation,
  onDeleteConversation,
  mobileOpen,
  onCloseMobile,
  onOpenSupabaseModal,
}) => {
  const { user, profile, signOut, isConfigured } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [globalSearch, setGlobalSearch] = useState('');

  const navItems: Array<{ id: NavItem; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'chats', label: 'Chats', icon: MessageSquare },
    { id: 'projects', label: 'Projects', icon: FolderKanban },
    { id: 'memory', label: 'Memory', icon: Brain },
    { id: 'workflows', label: 'Workflows', icon: Workflow },
    { id: 'assets', label: 'Assets', icon: FolderArchive },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavClick = (tab: NavItem) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const displayName =
    profile?.display_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    (user?.is_anonymous ? 'Guest User' : 'User');
  
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url;
  const avatarLetter = (displayName || 'U').charAt(0).toUpperCase();

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0B0F19] border-r border-[#E2E8F0] dark:border-[#252D3D] transition-colors select-none">
      {/* 1. Brand Logo Header */}
      <div className="p-4 flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#252D3D] shrink-0">
        <TplanaLogo size="lg" showWordmark={true} theme="auto" />
        {mobileOpen && (
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A2234] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* 2. Global Search Bar */}
      <div className="px-3 pt-3 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search anything..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            className="w-full pl-8.5 pr-3 py-1.5 text-xs bg-[#F8FAFC] dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500 transition-colors"
          />
        </div>
      </div>

      {/* 3. Primary Navigation Views */}
      <div className="p-3 space-y-0.5 shrink-0 border-b border-[#E2E8F0] dark:border-[#252D3D]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#161B26] hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span className="flex-1 text-left">{item.label}</span>
              {item.id === 'memory' && memoryCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-[#1E2638] text-slate-600 dark:text-slate-400 font-semibold border border-[#E2E8F0] dark:border-[#2A344A]">
                  {memoryCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 4. Conversation History (Search + Recency Lists) */}
      <div className="flex-1 min-h-0 flex flex-col border-b border-[#E2E8F0] dark:border-[#252D3D]">
        <ConversationHistory
          conversations={conversations}
          activeConversationId={activeConversationId}
          projects={projects}
          onSelectConversation={(id) => {
            onSelectConversation(id);
            onCloseMobile();
          }}
          onNewChat={onNewChat}
          onRenameConversation={onRenameConversation}
          onDeleteConversation={onDeleteConversation}
          onCloseMobile={onCloseMobile}
        />
      </div>

      {/* 5. Footer: Supabase Backend Status & User Profile */}
      <div className="p-3 space-y-2 shrink-0">
        {/* Backend status indicator */}
        <button
          onClick={onOpenSupabaseModal}
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-[11px] bg-[#F8FAFC] dark:bg-[#161B26] hover:bg-slate-100 dark:hover:bg-[#1A2234] text-slate-500 dark:text-slate-400 border border-[#E2E8F0] dark:border-[#252D3D] transition-colors cursor-pointer"
          title="Supabase PostgreSQL Backend"
        >
          <div className="flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-blue-500" />
            <span>Supabase DB</span>
          </div>
          <span
            className={`w-2 h-2 rounded-full ${
              isConfigured ? 'bg-emerald-500 ring-2 ring-emerald-500/20' : 'bg-amber-400 ring-2 ring-amber-400/20'
            }`}
          />
        </button>

        {/* Theme Switcher Bar */}
        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#F8FAFC] dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D]">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Appearance
          </span>
          <ThemeToggle variant="compact-pill" showLabels={true} />
        </div>

        {/* User Card */}
        <div className="flex items-center justify-between p-2 rounded-xl bg-[#F8FAFC] dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D]">
          <div className="flex items-center gap-2.5 min-w-0 flex-1 px-1">
            {/* User Avatar */}
            <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden border border-blue-200/50 dark:border-blue-800/50">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <span>{avatarLetter}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate leading-tight">
                {displayName}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-500 font-medium">
                {user?.is_anonymous ? 'Guest Session' : 'Personal Account'}
              </p>
            </div>
          </div>

          <button
            onClick={() => signOut()}
            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all cursor-pointer group"
            title="Sign out"
          >
            <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Permanent width, flex column) */}
      <aside className="hidden md:block w-64 lg:w-72 h-screen sticky top-0 shrink-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="relative w-80 max-w-[85vw] h-full shadow-2xl animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
