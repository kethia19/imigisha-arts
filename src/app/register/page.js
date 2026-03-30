'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import toast from 'react-hot-toast';
import BrandMark from '@/components/BrandMark';
import { Eye, EyeOff } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'ARTIST' });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} className="input-field !pr-10" placeholder="Min. 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} />
                    <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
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

        <div className="hidden md:flex items-center justify-center bg-forest-700 relative overflow-hidden">
          {/* Background orbs */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/[0.04]" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-amber/[0.07]" />

          <div className="relative w-full h-full flex items-center justify-center p-10">
            {/* Floating card 1 */}
            <div className="animate-float-alt absolute top-12 left-9 w-34 h-44 rounded-2xl shadow-2xl rotate-5 overflow-hidden bg-gradient-to-br from-forest-400/60 to-forest-200/30 border border-white/15">
              <div className="absolute inset-0" style={{ backgroundImage: 'repeating-linear-gradient(-45deg,transparent,transparent 8px,rgba(255,255,255,0.06) 8px,rgba(255,255,255,0.06) 16px)' }} />
            </div>

            {/* Floating card 2 */}
            <div className="animate-float absolute top-8 right-8 w-32 h-48 rounded-2xl shadow-xl -rotate-5 overflow-hidden bg-gradient-to-br from-amber/65 to-orange-300/45">
              <div className="p-3 pt-4">
                <div className="w-full h-24 rounded-lg bg-white/15 mb-2.5" />
                <div className="h-1.5 bg-white/30 rounded-full mb-1.5" />
                <div className="h-1.5 bg-white/20 rounded-full w-1/2" />
              </div>
            </div>

            {/* Floating card 3 */}
            <div className="animate-float-slow absolute bottom-12 left-10 w-28 h-36 rounded-2xl shadow-lg -rotate-3 border border-white/15 bg-gradient-to-br from-amber/35 to-red-400/25" />

            {/* Floating card 4 */}
            <div className="animate-float absolute bottom-16 right-6 w-38 h-26 rounded-2xl shadow-xl rotate-2 overflow-hidden bg-gradient-to-br from-white/15 to-white/5">
              <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '10px 10px' }} />
            </div>

            {/* Centre brand */}
            <div className="relative z-10 text-center">
              <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto mb-5 backdrop-blur-sm">
                <BrandMark size={44} className="text-white" />
              </div>
              <h2 className="font-display text-2xl text-white mb-3">Join the Community</h2>
              <p className="text-white/55 text-sm leading-relaxed max-w-[200px] mx-auto">
                Turn your creativity into a livelihood — one artwork at a time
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
