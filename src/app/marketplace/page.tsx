'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { PageTransition } from '@/components/MotionPrimitives';
import {
  ShoppingBag,
  Tag,
  PlusCircle,
  Search,
  Filter,
  Check,
  X,
  Mail,
  ExternalLink,
  Sparkles,
  Loader2,
  Calendar,
  Building2,
  Image as ImageIcon,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  ArrowRight,
  Package,
  RefreshCw,
} from 'lucide-react';

interface Seller {
  id: string;
  name: string;
  collegeEmail: string;
  role: string;
  department: string | null;
  year: number | null;
}

interface MarketplaceItem {
  id: string;
  title: string;
  description: string;
  price: number;
  listingType: 'SELL' | 'RENT';
  rentDuration: string | null;
  category: string;
  condition: string;
  imageUrl: string | null;
  status: 'AVAILABLE' | 'SOLD_OR_RENTED';
  createdAt: string;
  seller: Seller;
}

const CATEGORIES = [
  'All Categories',
  'Textbooks',
  'Electronics & Lab Kits',
  'Drafters & Calculators',
  'Hostel Essentials',
  'Cycles & Gear',
  'Other',
];

export default function MarketplacePage() {
  const { currentUser } = useAuth();

  // Filter State
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ALL' | 'SELL' | 'RENT'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'AVAILABLE' | 'ALL'>('AVAILABLE');

  // Contact Seller Modal State
  const [contactItem, setContactItem] = useState<MarketplaceItem | null>(null);

  // Post Item Modal State
  const [showPostModal, setShowPostModal] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postDesc, setPostDesc] = useState('');
  const [postPrice, setPostPrice] = useState('');
  const [postType, setPostType] = useState<'SELL' | 'RENT'>('SELL');
  const [postRentDuration, setPostRentDuration] = useState('Per Semester');
  const [postCategory, setPostCategory] = useState('Drafters & Calculators');
  const [postCondition, setPostCondition] = useState('Like New');
  const [postImage, setPostImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Fetch Marketplace Items
  const fetchItems = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (activeTab !== 'ALL') params.set('listingType', activeTab);
      if (selectedCategory !== 'All Categories') params.set('category', selectedCategory);
      if (statusFilter !== 'ALL') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await fetch(`/api/marketplace?${params.toString()}`);
      const data = await res.json();
      if (data.items) {
        setItems(data.items);
      }
    } catch (err) {
      console.error('Failed to load marketplace items:', err);
    } finally {
      setLoading(false);
    }
  }, [activeTab, selectedCategory, statusFilter, search]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Image Selection
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPostImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeSelectedImage = () => {
    setPostImage(null);
    setImagePreview(null);
  };

  // Toggle Item Status (Sold/Available)
  const handleToggleStatus = async (item: MarketplaceItem) => {
    const nextStatus = item.status === 'AVAILABLE' ? 'SOLD_OR_RENTED' : 'AVAILABLE';
    try {
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, status: nextStatus } : i))
      );

      const res = await fetch(`/api/marketplace/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!res.ok) {
        fetchItems();
      } else {
        showToast(nextStatus === 'SOLD_OR_RENTED' ? 'Item marked as completed!' : 'Item relisted as available!');
      }
    } catch (err) {
      console.error('Failed to update item status:', err);
      fetchItems();
    }
  };

  // Submit New Listing
  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      alert('Please select a demo user in the top bar to post an item.');
      return;
    }

    try {
      setPosting(true);
      let uploadedImageUrl: string | null = null;

      if (postImage) {
        const formData = new FormData();
        formData.append('file', postImage);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (uploadData.url) {
          uploadedImageUrl = uploadData.url;
        }
      }

      const res = await fetch('/api/marketplace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: postTitle.trim(),
          description: postDesc.trim(),
          price: parseFloat(postPrice),
          listingType: postType,
          rentDuration: postType === 'RENT' ? postRentDuration : null,
          category: postCategory,
          condition: postCondition,
          imageUrl: uploadedImageUrl,
          sellerId: currentUser.id,
        }),
      });

      const data = await res.json();
      if (data.item) {
        setShowPostModal(false);
        setPostTitle('');
        setPostDesc('');
        setPostPrice('');
        removeSelectedImage();
        fetchItems();
        showToast('Marketplace item published successfully!');
      } else if (data.error) {
        alert(data.error);
      }
    } catch (err) {
      console.error('Failed to publish marketplace listing:', err);
      alert('Failed to publish listing.');
    } finally {
      setPosting(false);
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
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-[#FCA311]/15 text-[#14213D] dark:text-[#FCA311] border border-[#FCA311]/30 flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-[#FCA311]" /> Campus Marketplace
              </span>
              <span className="text-[var(--text-muted)] text-xs font-semibold">• Direct Peer-to-Peer Exchange</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              Buy, Sell & Rent Campus Hub
            </h1>
            <p className="text-[var(--text-secondary)] text-sm mt-1 max-w-2xl leading-relaxed">
              Buy textbooks from seniors, rent engineering mini-drafters or cycles for a semester, and exchange lab equipment safely within campus boundaries.
            </p>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setShowPostModal(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-sm font-bold transition shadow-sm shrink-0"
            >
              <PlusCircle className="w-4 h-4" /> Post Item to Marketplace
            </button>
          </div>
        </div>
      </div>

      {/* Tabs and Filter Bar */}
      <div className="space-y-4">
        {/* Type Tabs with Animated Pill */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
            {[
              { id: 'ALL', label: 'All Listings' },
              { id: 'SELL', label: 'Buy (For Sale)' },
              { id: 'RENT', label: 'Rent (Short-Term)' },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`relative px-4 py-2 rounded-xl text-xs font-bold transition ${
                    isActive
                      ? 'text-[#14213D]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="marketplaceTabPill"
                      className="absolute inset-0 bg-[#FCA311] rounded-xl shadow-sm -z-0"
                      transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Available vs All Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setStatusFilter(statusFilter === 'AVAILABLE' ? 'ALL' : 'AVAILABLE')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                statusFilter === 'AVAILABLE'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)]'
              }`}
            >
              {statusFilter === 'AVAILABLE' ? 'Available Items Only' : 'Showing All (Inc. Sold)'}
            </button>
          </div>
        </div>

        {/* Secondary Filter: Search & Category */}
        <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-sm">
          {/* Search Input */}
          <div className="relative flex-1 sm:max-w-md">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by item title or description (e.g. Drafter, CLRS, Calculator)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311]"
            />
          </div>

          {/* Category Dropdown */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[#FCA311]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-[var(--bg-card)]">
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Listing Cards Grid */}
      {loading ? (
        <div className="py-20 text-center space-y-3 bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl">
          <Loader2 className="w-8 h-8 text-[#FCA311] animate-spin mx-auto" />
          <p className="text-[var(--text-muted)] text-sm">Loading campus marketplace...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="py-20 text-center space-y-3 bg-[var(--bg-card)] border border-[var(--border)] rounded-3xl">
          <ShoppingBag className="w-10 h-10 text-[var(--text-muted)] mx-auto" />
          <p className="text-[var(--text-primary)] font-bold">No items found</p>
          <p className="text-[var(--text-muted)] text-xs max-w-sm mx-auto">
            Try adjusting your search filters or be the first to post a textbook, calculator, or bicycle for rent!
          </p>
          {(activeTab !== 'ALL' ||
            selectedCategory !== 'All Categories' ||
            statusFilter !== 'AVAILABLE' ||
            search.trim() !== '') && (
            <button
              type="button"
              onClick={() => {
                setActiveTab('ALL');
                setSelectedCategory('All Categories');
                setStatusFilter('AVAILABLE');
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => {
            const isOwner = currentUser?.id === item.seller.id;
            const isRent = item.listingType === 'RENT';
            const isSold = item.status === 'SOLD_OR_RENTED';

            return (
              <div
                key={item.id}
                className={`bg-[var(--bg-card)] border rounded-3xl overflow-hidden transition shadow-sm flex flex-col justify-between ${
                  isSold
                    ? 'border-[var(--border)] opacity-60'
                    : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div>
                  {/* Photo with Overlay Badges */}
                  <div className="relative h-48 bg-black flex items-center justify-center overflow-hidden border-b border-[var(--border)]">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full h-full object-cover hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <div className="text-center space-y-1 text-[var(--text-muted)]">
                        <Package className="w-10 h-10 mx-auto" />
                        <span className="text-[11px]">No Photo Uploaded</span>
                      </div>
                    )}

                    {/* Top Left: Sell vs Rent Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span
                        className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider shadow-sm ${
                          isRent
                            ? 'bg-[#FCA311] text-[#14213D]'
                            : 'bg-[#14213D] text-white border border-[#FCA311]/40'
                        }`}
                      >
                        {isRent ? 'FOR RENT' : 'FOR SALE'}
                      </span>

                      <span className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-[#14213D]/90 text-[var(--text-primary)] backdrop-blur border border-[var(--border)]">
                        {item.condition}
                      </span>
                    </div>

                    {/* Top Right: Status Badge if Sold */}
                    {isSold && (
                      <div className="absolute top-3 right-3">
                        <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold bg-rose-500 text-white shadow">
                          {isRent ? 'RENTED OUT' : 'SOLD'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="p-5 space-y-3">
                    {/* Category & Price */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--text-secondary)] bg-[var(--bg-elevated)] px-2.5 py-0.5 rounded-lg border border-[var(--border)]">
                        {item.category}
                      </span>

                      <div className="text-right">
                        <span className="text-lg font-black text-emerald-500">
                          ₹{item.price}
                        </span>
                        {isRent && item.rentDuration && (
                          <span className="text-[11px] text-[var(--text-muted)] font-normal">
                            {' '}
                            / {item.rentDuration.replace('Per ', '')}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="text-base font-bold text-[var(--text-primary)] tracking-tight line-clamp-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)] mt-1 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    {/* Seller Information */}
                    <div className="pt-2 text-xs text-[var(--text-muted)] flex items-center justify-between border-t border-[var(--border)]">
                      <div>
                        <span>Seller: </span>
                        <Link
                          href={`/network/profile/${item.seller.id}`}
                          className="text-[var(--text-primary)] font-semibold hover:text-[#FCA311] transition"
                        >
                          {item.seller.name}
                        </Link>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {item.seller.department}
                          {item.seller.year && ` • Year ${item.seller.year}`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="p-5 pt-0">
                  {isOwner ? (
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(item)}
                      className="w-full py-2.5 px-4 rounded-2xl text-xs font-semibold transition border border-[var(--border)] bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-primary)] flex items-center justify-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-[#FCA311]" />
                      {item.status === 'AVAILABLE'
                        ? isRent
                          ? 'Mark as Rented Out'
                          : 'Mark as Sold'
                        : 'Relist as Available'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isSold}
                      onClick={() => setContactItem(item)}
                      className="w-full py-2.5 px-4 rounded-2xl bg-[#FCA311] hover:bg-[#e5940f] disabled:opacity-50 text-[#14213D] text-xs font-bold transition shadow-sm flex items-center justify-center gap-1.5"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      {isRent ? 'Contact Renter' : 'Contact Seller'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Contact Seller Modal */}
      {contactItem && (
        <div className="fixed inset-0 z-50 bg-[#0B1220]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--bg-modal)] border border-[var(--border)] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl relative text-[var(--text-primary)]">
            <button
              onClick={() => setContactItem(null)}
              className="absolute top-5 right-5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#14213D] text-[#FCA311] flex items-center justify-center font-bold text-sm border border-[#FCA311]/30">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">Contact Campus Peer</h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Regarding: <span className="text-[var(--text-primary)] font-bold">{contactItem.title}</span>
                </p>
              </div>
            </div>

            <div className="bg-[var(--bg-elevated)] p-4 rounded-2xl border border-[var(--border)] space-y-3 text-xs">
              <div>
                <span className="text-[var(--text-muted)] block uppercase font-bold text-[10px]">
                  Owner / Seller
                </span>
                <span className="text-[var(--text-primary)] font-semibold text-sm">
                  {contactItem.seller.name} ({contactItem.seller.department})
                </span>
              </div>

              <div>
                <span className="text-[var(--text-muted)] block uppercase font-bold text-[10px]">
                  College Email
                </span>
                <a
                  href={`mailto:${contactItem.seller.collegeEmail}?subject=[Campus 360 Marketplace] Regarding "${contactItem.title}"`}
                  className="text-[#FCA311] hover:underline font-semibold flex items-center gap-1.5 mt-0.5"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{contactItem.seller.collegeEmail}</span>
                </a>
              </div>

              <div className="pt-2 border-t border-[var(--border)] text-[11px] text-[var(--text-muted)] space-y-1">
                <p className="font-semibold text-[var(--text-primary)] flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-[#FCA311]" /> Safe Campus Meetup Tip:
                </p>
                <p>
                  Always inspect the item in person and hand over cash or UPI at well-lit campus landmarks like the Central Library, Canteen, or Department Reception.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setContactItem(null)}
                className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-secondary)] text-xs font-semibold transition border border-[var(--border)]"
              >
                Close
              </button>
              <a
                href={`mailto:${contactItem.seller.collegeEmail}?subject=[Campus 360 Marketplace] Regarding "${contactItem.title}"&body=Hi ${contactItem.seller.name},%0D%0A%0D%0AI saw your listing for "${contactItem.title}" on Campus 360 and would like to ${contactItem.listingType === 'RENT' ? 'rent' : 'purchase'} it.%0D%0A%0D%0ACan we meet on campus?%0D%0A%0D%0AThanks!`}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-xs font-bold transition shadow-sm"
              >
                <Mail className="w-3.5 h-3.5" /> Launch Email Client
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Post Item Modal */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-[#0B1220]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--bg-modal)] border border-[var(--border)] rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto text-[var(--text-primary)]">
            <button
              onClick={() => setShowPostModal(false)}
              className="absolute top-5 right-5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#14213D] text-[#FCA311] flex items-center justify-center font-bold text-sm border border-[#FCA311]/30">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">Post Marketplace Listing</h3>
                <p className="text-xs text-[var(--text-muted)]">Sell or rent textbooks, calculators, and lab tools</p>
              </div>
            </div>

            <form onSubmit={handlePostSubmit} className="space-y-3.5 pt-2">
              {/* Type Toggle: Sell vs Rent */}
              <div className="flex items-center gap-3 p-1 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setPostType('SELL')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition ${
                    postType === 'SELL'
                      ? 'bg-[#FCA311] text-[#14213D] shadow'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  I Want to Sell (Permanent)
                </button>
                <button
                  type="button"
                  onClick={() => setPostType('RENT')}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition ${
                    postType === 'RENT'
                      ? 'bg-[#FCA311] text-[#14213D] shadow'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  I Want to Rent (Short-Term)
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  Item Title
                </label>
                <input
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="e.g. Casio fx-991EX Classwiz Calculator / Mini Drafter"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                    Price (in ₹)
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="1"
                    value={postPrice}
                    onChange={(e) => setPostPrice(e.target.value)}
                    placeholder="e.g. 450"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311]"
                  />
                </div>

                {postType === 'RENT' ? (
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                      Rent Duration
                    </label>
                    <select
                      value={postRentDuration}
                      onChange={(e) => setPostRentDuration(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[#FCA311]"
                    >
                      <option value="Per Day" className="bg-[var(--bg-card)]">Per Day</option>
                      <option value="Per Week" className="bg-[var(--bg-card)]">Per Week</option>
                      <option value="Per Month" className="bg-[var(--bg-card)]">Per Month</option>
                      <option value="Per Semester" className="bg-[var(--bg-card)]">Per Semester</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                      Condition
                    </label>
                    <select
                      value={postCondition}
                      onChange={(e) => setPostCondition(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[#FCA311]"
                    >
                      <option value="Like New" className="bg-[var(--bg-card)]">Like New</option>
                      <option value="Good" className="bg-[var(--bg-card)]">Good</option>
                      <option value="Used" className="bg-[var(--bg-card)]">Used</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                    Category
                  </label>
                  <select
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[#FCA311]"
                  >
                    <option value="Drafters & Calculators" className="bg-[var(--bg-card)]">Drafters & Calculators</option>
                    <option value="Textbooks" className="bg-[var(--bg-card)]">Textbooks</option>
                    <option value="Electronics & Lab Kits" className="bg-[var(--bg-card)]">Electronics & Lab Kits</option>
                    <option value="Cycles & Gear" className="bg-[var(--bg-card)]">Cycles & Gear</option>
                    <option value="Hostel Essentials" className="bg-[var(--bg-card)]">Hostel Essentials</option>
                    <option value="Other" className="bg-[var(--bg-card)]">Other</option>
                  </select>
                </div>

                {postType === 'RENT' && (
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                      Condition
                    </label>
                    <select
                      value={postCondition}
                      onChange={(e) => setPostCondition(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[#FCA311]"
                    >
                      <option value="Like New" className="bg-[var(--bg-card)]">Like New</option>
                      <option value="Good" className="bg-[var(--bg-card)]">Good</option>
                      <option value="Used" className="bg-[var(--bg-card)]">Used</option>
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  Item Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={postDesc}
                  onChange={(e) => setPostDesc(e.target.value)}
                  placeholder="Mention key details, edition number, battery state, or pickup landmark..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] text-xs placeholder-[var(--text-muted)] focus:outline-none focus:border-[#FCA311] resize-none"
                />
              </div>

              {/* Photo Upload */}
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1">
                  Product Photo (Optional)
                </label>
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-primary)] text-xs font-bold border border-[var(--border)] transition">
                    <ImageIcon className="w-4 h-4 text-[#FCA311]" />
                    <span>Choose Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                  {imagePreview && (
                    <div className="relative inline-block">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-10 w-10 object-cover rounded-xl border border-[var(--border)]"
                      />
                      <button
                        type="button"
                        onClick={removeSelectedImage}
                        className="absolute -top-1.5 -right-1.5 p-0.5 rounded-full bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)]"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] hover:bg-[var(--border)] text-[var(--text-secondary)] text-xs font-semibold transition border border-[var(--border)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={posting || !postTitle.trim() || !postPrice}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#FCA311] hover:bg-[#e5940f] text-[#14213D] text-xs font-bold transition shadow-sm disabled:opacity-50"
                >
                  {posting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Publishing...
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" /> Publish Item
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
