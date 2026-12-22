import React, { useState } from 'react';
import {
  Workflow,
  Plus,
  CheckCircle2,
  Clock,
  Circle,
  Play,
  Pause,
  Edit2,
  Check,
  ChevronRight,
  FolderKanban,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { Project } from '../types';

interface WorkflowStep {
  id: string;
  number: number;
  title: string;
  description: string;
  status: 'completed' | 'in_progress' | 'pending';
}

interface WorkflowsViewProps {
  projects: Project[];
  onStartConversation?: () => void;
  onOpenNewProject?: () => void;
}

export const WorkflowsView: React.FC<WorkflowsViewProps> = ({
  projects,
  onStartConversation,
  onOpenNewProject,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    projects[0]?.id || 'demo'
  );

  // Workflow steps based on image_3.png Workflow Planner
  const [steps, setSteps] = useState<WorkflowStep[]>([
    {
      id: 'step-1',
      number: 1,
      title: 'Product reference',
      description: 'Collect high-resolution product photography, color palette tokens and brand assets.',
      status: 'completed',
    },
    {
      id: 'step-2',
      number: 2,
      title: 'Creative direction',
      description: 'Define visual tone, moodboard aesthetic, camera angles, and messaging hooks.',
      status: 'completed',
    },
    {
      id: 'step-3',
      number: 3,
      title: 'Storyboard',
      description: 'Sequential scene planning, script narrative, shot breakdown, and transitions.',
      status: 'in_progress',
    },
    {
      id: 'step-4',
      number: 4,
      title: 'Scene generation',
      description: 'Generate high-fidelity keyframes and visual elements for each sequence.',
      status: 'pending',
    },
    {
      id: 'step-5',
      number: 5,
      title: 'Animation',
      description: 'Apply motion graphics, dynamic lighting changes, camera dolly movements.',
      status: 'pending',
    },
    {
      id: 'step-6',
      number: 6,
      title: 'Editing',
      description: 'Color grading, audio syncing, sound effects, subtitles, and pacing cuts.',
      status: 'pending',
    },
    {
      id: 'step-7',
      number: 7,
      title: 'Final export',
      description: 'Master render in 4K resolution, 16:9 landscape and 9:16 vertical reels formats.',
      status: 'pending',
    },
  ]);

  const [activeStepId, setActiveStepId] = useState<string>('step-3');
  const [showAddStepModal, setShowAddStepModal] = useState(false);
  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepDesc, setNewStepDesc] = useState('');

  const currentProject = projects.find((p) => p.id === selectedProjectId);

  const toggleStepStatus = (id: string) => {
    setSteps((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextStatus: WorkflowStep['status'] =
          s.status === 'completed'
            ? 'in_progress'
            : s.status === 'in_progress'
            ? 'pending'
            : 'completed';
        return { ...s, status: nextStatus };
      })
    );
  };

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepTitle.trim()) return;
    const newStep: WorkflowStep = {
      id: `step-${Date.now()}`,
      number: steps.length + 1,
      title: newStepTitle.trim(),
      description: newStepDesc.trim() || 'Custom planned execution milestone.',
      status: 'pending',
    };
    setSteps((prev) => [...prev, newStep]);
    setNewStepTitle('');
    setNewStepDesc('');
    setShowAddStepModal(false);
  };

  const markAllComplete = () => {
    setSteps((prev) => prev.map((s) => ({ ...s, status: 'completed' })));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in duration-200 select-none">
      {/* 1. Header matching image_3.png */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
            Advertisement Workflow
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            A step-by-step plan for your project. You're in control.
          </p>
        </div>

        {/* Project Context selector */}
        {projects.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">Project:</span>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-hidden cursor-pointer"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 2. Top Pipeline Progress Strip matching image_3.png */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs overflow-x-auto">
        <div className="flex items-center min-w-[620px] justify-between relative">
          {/* Background connector line */}
          <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-slate-200 dark:bg-[#252D3D] -translate-y-1/2 z-0" />

          {steps.map((step) => {
            const isCompleted = step.status === 'completed';
            const isInProgress = step.status === 'in_progress';

            return (
              <div
                key={step.id}
                onClick={() => setActiveStepId(step.id)}
                className="relative z-10 flex flex-col items-center gap-2 cursor-pointer group"
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-xs ${
                    isCompleted
                      ? 'bg-blue-600 text-white'
                      : isInProgress
                      ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/20'
                      : 'bg-white dark:bg-[#161B26] border-2 border-slate-300 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <span>{step.number}</span>
                  )}
                </div>
                <span
                  className={`text-[11px] font-medium whitespace-nowrap transition-colors ${
                    step.id === activeStepId
                      ? 'text-blue-600 dark:text-blue-400 font-bold'
                      : 'text-slate-600 dark:text-slate-400 group-hover:text-[#0F172A] dark:group-hover:text-[#F8FAFC]'
                  }`}
                >
                  {step.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Main Workflow Planner: Steps List + Quick Actions Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Vertical Steps List */}
        <div className="lg:col-span-2 space-y-3">
          {steps.map((step) => {
            const isCompleted = step.status === 'completed';
            const isInProgress = step.status === 'in_progress';
            const isSelected = step.id === activeStepId;

            return (
              <div
                key={step.id}
                onClick={() => setActiveStepId(step.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer bg-white dark:bg-[#161B26] shadow-xs flex items-center justify-between group ${
                  isSelected
                    ? 'border-blue-500 ring-2 ring-blue-500/10'
                    : 'border-[#E2E8F0] dark:border-[#252D3D] hover:border-blue-500/40'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStepStatus(step.id);
                    }}
                    className="mt-0.5 cursor-pointer text-slate-400 hover:text-blue-600 transition-colors"
                    title="Click to toggle status"
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-blue-600 fill-blue-50 dark:fill-blue-950/60" />
                    ) : isInProgress ? (
                      <Clock className="w-5 h-5 text-indigo-500" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 dark:text-slate-700" />
                    )}
                  </button>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400 font-semibold">
                        {step.number}.
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
                      {step.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0 ml-3">
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full capitalize ${
                      isCompleted
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60'
                        : isInProgress
                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60'
                        : 'bg-slate-100 dark:bg-[#1A2234] text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {isCompleted ? 'Completed ✓' : isInProgress ? 'In Progress' : 'Pending'}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Quick Actions & Related Decisions matching image_3.png */}
        <div className="space-y-6">
          {/* Quick Actions Panel */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs space-y-3.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Quick Actions
            </h2>

            <div className="space-y-2">
              {/* Primary Gradient Button */}
              <button
                onClick={() => setShowAddStepModal(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white text-xs font-semibold shadow-xs cursor-pointer active:scale-[0.98] transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Step</span>
              </button>

              {/* Secondary Outlined Buttons */}
              <button
                onClick={() => setShowAddStepModal(true)}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#252D3D] bg-white dark:bg-[#161B26] hover:bg-[#F8FAFC] dark:hover:bg-[#1A2234] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-medium cursor-pointer transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                <span>Edit Workflow</span>
              </button>

              <button
                onClick={markAllComplete}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#252D3D] bg-white dark:bg-[#161B26] hover:bg-[#F8FAFC] dark:hover:bg-[#1A2234] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-medium cursor-pointer transition-colors"
              >
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span>Mark Complete</span>
              </button>

              <button
                onClick={() => {
                  setSteps((prev) =>
                    prev.map((s) => (s.status === 'in_progress' ? { ...s, status: 'pending' } : s))
                  );
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-[#252D3D] bg-white dark:bg-[#161B26] hover:bg-[#F8FAFC] dark:hover:bg-[#1A2234] text-[#0F172A] dark:text-[#F8FAFC] text-xs font-medium cursor-pointer transition-colors"
              >
                <Pause className="w-3.5 h-3.5 text-slate-500" />
                <span>Pause Workflow</span>
              </button>
            </div>
          </div>

          {/* Related Decisions Panel matching image_3.png */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Related Decisions
            </h2>

            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0]/60 dark:border-[#252D3D]/60 space-y-1">
                <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Scene-by-scene generation
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Approved visual roadmap for creative storyboard output.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0]/60 dark:border-[#252D3D]/60 space-y-1">
                <p className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Visual style: Realistic & Premium
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Brand palette with gold accents and high-contrast composition.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Step Modal */}
      {showAddStepModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-[#161B26] rounded-2xl border border-[#E2E8F0] dark:border-[#252D3D] shadow-2xl p-6 space-y-4 animate-in zoom-in-95">
            <div>
              <h3 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Add Workflow Step
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Define the next sequential stage for this workflow.
              </p>
            </div>

            <form onSubmit={handleAddStep} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Step Title
                </label>
                <input
                  type="text"
                  required
                  value={newStepTitle}
                  onChange={(e) => setNewStepTitle(e.target.value)}
                  placeholder="e.g., Sound design & Foley"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0] dark:border-[#252D3D] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-hidden focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newStepDesc}
                  onChange={(e) => setNewStepDesc(e.target.value)}
                  placeholder="Outline key objectives and deliverables..."
                  className="w-full px-3 py-2 text-xs rounded-xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0] dark:border-[#252D3D] text-[#0F172A] dark:text-[#F8FAFC] focus:outline-hidden focus:border-blue-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddStepModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-[#252D3D] text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A2234] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white text-xs font-semibold shadow-xs cursor-pointer active:scale-[0.98]"
                >
                  Add Step
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
