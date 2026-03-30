'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import toast from 'react-hot-toast';
import { Mail } from 'lucide-react';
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
                  <input type="password" className="input-field" placeholder="At least 8 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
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
                  <input type="password" className="input-field" placeholder="Enter password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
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
        <div className="hidden md:flex flex-col justify-between bg-sand-50 p-10">
          <div>
            <span className="font-display text-6xl text-amber leading-none">"</span>
            <p className="font-display text-lg leading-relaxed text-gray-800 mt-2 mb-5">
              Seamless booking experience! The app makes finding and reserving rooms so easy. I loved the instant confirmation and personalized recommendations.
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-800 text-white flex items-center justify-center text-xs font-semibold">AM</div>
              <div><strong className="text-sm block">Alex Mitchell</strong><span className="text-xs text-gray-400">Amsterdam</span></div>
            </div>
            <span className="font-display text-6xl text-amber block text-right mt-2">"</span>
          </div>
          <svg viewBox="0 0 400 250" fill="none" className="w-full opacity-40 mt-4">
            <rect x="20" y="60" width="55" height="190" stroke="#2d5016" strokeWidth="1.2" rx="2"/>
            <rect x="90" y="25" width="48" height="225" stroke="#2d5016" strokeWidth="1.2" rx="2"/>
            <rect x="155" y="50" width="65" height="200" stroke="#d4831a" strokeWidth="1.2" fill="rgba(212,131,26,0.06)" rx="2"/>
            <rect x="235" y="30" width="50" height="220" stroke="#2d5016" strokeWidth="1.2" rx="2"/>
            <rect x="300" y="55" width="60" height="195" stroke="#2d5016" strokeWidth="1.2" rx="2"/>
          </svg>
        </div>
      </div>
    </div>
  );
}
