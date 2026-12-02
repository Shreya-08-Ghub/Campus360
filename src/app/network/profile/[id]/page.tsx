'use client';

import React, { useState, useEffect, useCallback, use } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { PageTransition } from '@/components/MotionPrimitives';
import {
  User,
  Mail,
  GraduationCap,
  Building2,
  Calendar,
  Lock,
  Unlock,
  UserPlus,
  Check,
  Clock,
  ArrowLeft,
  Share2,
  Award,
  Code2,
  Lightbulb,
  BookOpen,
  HelpCircle,
  ThumbsUp,
  MessageSquare,
  Sparkles,
  Send,
  Loader2,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';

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
}

interface ProfileData {
  isFriend: boolean;
  isSelf: boolean;
  connectionStatus: 'SELF' | 'ACCEPTED' | 'PENDING_SENT' | 'PENDING_RECEIVED' | 'NONE';
  requestId: string | null;
  user: {
    id: string;
    name: string;
    role: string;
    department: string | null;
    year: number | null;
    collegeEmail?: string;
    bio?: string | null;
    skills?: string | null;
    lookingForTeam?: boolean;
    postCount: number;
    posts?: Post[];
  };
}

const TAG_CONFIG = {
  ACHIEVEMENT: {
    label: '#Achievement',
    icon: Award,
    bg: 'bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/30',
  },
  PROJECT: {
    label: '#Project',
    icon: Code2,
    bg: 'bg-[#14213D]/10 dark:bg-[#14213D]/40 text-[#14213D] dark:text-[#FCA311] border-[#14213D]/20 dark:border-[#FCA311]/30',
  },
  IDEA: {
    label: '#Idea',
    icon: Lightbulb,
    bg: 'bg-[#FCA311]/20 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/40',
  },
  NOTES: {
    label: '#Notes',
    icon: BookOpen,
    bg: 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
  },
  DOUBT: {
    label: '#Doubt',
    icon: HelpCircle,
    bg: 'bg-rose-500/10 text-rose-800 dark:text-rose-300 border-rose-500/30',
  },
};

export default function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id: profileUserId } = use(params);
  const { currentUser } = useAuth();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [requestActionLoading, setRequestActionLoading] = useState(false);

  // Comments & Upvotes state on profile posts
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (currentUser?.id) params.set('viewerId', currentUser.id);

      const res = await fetch(`/api/network/profile/${profileUserId}?${params.toString()}`);
      if (!res.ok) {
        throw new Error('Failed to load profile');
      }
      const data = await res.json();
      setProfile(data);
    } catch (err) {
      console.error('Profile fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [profileUserId, currentUser?.id]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Handle Send Friend Request
  const handleSendFriendRequest = async () => {
    if (!currentUser) return;
    try {
      setRequestActionLoading(true);
      const res = await fetch('/api/network/connections/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          receiverId: profileUserId,
        }),
      });
      const data = await res.json();
      if (data.request) {
        fetchProfile();
      }
    } catch (err) {
      console.error('Failed to send request:', err);
    } finally {
      setRequestActionLoading(false);
    }
  };

  // Handle Accept Incoming Request
  const handleAcceptRequest = async (requestId: string) => {
    try {
      setRequestActionLoading(true);
      const res = await fetch(`/api/network/connections/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ACCEPTED' }),
      });
      const data = await res.json();
      if (data.request) {
        fetchProfile();
      }
    } catch (err) {
      console.error('Failed to accept request:', err);
    } finally {
      setRequestActionLoading(false);
    }
  };

  // Upvote Post on Profile
  const handleToggleUpvote = async (postId: string) => {
    if (!currentUser || !profile?.user.posts) return;

    // Optimistic update
    setProfile((prev) => {
      if (!prev || !prev.user.posts) return prev;
      return {
        ...prev,
        user: {
          ...prev.user,
          posts: prev.user.posts.map((post) => {
            if (post.id === postId) {
              const nextHasUpvoted = !post.hasUpvoted;
              return {
                ...post,
                hasUpvoted: nextHasUpvoted,
                upvotes: nextHasUpvoted ? post.upvotes + 1 : Math.max(0, post.upvotes - 1),
              };
            }
            return post;
          }),
        },
      };
    });

    try {
      const res = await fetch(`/api/network/posts/${postId}/upvote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      const data = await res.json();
      if (typeof data.upvotes === 'number') {
        setProfile((prev) => {
          if (!prev || !prev.user.posts) return prev;
          return {
            ...prev,
            user: {
              ...prev.user,
              posts: prev.user.posts.map((p) =>
                p.id === postId ? { ...p, upvotes: data.upvotes, hasUpvoted: data.upvoted } : p
              ),
            },
          };
        });
      }
    } catch (err) {
      console.error('Failed to upvote post:', err);
      fetchProfile();
    }
  };

  // Add Comment on Profile Post
  const handleAddComment = async (postId: string) => {
    if (!currentUser) return;
    const content = commentInputs[postId]?.trim();
    if (!content) return;

    try {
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
        setProfile((prev) => {
          if (!prev || !prev.user.posts) return prev;
          return {
            ...prev,
            user: {
              ...prev.user,
              posts: prev.user.posts.map((p) =>
                p.id === postId
                  ? {
                      ...p,
                      comments: [...(p.comments || []), data.comment],
                      commentCount: p.commentCount + 1,
                    }
                  : p
              ),
            },
          };
        });
        setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
      }
    } catch (err) {
      console.error('Failed to add comment:', err);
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

  if (loading) {
    return (
      <div className="py-24 text-center space-y-3">
        <Loader2 className="w-10 h-10 text-indigo-400 animate-spin mx-auto" />
        <p className="text-slate-400 text-sm">Verifying student credentials & access rights...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="py-24 text-center space-y-4">
        <User className="w-12 h-12 text-slate-600 mx-auto" />
        <h2 className="text-xl font-bold text-white">Student Profile Not Found</h2>
        <p className="text-slate-400 text-sm">The requested campus profile does not exist or has been removed.</p>
        <Link
          href="/network"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Academic Network
        </Link>
      </div>
    );
  }

  const { isFriend, isSelf, connectionStatus, requestId, user } = profile;

  return (
    <PageTransition className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Back Link */}
      <div>
        <Link
          href="/network"
          className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
        >
          <ArrowLeft className="w-4 h-4 text-[#FCA311]" /> Back to Academic Network Feed
        </Link>
      </div>

      {/* Profile Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[var(--bg-card)] border border-[var(--border)] p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-[#14213D] text-[#FCA311] flex items-center justify-center font-black text-2xl sm:text-3xl shadow-sm border-2 border-[#FCA311]/40">
              {getInitials(user.name)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">{user.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border border-[#FCA311]/30">
                  {user.role}
                </span>
                {isFriend && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Connected
                  </span>
                )}
              </div>
              <p className="text-[var(--text-secondary)] text-sm flex items-center gap-2 flex-wrap">
                <Building2 className="w-4 h-4 text-[#FCA311]" />
                <span>{user.department || 'Computer Science'}</span>
                {user.year && (
                  <>
                    <span className="text-[var(--text-muted)]">•</span>
                    <span className="text-[var(--text-muted)]">Year {user.year}</span>
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Header Action Button */}
          <div>
            {isSelf ? (
              <span className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] text-[var(--text-secondary)] text-xs font-semibold border border-[var(--border)]">
                Your Own Profile
              </span>
            ) : isFriend ? (
              <div className="flex items-center gap-2">
                <span className="px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-500/30 flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> Connected Peer
                </span>
              </div>
            ) : connectionStatus === 'PENDING_SENT' ? (
              <span className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] text-[var(--text-muted)] text-xs font-semibold border border-[var(--border)] flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> Request Pending
              </span>
            ) : connectionStatus === 'PENDING_RECEIVED' && requestId ? (
              <button
                type="button"
                disabled={requestActionLoading}
                onClick={() => handleAcceptRequest(requestId)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-xs font-bold transition shadow-sm"
              >
                {requestActionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Accept Friend Request
              </button>
            ) : (
              <button
                type="button"
                disabled={requestActionLoading}
                onClick={handleSendFriendRequest}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-xs font-bold transition shadow-sm"
              >
                {requestActionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                Send Friend Request
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content: Conditional Locked vs Unlocked View */}
      {!isFriend ? (
        /* LOCKED STATE */
        <div className="space-y-6">
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-8 sm:p-10 text-center space-y-5 shadow-sm max-w-2xl mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#FCA311]/15 border border-[#FCA311]/30 text-[#FCA311] flex items-center justify-center mx-auto shadow-sm">
              <Lock className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">Private Academic Profile</h2>
              <p className="text-[var(--text-secondary)] text-sm max-w-md mx-auto leading-relaxed">
                Connect with <span className="text-[var(--text-primary)] font-bold">{user.name}</span> to view their full bio,
                technical skills, verified campus email, and academic project portfolio.
              </p>
            </div>

            {/* Public Summary Info Card */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-left max-w-lg mx-auto">
              <div className="bg-[var(--bg-elevated)] p-3.5 rounded-2xl border border-[var(--border)]">
                <span className="text-[11px] text-[var(--text-muted)] block uppercase font-bold">Department</span>
                <span className="text-xs font-semibold text-[var(--text-primary)]">{user.department || 'General'}</span>
              </div>
              <div className="bg-[var(--bg-elevated)] p-3.5 rounded-2xl border border-[var(--border)]">
                <span className="text-[11px] text-[var(--text-muted)] block uppercase font-bold">Year</span>
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {user.year ? `Year ${user.year}` : user.role}
                </span>
              </div>
              <div className="bg-[var(--bg-elevated)] p-3.5 rounded-2xl border border-[var(--border)] col-span-2 sm:col-span-1">
                <span className="text-[11px] text-[var(--text-muted)] block uppercase font-bold">Public Posts</span>
                <span className="text-xs font-bold text-[#FCA311]">{user.postCount} Contributions</span>
              </div>
            </div>

            {/* Action CTA */}
            <div className="pt-2">
              {connectionStatus === 'NONE' && (
                <button
                  type="button"
                  disabled={requestActionLoading}
                  onClick={handleSendFriendRequest}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-sm font-bold transition shadow-sm"
                >
                  {requestActionLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                  Send Friend Request to Unlock
                </button>
              )}
              {connectionStatus === 'PENDING_SENT' && (
                <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--bg-elevated)] text-[var(--text-muted)] text-xs font-medium border border-[var(--border)]">
                  <Clock className="w-4 h-4" /> Friend Request Sent — Waiting for Acceptance
                </span>
              )}
              {connectionStatus === 'PENDING_RECEIVED' && requestId && (
                <button
                  type="button"
                  disabled={requestActionLoading}
                  onClick={() => handleAcceptRequest(requestId)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-sm font-bold transition shadow-sm"
                >
                  {requestActionLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  Accept Friend Request
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* UNLOCKED STATE */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Full Bio & Skills & Contact (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Contact Card */}
            <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-5 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 text-[var(--text-primary)] font-bold text-sm">
                <Unlock className="w-4 h-4 text-emerald-500" />
                <span>Verified Contact & Details</span>
              </div>

              {user.collegeEmail && (
                <div className="space-y-1">
                  <span className="text-[11px] text-[var(--text-muted)] font-bold uppercase">Campus Email</span>
                  <a
                    href={`mailto:${user.collegeEmail}`}
                    className="flex items-center gap-2 text-[#FCA311] hover:underline text-xs font-semibold truncate transition"
                  >
                    <Mail className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{user.collegeEmail}</span>
                  </a>
                </div>
              )}

              {/* Looking for Team Status */}
              {user.lookingForTeam && (
                <div className="p-3 rounded-2xl bg-[#FCA311]/15 border border-[#FCA311]/30 text-[#14213D] dark:text-[#FCA311] text-xs flex items-center gap-2 font-bold">
                  <Sparkles className="w-4 h-4 text-[#FCA311] shrink-0" />
                  <span>Actively Looking for Hackathon & Project Teammates!</span>
                </div>
              )}
            </div>

            {/* Bio Card */}
            <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-5 space-y-3 shadow-sm">
              <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">About & Bio</h3>
              <p className="text-[var(--text-secondary)] text-sm leading-relaxed whitespace-pre-line">
                {user.bio || 'No bio shared yet.'}
              </p>
            </div>

            {/* Skills Card */}
            <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-5 space-y-3 shadow-sm">
              <h3 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Technical Skills & Expertise</h3>
              {user.skills ? (
                <div className="flex flex-wrap gap-1.5">
                  {user.skills.split(',').map((skill, index) => (
                    <span
                      key={index}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border)]"
                    >
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[var(--text-muted)] text-xs italic">No skills listed.</p>
              )}
            </div>
          </div>

          {/* Right Column: Shared Posts, Projects & Achievements (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--text-primary)] tracking-tight">
                Academic Contributions & Portfolio ({user.posts?.length || 0})
              </h2>
            </div>

            {!user.posts || user.posts.length === 0 ? (
              <div className="py-16 text-center space-y-3 bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl">
                <BookOpen className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
                <p className="text-[var(--text-muted)] text-sm">No posts or achievements shared yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {user.posts.map((post) => {
                  const config = TAG_CONFIG[post.tag] || TAG_CONFIG.ACHIEVEMENT;
                  const TagIcon = config.icon;
                  const isCommentsOpen = activeCommentsPostId === post.id;

                  return (
                    <div
                      key={post.id}
                      className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-5 sm:p-6 shadow-sm space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${config.bg}`}
                        >
                          <TagIcon className="w-3.5 h-3.5" />
                          {config.label}
                        </span>
                        <span className="text-[var(--text-muted)] text-xs">
                          {new Date(post.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">
                        {post.title}
                      </h3>
                      <p className="text-[var(--text-secondary)] text-sm leading-relaxed whitespace-pre-line">
                        {post.content}
                      </p>

                      {post.imageUrl && (
                        <div className="rounded-2xl overflow-hidden border border-[var(--border)] bg-black max-h-96">
                          <img
                            src={post.imageUrl}
                            alt={post.title}
                            className="w-full h-full object-cover max-h-96"
                          />
                        </div>
                      )}

                      {/* Post Action Footer */}
                      <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                        <div className="flex items-center gap-3">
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
                      </div>

                      {/* Expandable Comments Drawer */}
                      {isCommentsOpen && (
                        <div className="mt-4 pt-4 border-t border-[var(--border)] space-y-3">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Add a constructive comment..."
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
                              onClick={() => handleAddComment(post.id)}
                              className="px-3.5 py-2 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-xs font-bold transition flex items-center gap-1"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Reply</span>
                            </button>
                          </div>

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
                                No comments yet.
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
        </div>
      )}
    </PageTransition>
  );
}
