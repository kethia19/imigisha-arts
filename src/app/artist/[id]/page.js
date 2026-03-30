export const dynamic = 'force-dynamic';
import prisma from '@/lib/prisma';
import ArtworkCard from '@/components/ArtworkCard';
import { MapPin, Palette } from 'lucide-react';
import { notFound } from 'next/navigation';

export default async function ArtistPage({ params }) {
  const artist = await prisma.user.findFirst({
    where: { id: params.id, role: 'ARTIST' },
    select: {
      id: true, fullName: true, image: true, bio: true, createdAt: true,
      artistProfile: true,
      artworks: { where: { status: 'AVAILABLE' }, orderBy: { createdAt: 'desc' } },
    },
  }).catch(() => null);

  if (!artist) notFound();

  return (
    <div className="page-container py-10">
      <div className="card p-8 md:p-12 mb-10 animate-fade-in">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-forest-700 text-white flex items-center justify-center text-4xl font-display overflow-hidden flex-shrink-0">
            {artist.image ? <img src={artist.image} alt="" className="w-full h-full object-cover" /> : artist.fullName?.charAt(0)}
          </div>
          <div className="text-center md:text-left">
            <h1 className="text-3xl md:text-4xl mb-2">{artist.fullName}</h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-gray-400">
              {artist.artistProfile?.country && <span className="flex items-center gap-1"><MapPin size={14} /> {artist.artistProfile.country}</span>}
              {artist.artistProfile?.artStyle && <span className="flex items-center gap-1"><Palette size={14} /> {artist.artistProfile.artStyle}</span>}
              <span>{artist.artworks.length} artwork{artist.artworks.length !== 1 ? 's' : ''}</span>
            </div>
            {artist.bio && <p className="text-gray-500 mt-4 max-w-xl text-sm leading-relaxed">{artist.bio}</p>}
          </div>
        </div>
      </div>

      <h2 className="text-2xl mb-6">Artworks</h2>
      {artist.artworks.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {artist.artworks.map(a => (
            <ArtworkCard key={a.id} artwork={{ ...a, artist: { fullName: artist.fullName, image: artist.image } }} showActions={false} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <Palette size={40} className="mx-auto mb-3 text-gray-300" />
          <p className="text-gray-400 text-sm">No artworks yet</p>
        </div>
      )}
    </div>
  );
}
