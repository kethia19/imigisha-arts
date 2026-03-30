'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Users, Palette, Briefcase, Image, DollarSign, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [tab, setTab] = useState('users');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
    if (status === 'authenticated' && session?.user?.role !== 'ADMIN') router.push('/');
  }, [status, session, router]);

  useEffect(() => {
    if (session?.user?.role === 'ADMIN') {
      Promise.all([
        fetch('/api/admin?action=stats').then(r => r.json()),
        fetch('/api/admin?action=users').then(r => r.json()),
        fetch('/api/admin?action=reports').then(r => r.json()),
      ]).then(([s, u, r]) => {
        setStats(s);
        setUsers(u.users || []);
        setReports(r.reports || []);
      }).catch(() => {}).finally(() => setLoading(false));
    }
  }, [session]);

  const suspendUser = async (id, isVerified) => {
    await fetch('/api/admin', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'suspend', id, data: { isVerified: !isVerified } }) });
    setUsers(prev => prev.map(u => u.id === id ? { ...u, isVerified: !isVerified } : u));
    toast.success(!isVerified ? 'Activated.' : 'Suspended.');
  };

  const deleteUser = async (id) => {
    if (!confirm('Remove this user permanently?')) return;
    await fetch('/api/admin', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'deleteUser', id }) });
    setUsers(prev => prev.filter(u => u.id !== id));
    toast.success('Removed.');
  };

  const resolveReport = async (id) => {
    await fetch('/api/admin', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'resolveReport', id }) });
    setReports(prev => prev.map(r => r.id === id ? { ...r, status: 'RESOLVED' } : r));
    toast.success('Resolved.');
  };

  if (status !== 'authenticated' || session?.user?.role !== 'ADMIN') return null;

  const statCards = [
    { label: 'Users', value: stats.totalUsers, icon: Users, color: 'text-blue-600 bg-blue-50' },
    { label: 'Artists', value: stats.totalArtists, icon: Palette, color: 'text-forest-700 bg-forest-50' },
    { label: 'Investors', value: stats.totalInvestors, icon: Briefcase, color: 'text-amber bg-amber-light/10' },
    { label: 'Artworks', value: stats.totalArtworks, icon: Image, color: 'text-purple-600 bg-purple-50' },
    { label: 'Sold', value: stats.soldArtworks, icon: DollarSign, color: 'text-green-600 bg-green-50' },
    { label: 'Reports', value: stats.pendingReports, icon: AlertTriangle, color: 'text-red-600 bg-red-50' },
  ];

  return (
    <div className="page-container py-10">
      <h1 className="text-4xl mb-8 animate-fade-in">Admin Dashboard</h1>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-10">
          {[...Array(6)].map((_, i) => <div key={i} className="h-24 bg-sand-100 rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-10 animate-fade-in">
            {statCards.map(s => (
              <div key={s.label} className="card p-5 text-center">
                <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mx-auto mb-3`}>
                  <s.icon size={18} />
                </div>
                <span className="block font-display text-2xl">{s.value || 0}</span>
                <span className="text-[11px] text-gray-400">{s.label}</span>
              </div>
            ))}
          </div>

          <div className="inline-flex bg-sand-100 p-1 rounded-lg mb-6 animate-fade-in">
            <button onClick={() => setTab('users')} className={`px-6 py-2.5 text-sm font-medium rounded-lg transition-all ${tab === 'users' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>Users</button>
            <button onClick={() => setTab('reports')} className={`px-6 py-2.5 text-sm font-medium rounded-lg transition-all ${tab === 'reports' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>
              Reports ({reports.filter(r => r.status === 'PENDING').length})
            </button>
          </div>

          {tab === 'users' && (
            <div className="overflow-x-auto animate-fade-in">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-sand-100">
                    <th className="text-left py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Name</th>
                    <th className="text-left py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Email</th>
                    <th className="text-left py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Role</th>
                    <th className="text-left py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Status</th>
                    <th className="text-left py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="border-b border-sand-50 hover:bg-sand-50/50 transition-colors">
                      <td className="py-3 px-4 text-sm font-medium">{u.fullName}</td>
                      <td className="py-3 px-4 text-sm text-gray-500">{u.email}</td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${u.role === 'ARTIST' ? 'bg-blue-50 text-blue-600' : u.role === 'INVESTOR' ? 'bg-amber-light/10 text-amber' : 'bg-red-50 text-red-600'}`}>{u.role}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${u.isVerified ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>{u.isVerified ? 'Active' : 'Suspended'}</span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-1.5">
                          <button onClick={() => suspendUser(u.id, u.isVerified)} className="px-3 py-1.5 text-[11px] font-medium border border-sand-200 rounded-lg hover:border-forest-700 hover:text-forest-700 transition-all">
                            {u.isVerified ? 'Suspend' : 'Activate'}
                          </button>
                          {u.role !== 'ADMIN' && (
                            <button onClick={() => deleteUser(u.id)} className="px-3 py-1.5 text-[11px] font-medium border border-red-100 text-red-500 rounded-lg hover:bg-red-50 transition-all">Remove</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'reports' && (
            <div className="space-y-3 animate-fade-in">
              {reports.length === 0 ? (
                <div className="text-center py-16">
                  <CheckCircle2 size={40} className="mx-auto mb-3 text-forest-700" />
                  <p className="text-gray-400 text-sm">No reports — all clear!</p>
                </div>
              ) : reports.map(r => (
                <div key={r.id} className={`card flex items-center justify-between gap-4 p-5 ${r.status === 'RESOLVED' ? 'opacity-50' : ''}`}>
                  <div>
                    <p className="text-sm"><strong>{r.reporter?.fullName}</strong> reported {r.artwork ? `"${r.artwork.title}"` : r.reportedUser ? r.reportedUser.fullName : 'content'}</p>
                    <p className="text-sm text-gray-500 mt-1">{r.reason}</p>
                    <p className="text-xs text-gray-400 mt-1">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                  {r.status === 'PENDING' ? (
                    <button onClick={() => resolveReport(r.id)} className="btn-primary !py-2 !px-4 !text-xs flex-shrink-0">Resolve</button>
                  ) : (
                    <span className="text-xs font-semibold text-forest-700 flex-shrink-0 flex items-center gap-1"><CheckCircle2 size={13} /> Resolved</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
