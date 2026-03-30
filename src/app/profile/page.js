'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [form, setForm] = useState({ fullName: '', bio: '', country: '', artStyle: '' });
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => { if (status === 'unauthenticated') router.push('/login'); }, [status, router]);

  useEffect(() => {
    if (session) {
      fetch('/api/profile').then(r => r.json()).then(data => {
        setForm({
          fullName: data.fullName || '',
          bio: data.bio || '',
          country: data.artistProfile?.country || '',
          artStyle: data.artistProfile?.artStyle || '',
        });
        setLoaded(true);
      });
    }
  }, [session]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      if (res.ok) {
        toast.success('Profile updated!');
        await update({ name: form.fullName, bio: form.bio });
      } else toast.error('Update failed.');
    } catch { toast.error('Error.'); }
    finally { setSaving(false); }
  };

  if (status !== 'authenticated' || !loaded) return null;

  return (
    <div className="max-w-xl mx-auto px-5 py-10">
      <h1 className="text-4xl mb-8 animate-fade-in">My Profile</h1>

      <form onSubmit={handleSave} className="card p-8 animate-fade-in">
        <div className="flex items-center gap-4 mb-8 pb-6 border-b border-sand-100">
          <div className="w-16 h-16 rounded-full bg-forest-700 text-white flex items-center justify-center text-2xl font-display flex-shrink-0">
            {session.user.name?.charAt(0)}
          </div>
          <div>
            <strong className="block">{session.user.name}</strong>
            <p className="text-xs text-gray-400">{session.user.email}</p>
            <span className="text-[10px] font-semibold text-forest-700 bg-forest-50 px-2.5 py-0.5 rounded-full capitalize">{session.user.role?.toLowerCase()}</span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Full Name</label>
            <input className="input-field" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">Bio</label>
            <textarea rows={3} className="input-field" placeholder="Tell us about yourself..." value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} />
          </div>
          {session.user.role === 'ARTIST' && (
            <>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Country</label>
                <input className="input-field" placeholder="e.g. Rwanda" value={form.country} onChange={e => setForm({ ...form, country: e.target.value })} />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Art Style</label>
                <input className="input-field" placeholder="e.g. Contemporary African Art" value={form.artStyle} onChange={e => setForm({ ...form, artStyle: e.target.value })} />
              </div>
            </>
          )}
        </div>

        <button type="submit" className="btn-primary w-full mt-6" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
      </form>
    </div>
  );
}
