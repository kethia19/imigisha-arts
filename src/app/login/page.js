'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import toast from 'react-hot-toast';
import { Mail, Eye, EyeOff } from 'lucide-react';
import BrandMark from '@/components/BrandMark';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [role, setRole] = useState('USER');
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otp, setOtp] = useState('');
  const [forgotStep, setForgotStep] = useState(0); // 0=off, 1=enter email, 2=enter code+new password
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signIn('credentials', { ...form, redirect: false });
      if (res?.error) {
        if (res.error.startsWith('UNVERIFIED:')) {
          const email = res.error.split(':')[1];
          await fetch('/api/resend-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
          setShowOtp(true);
          toast('Check your email for the verification code.', { icon: <Mail size={16} /> });
        } else {
          toast.error(res.error);
        }
      } else {
        toast.success('Welcome back!');
        router.push('/explore');
        router.refresh();
      }
    } catch { toast.error('Login failed.'); }
    finally { setLoading(false); }
  };

  const handleForgotRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch('/api/forgot-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: resetEmail }) });
      toast.success('Check your email for the reset code.');
      setForgotStep(2);
    } catch { toast.error('Something went wrong.'); }
    finally { setLoading(false); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/reset-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: resetEmail, otp: resetOtp, password: newPassword }) });
      const data = await res.json();
      if (res.ok) {
        toast.success('Password reset! Please sign in.');
        setForgotStep(0);
        setResetEmail(''); setResetOtp(''); setNewPassword('');
      } else { toast.error(data.message); }
    } catch { toast.error('Something went wrong.'); }
    finally { setLoading(false); }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/verify-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: form.email, otp }) });
      const data = await res.json();
      if (res.ok) {
        toast.success('Verified! Signing you in...');
        await signIn('credentials', { ...form, redirect: false });
        router.push('/explore');
        router.refresh();
      } else { toast.error(data.message); }
    } catch { toast.error('Verification failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-sand-50">
      <div className="w-full max-w-[960px] grid md:grid-cols-2 bg-white rounded-3xl overflow-hidden shadow-2xl animate-scale-in">
        {/* Form Side */}
        <div className="p-8 md:p-12 flex flex-col">
          <Link href="/" className="flex items-center gap-2 mb-10">
            <BrandMark size={26} className="text-forest-700" />
            <span className="font-display text-xl">Imigisha Arts</span>
          </Link>

          {forgotStep === 1 ? (
            <form onSubmit={handleForgotRequest} className="flex-1">
              <h1 className="text-3xl mb-2">Forgot Password</h1>
              <p className="text-sm text-gray-400 mb-7">Enter your email and we'll send you a reset code</p>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email *</label>
                <input type="email" className="input-field" placeholder="hello@example.com" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} required />
              </div>
              <button type="submit" className="btn-primary w-full mt-6" disabled={loading}>{loading ? 'Sending...' : 'Send Reset Code'}</button>
              <button type="button" className="w-full text-center text-sm font-semibold text-forest-700 mt-4 hover:underline" onClick={() => setForgotStep(0)}>Back to Sign In</button>
            </form>
          ) : forgotStep === 2 ? (
            <form onSubmit={handleResetPassword} className="flex-1">
              <h1 className="text-3xl mb-2">Reset Password</h1>
              <p className="text-sm text-gray-400 mb-7">Enter the code sent to {resetEmail} and your new password</p>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Reset Code *</label>
                  <input type="text" maxLength={6} className="input-field text-center text-2xl tracking-[10px] font-bold py-3" placeholder="000000" value={resetOtp} onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ''))} required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">New Password *</label>
                  <div className="relative">
                    <input type={showNewPassword ? 'text' : 'password'} className="input-field !pr-10" placeholder="At least 8 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                    <button type="button" onClick={() => setShowNewPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                      {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>
              <button type="submit" className="btn-primary w-full mt-6" disabled={loading}>{loading ? 'Resetting...' : 'Reset Password'}</button>
              <button type="button" className="w-full text-center text-sm font-semibold text-forest-700 mt-4 hover:underline" onClick={() => setForgotStep(0)}>Back to Sign In</button>
            </form>
          ) : !showOtp ? (
            <form onSubmit={handleLogin} className="flex-1">
              <h1 className="text-3xl mb-2">Sign In</h1>
              <p className="text-sm text-gray-400 mb-7">Welcome back! Please enter your details to continue</p>

              <div className="flex gap-2 mb-5">
                {['USER', 'INVESTOR'].map((r) => (
                  <button key={r} type="button" onClick={() => setRole(r)}
                    className={`flex-1 py-2.5 text-xs font-medium border rounded-full transition-all ${role === r ? 'border-forest-700 text-forest-700 bg-forest-50' : 'border-sand-200 text-gray-500 hover:border-gray-300'}`}>
                    As {r === 'USER' ? 'a User' : 'an Investor'}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email *</label>
                  <input type="email" className="input-field" placeholder="hello@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-sm font-medium text-gray-700">Password *</label>
                    <button type="button" className="text-xs font-medium text-amber hover:underline" onClick={() => { setResetEmail(form.email); setForgotStep(1); }}>Forgot password?</button>
                  </div>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} className="input-field !pr-10" placeholder="Enter password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                    <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              <button type="submit" className="btn-primary w-full mt-6" disabled={loading}>
                {loading ? 'Signing in...' : 'Sign in'}
              </button>

              <p className="text-sm text-gray-400 text-center mt-6">
                Don't have an account? <Link href="/register" className="text-forest-700 font-semibold hover:underline">Sign Up</Link>
              </p>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="flex-1">
              <h1 className="text-3xl mb-2">Verify Email</h1>
              <p className="text-sm text-gray-400 mb-7">Enter the 6-digit code sent to {form.email}</p>
              <input type="text" maxLength={6} placeholder="000000" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} className="input-field text-center text-3xl tracking-[12px] font-bold py-4" required />
              <button type="submit" className="btn-primary w-full mt-6" disabled={loading}>{loading ? 'Verifying...' : 'Verify & Sign In'}</button>
              <button type="button" className="w-full text-center text-sm font-semibold text-forest-700 mt-4 hover:underline" onClick={async () => {
                await fetch('/api/resend-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: form.email }) });
                toast.success('New code sent!');
              }}>Resend Code</button>
            </form>
          )}
        </div>

        {/* Visual Side */}
        <div className="hidden md:flex items-center justify-center bg-forest-700 relative overflow-hidden">
          {/* Background orbs */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/[0.04]" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-amber/[0.07]" />

          <div className="relative w-full h-full flex items-center justify-center p-10">
            {/* Floating card 1 — top left */}
            <div className="animate-float absolute top-14 left-8 w-36 h-48 rounded-2xl shadow-2xl -rotate-6 overflow-hidden bg-gradient-to-br from-amber/70 to-orange-400/50">
              <div className="absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(45deg,transparent,transparent 9px,rgba(255,255,255,0.08) 9px,rgba(255,255,255,0.08) 18px)' }} />
              <div className="absolute bottom-4 left-3 right-3 space-y-1.5">
                <div className="h-1.5 bg-white/30 rounded-full" />
                <div className="h-1.5 bg-white/20 rounded-full w-2/3" />
              </div>
            </div>

            {/* Floating card 2 — top right */}
            <div className="animate-float-alt absolute top-10 right-7 w-32 h-44 rounded-2xl shadow-xl rotate-6 border border-white/20 overflow-hidden bg-gradient-to-br from-white/15 to-white/5">
              <div className="p-3">
                <div className="w-full h-28 rounded-lg bg-white/10" />
                <div className="mt-2.5 h-1.5 bg-white/25 rounded-full" />
                <div className="mt-1.5 h-1.5 bg-white/15 rounded-full w-3/4" />
              </div>
            </div>

            {/* Floating card 3 — bottom left */}
            <div className="animate-float-slow absolute bottom-14 left-6 w-40 h-28 rounded-2xl shadow-xl -rotate-2 overflow-hidden bg-gradient-to-br from-forest-500/80 to-forest-300/50">
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '12px 12px' }} />
            </div>

            {/* Floating card 4 — bottom right */}
            <div className="animate-float-alt absolute bottom-20 right-5 w-28 h-36 rounded-2xl shadow-lg rotate-3 border border-white/15 bg-gradient-to-br from-amber/35 to-red-400/25" />

            {/* Centre brand */}
            <div className="relative z-10 text-center">
              <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto mb-5 backdrop-blur-sm">
                <BrandMark size={44} className="text-white" />
              </div>
              <h2 className="font-display text-2xl text-white mb-3">Imigisha Arts</h2>
              <p className="text-white/55 text-sm leading-relaxed max-w-[190px] mx-auto">
                A home for African women artists to share, connect & thrive
              </p>
              <div className="flex gap-2.5 justify-center mt-6">
                {['bg-amber', 'bg-white/60', 'bg-forest-300', 'bg-orange-400/80', 'bg-white/25'].map((c, i) => (
                  <div key={i} className={`w-3 h-3 rounded-full ${c}`} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
