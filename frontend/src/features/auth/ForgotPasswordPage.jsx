import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const onSubmit = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    setLoading(true);
    // NOTE: no backend endpoint exists yet for password reset emails.
    // This simulates the request/response cycle so the UI flow is complete;
    // wire this up to a real POST /api/auth/forgot-password once that endpoint exists.
    await new Promise(r => setTimeout(r, 900));
    setLoading(false);
    setSent(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-5 py-10">
      <div className="w-full max-w-[400px] animate-fade-in-up">

        <Link to="/" className="flex items-center gap-1.5 mb-8 justify-center" style={{ textDecoration: 'none' }}>
          <div className="w-9 h-9"><img src="/logo.svg" alt="SalesVerse" className="w-full h-full object-contain" /></div>
          <span className="font-display font-bold text-lg"><span style={{ color: '#3D5878' }}>Sales</span><span style={{ color: '#4B8F86' }}>Verse</span></span>
        </Link>

        <div className="bg-white border border-slate-200 rounded-lg shadow-sm p-7">
          {!sent ? (
            <>
              <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <Mail size={20} className="text-primary" />
              </div>
              <h1 className="font-display text-[22px] font-bold text-slate-900 mb-1.5 tracking-tight">Forgot your password?</h1>
              <p className="text-slate-500 text-[14px] mb-6 leading-relaxed">
                Enter the email address on your account and we'll send you a link to reset your password.
              </p>

              <form onSubmit={onSubmit} noValidate>
                <label className="block text-[13px] font-semibold text-slate-700 mb-1.5">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onBlur={() => setTouched(true)}
                  placeholder="you@company.com"
                  className={`w-full h-11 px-4 rounded-lg text-[14px] text-slate-900 bg-white outline-none transition-all ${
                    touched && !isValid
                      ? 'border-2 border-red-400 focus:border-red-500'
                      : 'border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10'
                  }`}
                  style={{ borderWidth: touched && !isValid ? undefined : '1.5px' }}
                />
                {touched && !isValid && <p className="mt-1.5 text-xs text-red-500 font-medium">Enter a valid email address</p>}

                <button type="submit" disabled={loading}
                  className="w-full h-11 flex items-center justify-center gap-2 bg-primary hover:opacity-90 disabled:opacity-40 text-white font-semibold text-[15px] rounded-lg transition-all mt-5 shadow-sm">
                  {loading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>Send reset link <ArrowRight size={16} /></>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-2 animate-fade-in">
              <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 size={26} className="text-green-600" />
              </div>
              <h1 className="font-display text-[20px] font-bold text-slate-900 mb-1.5">Check your inbox</h1>
              <p className="text-slate-500 text-[14px] leading-relaxed mb-1">
                If an account exists for
              </p>
              <p className="text-slate-900 text-[14px] font-semibold mb-4">{email}</p>
              <p className="text-slate-500 text-[13px] leading-relaxed">
                you'll receive a password reset link shortly. Didn't get it? Check spam, or{' '}
                <button onClick={() => setSent(false)} className="text-slate-700 font-semibold hover:text-slate-900">try again</button>.
              </p>
            </div>
          )}

          <Link to="/login" className="mt-6 flex items-center justify-center gap-1.5 text-[13px] text-slate-500 hover:text-slate-700 font-medium">
            <ArrowLeft size={13} /> Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
