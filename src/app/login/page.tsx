'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Role } from '@/types';
import {
  GraduationCap,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  User,
  Mail,
  Code2,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, register, demoUsers, switchUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Registration form states
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<Role>('STUDENT');
  const [regDept, setRegDept] = useState('Computer Science');
  const [regYear, setRegYear] = useState('3');
  const [regSkills, setRegSkills] = useState('');
  const [regLookingForTeam, setRegLookingForTeam] = useState(true);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Please enter your college email address.');
      return;
    }

    if (!email.trim().toLowerCase().endsWith('@college.edu')) {
      setError('Institutional domain required: Email must end with @college.edu');
      return;
    }

    setLoading(true);
    const result = await login(email.trim());
    setLoading(false);

    if (result.success) {
      router.push('/');
    } else {
      setError(result.error || 'Failed to sign in. Please verify your email.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!regName.trim() || !regEmail.trim()) {
      setError('Please provide your full name and institutional email.');
      return;
    }

    if (!regEmail.trim().toLowerCase().endsWith('@college.edu')) {
      setError('Institutional domain required: Email must end with @college.edu');
      return;
    }

    setLoading(true);
    const result = await register({
      name: regName.trim(),
      collegeEmail: regEmail.trim(),
      role: regRole,
      department: regDept,
      year: regRole === 'STUDENT' ? parseInt(regYear, 10) : undefined,
      skills: regSkills,
      lookingForTeam: regRole === 'STUDENT' ? regLookingForTeam : false,
    });
    setLoading(false);

    if (result.success) {
      router.push('/');
    } else {
      setError(result.error || 'Registration failed.');
    }
  };

  const handleDemoSelect = (demoUser: any) => {
    switchUser(demoUser);
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-250">
      {/* Background ambient accents */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#FCA311]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#14213D]/20 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#14213D] text-[#FCA311] border border-[#FCA311]/40 shadow-elevated mb-4">
          <GraduationCap className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-extrabold text-[var(--text-primary)] tracking-tight">
          Campus <span className="text-[#FCA311]">360</span>
        </h2>
        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          The all-in-one unified academic, student life &amp; campus services platform
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg z-10 px-4 sm:px-0">
        {/* Instant Demo Switcher Card */}
        <div className="mb-6 p-4 rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-card backdrop-blur-md">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#FCA311] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FCA311]" />
              1-Click Demo Personas
            </span>
            <span className="text-[11px] text-[var(--text-muted)] font-mono">@college.edu</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {demoUsers.slice(0, 3).map((user) => {
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => handleDemoSelect(user)}
                  className="text-left p-3 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] hover:border-[#FCA311] transition-all text-xs flex flex-col justify-between group"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#FCA311] block mb-0.5">
                      {user.role === 'HOD' ? 'HOD' : user.collegeEmail.includes('priya') ? 'Mentor' : 'Student'}
                    </span>
                    <p className="font-bold text-[var(--text-primary)] group-hover:text-[#FCA311] transition-colors truncate">
                      {user.name}
                    </p>
                  </div>
                  <span className="text-[10px] text-[var(--text-muted)] mt-2 flex items-center gap-1">
                    Sign In <ArrowRight className="w-2.5 h-2.5 group-hover:translate-x-0.5 transition-transform text-[#FCA311]" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Auth Form Card */}
        <div className="bg-[var(--bg-card)] rounded-3xl shadow-elevated border border-[var(--border)] p-6 sm:p-8">
          {/* Tabs */}
          <div className="flex border-b border-[var(--border)] mb-6">
            <button
              type="button"
              onClick={() => {
                setActiveTab('login');
                setError(null);
              }}
              className={`flex-1 pb-3 text-sm font-bold text-center border-b-2 transition-all ${
                activeTab === 'login'
                  ? 'border-[#FCA311] text-[#FCA311]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Institutional Login
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('register');
                setError(null);
              }}
              className={`flex-1 pb-3 text-sm font-bold text-center border-b-2 transition-all ${
                activeTab === 'register'
                  ? 'border-[#FCA311] text-[#FCA311]'
                  : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              Register Account
            </button>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-[var(--status-error-bg)] border border-[var(--status-error)]/30 text-[var(--status-error)] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-[var(--status-error)]" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1.5">
                  Campus College Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aarav@college.edu"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311] transition-colors"
                  />
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-1.5">
                  Must end with <code className="text-[#FCA311] font-semibold">@college.edu</code>
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-sm bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] shadow-card transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="e.g. Ananya Patel"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="ananya@college.edu"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                  />
                </div>
                <p className="text-[10px] text-[var(--text-muted)] mt-1">Institutional requirement: @college.edu</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                    Role
                  </label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as Role)}
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                  >
                    <option value="STUDENT">Student</option>
                    <option value="FACULTY">Faculty</option>
                    <option value="HOD">HOD</option>
                    <option value="MAINTENANCE">Maintenance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={regDept}
                    onChange={(e) => setRegDept(e.target.value)}
                    placeholder="Computer Science"
                    className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                  />
                </div>
              </div>

              {regRole === 'STUDENT' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                      Academic Year
                    </label>
                    <select
                      value={regYear}
                      onChange={(e) => setRegYear(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                    >
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>

                  <div className="flex flex-col justify-end">
                    <label className="flex items-center gap-2 cursor-pointer p-2 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] hover:bg-[var(--bg-hover)] transition-colors">
                      <input
                        type="checkbox"
                        checked={regLookingForTeam}
                        onChange={(e) => setRegLookingForTeam(e.target.checked)}
                        className="rounded text-[#FCA311] focus:ring-[#FCA311] w-4 h-4"
                      />
                      <span className="text-xs font-semibold text-[var(--text-primary)]">Looking for Team</span>
                    </label>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider mb-1">
                  Skills &amp; Interests
                </label>
                <div className="relative">
                  <Code2 className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={regSkills}
                    onChange={(e) => setRegSkills(e.target.value)}
                    placeholder="e.g. Next.js, Python, Figma, Cloud"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-[#FCA311]/20 focus:border-[#FCA311]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-sm bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] shadow-card transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? 'Creating Profile...' : 'Complete Registration'}
                <CheckCircle2 className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
