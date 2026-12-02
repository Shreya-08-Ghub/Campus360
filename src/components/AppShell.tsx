'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { User, Role } from '@/types';
import {
  LayoutDashboard,
  Search,
  Users,
  Wrench,
  Share2,
  BookOpen,
  ShoppingBag,
  GraduationCap,
  ChevronDown,
  Menu,
  X,
  Sparkles,
  LogOut,
  LogIn,
  CheckCircle2,
  UserCheck,
  ShieldCheck,
  Briefcase,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard Overview', href: '/', icon: LayoutDashboard },
  { name: 'Smart Lost & Found', href: '/lost-found', icon: Search },
  { name: 'Mentorship & Teammates', href: '/mentors', icon: Users },
  {
    name: 'Maintenance & Repairs',
    href: '/maintenance',
    icon: Wrench,
    hodBadge: true,
  },
  { name: 'Academic Network', href: '/network', icon: Share2 },
  { name: 'Study & PYQ Vault', href: '/vault', icon: BookOpen },
  { name: 'Campus Marketplace', href: '/marketplace', icon: ShoppingBag },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { currentUser, isLoading, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Protected route guard: Redirect to /login if unauthenticated
  useEffect(() => {
    if (!isLoading && !currentUser && pathname !== '/login') {
      router.push('/login');
    }
  }, [currentUser, isLoading, pathname, router]);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const getRoleBadgeClasses = (role?: Role) => {
    switch (role) {
      case 'HOD':
        return 'bg-[#FCA311]/20 text-[#FCA311] border-[#FCA311]/40';
      case 'FACULTY':
        return 'bg-[#0D6EFD]/15 text-[#0D6EFD] dark:text-[#6EA8FE] border-[#0D6EFD]/30';
      case 'MAINTENANCE':
        return 'bg-[#FCA311]/20 text-[#FCA311] border-[#FCA311]/40';
      case 'STUDENT':
      default:
        return 'bg-[var(--border)] text-[var(--text-primary)] border-[var(--border-strong)]';
    }
  };

  const getRoleIcon = (role?: Role) => {
    switch (role) {
      case 'HOD':
        return ShieldCheck;
      case 'FACULTY':
        return Briefcase;
      case 'MAINTENANCE':
        return Wrench;
      case 'STUDENT':
      default:
        return GraduationCap;
    }
  };

  const isHOD = currentUser?.role === 'HOD';

  if (pathname === '/login') {
    return <main className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">{children}</main>;
  }

  // If loading or unauthenticated on protected routes, show a clean centered loader
  if (isLoading || !currentUser) {
    return (
      <main className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#14213D] text-[#FCA311] border border-[#FCA311]/40 flex items-center justify-center animate-pulse">
            <GraduationCap className="w-6 h-6" />
          </div>
          <span className="text-xs font-semibold text-[var(--text-muted)]">Verifying session...</span>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col antialiased transition-colors duration-250">
      {/* Glassmorphic Top Navbar */}
      <header className="sticky top-0 z-40 bg-[var(--bg-chrome)] border-b border-[var(--border)] shadow-card backdrop-blur-md transition-colors duration-250">
        <div className="px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          {/* Left: Mobile Toggle & Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors focus:outline-none"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#FCA311]" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link href="/" className="flex items-center gap-2.5 group shrink-0">
              <motion.div
                whileHover={{ rotate: 8, scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="w-9 h-9 rounded-xl bg-[#14213D] text-[#FCA311] border border-[#FCA311]/40 flex items-center justify-center shadow-sm font-black"
              >
                <GraduationCap className="w-5 h-5" />
              </motion.div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-[var(--text-primary)] flex items-center gap-1">
                  Campus <span className="text-[#FCA311]">360</span>
                </span>
                <span className="hidden sm:inline text-[9px] uppercase font-bold text-[var(--text-muted)] tracking-wider -mt-1">
                  Zeal Ecosystem
                </span>
              </div>
            </Link>
          </div>

          {/* Right: Theme Switcher, Demo Role Switcher & User Profile */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Animated Sun / Moon Light-Night Toggle Button */}
            <motion.button
              type="button"
              onClick={toggleTheme}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className="p-2 sm:p-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] text-[var(--text-primary)] transition-colors shadow-card flex items-center justify-center relative overflow-hidden"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Night'} Mode`}
            >
              <motion.div
                key={theme}
                initial={{ rotate: -90, opacity: 0, scale: 0.7 }}
                animate={{ rotate: 0, opacity: 1, scale: 1 }}
                exit={{ rotate: 90, opacity: 0, scale: 0.7 }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-[#FCA311]" />
                ) : (
                  <Moon className="w-4 h-4 text-[#14213D]" />
                )}
              </motion.div>
            </motion.button>

            {/* User Profile Pill & Dropdown */}
            {currentUser ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-[var(--bg-hover)] border border-transparent hover:border-[var(--border)] transition-all"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#14213D] text-[#FCA311] border border-[#FCA311]/30 font-extrabold flex items-center justify-center text-xs shadow-sm">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div className="hidden md:flex flex-col text-left">
                    <span className="text-xs font-bold text-[var(--text-primary)] leading-tight">
                      {currentUser.name}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] leading-tight">
                      {currentUser.department || 'Campus 360'}
                    </span>
                  </div>
                  <span
                    className={`hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border ${getRoleBadgeClasses(
                      currentUser.role
                    )}`}
                  >
                    {currentUser.role}
                  </span>
                </button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 bg-[var(--bg-modal)] rounded-2xl shadow-elevated border border-[var(--border)] p-2 z-50"
                    >
                      <div className="px-3 py-2 border-b border-[var(--border)]">
                        <p className="font-bold text-xs text-[var(--text-primary)]">{currentUser.name}</p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">{currentUser.collegeEmail}</p>
                      </div>
                      <div className="py-1">
                        <Link
                          href={`/network/profile/${currentUser.id}`}
                          className="flex items-center gap-2 px-3 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-xl transition"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <UserCheck className="w-3.5 h-3.5 text-[#FCA311]" />
                          View My Profile
                        </Link>
                        <Link
                          href="/login"
                          className="flex items-center gap-2 px-3 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-xl transition"
                          onClick={() => setUserMenuOpen(false)}
                        >
                          <LogIn className="w-3.5 h-3.5 text-[#FCA311]" />
                          Switch to Custom Account
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-xs text-[var(--status-error)] hover:bg-[var(--status-error-bg)] rounded-xl transition-colors font-semibold"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)] transition-colors shadow-sm"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Body with Collapsible Sidebar + Content */}
      <div className="flex-1 flex">
        {/* Desktop Collapsible Left Sidebar */}
        <motion.aside
          animate={{ width: sidebarCollapsed ? 80 : 256 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className="hidden lg:flex flex-col border-r border-[var(--border)] bg-[var(--bg-chrome)] p-3 shrink-0 relative overflow-hidden"
        >
          {/* Collapse Toggle Button */}
          <div className="flex items-center justify-between mb-3 px-2 py-1">
            {!sidebarCollapsed && (
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Campus Modules
              </span>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className={`p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] border border-transparent hover:border-[var(--border)] transition ${
                sidebarCollapsed ? 'mx-auto' : ''
              }`}
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Items with layoutId Active Pill */}
          <nav className="flex-1 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              const showHodBadge = item.hodBadge && isHOD;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={sidebarCollapsed ? item.name : undefined}
                  className={`group relative flex items-center ${
                    sidebarCollapsed ? 'justify-center px-2 py-3' : 'justify-between px-3.5 py-2.5'
                  } rounded-xl text-xs font-bold transition-colors z-10 ${
                    isActive
                      ? 'text-[#14213D]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {/* Shared-Element Active Tab Pill in Orange (#FCA311) */}
                  {isActive && (
                    <motion.div
                      layoutId="activeNavPill"
                      className="absolute inset-0 bg-[#FCA311] rounded-xl shadow-card -z-10"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    />
                  )}

                  <div className={`flex items-center gap-3 min-w-0 ${sidebarCollapsed ? 'justify-center' : ''}`}>
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                        isActive ? 'text-[#14213D]' : 'text-[var(--text-secondary)] group-hover:text-[#FCA311]'
                      }`}
                    />
                    {!sidebarCollapsed && <span className="truncate">{item.name}</span>}
                  </div>

                  {!sidebarCollapsed && showHodBadge && (
                    <span
                      className={`text-[9px] uppercase px-1.5 py-0.5 rounded-md font-extrabold tracking-wider ${
                        isActive
                          ? 'bg-[#14213D]/20 text-[#14213D]'
                          : 'bg-[#FCA311]/20 text-[#FCA311] border border-[#FCA311]/30'
                      }`}
                    >
                      HOD
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* User Quick Info Box at bottom of Sidebar */}
          {currentUser && (
            <div className="mt-auto pt-3 border-t border-[var(--border)]">
              {sidebarCollapsed ? (
                <div
                  className="w-10 h-10 mx-auto rounded-xl bg-[#14213D] text-[#FCA311] border border-[#FCA311]/40 font-black flex items-center justify-center text-xs shadow-sm cursor-pointer"
                  title={`${currentUser.name} (${currentUser.role})`}
                >
                  {currentUser.name.charAt(0)}
                </div>
              ) : (
                <div className="p-3 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl shadow-card">
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="w-2 h-2 rounded-full bg-[#FCA311] animate-ping" />
                    <span className="text-[11px] font-bold text-[var(--text-primary)]">Live Campus Session</span>
                  </div>
                  <p className="text-xs font-bold text-[var(--text-primary)] truncate">{currentUser.name}</p>
                  <p className="text-[10px] text-[var(--text-muted)] truncate">{currentUser.collegeEmail}</p>
                  {currentUser.lookingForTeam && (
                    <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-[#14213D] bg-[#FCA311]/30 dark:text-[#FCA311] dark:bg-[#FCA311]/15 px-2 py-0.5 rounded-full border border-[#FCA311]/40">
                      🤝 Looking for Team
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </motion.aside>

        {/* Mobile Slide-Over Navigation Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setMobileMenuOpen(false)}
              />

              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="relative w-72 bg-[var(--bg-chrome)] border-r border-[var(--border)] flex flex-col p-4 z-10 shadow-elevated"
              >
                <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                  <span className="font-extrabold text-sm text-[var(--text-primary)]">Campus 360 Modules</span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-3 space-y-1.5 flex-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    const showHodBadge = item.hodBadge && isHOD;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                          isActive
                            ? 'bg-[#FCA311] text-[#14213D] shadow-sm'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon className="w-4 h-4 shrink-0" />
                          <span className="truncate">{item.name}</span>
                        </div>
                        {showHodBadge && (
                          <span
                            className={`text-[9px] uppercase px-1.5 py-0.5 rounded-md font-extrabold ${
                              isActive ? 'bg-[#14213D]/20 text-[#14213D]' : 'bg-[#FCA311]/20 text-[#FCA311]'
                            }`}
                          >
                            HOD
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </nav>

                {currentUser && (
                  <div className="pt-3 border-t border-[var(--border)] text-xs">
                    <p className="font-bold text-[var(--text-primary)]">{currentUser.name}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">{currentUser.collegeEmail}</p>
                  </div>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Page Content Viewport */}
        <main className="flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
