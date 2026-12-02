'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { PageTransition, AnimatedCard, ActionButton } from '@/components/MotionPrimitives';
import {
  Search,
  HelpCircle,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  MapPin,
  Clock,
  PlusCircle,
  Filter,
  UploadCloud,
  Camera,
  Check,
  RefreshCw,
  AlertTriangle,
  X,
  Lock,
  Unlock,
  Mail,
  User,
  Tag,
  Sparkles,
  Eye,
  Layers,
  Laptop,
  Wallet,
  Book,
  Key,
  Watch,
  Package,
} from 'lucide-react';

interface Reporter {
  id: string;
  name: string;
  collegeEmail: string;
  role: string;
  department: string | null;
}

interface LostAndFoundItem {
  id: string;
  type: 'LOST' | 'FOUND';
  title: string;
  description: string;
  category: string;
  location: string;
  imageUrl: string | null;
  securityQuestion: string | null;
  status: 'OPEN' | 'CLAIMED';
  authorId: string;
  author: Reporter;
  claimedById: string | null;
  claimedBy: Reporter | null;
  createdAt: string;
  updatedAt: string;
}

interface ItemCounts {
  total: number;
  lost: number;
  found: number;
  open: number;
  claimed: number;
}

const CATEGORIES = [
  'Electronics',
  'ID Card / Wallet',
  'Books & Notes',
  'Keys',
  'Accessories',
  'Stationery & Tools',
  'Other',
];

const LOCATIONS = [
  'Central Library 2nd Floor',
  'Main Academic Block - Ground Floor',
  'CS/IT Wing - 3rd Floor Labs',
  'Campus Canteen & Cafeteria',
  'Mechanical Workshop',
  'Hostel Block A / Corridor',
  'College Sports Complex',
  'Admin Block Reception',
];

export default function LostFoundPage() {
  const { currentUser } = useAuth();

  // Navigation tab state: 'ALL' | 'LOST' | 'FOUND'
  const [activeTab, setActiveTab] = useState<'ALL' | 'LOST' | 'FOUND'>('ALL');

  // Listings & State
  const [items, setItems] = useState<LostAndFoundItem[]>([]);
  const [counts, setCounts] = useState<ItemCounts>({
    total: 0,
    lost: 0,
    found: 0,
    open: 0,
    claimed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [hideClaimed, setHideClaimed] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Report Modal state
  const [showReportModal, setShowReportModal] = useState<boolean>(false);
  const [reportType, setReportType] = useState<'LOST' | 'FOUND'>('LOST');
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState(CATEGORIES[0]);
  const [formLocation, setFormLocation] = useState(LOCATIONS[0]);
  const [formCustomLocation, setFormCustomLocation] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formImageUrl, setFormImageUrl] = useState<string | null>(null);
  const [formSecurityQuestion, setFormSecurityQuestion] = useState('');
  const [formSecurityAnswer, setFormSecurityAnswer] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  // Claim & Verification Modal state (for FOUND items)
  const [claimModalItem, setClaimModalItem] = useState<LostAndFoundItem | null>(null);
  const [claimAnswer, setClaimAnswer] = useState('');
  const [verifyingClaim, setVerifyingClaim] = useState(false);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [verificationSuccess, setVerificationSuccess] = useState<{
    finderName: string;
    finderEmail: string;
    pickupLocation?: string;
  } | null>(null);

  // Contact Owner Modal state (for LOST items)
  const [contactModalItem, setContactModalItem] = useState<LostAndFoundItem | null>(null);

  // Lightbox / Image inspection modal
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch items from API
  const fetchItems = async () => {
    try {
      setRefreshing(true);
      const params = new URLSearchParams();
      if (activeTab !== 'ALL') params.append('type', activeTab);
      if (categoryFilter !== 'ALL') params.append('category', categoryFilter);
      if (hideClaimed) params.append('status', 'OPEN');
      if (searchQuery.trim()) params.append('search', searchQuery.trim());

      const res = await fetch(`/api/lost-found?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setItems(data.items || []);
        if (data.counts) setCounts(data.counts);
      }
    } catch (err) {
      console.error('Failed to fetch lost & found feed:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [activeTab, categoryFilter, hideClaimed, searchQuery]);

  // Upload image to /api/upload
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setFormImageUrl(data.url);
      } else {
        alert(data.error || 'Failed to upload photo.');
      }
    } catch (err) {
      alert('Error uploading file. Please try again.');
    } finally {
      setUploadingImage(false);
    }
  };

  // Submit Report Modal
  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportError(null);

    if (!formTitle.trim() || !formDescription.trim()) {
      setReportError('Please provide both a title and description.');
      return;
    }

    if (!currentUser) {
      setReportError('Please log in to publish a lost/found listing.');
      return;
    }

    if (reportType === 'FOUND' && (!formSecurityQuestion.trim() || !formSecurityAnswer.trim())) {
      setReportError('Anti-fraud security question & answer are required for Turned In items.');
      return;
    }

    const finalLocation = formCustomLocation.trim() || formLocation;

    try {
      setSubmittingReport(true);
      const res = await fetch('/api/lost-found', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: reportType,
          title: formTitle.trim(),
          description: formDescription.trim(),
          category: formCategory,
          location: finalLocation,
          imageUrl: formImageUrl,
          securityQuestion: reportType === 'FOUND' ? formSecurityQuestion.trim() : null,
          securityAnswer: reportType === 'FOUND' ? formSecurityAnswer.trim() : null,
          authorId: currentUser.id,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setShowReportModal(false);
        showToast(reportType === 'LOST' ? 'Missing item reported to campus feed!' : 'Found item logged with anti-fraud shield!');
        // Reset form
        setFormTitle('');
        setFormDescription('');
        setFormCustomLocation('');
        setFormImageUrl(null);
        setFormSecurityQuestion('');
        setFormSecurityAnswer('');
        await fetchItems();
      } else {
        setReportError(data.error || 'Failed to create listing.');
      }
    } catch (err) {
      setReportError('Network communication error.');
    } finally {
      setSubmittingReport(false);
    }
  };

  // Verify Claim for FOUND item
  const handleVerifyClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimModalItem || !currentUser) return;

    if (!claimAnswer.trim()) {
      setVerificationError('Please provide your answer to the security challenge.');
      return;
    }

    try {
      setVerifyingClaim(true);
      setVerificationError(null);

      const res = await fetch(`/api/lost-found/${claimModalItem.id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          answer: claimAnswer.trim(),
        }),
      });

      const data = await res.json();
      if (data.verified) {
        setVerificationSuccess({
          finderName: data.finderName,
          finderEmail: data.finderEmail,
          pickupLocation: data.pickupLocation,
        });
        await fetchItems();
      } else {
        setVerificationError(data.message || 'Incorrect answer. Verification failed.');
      }
    } catch (err) {
      setVerificationError('Network communication error during verification.');
    } finally {
      setVerifyingClaim(false);
    }
  };

  // Author closes their own listing
  const handleCloseListing = async (itemId: string) => {
    if (!confirm('Mark this item as Claimed and Closed?')) return;
    try {
      const res = await fetch(`/api/lost-found/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CLAIMED' }),
      });
      const data = await res.json();
      if (data.success) {
        await fetchItems();
      }
    } catch (err) {
      alert('Failed to update listing status.');
    }
  };

  // Category Icon helper
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Electronics':
        return Laptop;
      case 'ID Card / Wallet':
        return Wallet;
      case 'Books & Notes':
        return Book;
      case 'Keys':
        return Key;
      case 'Accessories':
        return Watch;
      default:
        return Package;
    }
  };

  return (
    <PageTransition className="space-y-6 pb-12">
      {/* 1. Header Banner & Live Stats in Navy & Orange */}
      <div className="bg-[var(--bg-card)] rounded-3xl p-6 sm:p-8 border border-[var(--border)] shadow-card relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-72 h-72 bg-[#FCA311]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FCA311]/15 border border-[#FCA311]/30 text-xs font-bold text-[#FCA311] mb-2">
              <Search className="w-3.5 h-3.5" />
              <span>Module 3: Campus Smart Lost &amp; Found</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              Lost &amp; Found Central Registry
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-2xl leading-relaxed">
              Report missing belongings or claim turned-in items securely with automated anti-fraud security question
              challenges.
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={fetchItems}
              disabled={refreshing}
              className="p-2.5 rounded-xl border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors"
              title="Refresh Listings"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#FCA311]' : ''}`} />
            </button>

            <ActionButton
              type="button"
              onClick={() => {
                setShowReportModal(true);
                setReportType('LOST');
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FCA311] hover:bg-[#E89400] text-[#14213D] font-extrabold text-xs sm:text-sm shadow-card transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              + Report Lost or Found Item
            </ActionButton>
          </div>
        </div>

        {/* Counter Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-[var(--border)]">
          <div className="bg-[var(--bg-secondary)] p-3 rounded-2xl border border-[var(--border)]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">Total Registry</span>
            <span className="text-lg font-black text-[var(--text-primary)]">{counts.total}</span>
          </div>
          <div className="bg-[var(--status-error-bg)] p-3 rounded-2xl border border-[var(--status-error)]/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--status-error)] block">Lost Items</span>
            <span className="text-lg font-black text-[var(--text-primary)]">{counts.lost}</span>
          </div>
          <div className="bg-[var(--status-success-bg)] p-3 rounded-2xl border border-[var(--status-success)]/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--status-success)] block">Found &amp; Turned In</span>
            <span className="text-lg font-black text-[var(--text-primary)]">{counts.found}</span>
          </div>
          <div className="bg-[#FCA311]/15 p-3 rounded-2xl border border-[#FCA311]/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#FCA311] block">Active Open Claims</span>
            <span className="text-lg font-black text-[var(--text-primary)]">{counts.open}</span>
          </div>
        </div>
      </div>

      {/* 2. Filter & Navigation Bar */}
      <div className="space-y-3">
        {/* Animated Segmented Top Tabs */}
        <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] overflow-x-auto max-w-full shadow-card">
          {[
            { id: 'ALL', label: 'All Items', icon: Layers, count: counts.total },
            { id: 'LOST', label: 'Lost Items', icon: HelpCircle, count: counts.lost },
            { id: 'FOUND', label: 'Found & Turned In', icon: ShieldCheck, count: counts.found },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as 'ALL' | 'LOST' | 'FOUND')}
                className={`relative px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors flex items-center gap-2 whitespace-nowrap z-10 ${
                  isActive
                    ? 'text-[#14213D]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="lostFoundTabPill"
                    className="absolute inset-0 bg-[#FCA311] rounded-xl shadow-sm -z-10"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                <TabIcon className="w-4 h-4" />
                <span>{tab.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    isActive
                      ? 'bg-[#14213D]/15 text-[#14213D]'
                      : 'bg-[var(--border)] text-[var(--text-muted)]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filter Controls Row */}
        <div className="bg-[var(--bg-card)] p-4 rounded-2xl border border-[var(--border)] shadow-card flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by item name, description, or campus location..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {/* Category Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500">Category:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs bg-white font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                <option value="ALL">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Hide Claimed Toggle */}
            <label className="flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors">
              <input
                type="checkbox"
                checked={hideClaimed}
                onChange={(e) => setHideClaimed(e.target.checked)}
                className="rounded text-amber-600 focus:ring-amber-500 w-3.5 h-3.5"
              />
              <span className="text-xs font-semibold text-slate-700 select-none">Hide Claimed Items</span>
            </label>
          </div>
        </div>
      </div>

      {/* 3. Items Grid */}
      {loading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
          <RefreshCw className="w-8 h-8 text-amber-600 animate-spin mx-auto mb-3" />
          <p className="text-sm font-bold text-slate-700">Loading lost and found listings...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800">No items matching current filters</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try switching tabs, clearing search filters, or reporting a newly found/lost item.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('ALL');
              setActiveTab('ALL');
              setHideClaimed(false);
            }}
            className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => {
            const isLost = item.type === 'LOST';
            const isClaimed = item.status === 'CLAIMED';
            const isAuthor = currentUser?.id === item.authorId;
            const CategoryIcon = getCategoryIcon(item.category);

            return (
              <AnimatedCard
                key={item.id}
                className={`bg-[var(--bg-card)] rounded-3xl border transition-all flex flex-col justify-between overflow-hidden group ${
                  isClaimed
                    ? 'border-[var(--border)] opacity-75'
                    : 'border-[var(--border)] shadow-card hover:border-[#FCA311]'
                }`}
              >
                <div>
                  {/* Photo or Category Placeholder Banner */}
                  <div className="relative h-44 bg-[var(--bg-secondary)] overflow-hidden">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        onClick={() => setPreviewImage({ url: item.imageUrl!, title: item.title })}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[var(--bg-card)] to-[var(--bg-secondary)] text-[var(--text-muted)]">
                        <CategoryIcon className="w-12 h-12 text-[var(--border)] mb-1" />
                        <span className="text-[11px] font-semibold uppercase tracking-wider">{item.category}</span>
                      </div>
                    )}

                    {/* Type Badge on Top Left */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span
                        className={`text-xs font-black px-2.5 py-1 rounded-xl shadow-md backdrop-blur-md flex items-center gap-1 ${
                          isLost
                            ? 'bg-[var(--status-error)] text-white'
                            : 'bg-[#FCA311] text-[#14213D]'
                        }`}
                      >
                        {isLost ? <HelpCircle className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                        {isLost ? 'LOST' : 'FOUND'}
                      </span>

                      {/* Claimed Badge on Top Right */}
                      {isClaimed && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-xl bg-[var(--border)] text-[var(--text-primary)] backdrop-blur-md">
                          Claimed / Resolved
                        </span>
                      )}
                    </div>

                    {/* Anti-Fraud Shield indicator on Found Items */}
                    {!isLost && item.securityQuestion && (
                      <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-black/75 backdrop-blur-md text-[#FCA311] text-[10px] font-bold flex items-center gap-1">
                        <Lock className="w-3 h-3 text-[#FCA311]" />
                        Anti-Fraud Challenge Active
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span className="font-semibold uppercase tracking-wider">{item.category}</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(item.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[var(--text-primary)] leading-snug line-clamp-1">{item.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">{item.description}</p>

                    <div className="pt-2 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                      <MapPin className="w-3.5 h-3.5 text-[#FCA311] shrink-0" />
                      <span className="truncate">{item.location}</span>
                    </div>

                    <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>
                        Posted by: <strong className="text-[var(--text-primary)]">{item.author.name}</strong>
                      </span>
                      {isAuthor && (
                        <span className="text-[#FCA311] font-bold bg-[#FCA311]/20 px-1.5 py-0.5 rounded">You</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="p-4 pt-0">
                  {/* Case 1: Claimed item */}
                  {isClaimed ? (
                    <div className="w-full py-2 px-3 rounded-xl bg-[var(--bg-secondary)] text-[var(--text-muted)] text-xs font-semibold text-center flex items-center justify-center gap-1.5 border border-[var(--border)]">
                      <CheckCircle2 className="w-4 h-4 text-[var(--status-success)]" />
                      Resolved &amp; Returned
                    </div>
                  ) : isAuthor ? (
                    /* Case 2: Author can close their own item */
                    <button
                      type="button"
                      onClick={() => handleCloseListing(item.id)}
                      className="w-full py-2 px-3 rounded-xl bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] text-xs font-bold transition-colors flex items-center justify-center gap-1.5 border border-[var(--border)]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#FCA311]" />
                      Mark as Resolved / Claimed
                    </button>
                  ) : !isLost ? (
                    /* Case 3: FOUND item -> Anti-Fraud Security Challenge */
                    <ActionButton
                      type="button"
                      onClick={() => {
                        setClaimModalItem(item);
                        setClaimAnswer('');
                        setVerificationError(null);
                        setVerificationSuccess(null);
                      }}
                      className="w-full py-2.5 px-3 rounded-xl bg-[#FCA311] hover:bg-[#E89400] text-[#14213D] text-xs font-extrabold shadow-card transition-all flex items-center justify-center gap-2"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Claim This Item (Verify Ownership)
                    </ActionButton>
                  ) : (
                    /* Case 4: LOST item -> Contact Owner */
                    <ActionButton
                      type="button"
                      onClick={() => setContactModalItem(item)}
                      className="w-full py-2.5 px-3 rounded-xl bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-xs font-extrabold shadow-card transition-all flex items-center justify-center gap-2"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#FCA311]" />
                      I Found This! Contact Owner
                    </ActionButton>
                  )}
                </div>
              </AnimatedCard>
            );
          })}
        </div>
      )}

      {/* 4. REPORT LOST OR FOUND MODAL */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[var(--bg-modal)] rounded-3xl max-w-lg w-full p-6 shadow-elevated border border-[var(--border)] max-h-[92vh] overflow-y-auto space-y-5 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
                    reportType === 'LOST' ? 'bg-[var(--status-error)] text-white' : 'bg-[#FCA311] text-[#14213D]'
                  }`}
                >
                  {reportType === 'LOST' ? <HelpCircle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="font-bold text-[var(--text-primary)] text-base">
                    {reportType === 'LOST' ? 'Report a Missing Item' : 'Turn In a Discovered Item'}
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">Publish immediately to campus feed</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Segmented Type Switcher */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)]">
              <button
                type="button"
                onClick={() => setReportType('LOST')}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  reportType === 'LOST'
                    ? 'bg-[var(--status-error)] text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                I Lost Something
              </button>
              <button
                type="button"
                onClick={() => setReportType('FOUND')}
                className={`py-2 text-xs font-bold rounded-xl transition-all ${
                  reportType === 'FOUND'
                    ? 'bg-[#FCA311] text-[#14213D] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                I Found Something
              </button>
            </div>

            {reportError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{reportError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitReport} className="space-y-4">
              {/* Title & Category */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Item Title *
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder={
                    reportType === 'LOST'
                      ? 'e.g. Dell 65W Laptop Charger (Black)'
                      : 'e.g. Titan Watch with Brown Leather Strap'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Category *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Campus Location *
                  </label>
                  <select
                    value={formLocation}
                    onChange={(e) => setFormLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  >
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Detailed Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Mention color, brand, condition, or stickers that help identify it..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-600"
                />
              </div>

              {/* Photo Upload with /api/upload */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Item Photo (Recommended)
                </label>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />

                {formImageUrl ? (
                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 group h-36">
                    <img src={formImageUrl} alt="Uploaded item" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1 rounded-lg bg-white text-slate-800 text-xs font-bold"
                      >
                        Change Photo
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormImageUrl(null)}
                        className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 hover:border-amber-400 rounded-2xl p-4 text-center cursor-pointer transition-colors bg-slate-50/50 hover:bg-amber-50/30"
                  >
                    <UploadCloud className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                    <p className="text-xs font-bold text-slate-700">Click to upload photo of the item</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">PNG, JPG up to 10MB</p>
                    {uploadingImage && (
                      <p className="text-xs font-semibold text-amber-600 mt-1 flex items-center justify-center gap-1.5">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Uploading image...
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* CONDITIONAL ANTI-FRAUD SECTION FOR FOUND ITEMS */}
              {reportType === 'FOUND' && (
                <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/80 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs">
                    <Lock className="w-4 h-4 text-emerald-700" />
                    Anti-Fraud Security Verification Gate
                  </div>
                  <p className="text-[11px] text-emerald-800 leading-relaxed">
                    Set a question only the legitimate owner can answer (e.g., wallet color inside, lockscreen
                    wallpaper, or engravings). Your contact details remain locked until answered correctly.
                  </p>

                  <div>
                    <label className="block text-[11px] font-bold text-emerald-950 mb-1">
                      Security Question *
                    </label>
                    <input
                      type="text"
                      required={reportType === 'FOUND'}
                      value={formSecurityQuestion}
                      onChange={(e) => setFormSecurityQuestion(e.target.value)}
                      placeholder="e.g. What sticker or engraved initials are on the back?"
                      className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-emerald-950 mb-1">
                      Secret Answer * (Stored case-insensitively)
                    </label>
                    <input
                      type="text"
                      required={reportType === 'FOUND'}
                      value={formSecurityAnswer}
                      onChange={(e) => setFormSecurityAnswer(e.target.value)}
                      placeholder="e.g. GitHub Octocat"
                      className="w-full px-3 py-2 rounded-xl border border-emerald-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>
                </div>
              )}

              {/* Form Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReport || uploadingImage}
                  className={`px-5 py-2 rounded-xl text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50 ${
                    reportType === 'LOST'
                      ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-100'
                      : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100'
                  }`}
                >
                  {submittingReport ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Publishing...
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" /> Publish Listing
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. CLAIM VERIFICATION CHALLENGE MODAL (For FOUND items) */}
      {claimModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Ownership Verification Challenge</h3>
                  <p className="text-[11px] text-slate-500 truncate max-w-[240px]">{claimModalItem.title}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setClaimModalItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* If Verified Successfully: Show Celebratory Box */}
            {verificationSuccess ? (
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-3 animate-in zoom-in-95">
                <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-sm">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                  Ownership Authenticated!
                </div>
                <p className="text-xs text-emerald-700 leading-relaxed">
                  Congratulations! Your answer matched the security challenge. You can now coordinate pickup directly
                  with the finder.
                </p>

                <div className="p-3 bg-white rounded-xl border border-emerald-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Finder Name:</span>
                    <strong className="text-slate-900">{verificationSuccess.finderName}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Institutional Email:</span>
                    <strong className="text-indigo-600 font-mono">{verificationSuccess.finderEmail}</strong>
                  </div>
                  {verificationSuccess.pickupLocation && (
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Pickup Location:</span>
                      <strong className="text-slate-800">{verificationSuccess.pickupLocation}</strong>
                    </div>
                  )}
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <a
                    href={`mailto:${verificationSuccess.finderEmail}?subject=Claiming%20Found%20Item:%20${encodeURIComponent(
                      claimModalItem.title
                    )}`}
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs text-center flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Mail className="w-3.5 h-3.5" /> Email Finder Now
                  </a>
                  <button
                    type="button"
                    onClick={() => setClaimModalItem(null)}
                    className="py-2 px-3 rounded-xl border border-emerald-300 text-emerald-800 text-xs font-bold hover:bg-emerald-100/50"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              /* Challenge Form */
              <form onSubmit={handleVerifyClaim} className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900 space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-700" /> Security Question from Finder:
                  </p>
                  <p className="font-semibold text-slate-800 pl-5 text-sm">
                    "{claimModalItem.securityQuestion || 'What specific identifying mark does this item have?'}"
                  </p>
                </div>

                {verificationError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                    <span>{verificationError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Your Secret Answer *
                  </label>
                  <input
                    type="text"
                    required
                    value={claimAnswer}
                    onChange={(e) => setClaimAnswer(e.target.value)}
                    placeholder="Enter identifying detail accurately..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Verification is case-insensitive.</p>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setClaimModalItem(null)}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={verifyingClaim}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-100 transition-all flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {verifyingClaim ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Verifying Answer...
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3.5 h-3.5" /> Submit & Unlock Finder Info
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 6. CONTACT OWNER MODAL (For LOST items) */}
      {contactModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Direct Contact Info</h3>
                  <p className="text-[11px] text-slate-500">Reach the owner to return their item</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setContactModalItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Missing Item:</span>
                <strong className="text-slate-900">{contactModalItem.title}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Owner Name:</span>
                <strong className="text-slate-900">{contactModalItem.author.name}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Department:</span>
                <strong className="text-slate-700">{contactModalItem.author.department || 'Student'}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Institutional Email:</span>
                <strong className="text-indigo-600 font-mono">{contactModalItem.author.collegeEmail}</strong>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <a
                href={`mailto:${contactModalItem.author.collegeEmail}?subject=Found%20your%20item:%20${encodeURIComponent(
                  contactModalItem.title
                )}`}
                className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs text-center flex items-center justify-center gap-1.5 shadow-md shadow-indigo-100"
              >
                <Mail className="w-3.5 h-3.5" /> Email Owner Directly
              </a>
              <button
                type="button"
                onClick={() => setContactModalItem(null)}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. LIGHTBOX / PHOTO PREVIEW MODAL */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-3xl max-h-[90vh] bg-slate-900 rounded-3xl overflow-hidden p-2 shadow-2xl border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-3 border-b border-white/10 text-white">
              <span className="font-bold text-xs sm:text-sm">{previewImage.title}</span>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2 flex items-center justify-center">
              <img
                src={previewImage.url}
                alt={previewImage.title}
                className="max-h-[75vh] w-auto object-contain rounded-xl"
              />
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[var(--bg-modal)] text-[var(--text-primary)] px-4 py-3 rounded-2xl shadow-elevated border border-[var(--border)] flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-[#FCA311] shrink-0" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="ml-2 p-0.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </PageTransition>
  );
}
