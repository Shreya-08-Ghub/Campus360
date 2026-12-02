'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { PageTransition, AnimatedCard, ActionButton } from '@/components/MotionPrimitives';
import {
  HelpCircle,
  Wrench,
  Users,
  BookOpen,
  ShoppingBag,
  Share2,
  Sparkles,
  MapPin,
  HeartHandshake,
} from 'lucide-react';

interface DashboardStats {
  activeLostItems: number;
  openRepairTickets: number;
  mentorsAndTeammates: number;
  availableStudyResources: number;
  activeMarketplaceItems: number;
  academicPostsCount: number;
}

interface RecentData {
  lostItems: any[];
  tickets: any[];
  posts: any[];
  resources: any[];
  marketplace: any[];
}

export default function HomePage() {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({
    activeLostItems: 0,
    openRepairTickets: 0,
    mentorsAndTeammates: 0,
    availableStudyResources: 0,
    activeMarketplaceItems: 0,
    academicPostsCount: 0,
  });
  const [recent, setRecent] = useState<RecentData>({
    lostItems: [],
    tickets: [],
    posts: [],
    resources: [],
    marketplace: [],
  });
  const [, setLoadingStats] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch('/api/dashboard/stats');
        const data = await res.json();
        if (data.success) {
          setStats(data.stats);
          setRecent(data.recent);
        }
      } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
      } finally {
        setLoadingStats(false);
      }
    }
    fetchStats();
  }, []);

  const isHOD = currentUser?.role === 'HOD';

  return (
    <PageTransition className="space-y-8 pb-12 max-w-7xl mx-auto">
      {/* 1. Welcome Hero Banner in High-Contrast Navy & Orange */}
      <div className="relative overflow-hidden rounded-3xl bg-[#14213D] border border-[#FCA311]/30 text-white p-6 sm:p-8 shadow-elevated">
        {/* Ambient subtle glow */}
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#FCA311]/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-[#14213D] blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FCA311]/20 border border-[#FCA311]/40 text-xs font-bold text-[#FCA311]">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>Campus 360 Unified System</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#FCA311] animate-ping" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Welcome back,{' '}
              <span className="text-[#FCA311]">
                {currentUser ? currentUser.name : 'Campus Member'}
              </span>
              !
            </h1>

            <p className="text-[#D5DCE7] text-xs sm:text-sm max-w-xl leading-relaxed">
              {isHOD ? (
                <>
                  You are logged into the <strong className="text-white">Department Head Portal</strong>. Review
                  high-priority lab maintenance approvals, equipment requisitions, and student academic achievements.
                </>
              ) : (
                <>
                  Your central university ecosystem for peer mentorship, lost &amp; found recovery, study notes &amp; PYQs,
                  equipment repair tracking, and campus marketplace listings.
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/lost-found">
              <ActionButton className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#FCA311] hover:bg-[#E89400] text-[#14213D] text-xs font-extrabold shadow-card transition-colors">
                <HelpCircle className="w-3.5 h-3.5" />
                Report Lost Item
              </ActionButton>
            </Link>
            <Link href="/maintenance">
              <ActionButton className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] text-xs font-bold border border-[var(--border)] transition-colors">
                <Wrench className="w-3.5 h-3.5 text-[#FCA311]" />
                Raise Repair Ticket
              </ActionButton>
            </Link>
          </div>
        </div>
      </div>

      {/* 2. Key Summary Stat Cards (All 6 Modules) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Card 1: Lost & Found */}
        <Link href="/lost-found">
          <AnimatedCard className="bg-[var(--bg-card)] border border-[var(--border)] hover:border-[#FCA311] p-4 rounded-2xl shadow-card group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Lost &amp; Found</span>
              <div className="w-7 h-7 rounded-lg bg-[#FCA311]/15 text-[#FCA311] flex items-center justify-center group-hover:scale-110 transition">
                <HelpCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-[var(--text-primary)]">{stats.activeLostItems}</div>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 font-medium">Active items</p>
          </AnimatedCard>
        </Link>

        {/* Card 2: Maintenance */}
        <Link href="/maintenance">
          <AnimatedCard className="bg-[var(--bg-card)] border border-[var(--border)] hover:border-[#FCA311] p-4 rounded-2xl shadow-card group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Repairs</span>
              <div className="w-7 h-7 rounded-lg bg-[#FCA311]/15 text-[#FCA311] flex items-center justify-center group-hover:scale-110 transition">
                <Wrench className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-[var(--text-primary)]">{stats.openRepairTickets}</div>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 font-medium">Pending tickets</p>
          </AnimatedCard>
        </Link>

        {/* Card 3: Mentors & Teammates */}
        <Link href="/mentors">
          <AnimatedCard className="bg-[var(--bg-card)] border border-[var(--border)] hover:border-[#FCA311] p-4 rounded-2xl shadow-card group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Mentors &amp; Teams</span>
              <div className="w-7 h-7 rounded-lg bg-[#FCA311]/15 text-[#FCA311] flex items-center justify-center group-hover:scale-110 transition">
                <HeartHandshake className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-[var(--text-primary)]">{stats.mentorsAndTeammates}</div>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 font-medium">Available peers</p>
          </AnimatedCard>
        </Link>

        {/* Card 4: Academic Network */}
        <Link href="/network">
          <AnimatedCard className="bg-[var(--bg-card)] border border-[var(--border)] hover:border-[#FCA311] p-4 rounded-2xl shadow-card group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Academic Posts</span>
              <div className="w-7 h-7 rounded-lg bg-[#FCA311]/15 text-[#FCA311] flex items-center justify-center group-hover:scale-110 transition">
                <Share2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-[var(--text-primary)]">{stats.academicPostsCount}</div>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 font-medium">Discussions</p>
          </AnimatedCard>
        </Link>

        {/* Card 5: Study Vault */}
        <Link href="/vault">
          <AnimatedCard className="bg-[var(--bg-card)] border border-[var(--border)] hover:border-[#FCA311] p-4 rounded-2xl shadow-card group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Study Vault</span>
              <div className="w-7 h-7 rounded-lg bg-[#FCA311]/15 text-[#FCA311] flex items-center justify-center group-hover:scale-110 transition">
                <BookOpen className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-[var(--text-primary)]">{stats.availableStudyResources}</div>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 font-medium">PYQs &amp; Notes</p>
          </AnimatedCard>
        </Link>

        {/* Card 6: Marketplace */}
        <Link href="/marketplace">
          <AnimatedCard className="bg-[var(--bg-card)] border border-[var(--border)] hover:border-[#FCA311] p-4 rounded-2xl shadow-card group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider">Marketplace</span>
              <div className="w-7 h-7 rounded-lg bg-[#FCA311]/15 text-[#FCA311] flex items-center justify-center group-hover:scale-110 transition">
                <ShoppingBag className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-[var(--text-primary)]">{stats.activeMarketplaceItems}</div>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 font-medium">Active listings</p>
          </AnimatedCard>
        </Link>
      </div>

      {/* 3. Quick Action Hub */}
      <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-5 sm:p-6 shadow-card">
        <h2 className="text-xs font-extrabold text-[var(--text-muted)] uppercase tracking-wider mb-4 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#FCA311]" />
          Campus 360 Quick Actions
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <Link href="/lost-found">
            <AnimatedCard className="p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[#FCA311] text-left space-y-1.5 block">
              <HelpCircle className="w-4 h-4 text-[#FCA311]" />
              <p className="text-xs font-bold text-[var(--text-primary)]">Lost &amp; Found</p>
              <p className="text-[10px] text-[var(--text-muted)]">Post or claim lost items</p>
            </AnimatedCard>
          </Link>

          <Link href="/maintenance">
            <AnimatedCard className="p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[#FCA311] text-left space-y-1.5 block">
              <Wrench className="w-4 h-4 text-[#FCA311]" />
              <p className="text-xs font-bold text-[var(--text-primary)]">Report Damage</p>
              <p className="text-[10px] text-[var(--text-muted)]">Projector, PC, AC repairs</p>
            </AnimatedCard>
          </Link>

          <Link href="/mentors">
            <AnimatedCard className="p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[#FCA311] text-left space-y-1.5 block">
              <HeartHandshake className="w-4 h-4 text-[#FCA311]" />
              <p className="text-xs font-bold text-[var(--text-primary)]">Find Mentors</p>
              <p className="text-[10px] text-[var(--text-muted)]">Placement prep &amp; teams</p>
            </AnimatedCard>
          </Link>

          <Link href="/network">
            <AnimatedCard className="p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[#FCA311] text-left space-y-1.5 block">
              <Share2 className="w-4 h-4 text-[#FCA311]" />
              <p className="text-xs font-bold text-[var(--text-primary)]">Academic Feed</p>
              <p className="text-[10px] text-[var(--text-muted)]">Share project ideas</p>
            </AnimatedCard>
          </Link>

          <Link href="/vault">
            <AnimatedCard className="p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[#FCA311] text-left space-y-1.5 block">
              <BookOpen className="w-4 h-4 text-[#FCA311]" />
              <p className="text-xs font-bold text-[var(--text-primary)]">Study Vault</p>
              <p className="text-[10px] text-[var(--text-muted)]">Download PYQs &amp; notes</p>
            </AnimatedCard>
          </Link>

          <Link href="/marketplace">
            <AnimatedCard className="p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[#FCA311] text-left space-y-1.5 block">
              <ShoppingBag className="w-4 h-4 text-[#FCA311]" />
              <p className="text-xs font-bold text-[var(--text-primary)]">Marketplace</p>
              <p className="text-[10px] text-[var(--text-muted)]">Buy, sell, or rent gear</p>
            </AnimatedCard>
          </Link>
        </div>
      </div>

      {/* 4. Live Multi-Module Activity Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: Academic Posts */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-5 space-y-4 shadow-card">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Share2 className="w-4 h-4 text-[#FCA311]" />
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Academic Discourse</h3>
            </div>
            <Link href="/network" className="text-xs text-[#FCA311] hover:underline font-bold">
              View All &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {recent.posts.length > 0 ? (
              recent.posts.map((post) => (
                <Link
                  key={post.id}
                  href={`/network`}
                  className="block p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[#FCA311]/60 transition space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--text-primary)] truncate">{post.author.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#FCA311]/15 text-[#FCA311] font-bold">
                      #{post.tag}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-primary)] font-semibold line-clamp-1">{post.title}</p>
                  <p className="text-[11px] text-[var(--text-secondary)] line-clamp-2">{post.content}</p>
                </Link>
              ))
            ) : (
              <p className="text-[var(--text-muted)] text-xs italic py-4">No recent academic posts.</p>
            )}
          </div>
        </div>

        {/* Column 2: Open Maintenance & Repair Tickets */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-5 space-y-4 shadow-card">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#FCA311]" />
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Campus Repairs &amp; Tickets</h3>
            </div>
            <Link href="/maintenance" className="text-xs text-[#FCA311] hover:underline font-bold">
              Track &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {recent.tickets.length > 0 ? (
              recent.tickets.map((t) => (
                <Link
                  key={t.id}
                  href="/maintenance"
                  className="block p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[#FCA311]/60 transition space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--text-primary)] truncate">{t.title}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        t.status === 'RESOLVED'
                          ? 'bg-[var(--status-success-bg)] text-[var(--status-success)]'
                          : t.status === 'PENDING_HOD'
                          ? 'bg-[var(--status-warning-bg)] text-[var(--status-warning)]'
                          : 'bg-[#FCA311]/15 text-[#FCA311]'
                      }`}
                    >
                      {t.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] flex items-center gap-1 font-medium">
                    <MapPin className="w-3 h-3 text-[var(--text-muted)]" />
                    <span>{t.building} • {t.roomOrLab}</span>
                  </p>
                </Link>
              ))
            ) : (
              <p className="text-[var(--text-muted)] text-xs italic py-4">No open repair tickets.</p>
            )}
          </div>
        </div>

        {/* Column 3: Marketplace & Study Vault Highlights */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-5 space-y-4 shadow-card">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-[#FCA311]" />
              <h3 className="text-sm font-bold text-[var(--text-primary)]">Marketplace Highlights</h3>
            </div>
            <Link href="/marketplace" className="text-xs text-[#FCA311] hover:underline font-bold">
              Browse &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {recent.marketplace && recent.marketplace.length > 0 ? (
              recent.marketplace.map((m) => (
                <Link
                  key={m.id}
                  href="/marketplace"
                  className="block p-3.5 rounded-2xl bg-[var(--bg-secondary)] border border-[var(--border)] hover:border-[#FCA311]/60 transition space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[var(--text-primary)] truncate">{m.title}</span>
                    <span className="font-extrabold text-[#FCA311]">₹{m.price}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                    <span>{m.category}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--bg-card)] border border-[var(--border)] text-[var(--text-muted)] font-semibold">
                      {m.listingType === 'RENT' ? 'For Rent' : 'For Sale'}
                    </span>
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-[var(--text-muted)] text-xs italic py-4">No recent marketplace listings.</p>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
