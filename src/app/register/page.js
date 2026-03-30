'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import toast from 'react-hot-toast';
import BrandMark from '@/components/BrandMark';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'ARTIST' });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await res.json();
      if (res.ok) {
        toast.success('Account created! Check your email.');
        setStep(2);
      } else {
        toast.error(data.message || 'Registration failed.');
      }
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
        const signInRes = await signIn('credentials', { email: form.email, password: form.password, redirect: false });
        if (signInRes?.ok) { router.push('/dashboard'); router.refresh(); }
        else { router.push('/login'); }
      } else { toast.error(data.message); }
    } catch { toast.error('Verification failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-sand-50">
      <div className="w-full max-w-[960px] grid md:grid-cols-2 bg-white rounded-3xl overflow-hidden shadow-2xl animate-scale-in">
        <div className="p-8 md:p-12 flex flex-col">
          <Link href="/" className="flex items-center gap-2 mb-10">
            <BrandMark size={26} className="text-forest-700" />
            <span className="font-display text-xl">Imigisha Arts</span>
          </Link>

          {step === 1 ? (
            <form onSubmit={handleRegister} className="flex-1">
              <h1 className="text-3xl mb-2">Create Account</h1>
              <p className="text-sm text-gray-400 mb-7">Join the Imigisha Arts community today</p>

              <div className="flex gap-2 mb-5">
                {['ARTIST', 'INVESTOR'].map((r) => (
                  <button key={r} type="button" onClick={() => setForm({ ...form, role: r })}
                    className={`flex-1 py-2.5 text-xs font-medium border rounded-full transition-all ${form.role === r ? 'border-forest-700 text-forest-700 bg-forest-50' : 'border-sand-200 text-gray-500 hover:border-gray-300'}`}>
                    As {r === 'ARTIST' ? 'an Artist' : 'an Investor'}
                  </button>
                ))}
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Full Name *</label>
                  <input type="text" className="input-field" placeholder="Enter your full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Email *</label>
                  <input type="email" className="input-field" placeholder="hello@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Password *</label>
                  <input type="password" className="input-field" placeholder="Min. 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} />
                </div>
              </div>

              <button type="submit" className="btn-primary w-full mt-6" disabled={loading}>{loading ? 'Creating...' : 'Sign Up'}</button>
              <p className="text-sm text-gray-400 text-center mt-6">Already have an account? <Link href="/login" className="text-forest-700 font-semibold hover:underline">Sign In</Link></p>
            </form>
          ) : (
            <form onSubmit={handleVerify} className="flex-1">
              <h1 className="text-3xl mb-2">Verify Email</h1>
              <p className="text-sm text-gray-400 mb-7">Enter the 6-digit code sent to {form.email}</p>
              <input type="text" maxLength={6} placeholder="000000" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} className="input-field text-center text-3xl tracking-[12px] font-bold py-4" required />
              <button type="submit" className="btn-primary w-full mt-6" disabled={loading}>{loading ? 'Verifying...' : 'Verify & Continue'}</button>
              <button type="button" className="w-full text-center text-sm font-semibold text-forest-700 mt-4 hover:underline" onClick={async () => {
                await fetch('/api/resend-otp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: form.email }) });
                toast.success('New code sent!');
              }}>Resend Code</button>
            </form>
          )}
        </div>

        <div className="hidden md:flex flex-col justify-between bg-sand-50 p-10">
          <div>
            <span className="font-display text-6xl text-amber leading-none">"</span>
            <p className="font-display text-lg leading-relaxed text-gray-800 mt-2 mb-5">
              This platform changed everything for me. I showcased my textile art to international collectors and secured my first commission within weeks.
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-800 text-white flex items-center justify-center text-xs font-semibold">AN</div>
              <div><strong className="text-sm block">Amina Nkusi</strong><span className="text-xs text-gray-400">Kigali, Rwanda</span></div>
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
