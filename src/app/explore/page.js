'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import ArtworkCard from '@/components/ArtworkCard';
import toast from 'react-hot-toast';
import { Search } from 'lucide-react';

function ExploreContent() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [favourites, setFavourites] = useState(new Set());
  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = searchParams.get('page') || '1';

  const fetchArtworks = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ sort, page, limit: '12' });
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      const res = await fetch(`/api/artworks?${params}`);
      const data = await res.json();
      setArtworks(data.artworks || []);
      setPagination(data.pagination || {});
    } catch { toast.error('Failed to load.'); }
    finally { setLoading(false); }
  }, [search, category, sort, page]);

  useEffect(() => { fetchArtworks(); }, [fetchArtworks]);
  useEffect(() => { fetch('/api/artworks/categories').then(r => r.json()).then(setCategories).catch(() => {}); }, []);
  useEffect(() => {
    if (session?.user) {
      fetch('/api/favourites').then(r => r.json()).then(data => {
        setFavourites(new Set(data.map(f => f.artworkId)));
      }).catch(() => {});
    }
  }, [session]);

  const updateParams = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value); else params.delete(key);
    if (key !== 'page') params.delete('page');
    router.push(`/explore?${params}`);
  };

  const handleFavourite = async (artworkId) => {
    if (!session) return toast.error('Please sign in.');
    const res = await fetch('/api/favourites', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ artworkId }) });
    const data = await res.json();
    if (data.favourited) { setFavourites(prev => new Set(prev).add(artworkId)); toast.success('Favourited!'); }
    else { setFavourites(prev => { const n = new Set(prev); n.delete(artworkId); return n; }); toast.success('Removed.'); }
  };

  const handleAddToCart = async (artworkId) => {
    if (!session) return toast.error('Please sign in.');
    const res = await fetch('/api/cart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ artworkId }) });
    const data = await res.json();
    if (res.ok) toast.success('Added to cart!'); else toast.error(data.message);
  };

  return (
    <div className="page-container py-10">
      <div className="text-center mb-10 animate-fade-in">
        <h1 className="text-4xl md:text-5xl mb-3">Explore Artworks</h1>
        <p className="text-gray-400">Discover extraordinary art from talented African women artists</p>
      </div>

      <div className="max-w-xl mx-auto mb-8 relative animate-fade-in">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input className="input-field !pl-11 !rounded-full" placeholder="Search artworks, artists, tags..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && updateParams('search', searchInput)} />
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap mb-8 animate-fade-in">
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => updateParams('category', '')} className={`chip ${!category ? 'chip-active' : ''}`}>All</button>
          {categories.map(cat => (
            <button key={cat} onClick={() => updateParams('category', cat)} className={`chip ${category === cat ? 'chip-active' : ''}`}>{cat}</button>
          ))}
        </div>
        <select value={sort} onChange={(e) => updateParams('sort', e.target.value)} className="input-field !w-auto !py-2 !text-xs">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="price_asc">Price: Low → High</option>
          <option value="price_desc">Price: High → Low</option>
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => <div key={i} className="aspect-square bg-sand-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : artworks.length === 0 ? (
        <div className="text-center py-20">
          <Search size={48} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-display mb-2">No artworks found</h3>
          <p className="text-gray-400 text-sm">Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {artworks.map(a => (
              <ArtworkCard key={a.id} artwork={a} isFavourited={favourites.has(a.id)} onFavourite={handleFavourite} onAddToCart={handleAddToCart} />
            ))}
          </div>
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: pagination.pages }, (_, i) => (
                <button key={i} onClick={() => updateParams('page', String(i + 1))} className={`w-10 h-10 rounded-full text-sm font-medium transition-all ${parseInt(page) === i + 1 ? 'bg-forest-700 text-white' : 'bg-white border border-sand-200 text-gray-500 hover:border-forest-700'}`}>{i + 1}</button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense>
      <ExploreContent />
    </Suspense>
  );
}
