'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { PageTransition } from '@/components/MotionPrimitives';
import {
  Users,
  GraduationCap,
  Sparkles,
  HeartHandshake,
  Search,
  Filter,
  Check,
  X,
  Mail,
  Send,
  Loader2,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  Code2,
  ArrowRight,
  Target,
  Flame,
  UserPlus,
  RefreshCw,
} from 'lucide-react';

interface CampusMember {
  id: string;
  name: string;
  collegeEmail: string;
  role: string;
  department: string | null;
  year: number | null;
  bio: string | null;
  skills: string | null;
  lookingForTeam: boolean;
  isAvailableMentor: boolean;
  mentorTopics: string | null;
}

interface MentorshipRequestItem {
  id: string;
  type: 'MENTORSHIP' | 'TEAMMATE';
  projectOrGoal: string;
  message: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  createdAt: string;
  sender: {
    id: string;
    name: string;
    collegeEmail: string;
    role: string;
    department: string | null;
    year: number | null;
    skills: string | null;
    bio?: string | null;
  };
  receiver: {
    id: string;
    name: string;
    collegeEmail: string;
    role: string;
    department: string | null;
    year: number | null;
    skills: string | null;
  };
}

export default function MentorsPage() {
  const { currentUser, refreshUsers } = useAuth();

  // Navigation & Mode
  const [activeTab, setActiveTab] = useState<'TEAMMATES' | 'MENTORS' | 'ALL' | 'REQUESTS'>('TEAMMATES');
  const [searchSkill, setSearchSkill] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');

  // Directory Data
  const [members, setMembers] = useState<CampusMember[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(true);

  // Availability Settings for Logged In User
  const [myLookingForTeam, setMyLookingForTeam] = useState(false);
  const [myIsAvailableMentor, setMyIsAvailableMentor] = useState(false);
  const [mySkills, setMySkills] = useState('');
  const [myMentorTopics, setMyMentorTopics] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusSaveSuccess, setStatusSaveSuccess] = useState(false);

  // Requests Data
  const [incomingRequests, setIncomingRequests] = useState<MentorshipRequestItem[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<MentorshipRequestItem[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [processingRequestId, setProcessingRequestId] = useState<string | null>(null);

  // Send Request Modal State
  const [selectedTarget, setSelectedTarget] = useState<CampusMember | null>(null);
  const [modalType, setModalType] = useState<'MENTORSHIP' | 'TEAMMATE'>('MENTORSHIP');
  const [projectOrGoal, setProjectOrGoal] = useState('');
  const [message, setMessage] = useState('');
  const [sendingRequest, setSendingRequest] = useState(false);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Sync current user's local availability form state
  useEffect(() => {
    if (currentUser) {
      setMyLookingForTeam(currentUser.lookingForTeam || false);
      setMyIsAvailableMentor((currentUser as any).isAvailableMentor || false);
      setMySkills(currentUser.skills || '');
      setMyMentorTopics((currentUser as any).mentorTopics || '');
    }
  }, [currentUser]);

  // Fetch Directory Members
  const fetchMembers = useCallback(async () => {
    try {
      setLoadingMembers(true);
      const params = new URLSearchParams();
      if (activeTab === 'TEAMMATES') params.set('mode', 'TEAMMATES');
      else if (activeTab === 'MENTORS') params.set('mode', 'MENTORS');
      else params.set('mode', 'ALL');

      if (selectedDept !== 'ALL') params.set('department', selectedDept);
      if (searchSkill.trim()) params.set('skill', searchSkill.trim());

      const res = await fetch(`/api/mentors?${params.toString()}`);
      const data = await res.json();
      if (data.users) {
        setMembers(data.users);
      }
    } catch (err) {
      console.error('Failed to load directory members:', err);
    } finally {
      setLoadingMembers(false);
    }
  }, [activeTab, selectedDept, searchSkill]);

  // Fetch Mentorship Requests
  const fetchRequests = useCallback(async () => {
    if (!currentUser?.id) return;
    try {
      setLoadingRequests(true);
      const res = await fetch(`/api/mentors/requests?userId=${currentUser.id}`);
      const data = await res.json();
      if (data.incoming) setIncomingRequests(data.incoming);
      if (data.outgoing) setOutgoingRequests(data.outgoing);
    } catch (err) {
      console.error('Failed to load mentorship requests:', err);
    } finally {
      setLoadingRequests(false);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (activeTab === 'REQUESTS') {
      fetchRequests();
    } else {
      fetchMembers();
    }
  }, [activeTab, fetchMembers, fetchRequests]);

  // Save Availability Settings
  const handleSaveAvailability = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.id) return;

    try {
      setSavingStatus(true);
      const res = await fetch('/api/mentors/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          lookingForTeam: myLookingForTeam,
          isAvailableMentor: myIsAvailableMentor,
          skills: mySkills,
          mentorTopics: myMentorTopics,
        }),
      });

      const data = await res.json();
      if (data.user) {
        setStatusSaveSuccess(true);
        setTimeout(() => setStatusSaveSuccess(false), 3000);
        refreshUsers();
        fetchMembers();
      }
    } catch (err) {
      console.error('Failed to update status:', err);
      alert('Failed to save availability settings.');
    } finally {
      setSavingStatus(false);
    }
  };

  // Open Request Modal
  const openRequestModal = (target: CampusMember, type: 'MENTORSHIP' | 'TEAMMATE') => {
    setSelectedTarget(target);
    setModalType(type);
    if (type === 'MENTORSHIP') {
      setProjectOrGoal('Career & Placement Guidance / Mock Rounds');
      setMessage(
        `Hi ${target.name}, I would love to connect for mentorship regarding ${
          target.mentorTopics || 'engineering and placements'
        }.`
      );
    } else {
      setProjectOrGoal('Smart Campus Hackathon Team');
      setMessage(
        `Hey ${target.name}, we are looking for a teammate with skills in ${
          target.skills || 'software development'
        }. Would you be interested in collaborating?`
      );
    }
  };

  // Submit Mentorship / Teammate Request
  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser?.id || !selectedTarget) return;

    try {
      setSendingRequest(true);
      const res = await fetch('/api/mentors/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          receiverId: selectedTarget.id,
          type: modalType,
          projectOrGoal,
          message,
        }),
      });

      const data = await res.json();
      if (data.request) {
        setSelectedTarget(null);
        fetchRequests();
        showToast(modalType === 'MENTORSHIP' ? 'Mentorship invitation sent!' : 'Teammate invitation sent!');
      } else if (data.error) {
        alert(data.error);
      }
    } catch (err) {
      console.error('Failed to send request:', err);
      alert('Failed to send request.');
    } finally {
      setSendingRequest(false);
    }
  };

  // Accept or Decline Request
  const handleUpdateStatus = async (requestId: string, status: 'ACCEPTED' | 'DECLINED') => {
    try {
      setProcessingRequestId(requestId);
      const res = await fetch(`/api/mentors/requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.request) {
        fetchRequests();
      }
    } catch (err) {
      console.error('Failed to respond to request:', err);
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

  const pendingIncomingCount = incomingRequests.filter((r) => r.status === 'PENDING').length;

  return (
    <PageTransition className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-[var(--bg-card)] border border-[var(--border)] p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border border-[#FCA311]/30 flex items-center gap-1.5">
                <HeartHandshake className="w-3.5 h-3.5 text-[#FCA311]" /> Mentorship & Teammates
              </span>
              <span className="text-[var(--text-muted)] text-xs font-semibold">• Match & Collaborate</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              Campus Talent & Senior Mentorship Hub
            </h1>
            <p className="text-[var(--text-secondary)] text-sm mt-1 max-w-2xl leading-relaxed">
              Connect with experienced 4th-year mentors for placement guidance, or recruit skilled peers across departments for hackathons and capstone teams.
            </p>
          </div>
        </div>
      </div>

      {/* Availability Banner (Top Card for Active User) */}
      <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-6 sm:p-7 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-4 pb-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#14213D] text-[#FCA311] flex items-center justify-center font-bold text-sm border border-[#FCA311]/30">
              {currentUser ? getInitials(currentUser.name) : 'U'}
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[var(--text-primary)] tracking-tight">
                My Campus Availability & Skill Profile
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Advertise your technical stack and signal whether you are seeking teammates or open to mentoring.
              </p>
            </div>
          </div>

          {statusSaveSuccess && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-bold animate-pulse">
              <CheckCircle2 className="w-3.5 h-3.5" /> Saved to Directory
            </span>
          )}
        </div>

        <form onSubmit={handleSaveAvailability} className="space-y-4">
          {/* Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Toggle 1: Looking for Team */}
            <label
              className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition ${
                myLookingForTeam
                  ? 'bg-[#FCA311]/15 border-[#FCA311] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Sparkles
                  className={`w-5 h-5 ${myLookingForTeam ? 'text-[#FCA311]' : 'text-[var(--text-muted)]'}`}
                />
                <div>
                  <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] block">
                    Looking for Hackathon / Project Team
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Appear in the &quot;Find Teammates&quot; directory
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={myLookingForTeam}
                onChange={(e) => setMyLookingForTeam(e.target.checked)}
                className="w-4 h-4 rounded text-[#FCA311] focus:ring-[#FCA311] bg-[var(--bg-card)] border-[var(--border)]"
              />
            </label>

            {/* Toggle 2: Open to Mentoring */}
            <label
              className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition ${
                myIsAvailableMentor
                  ? 'bg-[#14213D]/10 dark:bg-[#14213D]/50 border-[#14213D] dark:border-[#FCA311] text-[var(--text-primary)]'
                  : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center gap-3">
                <GraduationCap
                  className={`w-5 h-5 ${myIsAvailableMentor ? 'text-[#FCA311]' : 'text-[var(--text-muted)]'}`}
                />
                <div>
                  <span className="text-xs sm:text-sm font-bold text-[var(--text-primary)] block">
                    Open to Mentoring Juniors
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Appear in the &quot;Find Mentors&quot; directory
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={myIsAvailableMentor}
                onChange={(e) => setMyIsAvailableMentor(e.target.checked)}
                className="w-4 h-4 rounded text-[#FCA311] focus:ring-[#FCA311] bg-[var(--bg-card)] border-[var(--border)]"
              />
            </label>
          </div>

          {/* Inline Inputs for Skills and Mentorship Topics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                My Skills (comma-separated)
              </label>
              <input
                type="text"
                value={mySkills}
                onChange={(e) => setMySkills(e.target.value)}
                placeholder="e.g. React, Python, UI/UX, Node.js, ROS"
                className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs focus:outline-none focus:border-[#FCA311]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                Mentorship Topics (comma-separated)
              </label>
              <input
                type="text"
                value={myMentorTopics}
                onChange={(e) => setMyMentorTopics(e.target.value)}
                placeholder="e.g. System Design, Placement Prep, Gate CS, AI/ML"
                className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] text-xs focus:outline-none focus:border-[#FCA311]"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingStatus}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-xs font-bold transition shadow-sm disabled:opacity-50"
            >
              {savingStatus ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" /> Save Availability Settings
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Tabs & Search Filter Bar */}
      <div className="space-y-4">
        {/* Navigation Tabs with Animated Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            {[
              { id: 'TEAMMATES', label: 'Find Teammates', icon: Sparkles },
              { id: 'MENTORS', label: 'Find Mentors', icon: GraduationCap },
              { id: 'ALL', label: 'All Campus Talent', icon: Users },
              { id: 'REQUESTS', label: 'My Requests', icon: HeartHandshake, count: pendingIncomingCount },
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`relative inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
                    isActive
                      ? 'text-[#14213D]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="mentorsTabPill"
                      className="absolute inset-0 bg-[#FCA311] rounded-xl shadow-sm -z-0"
                      transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2">
                    <TabIcon className="w-3.5 h-3.5" />
                    {tab.label}
                    {tab.count !== undefined && tab.count > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-rose-500 text-white animate-pulse">
                        {tab.count}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter & Search Bar (Visible on directory tabs) */}
        {activeTab !== 'REQUESTS' && (
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-sm">
            {/* Search Input */}
            <div className="relative flex-1 sm:max-w-md">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search by skill (e.g. React, Python, CAD, ROS, UI/UX) or name..."
                value={searchSkill}
                onChange={(e) => setSearchSkill(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311]"
              />
            </div>

            {/* Department Filter */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[#FCA311]"
              >
                <option value="ALL">All Departments</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Electronics & Communication">Electronics</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Main Directory Tab Content */}
      {activeTab !== 'REQUESTS' ? (
        <div>
          {loadingMembers ? (
            <div className="py-20 text-center space-y-3 bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl">
              <Loader2 className="w-8 h-8 text-[#FCA311] animate-spin mx-auto" />
              <p className="text-[var(--text-muted)] text-sm">Searching campus talent directory...</p>
            </div>
          ) : members.length === 0 ? (
            <div className="py-20 text-center space-y-3 bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl">
              <Users className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
              <p className="text-[var(--text-primary)] font-bold">No matching students or mentors found</p>
              <p className="text-[var(--text-muted)] text-xs max-w-sm mx-auto">
                Try adjusting your search keyword or department filter, or be the first to toggle your availability!
              </p>
              {(selectedDept !== 'ALL' || searchSkill.trim() !== '') && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDept('ALL');
                    setSearchSkill('');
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
              {members.map((member) => {
                const isMe = currentUser?.id === member.id;

                return (
                  <div
                    key={member.id}
                    className="bg-[var(--bg-card)] border border-[var(--border)] hover:border-[var(--border-strong)] rounded-3xl p-5 sm:p-6 transition shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div>
                      {/* Card Header: Avatar & Info */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <Link
                            href={`/network/profile/${member.id}`}
                            className="w-12 h-12 rounded-2xl bg-[#14213D] text-[#FCA311] font-black text-sm flex items-center justify-center shadow-sm border border-[#FCA311]/30 hover:scale-105 transition shrink-0"
                          >
                            {getInitials(member.name)}
                          </Link>
                          <div>
                            <Link
                              href={`/network/profile/${member.id}`}
                              className="text-[var(--text-primary)] font-bold text-sm hover:text-[#FCA311] transition flex items-center gap-1.5"
                            >
                              <span>{member.name}</span>
                              {isMe && (
                                <span className="text-[10px] text-[#FCA311] font-semibold">(You)</span>
                              )}
                            </Link>
                            <p className="text-xs text-[var(--text-muted)] mt-0.5">
                              {member.department || 'Computer Science'}
                              {member.year && ` • Year ${member.year}`}
                            </p>
                          </div>
                        </div>

                        {/* Role Badge */}
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)] font-medium border border-[var(--border)]">
                          {member.role}
                        </span>
                      </div>

                      {/* Status Badges */}
                      <div className="flex flex-wrap items-center gap-1.5 mb-3">
                        {member.isAvailableMentor && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border border-[#FCA311]/30">
                            <GraduationCap className="w-3 h-3" /> Senior Mentor
                          </span>
                        )}
                        {member.lookingForTeam && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#14213D]/10 dark:bg-[#14213D]/40 text-[#14213D] dark:text-[#FCA311] border border-[#14213D]/20 dark:border-[#FCA311]/30">
                            <Sparkles className="w-3 h-3 text-[#FCA311]" /> Looking for Team
                          </span>
                        )}
                      </div>

                      {/* Bio Snippet */}
                      {member.bio && (
                        <p className="text-[var(--text-secondary)] text-xs leading-relaxed line-clamp-2 mb-3">
                          {member.bio}
                        </p>
                      )}

                      {/* Skills Tags */}
                      {member.skills && (
                        <div className="space-y-1 mb-3">
                          <span className="text-[10px] text-[var(--text-muted)] uppercase font-bold tracking-wider block">
                            Skills & Stack
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {member.skills.split(',').map((skill, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--text-primary)] text-[11px] font-semibold border border-[var(--border)]"
                              >
                                {skill.trim()}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Mentorship Topics (if available) */}
                      {member.mentorTopics && (
                        <div className="space-y-1">
                          <span className="text-[10px] text-[#FCA311] uppercase font-bold tracking-wider block">
                            Mentorship Focus
                          </span>
                          <div className="flex flex-wrap gap-1">
                            {member.mentorTopics.split(',').map((topic, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-md bg-[#FCA311]/10 text-[#14213D] dark:text-[#FCA311] text-[11px] font-semibold border border-[#FCA311]/30"
                              >
                                {topic.trim()}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Card Actions Footer */}
                    <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
                      <Link
                        href={`/network/profile/${member.id}`}
                        className="text-xs text-[var(--text-muted)] hover:text-[#FCA311] transition inline-flex items-center gap-1 font-semibold"
                      >
                        Profile <ArrowRight className="w-3 h-3" />
                      </Link>

                      {isMe ? (
                        <span className="text-xs text-[var(--text-muted)] italic">Your Card</span>
                      ) : (
                        <div className="flex items-center gap-2">
                          {member.isAvailableMentor && (
                            <button
                              type="button"
                              onClick={() => openRequestModal(member, 'MENTORSHIP')}
                              className="px-3 py-1.5 rounded-xl bg-[#14213D] dark:bg-[#1B2D4D] text-white hover:bg-[#1B2D4D] text-xs font-bold transition shadow-sm"
                            >
                              Request Mentorship
                            </button>
                          )}
                          {member.lookingForTeam && (
                            <button
                              type="button"
                              onClick={() => openRequestModal(member, 'TEAMMATE')}
                              className="px-3 py-1.5 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-xs font-bold transition shadow-sm"
                            >
                              Invite to Team
                            </button>
                          )}
                          {!member.isAvailableMentor && !member.lookingForTeam && (
                            <button
                              type="button"
                              onClick={() => openRequestModal(member, 'TEAMMATE')}
                              className="px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-primary)] text-xs font-semibold transition border border-[var(--border)]"
                            >
                              Connect
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* MY REQUESTS TAB (Split View) */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Left Column: Incoming Requests */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-4 h-4 text-[#FCA311]" />
                <h2 className="text-sm font-bold text-[var(--text-primary)] tracking-tight">
                  Incoming Requests ({incomingRequests.length})
                </h2>
              </div>
            </div>

            {loadingRequests ? (
              <div className="py-12 text-center space-y-2">
                <Loader2 className="w-6 h-6 text-[#FCA311] animate-spin mx-auto" />
                <p className="text-[var(--text-muted)] text-xs">Loading requests...</p>
              </div>
            ) : incomingRequests.length === 0 ? (
              <p className="text-[var(--text-muted)] text-xs py-8 text-center">
                No incoming mentorship or teammate requests.
              </p>
            ) : (
              <div className="space-y-4">
                {incomingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#14213D] text-[#FCA311] font-bold text-xs flex items-center justify-center border border-[#FCA311]/30">
                          {getInitials(req.sender.name)}
                        </div>
                        <div>
                          <Link
                            href={`/network/profile/${req.sender.id}`}
                            className="text-xs font-bold text-[var(--text-primary)] hover:text-[#FCA311] transition"
                          >
                            {req.sender.name}
                          </Link>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {req.sender.department}
                            {req.sender.year && ` • Year ${req.sender.year}`}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          req.type === 'MENTORSHIP'
                            ? 'bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/30'
                            : 'bg-[#14213D]/10 dark:bg-[#14213D]/40 text-[#14213D] dark:text-[#FCA311] border-[#14213D]/20'
                        }`}
                      >
                        {req.type}
                      </span>
                    </div>

                    <div className="space-y-1 bg-[var(--bg-card)] p-3 rounded-xl border border-[var(--border)]">
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        Goal / Project: <span className="text-[#FCA311]">{req.projectOrGoal}</span>
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{req.message}</p>
                    </div>

                    {/* Actions or Status */}
                    {req.status === 'PENDING' ? (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={processingRequestId === req.id}
                          onClick={() => handleUpdateStatus(req.id, 'ACCEPTED')}
                          className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-3 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-xs font-bold transition shadow-sm"
                        >
                          <Check className="w-3.5 h-3.5" /> Accept Request
                        </button>
                        <button
                          type="button"
                          disabled={processingRequestId === req.id}
                          onClick={() => handleUpdateStatus(req.id, 'DECLINED')}
                          className="inline-flex items-center justify-center py-1.5 px-3 rounded-xl bg-[var(--bg-card)] hover:bg-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xs font-semibold transition border border-[var(--border)]"
                        >
                          <X className="w-3.5 h-3.5" /> Decline
                        </button>
                      </div>
                    ) : req.status === 'ACCEPTED' ? (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Connected! Email: {req.sender.collegeEmail}</span>
                        </div>
                        <a
                          href={`mailto:${req.sender.collegeEmail}`}
                          className="px-2.5 py-1 rounded-lg bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-[11px] font-bold transition flex items-center gap-1"
                        >
                          <Mail className="w-3 h-3" /> Email
                        </a>
                      </div>
                    ) : (
                      <span className="text-xs text-rose-500 italic">Request Declined</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Sent Requests */}
          <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-[#FCA311]" />
                <h2 className="text-sm font-bold text-[var(--text-primary)] tracking-tight">
                  Outgoing Requests ({outgoingRequests.length})
                </h2>
              </div>
            </div>

            {loadingRequests ? (
              <div className="py-12 text-center space-y-2">
                <Loader2 className="w-6 h-6 text-[#FCA311] animate-spin mx-auto" />
                <p className="text-[var(--text-muted)] text-xs">Loading requests...</p>
              </div>
            ) : outgoingRequests.length === 0 ? (
              <p className="text-[var(--text-muted)] text-xs py-8 text-center">
                You haven&apos;t sent any requests yet. Browse mentors or teammates above to connect!
              </p>
            ) : (
              <div className="space-y-4">
                {outgoingRequests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#14213D] text-[#FCA311] font-bold text-xs flex items-center justify-center border border-[#FCA311]/30">
                          {getInitials(req.receiver.name)}
                        </div>
                        <div>
                          <Link
                            href={`/network/profile/${req.receiver.id}`}
                            className="text-xs font-bold text-[var(--text-primary)] hover:text-[#FCA311] transition"
                          >
                            To: {req.receiver.name}
                          </Link>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {req.receiver.department}
                            {req.receiver.year && ` • Year ${req.receiver.year}`}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            req.type === 'MENTORSHIP'
                              ? 'bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/30'
                              : 'bg-[#14213D]/10 dark:bg-[#14213D]/40 text-[#14213D] dark:text-[#FCA311] border-[#14213D]/20'
                          }`}
                        >
                          {req.type}
                        </span>

                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            req.status === 'ACCEPTED'
                              ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                              : req.status === 'PENDING'
                              ? 'bg-[#FCA311]/20 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/30'
                              : 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/30'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1 bg-[var(--bg-card)] p-3 rounded-xl border border-[var(--border)]">
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        Project / Goal: <span className="text-[#FCA311]">{req.projectOrGoal}</span>
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{req.message}</p>
                    </div>

                    {req.status === 'ACCEPTED' && (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span>Accepted! Email: {req.receiver.collegeEmail}</span>
                        </div>
                        <a
                          href={`mailto:${req.receiver.collegeEmail}`}
                          className="px-2.5 py-1 rounded-lg bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-[11px] font-bold transition flex items-center gap-1"
                        >
                          <Mail className="w-3 h-3" /> Email
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Send Request Modal */}
      {selectedTarget && (
        <div className="fixed inset-0 z-50 bg-[#0B1220]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--bg-modal)] border border-[var(--border)] rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative text-[var(--text-primary)]">
            <button
              onClick={() => setSelectedTarget(null)}
              className="absolute top-5 right-5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#14213D] text-[#FCA311] flex items-center justify-center font-bold text-sm border border-[#FCA311]/30">
                {getInitials(selectedTarget.name)}
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {modalType === 'MENTORSHIP' ? 'Request Mentorship' : 'Invite to Teammate Pool'}
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Target: <span className="text-[var(--text-primary)] font-bold">{selectedTarget.name}</span> (
                  {selectedTarget.department})
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitRequest} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  Project or Guidance Goal
                </label>
                <input
                  type="text"
                  required
                  value={projectOrGoal}
                  onChange={(e) => setProjectOrGoal(e.target.value)}
                  placeholder="e.g. Smart India Hackathon 2026, System Design Mock Rounds, Capstone Thesis"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  Pitch or Invitation Message
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Introduce yourself and describe how you would like to collaborate..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedTarget(null)}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-secondary)] text-xs font-semibold transition border border-[var(--border)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingRequest || !projectOrGoal.trim() || !message.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-xs font-bold transition shadow-sm disabled:opacity-50"
                >
                  {sendingRequest ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Sending...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" /> Send Invitation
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
