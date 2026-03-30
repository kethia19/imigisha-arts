'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, MapPin, Star, Users } from 'lucide-react';

export default function ArtistsPage() {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchArtists = async (q = '') => {
    setLoading(true);
    try {
      const params = q ? `?search=${q}` : '';
      const res = await fetch(`/api/artists${params}`);
      const data = await res.json();
      setArtists(data.artists || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { fetchArtists(); }, []);

  return (
    <div className="page-container py-10">
      <div className="text-center mb-10 animate-fade-in">
        <h1 className="text-4xl md:text-5xl mb-3">Meet Our Artists</h1>
        <p className="text-gray-400">Talented African women creating extraordinary art</p>
      </div>

      <div className="max-w-md mx-auto mb-10 relative animate-fade-in">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input className="input-field !pl-11 !rounded-full" placeholder="Search artists..." value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && fetchArtists(search)} />
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => <div key={i} className="h-60 bg-sand-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : artists.length === 0 ? (
        <div className="text-center py-20">
          <Users size={48} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-display mb-2">No artists found</h3>
          <p className="text-gray-400 text-sm">Try a different search</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {artists.map(artist => (
            <Link href={`/artist/${artist.id}`} key={artist.id} className="card card-hover p-7 text-center animate-fade-in">
              <div className="w-20 h-20 rounded-full bg-forest-700 text-white flex items-center justify-center mx-auto mb-4 text-2xl font-semibold overflow-hidden">
                {artist.image ? <img src={artist.image} alt="" className="w-full h-full object-cover" /> : artist.fullName?.charAt(0)}
              </div>
              <h3 className="font-semibold text-base font-body mb-1">{artist.fullName}</h3>
              {artist.artistProfile?.country && (
                <p className="text-xs text-gray-400 flex items-center justify-center gap-1 mb-1"><MapPin size={12} /> {artist.artistProfile.country}</p>
              )}
              {artist.artistProfile?.artStyle && (
                <p className="text-xs text-forest-700 mb-2">{artist.artistProfile.artStyle}</p>
              )}
              <span className="text-[11px] text-gray-400 bg-sand-50 px-3 py-1 rounded-full">
                {artist._count?.artworks || 0} artwork{artist._count?.artworks !== 1 ? 's' : ''}
              </span>
              {artist.artistProfile?.isFeatured && (
                <span className="flex items-center justify-center gap-1 text-xs text-amber font-semibold mt-2"><Star size={12} /> Featured</span>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
