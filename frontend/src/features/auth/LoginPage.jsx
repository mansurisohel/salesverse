import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, ArrowRight, AlertCircle, Shield, ShieldCheck, Lock, FileCheck2, Building2, TrendingUp, Users, Check } from 'lucide-react';
import { loginUser, clearError } from './authSlice';
import toast from 'react-hot-toast';

const DEMO_ACCOUNTS = [
  { label: 'Admin',   email: 'demo@salesverse.ai',    role: 'Full access' },
  { label: 'Manager', email: 'manager@salesverse.ai', role: 'Sales manager' },
  { label: 'Sales',   email: 'sales@salesverse.ai',   role: 'Sales rep'     },
];

const STATS = [
  { icon: Users,      value: '500+', label: 'Teams' },
  { icon: TrendingUp, value: '3.2×', label: 'Avg. ROI' },
  { icon: Shield,     value: '99.9%', label: 'Uptime'  },
];

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(s => s.auth);
  const [showPwd, setShowPwd] = useState(false);
  const [activeDemo, setActiveDemo] = useState(null);

  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm();
  const emailVal = watch('email', '');

  const onSubmit = async (data) => {
    dispatch(clearError());
    const result = await dispatch(loginUser(data));
    if (loginUser.fulfilled.match(result)) {
      toast.success('Welcome back!');
      navigate('/app/dashboard');
    }
  };

  const fillDemo = (acc) => {
    setActiveDemo(acc.email);
    setValue('email', acc.email);
    setValue('password', 'Demo@1234');
    toast.success(`${acc.label} credentials ready — click Sign In`);
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">

      {/* ── Left panel ── */}
      <div className="hidden lg:flex w-[420px] xl:w-[480px] shrink-0 flex-col bg-[#0B1522] relative overflow-hidden">
        {/* Subtle grid texture — no color blobs */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="enterprise-grid" width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#8FA3BF" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#enterprise-grid)" />
        </svg>
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-slate-500/40 to-transparent" />

        <div className="relative z-10 flex flex-col h-full p-9 xl:p-11">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-1.5 group" style={{ textDecoration: 'none' }}>
            <div className="w-10 h-10">
              <img src="/logo.svg" alt="SalesVerse" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="font-display font-bold text-[18px]"><span style={{ color: '#8FAFD8' }}>Sales</span><span style={{ color: '#7FC7BE' }}>Verse</span></span>
            </div>
          </Link>

          {/* Main content */}
          <div className="flex-1 flex flex-col justify-center py-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/[0.04] border border-white/10 rounded mb-6 w-fit">
              <ShieldCheck size={12} className="text-slate-400" />
              <span className="text-slate-300 text-xs font-semibold tracking-wide">Enterprise CRM Platform</span>
            </div>
            <h2 className="font-display text-[26px] xl:text-[30px] font-bold text-slate-100 leading-[1.3] mb-4">
              Sign in to your organization's workspace
            </h2>
            <p className="text-slate-400 text-[14px] leading-relaxed mb-8">
              Centralized lead management, forecasting, and reporting for your sales organization — with enterprise-grade access controls and audit logging.
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 mb-8">
              {STATS.map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex flex-col items-center p-3.5 rounded border border-white/10 bg-white/[0.03] text-center">
                  <Icon size={14} className="text-slate-400 mb-1.5" />
                  <p className="font-metric text-lg font-bold text-slate-100 leading-none">{value}</p>
                  <p className="text-slate-500 text-[11px] mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Trust / compliance badges — replaces the testimonial card */}
          <div className="p-4 rounded border border-white/10 bg-white/[0.03]">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-3">Built for enterprise trust</p>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                [ShieldCheck, 'Data hosted in India'],
                [Lock,        'Encrypted at rest & in transit'],
                [FileCheck2,  'Full audit log trail'],
                [Building2,   'Role-based access control'],
              ].map(([Icon, label]) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon size={13} className="text-slate-500 shrink-0" />
                  <span className="text-slate-400 text-[11.5px] leading-tight">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex items-center justify-center px-5 py-10 overflow-y-auto">
        <div className="w-full max-w-[400px] animate-fade-in-up">

          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-1.5 mb-8 lg:hidden" style={{ textDecoration: 'none' }}>
            <div className="w-9 h-9">
              <img src="/logo.svg" alt="SalesVerse" className="w-full h-full object-contain" />
            </div>
            <span className="font-display font-bold text-lg"><span style={{ color: '#3D5878' }}>Sales</span><span style={{ color: '#4B8F86' }}>Verse</span></span>
          </Link>

          <div className="mb-7">
            <h1 className="font-display text-[26px] font-bold text-slate-900 mb-1.5 tracking-tight">Welcome back</h1>
            <p className="text-slate-500 text-[14px]">Sign in to your workspace to continue</p>
          </div>

          {/* Demo account picker */}
          <div className="mb-5 p-3.5 bg-white border border-slate-200 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-2.5">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Try a demo account</p>
              {activeDemo && (
                <span className="text-[11px] text-primary font-medium flex items-center gap-1 animate-fade-in">
                  <Check size={12} /> Filled
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {DEMO_ACCOUNTS.map(acc => (
                <button key={acc.email} onClick={() => fillDemo(acc)} title={acc.role}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-[13px] font-semibold transition-all ${
                    activeDemo === acc.email
                      ? 'bg-white text-primary shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${activeDemo === acc.email ? 'bg-primary' : 'bg-slate-300'}`} />
                  {acc.label}
                </button>
              ))}
            </div>
            {activeDemo && (
              <p className="text-[11px] text-slate-500 mt-2 text-center animate-fade-in">
                {DEMO_ACCOUNTS.find(a => a.email === activeDemo)?.role} — click Sign In below
              </p>
            )}
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-slate-400 text-xs font-medium">or sign in with email</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Error banner */}
          {error && (
            <div className="mb-4 flex items-start gap-2.5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl">
              <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Email address</label>
              <input type="email" placeholder="you@company.com"
                className={`w-full h-11 px-4 rounded-lg text-[14px] text-slate-900 bg-white outline-none transition-all ${
                  errors.email
                    ? 'border-2 border-red-400 focus:border-red-500'
                    : 'border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10'
                }`}
                style={{ borderWidth: errors.email ? undefined : '1.5px' }}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
                })} />
              {errors.email && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[13px] font-semibold text-slate-700">Password</label>
                <Link to="/forgot-password" className="text-[12px] text-primary hover:opacity-80 font-medium">Forgot password?</Link>
              </div>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} placeholder="Enter your password"
                  className={`w-full h-11 px-4 pr-11 rounded-lg text-[14px] text-slate-900 bg-white outline-none transition-all ${
                    errors.password
                      ? 'border-2 border-red-400 focus:border-red-500'
                      : 'border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10'
                  }`}
                  style={{ borderWidth: errors.password ? undefined : '1.5px' }}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'At least 6 characters' },
                  })} />
                <button type="button" onClick={() => setShowPwd(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-500 font-medium">{errors.password.message}</p>}
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none w-fit">
              <input type="checkbox" {...register('rememberMe')}
                className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary/30 focus:ring-4 cursor-pointer" />
              <span className="text-[13px] text-slate-600">Remember me for 30 days</span>
            </label>

            <button type="submit" disabled={loading}
              className="w-full h-11 flex items-center justify-center gap-2 bg-primary hover:opacity-90 disabled:opacity-40 text-white font-semibold text-[15px] rounded-lg transition-all mt-2 shadow-sm"
              style={{ fontFamily: 'Outfit, DM Sans, sans-serif' }}>
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>Sign In <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-[14px] text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary font-semibold hover:opacity-80">Create one free</Link>
          </p>

          <div className="mt-7 flex items-center justify-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
            <p className="text-[12px] text-slate-400">Secure · No credit card · Free forever</p>
          </div>
        </div>
      </div>
    </div>
  );
}
