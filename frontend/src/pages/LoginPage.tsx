import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, Sparkles, Play } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { OpsFlowLogo } from '../components/OpsFlowLogo';
import type { Role } from '../types/opsflow';

export const LoginPage: React.FC = () => {
  const [isRegister, setIsRegister] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('ADMIN');
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const formatAuthError = (err: any) => {
    if (!err?.response) {
      return 'Server is waking up or unreachable. Please wait 15 seconds and click again.';
    }
    const data = err.response.data;
    if (data?.message) return data.message;
    if (Array.isArray(data?.errors) && data.errors[0]?.message) return data.errors[0].message;
    if (typeof data?.error === 'string') return data.error;
    return `Authentication failed (HTTP ${err.response.status}). Please verify your details.`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatusMsg('Connecting to workspace...');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(fullName, email, password, role);
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch (err: any) {
      setError(formatAuthError(err));
    } finally {
      setStatusMsg('');
      setSubmitting(false);
    }
  };

  const handleRecruiterDemo = async () => {
    setError('');
    setStatusMsg('Launching instant Recruiter Admin Sandbox (waking Render API if idle)...');
    setSubmitting(true);
    const demoEmail = 'recruiter@opsflow.co.za';
    const demoPass = 'RecruiterDemo2026!';
    try {
      await login(demoEmail, demoPass);
      navigate('/');
    } catch {
      try {
        await register('Executive Recruiter (Demo)', demoEmail, demoPass, 'ADMIN');
        navigate('/');
      } catch (regErr: any) {
        setError(formatAuthError(regErr));
      }
    } finally {
      setStatusMsg('');
      setSubmitting(false);
    }
  };
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#F7F8FA] text-zinc-900 antialiased">
      <div className="hidden lg:flex flex-col justify-between p-12 bg-white border-r border-zinc-200/80">
        <OpsFlowLogo size="lg" subtext="Enterprise Operations & SLA Platform" />
        <div className="max-w-md space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200/80 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            All-in-One Service Delivery Workspace
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950 leading-tight">
            One platform to run workstreams, SLAs, and compliance.
          </h1>
          <p className="text-sm text-zinc-500 leading-relaxed">
            Built for high-accountability teams to coordinate field operations, track turnaround
            deadlines, and maintain an automatic audit trail from day one.
          </p>
          <div className="space-y-3 pt-2 text-xs font-medium text-zinc-700">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-violet-600 shrink-0" />
              <span>Role-tailored workspaces for Admins, Leads, and Specialists</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-violet-600 shrink-0" />
              <span>Real-time Kanban board with automatic SLA overdue detection</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>POPIA-aligned immutable audit log on every workspace change</span>
            </div>
          </div>
        </div>
        <p className="text-xs text-zinc-400">OpsFlow Workspace &bull; Cloud Operations Edition</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white p-8 rounded-2xl border border-zinc-200/90 shadow-xs space-y-5">
          <div className="lg:hidden"><OpsFlowLogo size="md" /></div>

          <div className="p-3.5 rounded-xl bg-violet-50/80 border border-violet-200/80 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-violet-950">Hiring Manager / Recruiter?</p>
              <p className="text-[11px] text-violet-700">Skip signup and explore with full Admin access.</p>
            </div>
            <button type="button" onClick={handleRecruiterDemo} disabled={submitting}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shrink-0 transition cursor-pointer disabled:opacity-50">
              <Play className="h-3.5 w-3.5" /> 1-Click Demo
            </button>
          </div>

          <div>
            <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
              {isRegister ? 'Set up your workspace' : 'Welcome back'}
            </h2>
            <p className="text-sm text-zinc-500 mt-1">
              {isRegister ? 'Create your operator profile to start organizing your team.' : 'Sign in with your company credentials to continue.'}
            </p>
          </div>

          {statusMsg && !error && <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">{statusMsg}</div>}
          {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Full name</label>
                <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-300 bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600" />
              </div>
            )}
            {isRegister && (
              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Workspace role</label>
                <select value={role} onChange={(e) => setRole(e.target.value as Role)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-300 bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600">
                  <option value="ADMIN">Admin &mdash; Full Workspace Governance</option>
                  <option value="MANAGER">Manager &mdash; Workstreams &amp; SLA Lead</option>
                  <option value="MEMBER">Member &mdash; Operations Specialist</option>
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Work email</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-300 bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Password</label>
              <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-zinc-300 bg-white focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600" />
            </div>
            <button type="submit" disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold shadow-xs shadow-violet-600/20 transition-all disabled:opacity-50 cursor-pointer">
              {submitting ? 'Please wait...' : isRegister ? 'Create workspace & enter' : 'Sign in'}
            </button>
          </form>

          <div className="pt-4 border-t border-zinc-100 text-center text-xs text-zinc-500">
            <span>{isRegister ? 'Already have an account? ' : 'Need a new workspace account? '}</span>
            <button type="button" onClick={() => { setIsRegister(!isRegister); setError(''); }} className="text-violet-600 font-semibold hover:underline cursor-pointer">
              {isRegister ? 'Sign in' : 'Create account'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
