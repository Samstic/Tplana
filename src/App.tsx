import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navigation } from './components/Navigation';
import { AuthView } from './components/AuthView';
import { Dashboard } from './components/Dashboard';
import { ChatView } from './components/ChatView';
import { ProjectsView } from './components/ProjectsView';
import { ProjectDetailView } from './components/ProjectDetailView';
import { MemoryView } from './components/MemoryView';
import { WorkflowsView } from './components/WorkflowsView';
import { AssetsView } from './components/AssetsView';
import { SettingsView } from './components/SettingsView';
import { SupabaseModal } from './components/SupabaseModal';
import { NewProjectModal } from './components/NewProjectModal';
import { TplanaLogo } from './components/TplanaLogo';
import { SplashScreen } from './components/SplashScreen';
import { ThemeToggle } from './components/ThemeToggle';
import { NavItem, Project, Conversation, ProjectStatus, Memory } from './types';
import { dbService } from './services/dbService';
import { aiService } from './services/aiService';
import { deriveConversationTitle } from './utils/titleGenerator';
import { Menu, Plus, Database, AlertTriangle } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { user, loading: authLoading } = useAuth();

  const [currentTab, setCurrentTab] = useState<NavItem>('home');
  const [projects, setProjects] = useState<Project[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [memories, setMemories] = useState<Memory[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [draftProjectId, setDraftProjectId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // Modals & Mobile state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [supabaseModalOpen, setSupabaseModalOpen] = useState(false);
  const [newProjectModalOpen, setNewProjectModalOpen] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const [hasMissingTables, setHasMissingTables] = useState(false);

  // Data loading from Supabase
  const loadWorkspaceData = async () => {
    if (!user) return;
    try {
      const [pList, cList, mList] = await Promise.all([
        dbService.getProjects(user.id),
        dbService.getConversations(user.id),
        dbService.getMemories(user.id),
      ]);
      setProjects(pList);
      setConversations(cList);
      setMemories(mList);

      // Check if any of these are failing silently due to missing tables
      // We check if we can at least query something that exists in a fresh supabase
      // Actually, PGRST205 is caught in dbService now, so we need a way to detect it.
      setHasMissingTables(false);

      // If active conversation is not set and we have conversations, select latest
      if (!activeConversationId && cList.length > 0) {
        setActiveConversationId(cList[0].id);
      }
    } catch (err: any) {
      const isSchemaError = err.code === 'PGRST205' || (err.message && err.message.includes('Could not find the table'));
      
      if (isSchemaError) {
        setHasMissingTables(true);
      } else {
        console.error('Failed to load workspace data:', err);
      }
    }
  };

  const handleRefreshMemories = async () => {
    if (!user) return;
    try {
      const mList = await dbService.getMemories(user.id);
      setMemories(mList);
    } catch (err) {
      console.error('Failed to refresh memories:', err);
    }
  };

  const handleUpdateMemory = async (memoryId: string, updates: Partial<Memory>) => {
    if (!user) return;
    const updated = await dbService.updateMemory(memoryId, user.id, updates);
    setMemories((prev) => prev.map((m) => (m.id === memoryId ? updated : m)));
  };

  const handleDeleteMemory = async (memoryId: string) => {
    if (!user) return;
    await dbService.deleteMemory(memoryId, user.id);
    setMemories((prev) => prev.filter((m) => m.id !== memoryId));
  };

  useEffect(() => {
    if (user) {
      loadWorkspaceData();
    }
  }, [user]);

  // Extended boot & splash loading state showcasing Tplana logo
  if (!splashDone) {
    return (
      <SplashScreen
        isReady={!authLoading}
        minDurationMs={750}
        onFinish={() => setSplashDone(true)}
      />
    );
  }

  // If user is not authenticated, show AuthView
  if (!user) {
    return (
      <>
        <AuthView onOpenSupabaseModal={() => setSupabaseModalOpen(true)} />
        <SupabaseModal
          isOpen={supabaseModalOpen}
          onClose={() => setSupabaseModalOpen(false)}
        />
      </>
    );
  }

  // Conversation handlers
  const handleStartChatFromPrompt = async (initialPrompt: string, projectId?: string) => {
    if (!user) return;
    try {
      // 1. Create new conversation in Supabase with derived title
      const title = deriveConversationTitle(initialPrompt);
      const newConv = await dbService.createConversation(user.id, title, projectId);

      // 2. Create user message in Supabase
      await dbService.createMessage(newConv.id, user.id, 'user', initialPrompt);

      // 3. Update state and switch to Chat view
      setConversations((prev) => [newConv, ...prev.filter((c) => c.id !== newConv.id)]);
      setActiveConversationId(newConv.id);
      setDraftProjectId(null);
      setCurrentTab('chats');
    } catch (err) {
      console.error('Failed to start chat from prompt:', err);
    }
  };

  const handleNewChat = (projectId?: string) => {
    setDraftProjectId(projectId || null);
    setActiveConversationId(null);
    setCurrentTab('chats');
  };

  const handleConversationCreated = (newConv: Conversation) => {
    setConversations((prev) => [newConv, ...prev.filter((c) => c.id !== newConv.id)]);
    setActiveConversationId(newConv.id);
    setDraftProjectId(null);
  };

  const handleConversationUpdated = (updatedConv: Conversation) => {
    setConversations((prev) => [
      updatedConv,
      ...prev.filter((c) => c.id !== updatedConv.id),
    ]);
  };

  const handleSelectConversation = (conversationId: string) => {
    setActiveConversationId(conversationId);
    setDraftProjectId(null);
    setCurrentTab('chats');
  };

  const handleRenameConversation = async (id: string, newTitle: string) => {
    if (!user) return;
    try {
      await dbService.updateConversation(id, user.id, { title: newTitle });
      setConversations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, title: newTitle } : c))
      );
    } catch (err) {
      console.error('Failed to rename conversation:', err);
    }
  };

  const handleDeleteConversation = async (id: string) => {
    if (!user) return;
    try {
      await dbService.deleteConversation(id, user.id);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeConversationId === id) {
        const remaining = conversations.filter((c) => c.id !== id);
        setActiveConversationId(remaining.length > 0 ? remaining[0].id : null);
      }
    } catch (err) {
      console.error('Failed to delete conversation:', err);
    }
  };

  const handleSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    setCurrentTab('projects');
  };

  const handleCreateProject = async (
    name: string,
    description: string,
    status: ProjectStatus
  ) => {
    if (!user) return;
    const newProj = await dbService.createProject(user.id, name, description, status);
    setProjects((prev) => [newProj, ...prev]);
  };

  const handleUpdateProject = (updated: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors">
      {/* Primary Sidebar / Drawer (Unified with Real Conversation History) */}
      <Navigation
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          if (tab === 'projects') {
            setSelectedProjectId(null);
          }
          if (tab === 'chats' && !activeConversationId && conversations.length > 0) {
            setActiveConversationId(conversations[0].id);
          } else if (tab === 'chats' && conversations.length === 0) {
            handleNewChat();
          }
        }}
        conversations={conversations}
        activeConversationId={activeConversationId}
        projects={projects}
        memoryCount={memories.length}
        onSelectConversation={handleSelectConversation}
        onNewChat={() => handleNewChat()}
        onRenameConversation={handleRenameConversation}
        onDeleteConversation={handleDeleteConversation}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenSupabaseModal={() => setSupabaseModalOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto relative">
        {hasMissingTables && (
          <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900 px-4 py-2 flex items-center justify-between animate-in slide-in-from-top duration-300 z-50 sticky top-0">
            <div className="flex items-center gap-2 text-[11px] font-medium text-amber-800 dark:text-amber-200">
              <Database className="w-3.5 h-3.5" />
              <span>Database tables are missing from your Supabase project. Setup is required.</span>
            </div>
            <button
              onClick={() => setSupabaseModalOpen(true)}
              className="text-[10px] font-bold uppercase tracking-wider text-amber-900 dark:text-amber-100 bg-amber-200/50 dark:bg-amber-800/50 px-2 py-1 rounded-lg hover:bg-amber-200 transition-colors"
            >
              Setup Database
            </button>
          </div>
        )}

        {/* Mobile Header Bar */}
        <header className="md:hidden h-14 border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between bg-white dark:bg-[#0B0F19] sticky top-0 z-20">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <TplanaLogo size="md" showWordmark={true} />
          <div className="flex items-center gap-1.5">
            <ThemeToggle variant="icon" />
            <button
              onClick={() => handleNewChat()}
              className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* View Switcher */}
        <main className="flex-1">
          {currentTab === 'home' && (
            <Dashboard
              projects={projects}
              conversations={conversations}
              memories={memories}
              onStartChat={handleStartChatFromPrompt}
              onSelectConversation={handleSelectConversation}
              onSelectProject={handleSelectProject}
              onOpenNewProjectModal={() => setNewProjectModalOpen(true)}
              onNavigateToTab={(tab) => {
                setCurrentTab(tab);
                if (tab === 'projects') setSelectedProjectId(null);
              }}
            />
          )}

          {currentTab === 'chats' && (
            <ChatView
              conversationId={activeConversationId}
              initialProjectId={draftProjectId}
              conversations={conversations}
              projects={projects}
              memories={memories}
              onNewChat={handleNewChat}
              onSelectConversation={handleSelectConversation}
              onDeleteConversation={handleDeleteConversation}
              onConversationCreated={handleConversationCreated}
              onConversationUpdated={handleConversationUpdated}
              onMemoriesUpdated={handleRefreshMemories}
              onOpenMobileHistory={() => setMobileMenuOpen(true)}
            />
          )}

          {currentTab === 'projects' && (
            <>
              {selectedProjectId && selectedProject ? (
                <ProjectDetailView
                  project={selectedProject}
                  conversations={conversations}
                  onBack={() => setSelectedProjectId(null)}
                  onStartProjectChat={(pId) => handleNewChat(pId)}
                  onSelectConversation={handleSelectConversation}
                  onUpdateProject={handleUpdateProject}
                />
              ) : (
                <ProjectsView
                  projects={projects}
                  onSelectProject={handleSelectProject}
                  onOpenNewModal={() => setNewProjectModalOpen(true)}
                />
              )}
            </>
          )}

          {currentTab === 'memory' && (
            <MemoryView
              memories={memories}
              projects={projects}
              onStartConversation={() => handleNewChat()}
              onOpenConversation={handleSelectConversation}
              onUpdateMemory={handleUpdateMemory}
              onDeleteMemory={handleDeleteMemory}
            />
          )}

          {currentTab === 'workflows' && (
            <WorkflowsView
              projects={projects}
              onStartConversation={() => handleNewChat()}
              onOpenNewProject={() => setNewProjectModalOpen(true)}
            />
          )}

          {currentTab === 'assets' && (
            <AssetsView projects={projects} />
          )}

          {currentTab === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Supabase Connection & Schema Modal */}
      <SupabaseModal
        isOpen={supabaseModalOpen}
        onClose={() => setSupabaseModalOpen(false)}
      />

      {/* New Project Creation Modal */}
      <NewProjectModal
        isOpen={newProjectModalOpen}
        onClose={() => setNewProjectModalOpen(false)}
        onCreate={handleCreateProject}
      />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainLayout />
      </AuthProvider>
    </ThemeProvider>
  );
}
