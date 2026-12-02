'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { PageTransition } from '@/components/MotionPrimitives';
import {
  Users,
  Share2,
  Sparkles,
  MessageSquare,
  ThumbsUp,
  Image as ImageIcon,
  Send,
  UserPlus,
  Check,
  X,
  Clock,
  Search,
  GraduationCap,
  Lock,
  ArrowRight,
  Loader2,
  CheckCircle2,
  Lightbulb,
  Award,
  BookOpen,
  Code2,
  HelpCircle,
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

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    name: string;
    role: string;
    department: string | null;
  };
}

interface Post {
  id: string;
  title: string;
  content: string;
  tag: 'NOTES' | 'PROJECT' | 'ACHIEVEMENT' | 'IDEA' | 'DOUBT';
  imageUrl: string | null;
  upvotes: number;
  hasUpvoted: boolean;
  commentCount: number;
  comments: Comment[];
  createdAt: string;
  author: Author;
}

interface DiscoverUser {
  id: string;
  name: string;
  role: string;
  department: string | null;
  year: number | null;
  skills: string | null;
  lookingForTeam: boolean;
  connectionStatus: 'NONE' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'ACCEPTED';
  requestId: string | null;
}

interface IncomingRequest {
  id: string;
  sender: {
    id: string;
    name: string;
    collegeEmail: string;
    role: string;
    department: string | null;
    year: number | null;
    skills: string | null;
  };
}

const TAG_CONFIG = {
  ACHIEVEMENT: {
    label: '#Achievement',
    icon: Award,
    bg: 'bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/30',
    badge: 'bg-[#FCA311] text-[#14213D] font-bold',
  },
  PROJECT: {
    label: '#Project',
    icon: Code2,
    bg: 'bg-[#14213D]/10 dark:bg-[#14213D]/40 text-[#14213D] dark:text-[#FCA311] border-[#14213D]/20 dark:border-[#FCA311]/30',
    badge: 'bg-[#14213D] text-white dark:bg-[#1B2D4D] dark:text-[#FCA311]',
  },
  IDEA: {
    label: '#Idea',
    icon: Lightbulb,
    bg: 'bg-[#FCA311]/20 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/40',
    badge: 'bg-[#FCA311]/30 text-[#14213D] dark:text-[#FCA311]',
  },
  NOTES: {
    label: '#Notes',
    icon: BookOpen,
    bg: 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
    badge: 'bg-emerald-500/20 text-emerald-800 dark:text-emerald-200',
  },
  DOUBT: {
    label: '#Doubt',
    icon: HelpCircle,
    bg: 'bg-rose-500/10 text-rose-800 dark:text-rose-300 border-rose-500/30',
    badge: 'bg-rose-500/20 text-rose-800 dark:text-rose-200',
  },
};

export default function AcademicNetworkPage() {
  const { currentUser } = useAuth();

  // State: Posts & Feed
  const [posts, setPosts] = useState<Post[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [selectedTag, setSelectedTag] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'top'>('newest');

  // State: Post Composer
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTag, setNewTag] = useState<'NOTES' | 'PROJECT' | 'ACHIEVEMENT' | 'IDEA' | 'DOUBT'>('ACHIEVEMENT');
  const [newImage, setNewImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submittingPost, setSubmittingPost] = useState(false);

  // State: Comments drawer per post
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});
  const [submittingComment, setSubmittingComment] = useState(false);

  // State: Connections & Discovery
  const [incomingRequests, setIncomingRequests] = useState<IncomingRequest[]>([]);
  const [discoverUsers, setDiscoverUsers] = useState<DiscoverUser[]>([]);
  const [connectingUserId, setConnectingUserId] = useState<string | null>(null);
  const [processingRequestId, setProcessingRequestId] = useState<string | null>(null);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch Posts
  const fetchPosts = useCallback(async () => {
    try {
      setLoadingPosts(true);
      const params = new URLSearchParams();
      if (currentUser?.id) params.set('userId', currentUser.id);
      if (selectedTag !== 'ALL') params.set('tag', selectedTag);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      if (sortBy === 'top') params.set('sort', 'top');

      const res = await fetch(`/api/network/posts?${params.toString()}`);
      const data = await res.json();
      if (data.posts) {
        setPosts(data.posts);
      }
    } catch (err) {
      console.error('Failed to load posts:', err);
    } finally {
      setLoadingPosts(false);
    }
  }, [currentUser?.id, selectedTag, searchQuery, sortBy]);

  // Fetch Connections & Discover Users
  const fetchConnections = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      const res = await fetch(`/api/network/connections?userId=${currentUser.id}`);
      const data = await res.json();
      if (data.incomingRequests) setIncomingRequests(data.incomingRequests);
      if (data.discoverUsers) setDiscoverUsers(data.discoverUsers);
    } catch (err) {
      console.error('Failed to load connections:', err);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  // Handle Image Selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeSelectedImage = () => {
    setNewImage(null);
    setImagePreview(null);
  };

  // Create Post
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!newTitle.trim() || !newContent.trim()) {
      alert('Please provide both a title and content for your post.');
      return;
    }

    try {
      setSubmittingPost(true);
      let uploadedImageUrl: string | null = null;

      if (newImage) {
        const formData = new FormData();
        formData.append('file', newImage);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (uploadData.url) {
          uploadedImageUrl = uploadData.url;
        }
      }

      const res = await fetch('/api/network/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: currentUser.id,
          title: newTitle.trim(),
          content: newContent.trim(),
          tag: newTag,
          imageUrl: uploadedImageUrl,
        }),
      });

      const data = await res.json();
      if (data.post) {
        setPosts((prev) => [data.post, ...prev]);
        setNewTitle('');
        setNewContent('');
        removeSelectedImage();
        showToast('Academic post published!');
      }
    } catch (err) {
      console.error('Failed to create post:', err);
      alert('Failed to publish post. Please try again.');
    } finally {
      setSubmittingPost(false);
    }
  };

  // Upvote Post
  const handleToggleUpvote = async (postId: string) => {
    if (!currentUser) {
      alert('Please select a demo user in the top bar to upvote.');
      return;
    }

    // Optimistic UI update
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id === postId) {
          const nextHasUpvoted = !post.hasUpvoted;
          return {
            ...post,
            hasUpvoted: nextHasUpvoted,
            upvotes: nextHasUpvoted ? post.upvotes + 1 : Math.max(0, post.upvotes - 1),
          };
        }
        return post;
      })
    );

    try {
      const res = await fetch(`/api/network/posts/${postId}/upvote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      const data = await res.json();
      if (typeof data.upvotes === 'number') {
        setPosts((prev) =>
          prev.map((p) => (p.id === postId ? { ...p, upvotes: data.upvotes, hasUpvoted: data.upvoted } : p))
        );
      }
    } catch (err) {
      console.error('Failed to upvote:', err);
      fetchPosts();
    }
  };

  // Add Comment
  const handleAddComment = async (postId: string) => {
    if (!currentUser) return;
    const content = commentInputs[postId]?.trim();
    if (!content) return;

    try {
      setSubmittingComment(true);
      const res = await fetch(`/api/network/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: currentUser.id,
          content,
        }),
      });

      const data = await res.json();
      if (data.comment) {
        setPosts((prev) =>
          prev.map((post) => {
            if (post.id === postId) {
              return {
                ...post,
                comments: [...(post.comments || []), data.comment],
                commentCount: post.commentCount + 1,
              };
            }
            return post;
          })
        );
        setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
      }
    } catch (err) {
      console.error('Failed to add comment:', err);
    } finally {
      setSubmittingComment(false);
    }
  };

  // Send Friend Request
  const handleSendRequest = async (receiverId: string) => {
    if (!currentUser) return;
    try {
      setConnectingUserId(receiverId);
      const res = await fetch('/api/network/connections/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          receiverId,
        }),
      });
      const data = await res.json();
      if (data.request) {
        setDiscoverUsers((prev) =>
          prev.map((u) =>
            u.id === receiverId
              ? {
                  ...u,
                  connectionStatus: data.request.status === 'ACCEPTED' ? 'ACCEPTED' : 'PENDING_SENT',
                  requestId: data.request.id,
                }
              : u
          )
        );
        showToast('Connection request sent!');
      }
    } catch (err) {
      console.error('Failed to send connection request:', err);
    } finally {
      setConnectingUserId(null);
    }
  };

  // Accept or Decline Friend Request
  const handleRespondRequest = async (requestId: string, status: 'ACCEPTED' | 'REJECTED') => {
    try {
      setProcessingRequestId(requestId);
      const res = await fetch(`/api/network/connections/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.request) {
        setIncomingRequests((prev) => prev.filter((r) => r.id !== requestId));
        fetchConnections();
        showToast(status === 'ACCEPTED' ? 'Connection request accepted!' : 'Request declined');
      }
    } catch (err) {
      console.error('Failed to update request:', err);
    } finally {
      setProcessingRequestId(null);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <PageTransition className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[var(--bg-card)] border border-[var(--border)] p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border border-[#FCA311]/30 flex items-center gap-1.5">
                <Share2 className="w-3.5 h-3.5 text-[#FCA311]" /> Academic Social Network
              </span>
              <span className="text-[var(--text-muted)] text-xs font-semibold">• Campus 360 Feed</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              Campus Discourse & Peer Collaboration
            </h1>
            <p className="text-[var(--text-secondary)] text-sm mt-1 max-w-2xl leading-relaxed">
              Share project milestones, exchange revision notes, clarify academic doubts, and discover verified peers across departments.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={currentUser ? `/network/profile/${currentUser.id}` : '#'}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-primary)] text-sm font-semibold border border-[var(--border)] transition shadow-sm"
            >
              <GraduationCap className="w-4 h-4 text-[#FCA311]" />
              My Academic Portfolio
            </Link>
          </div>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Post Composer & Academic Feed (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Post Composer Card */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-5 sm:p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-[#14213D] text-[#FCA311] border border-[#FCA311]/30 flex items-center justify-center font-bold text-sm shadow-sm">
                {currentUser ? getInitials(currentUser.name) : 'U'}
              </div>
              <div>
                <p className="text-[var(--text-primary)] text-sm font-bold">{currentUser?.name || 'Guest User'}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {currentUser?.department || 'Computer Science'} • {currentUser?.year ? `Year ${currentUser.year}` : currentUser?.role || 'Student'}
                </p>
              </div>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              {/* Post Title */}
              <div>
                <input
                  type="text"
                  placeholder="Post Title (e.g. Secured Summer SDE Offer! / Edge AI Lab Prototype / DBMS PYQ Doubts)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-sm focus:outline-none focus:border-[#FCA311] focus:ring-1 focus:ring-[#FCA311] transition"
                  required
                />
              </div>

              {/* Post Content */}
              <div>
                <textarea
                  rows={3}
                  placeholder="What's happening in your research, coursework, or project? Share your experience with peers..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-sm focus:outline-none focus:border-[#FCA311] focus:ring-1 focus:ring-[#FCA311] transition resize-none"
                  required
                />
              </div>

              {/* Tag Selector & Image Uploader */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {/* Tag Pills */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {(Object.keys(TAG_CONFIG) as (keyof typeof TAG_CONFIG)[]).map((tagKey) => {
                    const config = TAG_CONFIG[tagKey];
                    const TagIcon = config.icon;
                    const isSelected = newTag === tagKey;
                    return (
                      <button
                        key={tagKey}
                        type="button"
                        onClick={() => setNewTag(tagKey)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          isSelected
                            ? `${config.badge} shadow-sm ring-1 ring-current`
                            : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--border)]'
                        }`}
                      >
                        <TagIcon className="w-3.5 h-3.5" />
                        {config.label}
                      </button>
                    );
                  })}
                </div>

                {/* Attach Image Button */}
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-primary)] text-xs font-semibold border border-[var(--border)] transition">
                    <ImageIcon className="w-3.5 h-3.5 text-[#FCA311]" />
                    <span>Attach Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Image Preview */}
              {imagePreview && (
                <div className="relative inline-block mt-2">
                  <img
                    src={imagePreview}
                    alt="Upload preview"
                    className="max-h-48 rounded-xl border border-[var(--border)] object-cover shadow-md"
                  />
                  <button
                    type="button"
                    onClick={removeSelectedImage}
                    className="absolute -top-2 -right-2 p-1 rounded-full bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)] shadow"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Submit CTA */}
              <div className="flex justify-end pt-2 border-t border-[var(--border)]">
                <button
                  type="submit"
                  disabled={submittingPost || !newTitle.trim() || !newContent.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] disabled:opacity-50 disabled:cursor-not-allowed text-[#14213D] text-sm font-bold transition shadow-sm"
                >
                  {submittingPost ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Publishing...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Publish Post
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Feed Filter & Search Bar */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-sm">
            {/* Filter Pills */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <button
                onClick={() => setSelectedTag('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                  selectedTag === 'ALL'
                    ? 'bg-[#FCA311] text-[#14213D] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                All Posts
              </button>
              {(Object.keys(TAG_CONFIG) as (keyof typeof TAG_CONFIG)[]).map((tagKey) => {
                const config = TAG_CONFIG[tagKey];
                const isSelected = selectedTag === tagKey;
                return (
                  <button
                    key={tagKey}
                    onClick={() => setSelectedTag(tagKey)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#FCA311] text-[#14213D] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                    }`}
                  >
                    {config.label}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort Controls */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search posts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311]"
                />
              </div>
              <button
                onClick={() => setSortBy(sortBy === 'newest' ? 'top' : 'newest')}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition whitespace-nowrap ${
                  sortBy === 'top'
                    ? 'bg-[#FCA311]/20 border-[#FCA311]/40 text-[#14213D] dark:text-[#FCA311]'
                    : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--border)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-[#FCA311]" />
                {sortBy === 'top' ? 'Top Upvoted' : 'Newest'}
              </button>
            </div>
          </div>

          {/* Feed Post List */}
          {loadingPosts ? (
            <div className="py-16 text-center space-y-3 bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl">
              <Loader2 className="w-8 h-8 text-[#FCA311] animate-spin mx-auto" />
              <p className="text-[var(--text-muted)] text-sm">Loading academic feed...</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="py-16 text-center space-y-3 bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl">
              <BookOpen className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
              <p className="text-[var(--text-primary)] font-bold">No posts found</p>
              <p className="text-[var(--text-muted)] text-xs max-w-sm mx-auto">
                Be the first to share an achievement, study note, or project proposal with your campus peers!
              </p>
              {(selectedTag !== 'ALL' || searchQuery.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTag('ALL');
                    setSearchQuery('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-primary)] text-xs font-semibold border border-[var(--border)] transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => {
                const config = TAG_CONFIG[post.tag] || TAG_CONFIG.ACHIEVEMENT;
                const TagIcon = config.icon;
                const isCommentsOpen = activeCommentsPostId === post.id;

                return (
                  <div
                    key={post.id}
                    className="bg-[var(--bg-card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-3xl p-5 sm:p-6 transition shadow-sm"
                  >
                    {/* Post Author Header */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/network/profile/${post.author.id}`}
                          className="w-10 h-10 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center text-[#FCA311] font-bold text-sm hover:border-[#FCA311] transition shadow-sm"
                        >
                          {getInitials(post.author.name)}
                        </Link>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <Link
                              href={`/network/profile/${post.author.id}`}
                              className="text-[var(--text-primary)] font-bold text-sm hover:text-[#FCA311] transition"
                            >
                              {post.author.name}
                            </Link>
                            <span className="text-[11px] px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)] font-medium border border-[var(--border)]">
                              {post.author.role}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--text-muted)] mt-0.5">
                            {post.author.department || 'Computer Science'}
                            {post.author.year && ` • Year ${post.author.year}`}
                            <span className="mx-1.5">•</span>
                            <span>
                              {new Date(post.createdAt).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Tag Badge */}
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${config.bg}`}
                      >
                        <TagIcon className="w-3.5 h-3.5" />
                        {config.label}
                      </span>
                    </div>

                    {/* Post Title & Content */}
                    <div className="space-y-2 mb-4">
                      <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">
                        {post.title}
                      </h3>
                      <p className="text-[var(--text-secondary)] text-sm leading-relaxed whitespace-pre-line">
                        {post.content}
                      </p>
                    </div>

                    {/* Post Image Attachment (if any) */}
                    {post.imageUrl && (
                      <div className="mb-4 rounded-2xl overflow-hidden border border-[var(--border)] bg-black max-h-96">
                        <img
                          src={post.imageUrl}
                          alt={post.title}
                          className="w-full h-full object-cover max-h-96 hover:scale-[1.01] transition duration-300"
                        />
                      </div>
                    )}

                    {/* Action Bar (Upvote & Comment toggle) */}
                    <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                      <div className="flex items-center gap-3">
                        {/* Upvote Button */}
                        <button
                          type="button"
                          onClick={() => handleToggleUpvote(post.id)}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                            post.hasUpvoted
                              ? 'bg-[#FCA311]/20 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/40 shadow-sm'
                              : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border)] hover:bg-[var(--border)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <ThumbsUp
                            className={`w-4 h-4 ${post.hasUpvoted ? 'fill-[#FCA311] text-[#FCA311]' : ''}`}
                          />
                          <span>{post.upvotes} Upvotes</span>
                        </button>

                        {/* Comments Toggle Button */}
                        <button
                          type="button"
                          onClick={() =>
                            setActiveCommentsPostId(isCommentsOpen ? null : post.id)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)] text-xs font-semibold transition"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>{post.commentCount} Comments</span>
                        </button>
                      </div>

                      {/* Author Portfolio Link */}
                      <Link
                        href={`/network/profile/${post.author.id}`}
                        className="text-xs text-[#FCA311] hover:underline font-bold inline-flex items-center gap-1"
                      >
                        Profile <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    {/* Expandable Comments Drawer */}
                    {isCommentsOpen && (
                      <div className="mt-4 pt-4 border-t border-[var(--border)] space-y-3">
                        {/* Comment Input */}
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Add a constructive comment or question..."
                            value={commentInputs[post.id] || ''}
                            onChange={(e) =>
                              setCommentInputs({ ...commentInputs, [post.id]: e.target.value })
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleAddComment(post.id);
                              }
                            }}
                            className="flex-1 px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311]"
                          />
                          <button
                            type="button"
                            disabled={
                              submittingComment || !commentInputs[post.id]?.trim()
                            }
                            onClick={() => handleAddComment(post.id)}
                            className="px-3.5 py-2 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] disabled:opacity-50 text-[#14213D] text-xs font-bold transition flex items-center gap-1"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Reply</span>
                          </button>
                        </div>

                        {/* Comments List */}
                        <div className="space-y-2.5 pt-1">
                          {post.comments && post.comments.length > 0 ? (
                            post.comments.map((comment) => (
                              <div
                                key={comment.id}
                                className="bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl p-3 text-xs"
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-[var(--text-primary)]">
                                      {comment.author.name}
                                    </span>
                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-card)] text-[var(--text-muted)]">
                                      {comment.author.role}
                                    </span>
                                    {comment.author.department && (
                                      <span className="text-[var(--text-muted)] text-[10px]">
                                        • {comment.author.department}
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[var(--text-muted)] text-[10px]">
                                    {new Date(comment.createdAt).toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </span>
                                </div>
                                <p className="text-[var(--text-secondary)] leading-normal">{comment.content}</p>
                              </div>
                            ))
                          ) : (
                            <p className="text-[var(--text-muted)] text-xs italic py-1">
                              No comments yet. Start the conversation!
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Sidebar: Peer Requests & Campus Discovery (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Card 1: Incoming Friend Requests */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-[#FCA311]" />
                <h2 className="text-sm font-bold text-[var(--text-primary)] tracking-tight">Connection Requests</h2>
              </div>
              {incomingRequests.length > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-[#FCA311] text-[#14213D]">
                  {incomingRequests.length}
                </span>
              )}
            </div>

            {incomingRequests.length === 0 ? (
              <div className="py-6 text-center text-[var(--text-muted)] text-xs">
                <CheckCircle2 className="w-7 h-7 text-[var(--text-muted)] mx-auto mb-2" />
                No pending connection requests.
              </div>
            ) : (
              <div className="space-y-3">
                {incomingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col gap-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#14213D] text-[#FCA311] font-bold text-xs flex items-center justify-center border border-[#FCA311]/30">
                        {getInitials(req.sender.name)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/network/profile/${req.sender.id}`}
                          className="text-xs font-bold text-[var(--text-primary)] hover:text-[#FCA311] transition truncate block"
                        >
                          {req.sender.name}
                        </Link>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {req.sender.department}
                          {req.sender.year && ` • Y${req.sender.year}`}
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={processingRequestId === req.id}
                        onClick={() => handleRespondRequest(req.id, 'ACCEPTED')}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-3 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-xs font-bold transition shadow-sm"
                      >
                        <Check className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        type="button"
                        disabled={processingRequestId === req.id}
                        onClick={() => handleRespondRequest(req.id, 'REJECTED')}
                        className="inline-flex items-center justify-center p-1.5 rounded-xl bg-[var(--bg-card)] hover:bg-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-[var(--border)] transition"
                        title="Decline"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Card 2: Discover Campus Peers */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-4 h-4 text-[#FCA311]" />
              <h2 className="text-sm font-bold text-[var(--text-primary)] tracking-tight">Discover Campus Peers</h2>
            </div>

            {discoverUsers.length === 0 ? (
              <p className="text-[var(--text-muted)] text-xs py-4 text-center">No other users found.</p>
            ) : (
              <div className="space-y-3">
                {discoverUsers.map((user) => {
                  const isConnecting = connectingUserId === user.id;

                  return (
                    <div
                      key={user.id}
                      className="p-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-between gap-3 hover:border-[var(--border-strong)] transition"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Link
                          href={`/network/profile/${user.id}`}
                          className="w-9 h-9 rounded-xl bg-[#14213D] text-[#FCA311] border border-[#FCA311]/20 font-bold text-xs flex items-center justify-center hover:border-[#FCA311] transition shrink-0"
                        >
                          {getInitials(user.name)}
                        </Link>
                        <div className="min-w-0">
                          <Link
                            href={`/network/profile/${user.id}`}
                            className="text-xs font-bold text-[var(--text-primary)] hover:text-[#FCA311] transition truncate block"
                          >
                            {user.name}
                          </Link>
                          <p className="text-[11px] text-[var(--text-muted)] truncate">
                            {user.department || 'Campus Member'}
                            {user.year && ` • Y${user.year}`}
                          </p>
                          {user.lookingForTeam && (
                            <span className="inline-block mt-0.5 text-[9px] px-1.5 py-0.2 rounded bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] font-bold border border-[#FCA311]/30">
                              Seeking Team
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Dynamic Connection Button */}
                      <div>
                        {user.connectionStatus === 'ACCEPTED' ? (
                          <Link
                            href={`/network/profile/${user.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[11px] font-semibold hover:bg-emerald-500/20 transition"
                          >
                            <Check className="w-3 h-3" /> Connected
                          </Link>
                        ) : user.connectionStatus === 'PENDING_SENT' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--bg-card)] text-[var(--text-muted)] text-[11px] font-medium border border-[var(--border)]">
                            <Clock className="w-3 h-3" /> Pending
                          </span>
                        ) : user.connectionStatus === 'PENDING_RECEIVED' ? (
                          <button
                            type="button"
                            onClick={() => user.requestId && handleRespondRequest(user.requestId, 'ACCEPTED')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-[11px] font-bold transition"
                          >
                            <Check className="w-3 h-3" /> Accept
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={isConnecting}
                            onClick={() => handleSendRequest(user.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-[11px] font-bold transition shadow-sm"
                          >
                            {isConnecting ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <UserPlus className="w-3 h-3" />
                            )}
                            Connect
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Privacy Note Card */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-4 text-xs text-[var(--text-muted)] space-y-2">
            <div className="flex items-center gap-1.5 text-[var(--text-primary)] font-bold">
              <Lock className="w-3.5 h-3.5 text-[#FCA311]" />
              <span>Campus Privacy Shield</span>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
              Student contact emails, personal portfolios, and detailed academic skills are privacy-protected. Only mutual accepted connections can view full profile details.
            </p>
          </div>
        </div>
      </div>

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
