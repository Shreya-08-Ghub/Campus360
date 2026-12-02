'use client';

import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { PageTransition, AnimatedCard, ActionButton } from '@/components/MotionPrimitives';
import {
  Wrench,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  PlusCircle,
  Filter,
  Search,
  MapPin,
  Building2,
  AlertTriangle,
  UploadCloud,
  Image as ImageIcon,
  Check,
  RefreshCw,
  FileText,
  Sparkles,
  Layers,
  Camera,
  X,
  SlidersHorizontal,
} from 'lucide-react';

interface ReporterOrApprover {
  id: string;
  name: string;
  collegeEmail: string;
  role: string;
  department: string | null;
}

interface MaintenanceTicket {
  id: string;
  title: string;
  description: string;
  building: string;
  floor: string;
  roomOrLab: string;
  wingSide: string | null;
  equipmentType: string;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH';
  beforeImageUrl: string | null;
  afterImageUrl: string | null;
  status: 'PENDING_HOD' | 'APPROVED' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED';
  hodRemarks: string | null;
  reporterId: string;
  reporter: ReporterOrApprover;
  approvedById: string | null;
  approvedBy: ReporterOrApprover | null;
  createdAt: string;
  updatedAt: string;
}

interface TicketCounts {
  total: number;
  pendingHod: number;
  approved: number;
  inProgress: number;
  resolved: number;
}

const BUILDINGS = [
  'Main Academic Block',
  'CS/IT Wing',
  'Mechanical Block',
  'Central Library',
  'Hostel Block A',
  'Hostel Block B',
  'Admin Block',
  'Electronics & Circuits Lab Block',
];

const FLOORS = ['Ground Floor', '1st Floor', '2nd Floor', '3rd Floor', '4th Floor'];

const WINGS = ['North Wing', 'South Wing', 'East Side', 'West Side', 'Central Corridor'];

const EQUIPMENT_TYPES = [
  'Projector & Audio/Visual',
  'Desktop PC & Lab Workstations',
  'Air Conditioner & HVAC',
  'Lab Apparatus & Testing Equipment',
  'Classroom Seating & Benches',
  'Network / Wi-Fi Access Point',
  'Electrical & Light Fixture',
  'Water Cooler & Plumbing',
];

export default function MaintenancePage() {
  const { currentUser } = useAuth();
  const isHOD = currentUser?.role === 'HOD';

  // Navigation tab state: 'all' | 'report' | 'hodQueue'
  const [activeTab, setActiveTab] = useState<'all' | 'report' | 'hodQueue'>('all');

  // Tickets & Loading
  const [tickets, setTickets] = useState<MaintenanceTicket[]>([]);
  const [counts, setCounts] = useState<TicketCounts>({
    total: 0,
    pendingHod: 0,
    approved: 0,
    inProgress: 0,
    resolved: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [buildingFilter, setBuildingFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Report Form state
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formBuilding, setFormBuilding] = useState(BUILDINGS[0]);
  const [formFloor, setFormFloor] = useState(FLOORS[0]);
  const [formRoom, setFormRoom] = useState('');
  const [formWing, setFormWing] = useState(WINGS[0]);
  const [formEquipment, setFormEquipment] = useState(EQUIPMENT_TYPES[0]);
  const [formUrgency, setFormUrgency] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  const [formBeforeImage, setFormBeforeImage] = useState<string | null>(null);
  const [uploadingBeforeImage, setUploadingBeforeImage] = useState(false);
  const [submittingForm, setSubmittingForm] = useState(false);
  const [formSuccessMessage, setFormSuccessMessage] = useState<string | null>(null);
  const [formErrorMessage, setFormErrorMessage] = useState<string | null>(null);

  // HOD Resolve Modal state
  const [resolveModalTicket, setResolveModalTicket] = useState<MaintenanceTicket | null>(null);
  const [resolveAfterImage, setResolveAfterImage] = useState<string | null>(null);
  const [resolveRemarks, setResolveRemarks] = useState('');
  const [uploadingAfterImage, setUploadingAfterImage] = useState(false);
  const [submittingResolve, setSubmittingResolve] = useState(false);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Lightbox / Image preview modal
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const resolveFileInputRef = useRef<HTMLInputElement>(null);

  // Fetch Tickets
  const fetchTickets = async () => {
    try {
      setRefreshing(true);
      const params = new URLSearchParams();
      if (activeTab === 'hodQueue') {
        params.append('status', 'PENDING_HOD');
      } else if (statusFilter !== 'ALL') {
        params.append('status', statusFilter);
      }
      if (buildingFilter !== 'ALL') {
        params.append('building', buildingFilter);
      }

      const res = await fetch(`/api/maintenance?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setTickets(data.tickets || []);
        if (data.counts) {
          setCounts(data.counts);
        }
      }
    } catch (err) {
      console.error('Error fetching tickets:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [statusFilter, buildingFilter, activeTab]);

  // Handle Before Repair Photo Upload
  const handleBeforePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingBeforeImage(true);
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setFormBeforeImage(data.url);
      } else {
        alert(data.error || 'Failed to upload photo.');
      }
    } catch (err) {
      alert('Error uploading file. Please try again.');
    } finally {
      setUploadingBeforeImage(false);
    }
  };

  // Handle After Repair Proof Photo Upload
  const handleAfterPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingAfterImage(true);
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.url) {
        setResolveAfterImage(data.url);
      } else {
        alert(data.error || 'Failed to upload repair proof photo.');
      }
    } catch (err) {
      alert('Error uploading file. Please try again.');
    } finally {
      setUploadingAfterImage(false);
    }
  };

  // Submit New Ticket
  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrorMessage(null);
    setFormSuccessMessage(null);

    if (!formTitle.trim() || !formDesc.trim() || !formRoom.trim()) {
      setFormErrorMessage('Please complete all required fields (Title, Room Number, Description).');
      return;
    }

    if (!currentUser) {
      setFormErrorMessage('Please log in with your campus account to submit a ticket.');
      return;
    }

    try {
      setSubmittingForm(true);
      const res = await fetch('/api/maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle.trim(),
          description: formDesc.trim(),
          building: formBuilding,
          floor: formFloor,
          roomOrLab: formRoom.trim(),
          wingSide: formWing,
          equipmentType: formEquipment,
          urgency: formUrgency,
          beforeImageUrl: formBeforeImage,
          reporterId: currentUser.id,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setFormSuccessMessage('Ticket recorded successfully! Sent to HOD Approval Queue.');
        showToast('Repair ticket submitted to Department Head approval queue!');
        // Reset form
        setFormTitle('');
        setFormDesc('');
        setFormRoom('');
        setFormBeforeImage(null);
        await fetchTickets();
        setTimeout(() => {
          setActiveTab('all');
          setFormSuccessMessage(null);
        }, 1500);
      } else {
        setFormErrorMessage(data.error || 'Failed to file ticket.');
      }
    } catch (err) {
      setFormErrorMessage('Network communication error while creating ticket.');
    } finally {
      setSubmittingForm(false);
    }
  };

  // HOD Action: Approve or Reject
  const handleHodStatusUpdate = async (
    ticketId: string,
    newStatus: 'APPROVED' | 'IN_PROGRESS' | 'REJECTED',
    defaultRemark?: string
  ) => {
    if (!currentUser || !isHOD) return;

    let remark = defaultRemark;
    if (newStatus === 'REJECTED') {
      const input = prompt('Please specify the reason for rejecting this requisition:');
      if (input === null) return; // User cancelled
      remark = input.trim() || 'Declined by Head of Department.';
    } else if (newStatus === 'APPROVED' && !remark) {
      remark = prompt('Optional HOD instructions/approval note:') || 'Approved for procurement and maintenance dispatch.';
    }

    try {
      const res = await fetch(`/api/maintenance/${ticketId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          hodRemarks: remark,
          approvedById: currentUser.id,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast(`Ticket status updated to ${newStatus}!`);
        await fetchTickets();
      } else {
        alert(data.error || 'Failed to update ticket status.');
      }
    } catch (err) {
      alert('Error updating ticket.');
    }
  };

  // HOD Action: Finalize Resolution with Proof Photo
  const handleFinalizeResolution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolveModalTicket || !currentUser || !isHOD) return;

    try {
      setSubmittingResolve(true);
      const res = await fetch(`/api/maintenance/${resolveModalTicket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'RESOLVED',
          hodRemarks: resolveRemarks.trim() || 'Repaired, tested, and verified operational by facility supervisor.',
          afterImageUrl: resolveAfterImage,
          approvedById: currentUser.id,
        }),
      });

      const data = await res.json();
      if (data.success) {
        showToast('Repair proof uploaded and ticket marked as RESOLVED!');
        setResolveModalTicket(null);
        setResolveAfterImage(null);
        setResolveRemarks('');
        await fetchTickets();
      } else {
        alert(data.error || 'Failed to resolve ticket.');
      }
    } catch (err) {
      alert('Network error while resolving ticket.');
    } finally {
      setSubmittingResolve(false);
    }
  };

  // Helper Badge Colors in Custom Palette
  const getStatusBadge = (status: MaintenanceTicket['status']) => {
    switch (status) {
      case 'PENDING_HOD':
        return {
          label: 'Pending HOD Approval',
          classes: 'bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/30',
          dot: 'bg-[#FCA311]',
        };
      case 'APPROVED':
        return {
          label: 'Approved by HOD',
          classes: 'bg-[#14213D]/10 dark:bg-[#14213D]/40 text-[#14213D] dark:text-[#FCA311] border-[#14213D]/20 dark:border-[#FCA311]/30',
          dot: 'bg-[#14213D] dark:bg-[#FCA311]',
        };
      case 'IN_PROGRESS':
        return {
          label: 'Repair In Progress',
          classes: 'bg-[#FCA311]/20 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/40',
          dot: 'bg-[#FCA311] animate-pulse',
        };
      case 'RESOLVED':
        return {
          label: 'Resolved & Verified',
          classes: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/30',
          dot: 'bg-emerald-500',
        };
      case 'REJECTED':
        return {
          label: 'Declined',
          classes: 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30',
          dot: 'bg-rose-500',
        };
    }
  };

  const getUrgencyBadge = (urgency: MaintenanceTicket['urgency']) => {
    switch (urgency) {
      case 'HIGH':
        return 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border-rose-500/30';
      case 'MEDIUM':
        return 'bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border-[#FCA311]/30';
      case 'LOW':
      default:
        return 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border)]';
    }
  };

  // Client-side search filtering
  const filteredTickets = tickets.filter((t) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.roomOrLab.toLowerCase().includes(q) ||
      t.equipmentType.toLowerCase().includes(q) ||
      t.building.toLowerCase().includes(q) ||
      t.reporter.name.toLowerCase().includes(q)
    );
  });

  return (
    <PageTransition className="space-y-6 pb-12">
      {/* 1. Header & Live Statistics */}
      <div className="bg-[var(--bg-card)] rounded-3xl p-6 sm:p-8 border border-[var(--border)] shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FCA311]/15 border border-[#FCA311]/30 text-xs font-bold text-[#14213D] dark:text-[#FCA311] mb-2">
              <Wrench className="w-3.5 h-3.5 text-[#FCA311]" />
              <span>Campus Maintenance & Facility Operations</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight flex items-center gap-2.5 flex-wrap">
              Infrastructure & Repair Ticketing
              {isHOD && (
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#14213D]/10 dark:bg-[#14213D]/40 text-[#14213D] dark:text-[#FCA311] border border-[#14213D]/20 dark:border-[#FCA311]/30 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#FCA311]" />
                  HOD Department Portal
                </span>
              )}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 max-w-2xl leading-relaxed">
              Report malfunctioning classroom equipment, electrical shorts, or laboratory apparatus with before/after
              photographic verification and institutional approval logs.
            </p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={fetchTickets}
              disabled={refreshing}
              className="p-2.5 rounded-xl border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
              title="Refresh Tickets"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#FCA311]' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('report')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] font-bold text-xs sm:text-sm shadow-sm transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              Report Faulty Equipment
            </button>
          </div>
        </div>

        {/* Status Counter Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6 pt-6 border-t border-[var(--border)]">
          <div className="bg-[var(--bg-elevated)] p-3 rounded-2xl border border-[var(--border)]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">Total Tickets</span>
            <span className="text-lg font-black text-[var(--text-primary)]">{counts.total}</span>
          </div>
          <div className="bg-[#FCA311]/10 p-3 rounded-2xl border border-[#FCA311]/30">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#14213D] dark:text-[#FCA311] block">
              Pending HOD
            </span>
            <span className="text-lg font-black text-[#14213D] dark:text-[#FCA311]">{counts.pendingHod}</span>
          </div>
          <div className="bg-[var(--bg-elevated)] p-3 rounded-2xl border border-[var(--border)]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] block">Approved</span>
            <span className="text-lg font-black text-[var(--text-primary)]">{counts.approved}</span>
          </div>
          <div className="bg-[#FCA311]/15 p-3 rounded-2xl border border-[#FCA311]/40">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#14213D] dark:text-[#FCA311] block">In Progress</span>
            <span className="text-lg font-black text-[#14213D] dark:text-[#FCA311]">{counts.inProgress}</span>
          </div>
          <div className="bg-emerald-500/10 p-3 rounded-2xl border border-emerald-500/30 col-span-2 sm:col-span-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 block">Resolved</span>
            <span className="text-lg font-black text-emerald-800 dark:text-emerald-200">{counts.resolved}</span>
          </div>
        </div>
      </div>

      {/* 2. Top Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--border)] pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
            activeTab === 'all'
              ? 'text-[#14213D]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
          }`}
        >
          {activeTab === 'all' && (
            <motion.div
              layoutId="maintenanceTabPill"
              className="absolute inset-0 bg-[#FCA311] rounded-xl shadow-sm -z-0"
              transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
            />
          )}
          <span className="relative z-10 flex items-center gap-2">
            <Layers className="w-4 h-4" />
            All Campus Tickets
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                activeTab === 'all' ? 'bg-[#14213D]/20 text-[#14213D]' : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]'
              }`}
            >
              {counts.total}
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('report')}
          className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
            activeTab === 'report'
              ? 'text-[#14213D]'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
          }`}
        >
          {activeTab === 'report' && (
            <motion.div
              layoutId="maintenanceTabPill"
              className="absolute inset-0 bg-[#FCA311] rounded-xl shadow-sm -z-0"
              transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
            />
          )}
          <span className="relative z-10 flex items-center gap-2">
            <PlusCircle className="w-4 h-4" />
            Report Damaged Equipment
          </span>
        </button>

        {isHOD && (
          <button
            type="button"
            onClick={() => setActiveTab('hodQueue')}
            className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shrink-0 ${
              activeTab === 'hodQueue'
                ? 'text-[#14213D]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {activeTab === 'hodQueue' && (
              <motion.div
                layoutId="maintenanceTabPill"
                className="absolute inset-0 bg-[#FCA311] rounded-xl shadow-sm -z-0"
                transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              HOD Approval Queue
              {counts.pendingHod > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500 text-white animate-pulse">
                  {counts.pendingHod} Pending
                </span>
              )}
            </span>
          </button>
        )}
      </div>

      {/* 3. REPORT FAULTY EQUIPMENT FORM TAB */}
      {activeTab === 'report' && (
        <div className="bg-[var(--bg-card)] rounded-3xl p-6 sm:p-8 border border-[var(--border)] shadow-sm max-w-4xl mx-auto">
          <div className="border-b border-[var(--border)] pb-4 mb-6">
            <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#FCA311]" />
              File Equipment Repair Requisition
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Tickets are routed to the Department Head for approval before maintenance work commences.
            </p>
          </div>

          {formSuccessMessage && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs sm:text-sm flex items-center gap-2.5 animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <span className="font-semibold">{formSuccessMessage}</span>
            </div>
          )}

          {formErrorMessage && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-800 dark:text-rose-300 text-xs sm:text-sm flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
              <span className="font-semibold">{formErrorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmitTicket} className="space-y-6">
            {/* Title & Equipment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">
                  Issue Title <span className="text-[#FCA311]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Overhead Projector HDMI Interface Not Connecting"
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">
                  Equipment Category <span className="text-[#FCA311]">*</span>
                </label>
                <select
                  value={formEquipment}
                  onChange={(e) => setFormEquipment(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                >
                  {EQUIPMENT_TYPES.map((type) => (
                    <option key={type} value={type} className="bg-[var(--bg-card)] text-[var(--text-primary)]">
                      {type}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Location Specs: Building, Floor, Room, Wing */}
            <div className="p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] space-y-4">
              <span className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#FCA311]" /> Exact Campus Location
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-secondary)] mb-1">Building</label>
                  <select
                    value={formBuilding}
                    onChange={(e) => setFormBuilding(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border)] text-xs bg-[var(--bg-card)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                  >
                    {BUILDINGS.map((b) => (
                      <option key={b} value={b} className="bg-[var(--bg-card)] text-[var(--text-primary)]">
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-secondary)] mb-1">Floor</label>
                  <select
                    value={formFloor}
                    onChange={(e) => setFormFloor(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border)] text-xs bg-[var(--bg-card)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                  >
                    {FLOORS.map((f) => (
                      <option key={f} value={f} className="bg-[var(--bg-card)] text-[var(--text-primary)]">
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-secondary)] mb-1">Room / Lab No. *</label>
                  <input
                    type="text"
                    required
                    value={formRoom}
                    onChange={(e) => setFormRoom(e.target.value)}
                    placeholder="e.g. CS Lab 302 / LH-104"
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border)] text-xs bg-[var(--bg-card)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[var(--text-secondary)] mb-1">Wing / Corridor</label>
                  <select
                    value={formWing}
                    onChange={(e) => setFormWing(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border)] text-xs bg-[var(--bg-card)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                  >
                    {WINGS.map((w) => (
                      <option key={w} value={w} className="bg-[var(--bg-card)] text-[var(--text-primary)]">
                        {w}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Urgency Selector */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2">
                Priority / Urgency Level
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  {
                    level: 'LOW',
                    desc: 'Minor cosmetic issue or low traffic utility',
                    border: 'peer-checked:border-[var(--border-strong)] peer-checked:bg-[var(--bg-elevated)]',
                  },
                  {
                    level: 'MEDIUM',
                    desc: 'Standard classroom or lab apparatus defect',
                    border: 'peer-checked:border-[#FCA311] peer-checked:bg-[#FCA311]/15',
                  },
                  {
                    level: 'HIGH',
                    desc: 'Safety hazard, active lecture or lab disruption',
                    border: 'peer-checked:border-rose-500 peer-checked:bg-rose-500/15',
                  },
                ].map((item) => (
                  <label key={item.level} className="relative cursor-pointer">
                    <input
                      type="radio"
                      name="urgency"
                      value={item.level}
                      checked={formUrgency === item.level}
                      onChange={() => setFormUrgency(item.level as any)}
                      className="sr-only peer"
                    />
                    <div
                      className={`p-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] transition-all ${item.border} peer-checked:ring-2 peer-checked:ring-offset-1`}
                    >
                      <span className="font-bold text-xs block text-[var(--text-primary)]">{item.level} PRIORITY</span>
                      <span className="text-[11px] text-[var(--text-muted)] leading-snug mt-0.5 block">{item.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">
                Detailed Problem Description <span className="text-[#FCA311]">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                placeholder="Describe symptoms, noise, error lights, or previous troubleshooting attempts..."
                className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
              />
            </div>

            {/* Photo Upload: Before Repair */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">
                Damage Evidence Photo ("Before Repair")
              </label>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleBeforePhotoUpload}
                className="hidden"
              />

              {formBeforeImage ? (
                <div className="relative inline-block rounded-2xl overflow-hidden border border-[var(--border)] shadow-sm group">
                  <img
                    src={formBeforeImage}
                    alt="Damaged equipment before repair"
                    className="w-64 h-44 object-cover"
                  />
                  <div className="absolute inset-0 bg-[#14213D]/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewImage({ url: formBeforeImage, title: 'Damage Photo Preview' })}
                      className="p-1.5 rounded-lg bg-white/20 text-white hover:bg-white/40 text-xs font-semibold"
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormBeforeImage(null)}
                      className="p-1.5 rounded-lg bg-rose-600 text-white hover:bg-rose-700 text-xs font-semibold"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 bg-[#14213D]/80 text-[#FCA311] text-[10px] font-bold px-2 py-0.5 rounded-md border border-[#FCA311]/30">
                    🔴 Damage Proof Attached
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[var(--border)] hover:border-[#FCA311] rounded-2xl p-6 text-center cursor-pointer transition-colors bg-[var(--bg-elevated)]/40 hover:bg-[var(--bg-elevated)]"
                >
                  <UploadCloud className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2" />
                  <p className="text-xs font-bold text-[var(--text-primary)]">Click to upload damaged equipment photo</p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">PNG, JPG, or WEBP up to 10MB</p>
                  {uploadingBeforeImage && (
                    <p className="text-xs font-semibold text-[#FCA311] mt-2 flex items-center justify-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Uploading image to local server...
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="pt-4 border-t border-[var(--border)] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className="px-4 py-2.5 rounded-xl border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingForm || uploadingBeforeImage}
                className="px-6 py-2.5 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] font-bold text-xs shadow-sm disabled:opacity-50 transition-all flex items-center gap-2"
              >
                {submittingForm ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Submitting Requisition...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" /> Submit Maintenance Ticket
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. TICKETS LIST (All Tickets or HOD Queue) */}
      {activeTab !== 'report' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-[var(--bg-card)] p-4 rounded-2xl border border-[var(--border)] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, equipment, room, or reporter..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Status Filter (Hidden if in hodQueue) */}
              {activeTab === 'all' && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[var(--text-muted)]">Status:</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-2.5 py-1.5 rounded-xl border border-[var(--border)] text-xs bg-[var(--bg-card)] text-[var(--text-primary)] font-medium focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20"
                  >
                    <option value="ALL">All Statuses ({counts.total})</option>
                    <option value="PENDING_HOD">Pending HOD ({counts.pendingHod})</option>
                    <option value="APPROVED">Approved ({counts.approved})</option>
                    <option value="IN_PROGRESS">In Progress ({counts.inProgress})</option>
                    <option value="RESOLVED">Resolved ({counts.resolved})</option>
                    <option value="REJECTED">Declined</option>
                  </select>
                </div>
              )}

              {/* Building Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-[var(--text-muted)]">Building:</span>
                <select
                  value={buildingFilter}
                  onChange={(e) => setBuildingFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl border border-[var(--border)] text-xs bg-[var(--bg-card)] text-[var(--text-primary)] font-medium focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 max-w-[150px] truncate"
                >
                  <option value="ALL">All Buildings</option>
                  {BUILDINGS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* HOD Special Queue Notice */}
          {activeTab === 'hodQueue' && (
            <div className="p-4 rounded-2xl bg-[var(--bg-card)] border border-[#FCA311]/40 text-[var(--text-primary)] shadow-sm flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#FCA311]/15 text-[#FCA311] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#FCA311] uppercase tracking-wider">HOD Action Queue</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Review and sign off on equipment repair requisitions submitted across departments.
                  </p>
                </div>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#FCA311]/20 text-[#14213D] dark:text-[#FCA311] shrink-0">
                {filteredTickets.length} Items Pending Review
              </span>
            </div>
          )}

          {/* Ticket Cards Grid */}
          {loading ? (
            <div className="bg-[var(--bg-card)] rounded-3xl p-12 text-center border border-[var(--border)]">
              <RefreshCw className="w-8 h-8 text-[#FCA311] animate-spin mx-auto mb-3" />
              <p className="text-sm font-bold text-[var(--text-primary)]">Loading campus maintenance tickets...</p>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="bg-[var(--bg-card)] rounded-3xl p-12 text-center border border-[var(--border)]">
              <div className="w-12 h-12 rounded-2xl bg-[var(--bg-elevated)] text-[var(--text-muted)] flex items-center justify-center mx-auto mb-3">
                <Wrench className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">No maintenance tickets matching filter</h3>
              <p className="text-xs text-[var(--text-muted)] mt-1 max-w-sm mx-auto">
                {activeTab === 'hodQueue'
                  ? 'Great news! All student and faculty maintenance requests have been cleared.'
                  : 'Try selecting another building, status, or clear your search query.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('ALL');
                  setBuildingFilter('ALL');
                  setActiveTab('all');
                }}
                className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-primary)] text-xs font-semibold transition"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTickets.map((ticket) => {
                const statusInfo = getStatusBadge(ticket.status);
                const isPendingHod = ticket.status === 'PENDING_HOD';
                const isApprovedOrProgress = ticket.status === 'APPROVED' || ticket.status === 'IN_PROGRESS';
                const isResolved = ticket.status === 'RESOLVED';
                const hasBothPhotos = ticket.beforeImageUrl && ticket.afterImageUrl;

                return (
                  <div
                    key={ticket.id}
                    className="bg-[var(--bg-card)] rounded-3xl border border-[var(--border)] shadow-sm hover:shadow-md transition-all p-5 sm:p-6"
                  >
                    {/* Top Status & Urgency Bar */}
                    <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Status Pill */}
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full border ${statusInfo.classes}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`} />
                          {statusInfo.label}
                        </span>

                        {/* Urgency Badge */}
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border tracking-wider ${getUrgencyBadge(
                            ticket.urgency
                          )}`}
                        >
                          Urgency: {ticket.urgency}
                        </span>

                        {/* Equipment Tag */}
                        <span className="text-xs font-semibold text-[var(--text-secondary)] bg-[var(--bg-elevated)] px-2.5 py-0.5 rounded-md border border-[var(--border)]">
                          {ticket.equipmentType}
                        </span>
                      </div>

                      {/* Timestamp */}
                      <span className="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(ticket.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <div className="space-y-1.5 mb-4">
                      <h3 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">
                        {ticket.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">{ticket.description}</p>
                    </div>

                    {/* Location & Reporter Specs */}
                    <div className="flex items-center gap-4 flex-wrap text-xs text-[var(--text-muted)] py-3 border-y border-[var(--border)]">
                      <span className="flex items-center gap-1.5 text-[var(--text-primary)] font-semibold">
                        <Building2 className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        {ticket.building} • {ticket.floor}
                      </span>
                      <span className="flex items-center gap-1.5 text-[var(--text-primary)] font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                        {ticket.roomOrLab} {ticket.wingSide ? `(${ticket.wingSide})` : ''}
                      </span>
                      <span className="ml-auto text-[var(--text-muted)]">
                        Reported by: <strong className="text-[var(--text-primary)]">{ticket.reporter.name}</strong> (
                        {ticket.reporter.department || 'Student'})
                      </span>
                    </div>

                    {/* HOD Remarks Display */}
                    {ticket.hodRemarks && (
                      <div className="mt-4 p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] text-xs">
                        <div className="flex items-center gap-2 font-bold text-[var(--text-primary)] mb-1">
                          <ShieldCheck className="w-4 h-4 text-[#FCA311]" />
                          HOD Endorsement & Official Notes:
                          {ticket.approvedBy && (
                            <span className="text-[11px] font-normal text-[var(--text-muted)]">
                              (by {ticket.approvedBy.name})
                            </span>
                          )}
                        </div>
                        <p className="text-[var(--text-secondary)] leading-relaxed pl-6">{ticket.hodRemarks}</p>
                      </div>
                    )}

                    {/* PHOTO EVIDENCE: Before vs. After Photo Comparison */}
                    {isResolved && hasBothPhotos ? (
                      <div className="mt-5 p-4 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)]">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-[#FCA311]" />
                            Before vs. After Repair Photographic Audit
                          </span>
                          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                            Verified Fix
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Before Photo */}
                          <div className="space-y-1">
                            <span className="text-[11px] font-bold text-rose-500 flex items-center gap-1">
                              🔴 Before Repair: Damaged Equipment
                            </span>
                            <div
                              onClick={() =>
                                setPreviewImage({
                                  url: ticket.beforeImageUrl!,
                                  title: `Before Repair: ${ticket.title}`,
                                })
                              }
                              className="relative h-48 rounded-xl overflow-hidden border border-rose-500/30 bg-black cursor-pointer group"
                            >
                              <img
                                src={ticket.beforeImageUrl!}
                                alt="Damaged equipment before repair"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">
                                Click to Expand
                              </div>
                            </div>
                          </div>

                          {/* After Photo */}
                          <div className="space-y-1">
                            <span className="text-[11px] font-bold text-emerald-500 flex items-center gap-1">
                              🟢 After Repair: Verified Working State
                            </span>
                            <div
                              onClick={() =>
                                setPreviewImage({
                                  url: ticket.afterImageUrl!,
                                  title: `After Repair: ${ticket.title}`,
                                })
                              }
                              className="relative h-48 rounded-xl overflow-hidden border border-emerald-500/30 bg-black cursor-pointer group"
                            >
                              <img
                                src={ticket.afterImageUrl!}
                                alt="Repaired equipment verified"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold">
                                Click to Expand
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      ticket.beforeImageUrl && (
                        <div className="mt-4 flex items-center gap-3">
                          <div
                            onClick={() =>
                              setPreviewImage({
                                url: ticket.beforeImageUrl!,
                                title: `Damage Evidence: ${ticket.title}`,
                              })
                            }
                            className="relative w-32 h-20 rounded-xl overflow-hidden border border-[var(--border)] cursor-pointer group shrink-0"
                          >
                            <img
                              src={ticket.beforeImageUrl}
                              alt="Damaged item"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-bold">
                              Inspect Photo
                            </div>
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">
                            <p className="font-semibold text-[var(--text-primary)]">Photographic Evidence Attached</p>
                            <p className="text-[11px]">Click preview thumbnail to inspect damage.</p>
                          </div>
                        </div>
                      )
                    )}

                    {/* HOD ACTION CONTROLS */}
                    {isHOD && (
                      <div className="mt-5 pt-4 border-t border-[var(--border)] flex items-center justify-between flex-wrap gap-3">
                        <div className="flex items-center gap-1.5 text-xs text-[#FCA311] font-bold">
                          <ShieldCheck className="w-4 h-4" />
                          HOD Authority:
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {isPendingHod && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  handleHodStatusUpdate(
                                    ticket.id,
                                    'APPROVED',
                                    'Approved by Head of Department. Dispatched to technician.'
                                  )
                                }
                                className="px-3.5 py-1.5 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" /> Approve Request
                              </button>

                              <button
                                type="button"
                                onClick={() => handleHodStatusUpdate(ticket.id, 'REJECTED')}
                                className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30 font-bold text-xs transition-colors flex items-center gap-1.5"
                              >
                                <XCircle className="w-3.5 h-3.5" /> Decline
                              </button>
                            </>
                          )}

                          {ticket.status === 'APPROVED' && (
                            <button
                              type="button"
                              onClick={() =>
                                handleHodStatusUpdate(
                                  ticket.id,
                                  'IN_PROGRESS',
                                  'Technician assigned and parts ordered. Work in progress.'
                                )
                              }
                              className="px-3.5 py-1.5 rounded-xl bg-[#14213D] dark:bg-[#1B2D4D] text-white hover:bg-[#1B2D4D] font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
                            >
                              <Wrench className="w-3.5 h-3.5 text-[#FCA311]" /> Mark In Progress
                            </button>
                          )}

                          {isApprovedOrProgress && (
                            <button
                              type="button"
                              onClick={() => {
                                setResolveModalTicket(ticket);
                                setResolveAfterImage(null);
                                setResolveRemarks('');
                              }}
                              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5"
                            >
                              <Sparkles className="w-3.5 h-3.5" /> Upload Repair Proof & Mark Resolved
                            </button>
                          )}

                          {isResolved && (
                            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4" /> Work Order Completed & Archived
                            </span>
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
      )}

      {/* 5. HOD RESOLUTION MODAL / DRAWER */}
      {resolveModalTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14213D]/70 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-[var(--bg-modal)] rounded-3xl max-w-lg w-full p-4 sm:p-6 shadow-2xl border border-[var(--border)] space-y-5 animate-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-[var(--text-primary)] text-sm">Upload Repair Proof & Resolve</h3>
                  <p className="text-[11px] text-[var(--text-muted)]">Ticket: {resolveModalTicket.title}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResolveModalTicket(null)}
                className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFinalizeResolution} className="space-y-4">
              {/* After Photo Upload */}
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">
                  Repaired Equipment Verification Photo <span className="text-[#FCA311]">*</span>
                </label>
                <input
                  type="file"
                  ref={resolveFileInputRef}
                  accept="image/*"
                  onChange={handleAfterPhotoUpload}
                  className="hidden"
                />

                {resolveAfterImage ? (
                  <div className="relative rounded-2xl overflow-hidden border border-[var(--border)] group h-40">
                    <img src={resolveAfterImage} alt="Repair proof" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-[#14213D]/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => resolveFileInputRef.current?.click()}
                        className="px-3 py-1 rounded-lg bg-[var(--bg-card)] text-[var(--text-primary)] text-xs font-bold"
                      >
                        Change Photo
                      </button>
                    </div>
                    <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10px]">
                      🟢 Verified Proof Attached
                    </span>
                  </div>
                ) : (
                  <div
                    onClick={() => resolveFileInputRef.current?.click()}
                    className="border-2 border-dashed border-emerald-500/30 hover:border-emerald-500 rounded-2xl p-5 text-center cursor-pointer transition-colors bg-emerald-500/10 hover:bg-emerald-500/15"
                  >
                    <Camera className="w-7 h-7 text-emerald-500 mx-auto mb-1.5" />
                    <p className="text-xs font-bold text-[var(--text-primary)]">Upload Photo of Fixed / Working Device</p>
                    <p className="text-[11px] text-[var(--text-muted)]">Allows students to verify completion</p>
                    {uploadingAfterImage && (
                      <p className="text-xs font-semibold text-emerald-500 mt-2 flex items-center justify-center gap-1.5">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Uploading proof photo...
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* HOD Closing Remarks */}
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-1.5">
                  Resolution Notes / Work Order Summary
                </label>
                <textarea
                  rows={3}
                  value={resolveRemarks}
                  onChange={(e) => setResolveRemarks(e.target.value)}
                  placeholder="e.g. Replaced internal cooling fan and refreshed thermal paste. Verified operating temperature normal."
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                />
              </div>

              <div className="pt-3 border-t border-[var(--border)] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResolveModalTicket(null)}
                  className="px-3.5 py-2 rounded-xl border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingResolve || uploadingAfterImage}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  {submittingResolve ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Resolving Ticket...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Resolution & Close
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. LIGHTBOX / PHOTO PREVIEW MODAL */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1220]/80 backdrop-blur-md animate-in fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-3xl max-h-[90vh] bg-[var(--bg-card)] rounded-3xl overflow-hidden p-2 shadow-2xl border border-[var(--border)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-3 border-b border-[var(--border)] text-[var(--text-primary)]">
              <span className="font-bold text-xs sm:text-sm">{previewImage.title}</span>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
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
        <div className="fixed bottom-6 right-6 z-50 bg-[var(--bg-card)] text-[var(--text-primary)] px-4 py-3 rounded-2xl shadow-2xl border border-[#FCA311]/40 flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom-4 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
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
