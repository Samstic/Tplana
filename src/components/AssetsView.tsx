import React, { useState } from 'react';
import {
  FolderArchive,
  Upload,
  Plus,
  Search,
  Image as ImageIcon,
  FileText,
  Video,
  File,
  Download,
  Trash2,
  ExternalLink,
  Check,
} from 'lucide-react';
import { Project, ProjectAsset } from '../types';

interface AssetsViewProps {
  projects: Project[];
}

export const AssetsView: React.FC<AssetsViewProps> = ({ projects }) => {
  const [activeTab, setActiveTab] = useState<'all' | 'image' | 'document' | 'video' | 'other'>('all');
  const [search, setSearch] = useState('');
  const [assets, setAssets] = useState<ProjectAsset[]>([
    {
      id: 'asset-1',
      name: 'tiger-nut-bottle-render.png',
      type: 'image',
      size: '3.4 MB',
      created_at: '2026-03-10',
    },
    {
      id: 'asset-2',
      name: 'tplana-master-brandbook.pdf',
      type: 'document',
      size: '8.2 MB',
      created_at: '2026-03-08',
    },
    {
      id: 'asset-3',
      name: 'ad-scene-01-storyboard.png',
      type: 'image',
      size: '2.1 MB',
      created_at: '2026-03-05',
    },
    {
      id: 'asset-4',
      name: 'campaign-teaser-cut.mp4',
      type: 'video',
      size: '24.6 MB',
      created_at: '2026-03-04',
    },
    {
      id: 'asset-5',
      name: 'creative-copy-brief.docx',
      type: 'document',
      size: '450 KB',
      created_at: '2026-03-02',
    },
    {
      id: 'asset-6',
      name: 'brand-color-tokens.json',
      type: 'other',
      size: '14 KB',
      created_at: '2026-03-01',
    },
  ]);

  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAssets: ProjectAsset[] = Array.from(files).map((f: File) => {
      let assetType: ProjectAsset['type'] = 'other';
      if (f.type.startsWith('image/')) assetType = 'image';
      else if (f.type.startsWith('video/')) assetType = 'video';
      else if (f.type.includes('pdf') || f.type.includes('doc')) assetType = 'document';

      const sizeStr =
        f.size > 1024 * 1024
          ? `${(f.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.round(f.size / 1024)} KB`;

      return {
        id: `upload-${Date.now()}-${Math.random()}`,
        name: f.name,
        type: assetType,
        size: sizeStr,
        created_at: new Date().toISOString().split('T')[0],
      };
    });

    setAssets((prev) => [...newAssets, ...prev]);
    e.target.value = '';
  };

  const handleDelete = (id: string) => {
    setAssets((prev) => prev.filter((a) => a.id !== id));
  };

  const filteredAssets = assets.filter((asset) => {
    const matchesTab = activeTab === 'all' || asset.type === activeTab;
    const matchesSearch =
      search === '' || asset.name.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const getTypeIcon = (type: ProjectAsset['type']) => {
    switch (type) {
      case 'image':
        return <ImageIcon className="w-5 h-5 text-blue-500" />;
      case 'video':
        return <Video className="w-5 h-5 text-purple-500" />;
      case 'document':
        return <FileText className="w-5 h-5 text-indigo-500" />;
      default:
        return <File className="w-5 h-5 text-slate-500" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8 animate-in fade-in duration-200 select-none">
      {/* 1. Header matching image_3.png */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight">
            Assets
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage your files, images and generated content.
          </p>
        </div>

        {/* Upload Button */}
        <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:opacity-95 text-white text-xs font-semibold shadow-xs cursor-pointer active:scale-[0.98] transition-all shrink-0">
          <Upload className="w-3.5 h-3.5" />
          <span>+ Upload</span>
          <input
            type="file"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </label>
      </div>

      {/* 2. Filter Tabs & Search Bar matching image_3.png */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'image', label: 'Images' },
              { id: 'document', label: 'Documents' },
              { id: 'video', label: 'Videos' },
              { id: 'other', label: 'Others' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] text-slate-600 dark:text-slate-400 hover:bg-[#F8FAFC] dark:hover:bg-[#1A2234]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search assets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8.5 pr-3 py-1.5 text-xs bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] rounded-xl text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500"
          />
        </div>
      </div>

      {/* 3. Assets Grid matching image_3.png */}
      {filteredAssets.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] space-y-3">
          <FolderArchive className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            No assets found
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Upload images, storyboard sketches, or project references to store them in your workspace.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="p-4 rounded-2xl bg-white dark:bg-[#161B26] border border-[#E2E8F0] dark:border-[#252D3D] shadow-xs hover:border-blue-500/40 transition-all flex flex-col justify-between group"
            >
              <div className="space-y-3">
                {/* Visual Thumbnail Preview Box */}
                <div className="w-full h-32 rounded-xl bg-[#F8FAFC] dark:bg-[#1A2234] border border-[#E2E8F0]/80 dark:border-[#252D3D] flex items-center justify-center overflow-hidden relative">
                  {getTypeIcon(asset.type)}
                </div>

                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {asset.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {asset.size} • <span className="capitalize">{asset.type}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                <span>{asset.created_at}</span>
                <button
                  onClick={() => handleDelete(asset.id)}
                  className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                  title="Delete asset"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
