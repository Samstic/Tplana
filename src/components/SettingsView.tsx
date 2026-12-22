import React, { useState } from 'react';
import {
  User,
  Moon,
  Sun,
  Monitor,
  Bell,
  Cpu,
  ShieldCheck,
  CreditCard,
  Camera,
  Check,
  Sparkles,
  LogOut,
  Database,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { dbService } from '../services/dbService';
import { ThemeToggle } from './ThemeToggle';
import { clearSupabaseConfig } from '../lib/supabase';

type SettingsSection =
  | 'account'
  | 'appearance'
  | 'notifications'
  | 'ai'
  | 'privacy'
  | 'billing';

export const SettingsView: React.FC = () => {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const { theme, setTheme, resolvedTheme } = useTheme();

  const [activeSection, setActiveSection] = useState<SettingsSection>('account');
  const [displayName, setDisplayName] = useState(
    profile?.display_name || user?.user_metadata?.full_name || 'Seyon Tovisode'
  );
  const [email] = useState(user?.email || 'seyon@example.com');
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // AI & Notification settings
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [aiProvider, setAiProvider] = useState('gemini-2.5-flash');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await dbService.updateProfile(user.id, { display_name: displayName.trim() || null });
      await refreshProfile();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2500);
    } catch (err) {
      console.error('Failed to save profile:', err);
    } finally {
      setSaving(false);
    }
  };

  const navTabs: Array<{ id: SettingsSection; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'account', label: 'Account', icon: User },
    { id: 'appearance', label: 'Appearance', icon: Sun },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'ai', label: 'AI Providers', icon: Cpu },
    { id: 'privacy', label: 'Privacy & Security', icon: ShieldCheck },
    { id: 'billing', label: 'Billing', icon: CreditCard },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in duration-200 select-none">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
          Settings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your account preferences, appearance, AI models, and subscriptions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Settings Navigation Sidebar matching image_3.png */}
        <div className="space-y-1">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSection(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-bold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#161B26] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Content Area matching image_3.png */}
        <div className="md:col-span-3">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs space-y-6">
            {activeSection === 'account' && (
              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div>
                  <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Account Information
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Update your profile details and preferences.
                  </p>
                </div>

                {/* Avatar Row */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 flex items-center justify-center font-bold text-xl shrink-0">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <button
                      type="button"
                      className="px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-300 dark:border-[#252D3D] text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1A2234] transition-colors cursor-pointer"
                    >
                      Change photo
                    </button>
                    <p className="text-[11px] text-slate-400 mt-1">
                      JPG, GIF or PNG. Max 1MB.
                    </p>
                  </div>
                </div>

                {/* Name and Email */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-1.5">
                      Name
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0] dark:border-[#252D3D] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      disabled
                      className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-[#E2E8F0] dark:border-[#252D3D] text-slate-500 cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Submit button */}
                <div className="flex items-center justify-between pt-2">
                  {savedSuccess && (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Changes saved successfully
                    </span>
                  )}
                  <div className="ml-auto">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white text-xs font-semibold shadow-xs cursor-pointer active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {activeSection === 'appearance' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      Appearance & Theme
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Choose your preferred interface theme. Each mode is designed with its own distinct visual personality.
                    </p>
                  </div>
                  <ThemeToggle variant="segmented" showLabels={true} />
                </div>

                {/* Independent Theme Preview Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Light Mode Preview Card */}
                  <div
                    onClick={() => setTheme('light')}
                    className={`relative p-4 rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden ${
                      theme === 'light'
                        ? 'border-blue-600 bg-blue-50/40 dark:bg-blue-950/20 ring-2 ring-blue-500/30 shadow-md'
                        : 'border-[#E2E8F0] dark:border-[#252D3D] hover:border-slate-400 dark:hover:border-slate-600 bg-white dark:bg-[#161B26]'
                    }`}
                  >
                    {/* Mini UI Mockup */}
                    <div className="h-24 rounded-xl bg-[#F8FAFC] border border-slate-200 p-2 flex flex-col justify-between shadow-xs mb-3 overflow-hidden">
                      <div className="flex items-center justify-between border-b border-slate-200/80 pb-1.5">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />
                          <div className="w-10 h-1.5 rounded-full bg-slate-800" />
                        </div>
                        <div className="w-4 h-1.5 rounded-full bg-slate-300" />
                      </div>
                      <div className="space-y-1 py-1">
                        <div className="w-3/4 h-2 rounded-full bg-slate-300" />
                        <div className="w-1/2 h-1.5 rounded-full bg-slate-200" />
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                        <div className="w-8 h-2 rounded-sm bg-blue-500/20" />
                        <div className="w-3 h-3 rounded-full bg-amber-400" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sun className="w-4 h-4 text-amber-500" />
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Light Mode
                        </span>
                      </div>
                      {theme === 'light' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Clean high-contrast editorial daylight palette with crisp slate borders.
                    </p>
                  </div>

                  {/* Dark Mode Preview Card */}
                  <div
                    onClick={() => setTheme('dark')}
                    className={`relative p-4 rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden ${
                      theme === 'dark'
                        ? 'border-indigo-500 bg-indigo-950/30 ring-2 ring-indigo-500/30 shadow-md'
                        : 'border-[#E2E8F0] dark:border-[#252D3D] hover:border-slate-400 dark:hover:border-slate-600 bg-white dark:bg-[#161B26]'
                    }`}
                  >
                    {/* Mini UI Mockup */}
                    <div className="h-24 rounded-xl bg-[#070A12] border border-[#1E293B] p-2 flex flex-col justify-between shadow-xs mb-3 overflow-hidden">
                      <div className="flex items-center justify-between border-b border-[#1E293B] pb-1.5">
                        <div className="flex items-center gap-1.5">
                          <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.8)]" />
                          <div className="w-10 h-1.5 rounded-full bg-slate-100" />
                        </div>
                        <div className="w-4 h-1.5 rounded-full bg-slate-700" />
                      </div>
                      <div className="space-y-1 py-1">
                        <div className="w-3/4 h-2 rounded-full bg-slate-700" />
                        <div className="w-1/2 h-1.5 rounded-full bg-slate-800" />
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-[#161F32]">
                        <div className="w-8 h-2 rounded-sm bg-purple-500/30" />
                        <div className="w-3 h-3 rounded-full bg-blue-400" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Moon className="w-4 h-4 text-blue-400" />
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Dark Mode
                        </span>
                      </div>
                      {theme === 'dark' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Midnight deep-space aesthetic with luminous neon cyan & violet accents.
                    </p>
                  </div>

                  {/* System Default Preview Card */}
                  <div
                    onClick={() => setTheme('system')}
                    className={`relative p-4 rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden ${
                      theme === 'system'
                        ? 'border-purple-600 bg-purple-50/40 dark:bg-purple-950/20 ring-2 ring-purple-500/30 shadow-md'
                        : 'border-[#E2E8F0] dark:border-[#252D3D] hover:border-slate-400 dark:hover:border-slate-600 bg-white dark:bg-[#161B26]'
                    }`}
                  >
                    {/* Mini UI Mockup (Split Half & Half) */}
                    <div className="h-24 rounded-xl border border-slate-300 dark:border-slate-700 flex overflow-hidden shadow-xs mb-3">
                      {/* Left Light Side */}
                      <div className="w-1/2 bg-[#F8FAFC] p-2 flex flex-col justify-between border-r border-slate-300">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-blue-600" />
                          <div className="w-6 h-1 rounded-full bg-slate-800" />
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-300" />
                        <div className="w-4 h-1.5 rounded-full bg-amber-400" />
                      </div>
                      {/* Right Dark Side */}
                      <div className="w-1/2 bg-[#070A12] p-2 flex flex-col justify-between">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 rounded-full bg-cyan-400" />
                          <div className="w-6 h-1 rounded-full bg-slate-200" />
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-700" />
                        <div className="w-4 h-1.5 rounded-full bg-blue-400" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Monitor className="w-4 h-4 text-purple-500 dark:text-purple-400" />
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          System Auto
                        </span>
                      </div>
                      {theme === 'system' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-600 text-white">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Automatically syncs with your operating system daylight & night hours.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'notifications' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Notifications
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Configure alert and reminder preferences.
                  </p>
                </div>

                <div className="space-y-3">
                  <label className="flex items-center justify-between p-3.5 rounded-xl border border-[#E2E8F0] dark:border-[#252D3D] cursor-pointer">
                    <div>
                      <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                        Email summaries
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Receive project milestones and memory updates.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={emailNotifications}
                      onChange={(e) => setEmailNotifications(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeSection === 'ai' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    AI Providers & Models
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Select the generative intelligence engine powering Tplana.
                  </p>
                </div>

                <div className="space-y-3">
                  {[
                    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', desc: 'Fast, responsive conversational reasoning with 1M context' },
                    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', desc: 'Deep reasoning, complex project architecture, and code synthesis' },
                  ].map((m) => (
                    <div
                      key={m.id}
                      onClick={() => setAiProvider(m.id)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all ${
                        aiProvider === m.id
                          ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold'
                          : 'border-[#E2E8F0] dark:border-[#252D3D] text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <p className="text-xs font-bold">{m.name}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5 font-normal">{m.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeSection === 'privacy' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Privacy & Security
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Your data is stored in your dedicated Supabase PostgreSQL database.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0] dark:border-[#252D3D] space-y-2">
                  <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Supabase Zero-Knowledge Cloud Storage
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    All conversations, project memories, decisions, and files are encrypted and owned by your account.
                  </p>
                </div>

                {/* Session & App Management (Danger Zone) */}
                <div className="pt-4 space-y-4">
                  <h3 className="text-sm font-bold text-rose-600 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" />
                    Danger Zone
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="p-4 rounded-xl border border-rose-100 dark:border-rose-900/30 bg-rose-50/30 dark:bg-rose-950/10 flex items-center justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">Sign Out of All Sessions</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Clear all active login sessions on this and other devices.</p>
                      </div>
                      <button 
                        onClick={() => {
                          if (confirm('Are you sure you want to sign out?')) {
                            signOut();
                          }
                        }}
                        className="px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 text-xs font-bold transition-colors cursor-pointer"
                        id="sign-out-all-btn"
                      >
                        Sign Out
                      </button>
                    </div>

                    <div className="p-4 rounded-xl border border-rose-100 dark:border-rose-900/30 bg-rose-50/30 dark:bg-rose-950/10 flex items-center justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">Reset Backend Configuration</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">Clear your Supabase project keys and reload the application.</p>
                      </div>
                      <button 
                        onClick={() => {
                          if (confirm('Are you sure you want to clear your Supabase configuration? You will be signed out.')) {
                            clearSupabaseConfig();
                          }
                        }}
                        className="px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 text-xs font-bold transition-colors cursor-pointer"
                        id="reset-config-btn"
                      >
                        Reset Config
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'billing' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Billing & Subscription
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Manage your current workspace tier.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0] dark:border-[#252D3D] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Current Plan
                    </span>
                    <h3 className="text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      Free Plan
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Full workspace memory, unlimited projects, and Supabase integration.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white text-xs font-semibold shadow-xs cursor-pointer"
                  >
                    Upgrade to Pro
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
