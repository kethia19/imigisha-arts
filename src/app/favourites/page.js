'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Heart, X } from 'lucide-react';

export default function FavouritesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [favs, setFavs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login');
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetch('/api/favourites').then(r => r.json()).then(setFavs).catch(() => {}).finally(() => setLoading(false));
    }
  }, [session]);

  const removeFav = async (artworkId) => {
    await fetch('/api/favourites', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ artworkId }) });
    setFavs(prev => prev.filter(f => f.artworkId !== artworkId));
    toast.success('Removed.');
  };

  if (status !== 'authenticated') return null;

  return (
    <div className="max-w-4xl mx-auto px-5 py-10">
      <h1 className="text-4xl mb-8 animate-fade-in">My Favourites</h1>

      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-sand-100 rounded-xl animate-pulse" />)}</div>
      ) : favs.length === 0 ? (
        <div className="text-center py-20 animate-fade-in">
          <Heart size={48} className="mx-auto mb-4 text-gray-200" />
          <h3 className="text-xl font-display mb-2">No favourites yet</h3>
          <p className="text-gray-400 text-sm mb-6">Browse artworks and save your favorites</p>
          <Link href="/explore" className="btn-primary">Explore Art</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {favs.map(fav => (
            <div key={fav.id} className="card flex items-center gap-4 p-3 animate-fade-in">
              <Link href={`/artwork/${fav.artworkId}`} className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 bg-sand-100">
                <img src={fav.artwork.imageUrl} alt={fav.artwork.title} className="w-full h-full object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/artwork/${fav.artworkId}`} className="text-sm font-semibold font-body hover:text-forest-700 block truncate">{fav.artwork.title}</Link>
                <p className="text-xs text-gray-400">{fav.artwork.artist?.fullName}</p>
                <span className="text-sm font-bold text-forest-700">${Number(fav.artwork.price).toLocaleString()}</span>
              </div>
              <button onClick={() => removeFav(fav.artworkId)} className="w-8 h-8 rounded-full bg-sand-50 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 transition-all flex-shrink-0"><X size={14} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
