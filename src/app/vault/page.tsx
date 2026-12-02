'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { PageTransition } from '@/components/MotionPrimitives';
import {
  BookOpen,
  Download,
  FileText,
  PlusCircle,
  Search,
  Filter,
  Check,
  X,
  ExternalLink,
  Sparkles,
  Loader2,
  Calendar,
  Building2,
  UploadCloud,
  CheckCircle2,
  FileCheck,
  Flame,
  RefreshCw,
} from 'lucide-react';

interface Author {
  id: string;
  name: string;
  collegeEmail: string;
  role: string;
  department: string | null;
  year: number | null;
}

interface ResourceItem {
  id: string;
  title: string;
  subject: string;
  branch: string;
  semester: number;
  resourceType: 'PYQ' | 'NOTES' | 'LAB_MANUAL' | 'CHEATSHEET';
  fileUrl: string;
  downloads: number;
  createdAt: string;
  author: Author;
}

const TYPE_CONFIG = {
  PYQ: {
    label: 'Previous Year Exam (PYQ)',
    badge: 'bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/30 font-bold',
    color: 'text-[#FCA311]',
  },
  NOTES: {
    label: 'Lecture Notes & Revision',
    badge: 'bg-[#14213D]/10 dark:bg-[#14213D]/40 text-[#14213D] dark:text-[#FCA311] border-[#14213D]/20 font-bold',
    color: 'text-[#14213D] dark:text-[#FCA311]',
  },
  LAB_MANUAL: {
    label: 'Practical Lab Manual',
    badge: 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/30 font-bold',
    color: 'text-emerald-500',
  },
  CHEATSHEET: {
    label: 'Formula Cheatsheet',
    badge: 'bg-rose-500/10 text-rose-800 dark:text-rose-300 border-rose-500/30 font-bold',
    color: 'text-rose-500',
  },
};

const BRANCHES = [
  'All Branches',
  'Computer Science',
  'Information Technology',
  'Mechanical Engineering',
  'Electronics & Communication',
  'Civil Engineering',
  'Electrical Engineering',
];

const SEMESTERS = ['All', 'Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'];

export default function VaultPage() {
  const { currentUser } = useAuth();

  // Filter State
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedBranch, setSelectedBranch] = useState('All Branches');
  const [selectedSemester, setSelectedSemester] = useState('All');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'downloads' | 'newest'>('downloads');

  // Upload Modal State
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadSubject, setUploadSubject] = useState('');
  const [uploadBranch, setUploadBranch] = useState('Computer Science');
  const [uploadSemester, setUploadSemester] = useState(3);
  const [uploadType, setUploadType] = useState<'PYQ' | 'NOTES' | 'LAB_MANUAL' | 'CHEATSHEET'>('PYQ');
  const [urlMode, setUrlMode] = useState<'FILE' | 'LINK'>('FILE');
  const [externalUrl, setExternalUrl] = useState('');
  const [fileToUpload, setFileToUpload] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch Resources
  const fetchResources = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedBranch !== 'All Branches') params.set('branch', selectedBranch);
      if (selectedSemester !== 'All') {
        const semNum = selectedSemester.replace('Sem ', '');
        params.set('semester', semNum);
      }
      if (selectedType !== 'ALL') params.set('resourceType', selectedType);
      if (search.trim()) params.set('search', search.trim());
      params.set('sort', sortBy);

      const res = await fetch(`/api/vault?${params.toString()}`);
      const data = await res.json();
      if (data.resources) {
        setResources(data.resources);
      }
    } catch (err) {
      console.error('Failed to load study resources:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedBranch, selectedSemester, selectedType, search, sortBy]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  // Handle Download / View
  const handleOpenResource = async (resource: ResourceItem) => {
    // Optimistic download count increment
    setResources((prev) =>
      prev.map((item) => (item.id === resource.id ? { ...item, downloads: item.downloads + 1 } : item))
    );

    try {
      fetch(`/api/vault/${resource.id}/download`, { method: 'PATCH' });
    } catch (err) {
      console.error('Error logging download:', err);
    }

    // Open file or link
    window.open(resource.fileUrl, '_blank', 'noopener,noreferrer');
  };

  // Submit New Resource
  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert('Please select a demo user in the top bar to upload resources.');
      return;
    }

    try {
      setUploading(true);
      let finalFileUrl = externalUrl.trim();

      if (urlMode === 'FILE') {
        if (!fileToUpload) {
          alert('Please select a file to upload.');
          setUploading(false);
          return;
        }

        const formData = new FormData();
        formData.append('file', fileToUpload);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (!uploadData.url) {
          throw new Error('File upload failed');
        }
        finalFileUrl = uploadData.url;
      } else {
        if (!finalFileUrl) {
          alert('Please enter a valid Google Drive, Dropbox, or repository link.');
          setUploading(false);
          return;
        }
      }

      const res = await fetch('/api/vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: uploadTitle.trim(),
          subject: uploadSubject.trim(),
          branch: uploadBranch,
          semester: uploadSemester,
          resourceType: uploadType,
          fileUrl: finalFileUrl,
          authorId: currentUser.id,
        }),
      });

      const data = await res.json();
      if (data.resource) {
        setShowUploadModal(false);
        setUploadTitle('');
        setUploadSubject('');
        setExternalUrl('');
        setFileToUpload(null);
        fetchResources();
        showToast('Resource successfully published to Vault!');
      } else if (data.error) {
        alert(data.error);
      }
    } catch (err) {
      console.error('Failed to create study resource:', err);
      alert('Failed to publish resource.');
    } finally {
      setUploading(false);
    }
  };

  const totalDownloads = resources.reduce((acc, curr) => acc + curr.downloads, 0);

  return (
    <PageTransition className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[var(--bg-card)] border border-[var(--border)] p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border border-[#FCA311]/30 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#FCA311]" /> Study Vault & PYQ Repository
              </span>
              <span className="text-[var(--text-muted)] text-xs font-semibold">• Verified Academic Materials</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              Curated PYQ & Course Resource Vault
            </h1>
            <p className="text-[var(--text-secondary)] text-sm mt-1 max-w-2xl leading-relaxed">
              Access previous years question papers (PYQs), professor-approved lecture notes, lab manuals, and formula cheatsheets indexed by semester and branch.
            </p>

            <div className="flex items-center gap-4 mt-4 text-xs text-[var(--text-muted)]">
              <div className="flex items-center gap-1.5">
                <FileCheck className="w-4 h-4 text-[#FCA311]" />
                <span className="font-semibold text-[var(--text-primary)]">{resources.length} Available Resources</span>
              </div>
              <div>•</div>
              <div className="flex items-center gap-1.5">
                <Download className="w-4 h-4 text-emerald-500" />
                <span className="font-semibold text-[var(--text-primary)]">{totalDownloads} Total Student Downloads</span>
              </div>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-sm font-bold transition shadow-sm shrink-0"
            >
              <PlusCircle className="w-4 h-4" /> Upload Study Resource
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="space-y-4">
        {/* Resource Type Tabs with Animated Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            <button
              onClick={() => setSelectedType('ALL')}
              className={`relative px-4 py-2 rounded-xl text-xs font-bold transition ${
                selectedType === 'ALL'
                  ? 'text-[#14213D]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              {selectedType === 'ALL' && (
                <motion.div
                  layoutId="vaultTypePill"
                  className="absolute inset-0 bg-[#FCA311] rounded-xl shadow-sm -z-0"
                  transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                />
              )}
              <span className="relative z-10">All Types</span>
            </button>

            {(Object.keys(TYPE_CONFIG) as (keyof typeof TYPE_CONFIG)[]).map((typeKey) => {
              const cfg = TYPE_CONFIG[typeKey];
              const isSelected = selectedType === typeKey;

              return (
                <button
                  key={typeKey}
                  onClick={() => setSelectedType(typeKey)}
                  className={`relative px-4 py-2 rounded-xl text-xs font-bold transition ${
                    isSelected
                      ? 'text-[#14213D]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="vaultTypePill"
                      className="absolute inset-0 bg-[#FCA311] rounded-xl shadow-sm -z-0"
                      transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                    />
                  )}
                  <span className="relative z-10">{cfg.label}</span>
                </button>
              );
            })}
          </div>

          {/* Sort By Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSortBy(sortBy === 'downloads' ? 'newest' : 'downloads')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition ${
                sortBy === 'downloads'
                  ? 'bg-[#FCA311]/20 border-[#FCA311]/40 text-[#14213D] dark:text-[#FCA311]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--border)]'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-[#FCA311]" />
              {sortBy === 'downloads' ? 'Most Downloaded' : 'Newest Uploads'}
            </button>
          </div>
        </div>

        {/* Secondary Filters: Branch, Search, Semesters */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-4 space-y-3 shadow-sm">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 sm:max-w-md">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search by subject or title (e.g. Operating Systems, DBMS, Java)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311]"
              />
            </div>

            {/* Branch Dropdown */}
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
              <select
                value={selectedBranch}
                onChange={(e) => setSelectedBranch(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[#FCA311]"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b} className="bg-[var(--bg-card)] text-[var(--text-primary)]">
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Semester Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pt-1 scrollbar-none">
            <span className="text-[var(--text-muted)] text-xs font-bold mr-1 shrink-0">Semester:</span>
            {SEMESTERS.map((sem) => {
              const isSelected = selectedSemester === sem;
              return (
                <button
                  key={sem}
                  onClick={() => setSelectedSemester(sem)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition shrink-0 ${
                    isSelected
                      ? 'bg-[#FCA311] text-[#14213D] shadow-sm font-bold'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--border)]'
                  }`}
                >
                  {sem}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Resources Card Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3 bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl">
          <Loader2 className="w-8 h-8 text-[#FCA311] animate-spin mx-auto" />
          <p className="text-[var(--text-muted)] text-sm">Loading study resources & PYQs...</p>
        </div>
      ) : resources.length === 0 ? (
        <div className="py-20 text-center space-y-3 bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl">
          <BookOpen className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
          <p className="text-[var(--text-primary)] font-bold">No study resources found</p>
          <p className="text-[var(--text-muted)] text-xs max-w-sm mx-auto">
            Try adjusting your search filters or be the first to upload lecture notes or PYQs for this semester!
          </p>
          {(selectedBranch !== 'All Branches' ||
            selectedSemester !== 'All' ||
            selectedType !== 'ALL' ||
            search.trim() !== '') && (
            <button
              type="button"
              onClick={() => {
                setSelectedBranch('All Branches');
                setSelectedSemester('All');
                setSelectedType('ALL');
                setSearch('');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-primary)] text-xs font-semibold border border-[var(--border)] transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((item) => {
            const typeConfig = TYPE_CONFIG[item.resourceType] || TYPE_CONFIG.PYQ;

            return (
              <div
                key={item.id}
                className="bg-[var(--bg-card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-3xl p-5 sm:p-6 transition shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Top Badge: Type & Semester */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${typeConfig.badge}`}
                    >
                      {item.resourceType}
                    </span>

                    <span className="text-xs text-[var(--text-muted)] font-bold bg-[var(--bg-elevated)] px-2.5 py-0.5 rounded-lg border border-[var(--border)]">
                      Sem {item.semester}
                    </span>
                  </div>

                  {/* Title and Subject */}
                  <div>
                    <h3 className="text-base font-bold text-[var(--text-primary)] tracking-tight leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="text-xs font-bold text-[#FCA311] mt-1">
                      Subject: {item.subject}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Branch: {item.branch}
                    </p>
                  </div>

                  {/* Uploader & Downloads Meta */}
                  <div className="pt-2 text-xs text-[var(--text-muted)] flex items-center justify-between border-t border-[var(--border)]">
                    <div>
                      <span>Uploaded by </span>
                      <Link
                        href={`/network/profile/${item.author.id}`}
                        className="text-[var(--text-primary)] font-semibold hover:text-[#FCA311] transition"
                      >
                        {item.author.name}
                      </Link>
                    </div>

                    <div className="flex items-center gap-1 text-[var(--text-primary)] font-bold">
                      <Download className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{item.downloads}</span>
                    </div>
                  </div>
                </div>

                {/* Download / View Button */}
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => handleOpenResource(item)}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-[#14213D] dark:bg-[#1B2D4D] text-white hover:bg-[#1B2D4D] border border-[var(--border)] text-xs font-bold transition shadow-sm"
                  >
                    <Download className="w-4 h-4 text-[#FCA311]" /> Download / View File
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-[#0B1220]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--bg-modal)] border border-[var(--border)] rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative text-[var(--text-primary)]">
            <button
              onClick={() => setShowUploadModal(false)}
              className="absolute top-5 right-5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#14213D] text-[#FCA311] flex items-center justify-center font-bold text-sm border border-[#FCA311]/30">
                <UploadCloud className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">Upload Study Resource</h3>
                <p className="text-xs text-[var(--text-muted)]">Share revision material, PYQs, or manuals with campus peers</p>
              </div>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3.5 pt-2">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  Resource Title
                </label>
                <input
                  type="text"
                  required
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder="e.g. Operating Systems End-Sem Question Papers (2022-2025)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    required
                    value={uploadSubject}
                    onChange={(e) => setUploadSubject(e.target.value)}
                    placeholder="e.g. DBMS, DSA, AI/ML"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                    Resource Type
                  </label>
                  <select
                    value={uploadType}
                    onChange={(e) => setUploadType(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[#FCA311]"
                  >
                    <option value="PYQ" className="bg-[var(--bg-card)]">PYQ (Past Exams)</option>
                    <option value="NOTES" className="bg-[var(--bg-card)]">Handwritten Notes</option>
                    <option value="LAB_MANUAL" className="bg-[var(--bg-card)]">Lab Manual</option>
                    <option value="CHEATSHEET" className="bg-[var(--bg-card)]">Formula Cheatsheet</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                    Branch / Department
                  </label>
                  <select
                    value={uploadBranch}
                    onChange={(e) => setUploadBranch(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[#FCA311]"
                  >
                    <option value="Computer Science" className="bg-[var(--bg-card)]">Computer Science</option>
                    <option value="Information Technology" className="bg-[var(--bg-card)]">Information Technology</option>
                    <option value="Mechanical Engineering" className="bg-[var(--bg-card)]">Mechanical Engineering</option>
                    <option value="Electronics & Communication" className="bg-[var(--bg-card)]">Electronics & Communication</option>
                    <option value="Civil Engineering" className="bg-[var(--bg-card)]">Civil Engineering</option>
                    <option value="Electrical Engineering" className="bg-[var(--bg-card)]">Electrical Engineering</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                    Semester
                  </label>
                  <select
                    value={uploadSemester}
                    onChange={(e) => setUploadSemester(parseInt(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[#FCA311]"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s} className="bg-[var(--bg-card)]">
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* URL or Upload Mode Toggle */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setUrlMode('FILE')}
                    className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold border transition ${
                      urlMode === 'FILE'
                        ? 'bg-[#FCA311]/20 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/40'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border-[var(--border)]'
                    }`}
                  >
                    Upload Document / PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrlMode('LINK')}
                    className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold border transition ${
                      urlMode === 'LINK'
                        ? 'bg-[#FCA311]/20 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/40'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border-[var(--border)]'
                    }`}
                  >
                    External Drive / Cloud Link
                  </button>
                </div>

                {urlMode === 'FILE' ? (
                  <div>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                      onChange={(e) => setFileToUpload(e.target.files?.[0] || null)}
                      className="w-full text-xs text-[var(--text-secondary)] file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#14213D] file:text-[#FCA311] hover:file:opacity-90"
                    />
                  </div>
                ) : (
                  <div>
                    <input
                      type="url"
                      value={externalUrl}
                      onChange={(e) => setExternalUrl(e.target.value)}
                      placeholder="https://drive.google.com/file/d/... or Notion / GitHub link"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311]"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-secondary)] text-xs font-semibold transition border border-[var(--border)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !uploadTitle.trim() || !uploadSubject.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-xs font-bold transition shadow-sm disabled:opacity-50"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Uploading...
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" /> Publish to Vault
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-card)] border border-[#FCA311]/50 text-[var(--text-primary)] text-xs sm:text-sm font-semibold shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </PageTransition>
  );
}
