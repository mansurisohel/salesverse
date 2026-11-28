import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, CheckCircle, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { registerUser, clearError } from './authSlice';
import toast from 'react-hot-toast';

const BENEFITS = [
  'AI lead scoring with real signals',
  'Visual Kanban pipeline board',
  'AI-powered email & meeting tools',
  '6-month revenue forecast',
  'Free forever — no credit card',
];

function StrengthBar({ password }) {
  if (!password) return null;
  let score = 0;
  if (password.length >= 8)           score++;
  if (/[A-Z]/.test(password))         score++;
  if (/[0-9]/.test(password))         score++;
  if (/[^A-Za-z0-9]/.test(password))  score++;

  const colors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-500'];
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];
  const textCls = ['text-red-500', 'text-orange-500', 'text-yellow-600', 'text-green-600'];

  return (
    <div className="mt-2">
      <div className="flex gap-1 mb-1">
        {[0,1,2,3].map(i => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i < score ? colors[score-1] : 'bg-slate-200'}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${textCls[score-1] || 'text-slate-400'}`}>{score > 0 ? labels[score-1] + ' password' : ''}</p>
    </div>
  );
}

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector(s => s.auth);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const password = watch('password', '');

  const onSubmit = async (data) => {
    dispatch(clearError());
    const result = await dispatch(registerUser({
      firstName: data.firstName,
      lastName:  data.lastName,
      email:     data.email,
      password:  data.password,
      orgName:   data.orgName,
    }));
    if (registerUser.fulfilled.match(result)) {
      toast.success('Workspace created! Welcome aboard 🎉');
      navigate('/app/dashboard');
    }
  };

  const inputCls = (hasError) => `w-full h-11 px-4 rounded-lg text-[14px] text-slate-900 bg-white outline-none transition-all ${
    hasError
      ? 'border-2 border-red-400 focus:border-red-500'
      : 'border focus:border-primary focus:ring-4 focus:ring-primary/10'
  }`;

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">

      {/* ── Left panel ── */}
      <div className="hidden lg:flex w-[400px] xl:w-[460px] shrink-0 flex-col bg-[#0B1522] relative overflow-hidden">
        <svg className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="enterprise-grid-2" width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#8FA3BF" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#enterprise-grid-2)" />
        </svg>
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-slate-500/40 to-transparent" />

        <div className="relative z-10 flex flex-col h-full p-9 xl:p-11">
          <Link to="/" className="flex items-center gap-1.5 group" style={{ textDecoration: 'none' }}>
            <div className="w-10 h-10">
              <img src="/logo.svg" alt="SalesVerse" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="font-display font-bold text-[18px]"><span style={{ color: '#8FAFD8' }}>Sales</span><span style={{ color: '#7FC7BE' }}>Verse</span></span>
            </div>
          </Link>

          <div className="flex-1 flex flex-col justify-center py-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/[0.04] border border-white/10 rounded mb-6 w-fit">
              <ShieldCheck size={12} className="text-slate-400" />
              <span className="text-slate-300 text-xs font-semibold tracking-wide">Free forever. No card needed.</span>
            </div>
            <h2 className="font-display text-[26px] xl:text-[30px] font-bold text-slate-100 leading-[1.3] mb-4">
              Set up your organization's workspace
            </h2>
            <p className="text-slate-400 text-[14px] leading-relaxed mb-8">
              Built for sales teams that need structure, visibility, and accountability across the pipeline.
            </p>
            <ul className="space-y-3">
              {BENEFITS.map(b => (
                <li key={b} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0">
                    <CheckCircle size={11} className="text-slate-400" />
                  </div>
                  <span className="text-slate-300 text-[13px]">{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-slate-600 text-xs">© {new Date().getFullYear()} SalesVerse. All rights reserved.</p>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex items-center justify-center px-5 py-10 overflow-y-auto">
        <div className="w-full max-w-[420px] py-4 animate-fade-in-up">

          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-1.5 mb-7 lg:hidden" style={{ textDecoration: 'none' }}>
            <div className="w-9 h-9">
              <img src="/logo.svg" alt="SalesVerse" className="w-full h-full object-contain" />
            </div>
            <span className="font-display font-bold text-lg"><span style={{ color: '#3D5878' }}>Sales</span><span style={{ color: '#4B8F86' }}>Verse</span></span>
          </Link>

          <div className="mb-7">
            <h1 className="font-display text-[26px] font-bold text-slate-900 mb-1.5 tracking-tight">Create your workspace</h1>
            <p className="text-slate-500 text-[14px]">Get started free in under a minute</p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 px-4 py-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {/* Name row */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">First name</label>
                <input placeholder="Arjun" className={inputCls(!!errors.firstName)}
                  {...register('firstName', { required: 'Required', minLength: { value: 2, message: 'Min 2 chars' } })} />
                {errors.firstName && <p className="mt-1 text-xs text-red-500 font-medium">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Last name</label>
                <input placeholder="Mehta" className={inputCls(!!errors.lastName)}
                  {...register('lastName', { required: 'Required' })} />
                {errors.lastName && <p className="mt-1 text-xs text-red-500 font-medium">{errors.lastName.message}</p>}
              </div>
            </div>

            {/* Work email */}
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Work email</label>
              <input type="email" placeholder="you@company.com" className={inputCls(!!errors.email)}
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
                })} />
              {errors.email && <p className="mt-1 text-xs text-red-500 font-medium">{errors.email.message}</p>}
            </div>

            {/* Org name */}
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Organisation name</label>
              <input placeholder="Acme Pvt Ltd" className={inputCls(!!errors.orgName)}
                {...register('orgName', { required: 'Required', minLength: { value: 2, message: 'Min 2 chars' } })} />
              {errors.orgName && <p className="mt-1 text-xs text-red-500 font-medium">{errors.orgName.message}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} placeholder="Min 8 characters"
                  className={inputCls(!!errors.password) + ' pr-11'}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 8, message: 'At least 8 characters' },
                  })} />
                <button type="button" onClick={() => setShowPwd(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <StrengthBar password={password} />
              {errors.password && <p className="mt-1 text-xs text-red-500 font-medium">{errors.password.message}</p>}
            </div>

            {/* Confirm */}
            <div>
              <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Confirm password</label>
              <div className="relative">
                <input type={showConfirm ? 'text' : 'password'} placeholder="Repeat password"
                  className={inputCls(!!errors.confirmPassword) + ' pr-11'}
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: v => v === password || 'Passwords do not match',
                  })} />
                <button type="button" onClick={() => setShowConfirm(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1">
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="mt-1 text-xs text-red-500 font-medium">{errors.confirmPassword.message}</p>}
            </div>

            <button type="submit" disabled={loading}
              className="w-full h-11 flex items-center justify-center gap-2 bg-primary hover:opacity-90 disabled:opacity-40 text-white font-semibold text-[15px] rounded-lg transition-all mt-2 shadow-sm"
              style={{ fontFamily: 'Outfit, DM Sans, sans-serif' }}>
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating workspace...
                </>
              ) : (
                <>Create Free Workspace <ArrowRight size={16} /></>
              )}
            </button>

            <p className="text-center text-[12px] text-slate-400">
              By creating an account you agree to our{' '}
              <Link to="/terms" className="text-primary hover:underline">Terms</Link>
              {' '}and{' '}
              <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>
            </p>
          </form>

          <p className="mt-5 text-center text-[14px] text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-primary font-semibold hover:opacity-80">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
