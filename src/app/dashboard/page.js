'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { CldUploadWidget } from 'next-cloudinary';
import toast from 'react-hot-toast';
import { Plus, Edit3, Trash2, Image as ImageIcon, Paintbrush } from 'lucide-react';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', price: '', category: '', tags: '', imageUrl: '', imagePublicId: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if (status === 'authenticated' && session?.user?.role !== 'ARTIST') router.push('/');
  }, [status, session, router]);

  const fetchArtworks = async () => {
    try {
      const res = await fetch(`/api/artworks?artistId=${session.user.id}&status=AVAILABLE&limit=50`);
      const data = await res.json();
      // Also fetch sold/hidden
      const res2 = await fetch(`/api/artworks?artistId=${session.user.id}&status=SOLD&limit=50`);
      const data2 = await res2.json();
      const res3 = await fetch(`/api/artworks?artistId=${session.user.id}&status=HIDDEN&limit=50`);
      const data3 = await res3.json();
      setArtworks([...(data.artworks || []), ...(data2.artworks || []), ...(data3.artworks || [])]);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { if (session?.user) fetchArtworks(); }, [session]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editing && !form.imageUrl) return toast.error('Please upload an image.');
    if (!form.title) return toast.error('Title is required.');
    setSaving(true);
    try {
      const url = editing ? `/api/artworks/${editing.id}` : '/api/artworks';
      const method = editing ? 'PUT' : 'POST';
      const body = editing ? { title: form.title, description: form.description, price: form.price, category: form.category, tags: form.tags } : form;
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (res.ok) {
        toast.success(editing ? 'Updated!' : 'Uploaded!');
        setShowForm(false); setEditing(null);
        setForm({ title: '', description: '', price: '', category: '', tags: '', imageUrl: '', imagePublicId: '' });
        fetchArtworks();
      } else { const d = await res.json(); toast.error(d.message); }
    } catch { toast.error('Failed.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this artwork?')) return;
    const res = await fetch(`/api/artworks/${id}`, { method: 'DELETE' });
    if (res.ok) { toast.success('Deleted.'); fetchArtworks(); }
  };

  const openEdit = (a) => {
    setEditing(a);
    setForm({ title: a.title, description: a.description || '', price: a.price || '', category: a.category || '', tags: a.tags || '', imageUrl: a.imageUrl, imagePublicId: '' });
    setShowForm(true);
  };

  if (status !== 'authenticated') return null;

  const stats = {
    total: artworks.length,
    available: artworks.filter(a => a.status === 'AVAILABLE').length,
    sold: artworks.filter(a => a.status === 'SOLD').length,
  };

  return (
    <div className="page-container py-10">
      <div className="flex items-center justify-between flex-wrap gap-4 mb-8 animate-fade-in">
        <div>
          <h1 className="text-4xl">My Studio</h1>
          <p className="text-gray-400 mt-1">Welcome back, {session.user.name}!</p>
        </div>
        <button onClick={() => { setEditing(null); setForm({ title: '', description: '', price: '', category: '', tags: '', imageUrl: '', imagePublicId: '' }); setShowForm(true); }} className="btn-primary">
          <Plus size={16} className="mr-2" /> Upload Artwork
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-10 animate-fade-in">
        {[
          { label: 'Total Works', value: stats.total },
          { label: 'Available', value: stats.available },
          { label: 'Sold', value: stats.sold, accent: true },
        ].map(s => (
          <div key={s.label} className={`card p-6 text-center ${s.accent ? 'bg-forest-50 border-forest-200' : ''}`}>
            <span className="block font-display text-3xl">{s.value}</span>
            <span className="text-xs text-gray-400 mt-1">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Upload/Edit Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-5" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-sand-100">
              <h3 className="font-display text-xl">{editing ? 'Edit Artwork' : 'Upload Artwork'}</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-lg">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {!editing && (
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Artwork Image *</label>
                  {form.imageUrl ? (
                    <div className="relative rounded-xl overflow-hidden border border-sand-200">
                      <img src={form.imageUrl} alt="Preview" className="w-full h-48 object-cover" />
                      <button type="button" onClick={() => setForm({ ...form, imageUrl: '', imagePublicId: '' })} className="absolute top-2 right-2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center text-sm">✕</button>
                    </div>
                  ) : (
                    <CldUploadWidget
                      uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET}
                      options={{ maxFiles: 1, resourceType: 'image', sources: ['local', 'camera'] }}
                      onSuccess={(result) => {
                        setForm({ ...form, imageUrl: result.info.secure_url, imagePublicId: result.info.public_id });
                      }}
                    >
                      {({ open }) => (
                        <button type="button" onClick={() => open()} className="w-full border-2 border-dashed border-sand-200 rounded-xl p-8 text-center hover:border-forest-700 hover:bg-forest-50/50 transition-all">
                          <ImageIcon size={32} className="mx-auto mb-3 text-gray-300" />
                          <p className="text-sm text-gray-500">Click to upload image</p>
                          <p className="text-xs text-gray-400 mt-1">JPEG, PNG, WebP (max 10MB)</p>
                        </button>
                      )}
                    </CldUploadWidget>
                  )}
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Title *</label>
                <input className="input-field" placeholder="Name your artwork" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Description</label>
                <textarea rows={3} className="input-field" placeholder="Tell the story..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Price (USD)</label>
                  <input type="number" min="0" step="0.01" className="input-field" placeholder="0.00" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Category</label>
                  <select className="input-field" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    <option value="">Select...</option>
                    {['Painting', 'Sculpture', 'Photography', 'Textile', 'Mixed Media', 'Digital Art'].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Tags</label>
                <input className="input-field" placeholder="abstract, vibrant, rwandan" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
              </div>
              <button type="submit" className="btn-primary w-full" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save Changes' : 'Upload Artwork'}</button>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => <div key={i} className="h-52 bg-sand-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : artworks.length === 0 ? (
        <div className="text-center py-20 animate-fade-in">
          <Paintbrush size={48} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-display mb-2">Your studio is empty</h3>
          <p className="text-gray-400 text-sm mb-6">Upload your first artwork to start showcasing</p>
          <button onClick={() => setShowForm(true)} className="btn-primary">Upload First Artwork</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {artworks.map(a => (
            <div key={a.id} className="card overflow-hidden animate-fade-in">
              <div className="relative h-48 overflow-hidden bg-sand-100">
                <img src={a.imageUrl} alt={a.title} className="w-full h-full object-cover" />
                <span className={`absolute top-2.5 right-2.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${a.status === 'AVAILABLE' ? 'bg-forest-50 text-forest-700' : a.status === 'SOLD' ? 'bg-amber-light text-white' : 'bg-sand-100 text-gray-400'}`}>{a.status}</span>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-sm truncate font-body">{a.title}</h3>
                <p className="text-lg font-bold text-forest-700 mt-1">${Number(a.price).toLocaleString()}</p>
                {a.category && <span className="text-[10px] text-gray-400 bg-sand-50 px-2 py-0.5 rounded mt-1 inline-block">{a.category}</span>}
              </div>
              <div className="flex border-t border-sand-100">
                <button onClick={() => openEdit(a)} className="flex-1 py-3 text-xs font-semibold text-forest-700 hover:bg-forest-50 transition-all flex items-center justify-center gap-1.5 border-r border-sand-100"><Edit3 size={13} /> Edit</button>
                <button onClick={() => handleDelete(a.id)} className="flex-1 py-3 text-xs font-semibold text-red-500 hover:bg-red-50 transition-all flex items-center justify-center gap-1.5"><Trash2 size={13} /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
