import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight, ShieldCheck, Database, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TplanaLogo } from './TplanaLogo';
import { ThemeToggle } from './ThemeToggle';
import { clearSupabaseConfig } from '../lib/supabase';

interface AuthViewProps {
  onOpenSupabaseModal?: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onOpenSupabaseModal }) => {
  const { 
    signIn, 
    signUp, 
    signInWithGoogle, 
    signInWithApple, 
    signInAnonymously,
    resetPassword,
    isConfigured, 
    error: authError 
  } = useAuth();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [hasSchemaError, setHasSchemaError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setHasSchemaError(false);
    setLoading(true);

    try {
      if (isForgotPassword) {
        await resetPassword(email);
        setSuccessMsg('Check your email for the password reset link.');
      } else if (isSignUp) {
        await signUp(email, password, displayName);
      } else {
        await signIn(email, password);
      }
    } catch (err: any) {
      if (err.code === 'PGRST205' || (err.message && err.message.includes('Could not find the table'))) {
        setHasSchemaError(true);
        setErrorMsg('Supabase setup incomplete: Tables are missing. Please click "Backend" above and run the SQL script.');
      } else {
        setErrorMsg(err.message || 'Authentication failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'google' | 'apple') => {
    setErrorMsg(null);
    try {
      if (provider === 'google') await signInWithGoogle();
      else await signInWithApple();
    } catch (err: any) {
      setErrorMsg(err.message || `${provider} login failed.`);
    }
  };

  const handleGuestLogin = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      await signInAnonymously();
    } catch (err: any) {
      setErrorMsg(err.message || 'Guest login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white transition-colors">
      {/* Background ambient subtle gradient glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden flex items-center justify-center">
        <div className="w-[600px] h-[600px] rounded-full bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-transparent blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Top Control Bar with Status & Theme Switcher */}
        <div className="flex items-center justify-between mb-4 px-1 text-xs">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isConfigured ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'
              }`}
            />
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              {isConfigured ? 'Supabase: Active' : 'Supabase: Configuration Required'}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            {onOpenSupabaseModal && (
              <button
                onClick={onOpenSupabaseModal}
                className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 font-medium mr-1"
              >
                <Database className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Backend</span>
              </button>
            )}
            <ThemeToggle variant="compact-pill" showLabels={false} />
          </div>
        </div>

        {/* Auth Card */}
        <div className="bg-white dark:bg-[#0E1526] rounded-3xl p-8 shadow-xl shadow-slate-200/50 dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-slate-200/80 dark:border-[#1E293B]">
          {/* Center of Attraction: Logo & Headline */}
          <div className="text-center mb-7">
            <div className="flex justify-center mb-3">
              <TplanaLogo size="2xl" showWordmark={true} centerAttraction={true} stacked={true} />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
              {isForgotPassword 
                ? 'Reset Password' 
                : isSignUp 
                  ? 'Create your Tplana account' 
                  : 'Welcome back'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              {isForgotPassword 
                ? 'Enter your email to receive a reset link.' 
                : 'Your ideas, plans and memories — all in one place.'}
            </p>
          </div>

          {(errorMsg || authError) && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg || authError}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Social Logins */}
          {!isForgotPassword && (
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                onClick={() => handleSocialLogin('google')}
                className="flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.9 0 3.61.65 4.95 1.93l3.71-3.71C18.41 1.25 15.42 0 12 0 7.31 0 3.32 2.69 1.41 6.6l4.27 3.31C6.69 7.15 9.13 5.04 12 5.04z" />
                  <path fill="#FBBC05" d="M22.59 12c0-.77-.07-1.5-.19-2.21H12v4.41h5.94c-.26 1.37-1.04 2.53-2.21 3.31l3.47 2.7c2.03-1.87 3.39-4.63 3.39-8.21z" />
                  <path fill="#4285F4" d="M5.68 14.6c-.23-.69-.36-1.42-.36-2.2s.13-1.51.36-2.2L1.41 6.6C.51 8.23 0 10.06 0 12c0 1.94.51 3.77 1.41 5.4l4.27-3.31z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.47-2.7c-1.08.72-2.47 1.15-4.46 1.15-3.86 0-7.14-2.61-8.31-6.14l-4.27 3.31C3.32 21.31 7.31 24 12 24z" />
                </svg>
                <span className="text-xs font-semibold">Google</span>
              </button>
              <button
                onClick={() => handleSocialLogin('apple')}
                className="flex items-center justify-center gap-2 py-2 px-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.702z" />
                </svg>
                <span className="text-xs font-semibold">Apple</span>
              </button>
            </div>
          )}

          {!isForgotPassword && (
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-slate-800" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
                <span className="bg-white dark:bg-[#0E1526] px-3 text-slate-400 font-bold">or use email</span>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && !isForgotPassword && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Seyon Tovisode"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition-colors"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition-colors"
                />
              </div>
            </div>

            {!isForgotPassword && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  {!isSignUp && (
                    <button
                      type="button"
                      onClick={() => setIsForgotPassword(true)}
                      className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-500 transition-colors"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-sm font-semibold shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>
                    {isForgotPassword 
                      ? 'Send Reset Link' 
                      : isSignUp 
                        ? 'Create Account' 
                        : 'Sign in'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {isForgotPassword && (
              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(false);
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
              >
                Back to Sign in
              </button>
            )}
          </form>

          {/* Switch mode */}
          {!isForgotPassword && (
            <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
              {isSignUp ? (
                <span>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignUp(false);
                      setErrorMsg(null);
                    }}
                    className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                  >
                    Sign in
                  </button>
                </span>
              ) : (
                <span>
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsSignUp(true);
                      setErrorMsg(null);
                    }}
                    className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                  >
                    Create account
                  </button>
                </span>
              )}
            </div>
          )}

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-800" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
              <span className="bg-white dark:bg-[#0E1526] px-3 text-slate-400 font-bold">or explore</span>
            </div>
          </div>

          {/* Guest login button */}
          <button
            type="button"
            onClick={handleGuestLogin}
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-500" />
            <span>Continue as guest</span>
          </button>
        </div>

        {/* Security badge footer */}
        <div className="mt-6 text-center flex flex-col items-center justify-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Row Level Security
            </span>
            <span>•</span>
            <span>Supabase Auth</span>
            <span>•</span>
            <span>Data Isolation</span>
          </div>
          
          <button 
            onClick={() => {
              if (confirm('Are you sure you want to clear all sessions and reset the configuration?')) {
                clearSupabaseConfig();
              }
            }}
            className="mt-2 text-slate-400 dark:text-slate-600 hover:text-rose-500 transition-colors underline decoration-dotted"
          >
            Clear sessions & reset configuration
          </button>
        </div>
      </div>
    </div>
  );
};
