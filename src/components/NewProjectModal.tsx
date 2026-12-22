import React, { useState } from 'react';
import { X, FolderPlus } from 'lucide-react';
import { ProjectStatus } from '../types';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, description: string, status: ProjectStatus) => Promise<void>;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [projectType, setProjectType] = useState('Marketing / Advertisement');
  const [status, setStatus] = useState<ProjectStatus>('active');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      const fullDesc = description.trim()
        ? `[${projectType}] ${description.trim()}`
        : `[${projectType}] Project workspace`;
      await onCreate(name.trim(), fullDesc, status);
      setName('');
      setDescription('');
      setStatus('active');
      onClose();
    } catch (err) {
      console.error('Failed to create project:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150 select-none">
      <div className="w-full max-w-lg bg-white dark:bg-[#161B26] rounded-2xl shadow-2xl border border-[#E2E8F0] dark:border-[#252D3D] p-6 space-y-5 animate-in zoom-in-95">
        {/* Header matching image_3.png */}
        <div className="flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#252D3D] pb-4">
          <div>
            <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Create New Project
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Give your project a name and description.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A2234] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form matching image_3.png */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-1.5">
              Project Name
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="e.g., Tianah's Tiger Nut Drink"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E2E8F0] dark:border-[#252D3D] bg-[#F8FAFC] dark:bg-[#1A2234] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-hidden focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-1.5">
              Description
            </label>
            <textarea
              rows={3}
              placeholder="What is the objective, scope, and key deliverables?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E2E8F0] dark:border-[#252D3D] bg-[#F8FAFC] dark:bg-[#1A2234] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-hidden focus:border-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-1.5">
              Project Type
            </label>
            <select
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-[#E2E8F0] dark:border-[#252D3D] bg-[#F8FAFC] dark:bg-[#1A2234] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-hidden focus:border-blue-500 cursor-pointer"
            >
              <option value="Marketing / Advertisement">Marketing / Advertisement</option>
              <option value="Branding & Identity">Branding & Identity</option>
              <option value="Software & Engineering">Software & Engineering</option>
              <option value="Content Creation & Video">Content Creation & Video</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E8F0] dark:border-[#252D3D]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-[#252D3D] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-[#F8FAFC] dark:hover:bg-[#1A2234] cursor-pointer transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white text-xs font-semibold shadow-xs cursor-pointer active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
