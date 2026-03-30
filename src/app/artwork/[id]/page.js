export const dynamic = 'force-dynamic';
import prisma from '@/lib/prisma';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, Calendar } from 'lucide-react';

export default async function ArtworkPage({ params }) {
  const artwork = await prisma.artwork.findUnique({
    where: { id: params.id },
    include: {
      artist: {
        select: { id: true, fullName: true, image: true, bio: true, artistProfile: { select: { country: true, artStyle: true } } },
      },
    },
  }).catch(() => null);

  if (!artwork) notFound();

  return (
    <div className="page-container py-10">
      <div className="grid md:grid-cols-2 gap-10 items-start animate-fade-in">
        <div className="rounded-2xl overflow-hidden bg-sand-100 border border-sand-200">
          <Image src={artwork.imageUrl} alt={artwork.title} width={800} height={800} className="w-full object-cover" priority />
        </div>
        <div>
          <h1 className="text-3xl md:text-4xl mb-5">{artwork.title}</h1>

          <Link href={`/artist/${artwork.artist.id}`} className="flex items-center gap-3 p-3 bg-sand-50 rounded-xl mb-6 hover:bg-forest-50 transition-all">
            <div className="w-11 h-11 rounded-full bg-forest-700 text-white flex items-center justify-center text-sm font-semibold overflow-hidden flex-shrink-0">
              {artwork.artist.image ? <img src={artwork.artist.image} alt="" className="w-full h-full object-cover" /> : artwork.artist.fullName?.charAt(0)}
            </div>
            <div>
              <strong className="text-sm block">{artwork.artist.fullName}</strong>
              {artwork.artist.artistProfile?.country && (
                <span className="text-xs text-gray-400 flex items-center gap-1"><MapPin size={11} /> {artwork.artist.artistProfile.country}</span>
              )}
            </div>
          </Link>

          <p className="font-display text-4xl text-forest-700 mb-4">${Number(artwork.price).toLocaleString()}</p>

          {artwork.status !== 'AVAILABLE' && (
            <span className={`inline-block px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-4 ${artwork.status === 'SOLD' ? 'bg-amber-light text-white' : 'bg-sand-100 text-gray-400'}`}>{artwork.status}</span>
          )}

          {artwork.description && (
            <p className="text-gray-500 text-sm leading-relaxed mb-6">{artwork.description}</p>
          )}

          <div className="flex flex-wrap gap-2 mb-6">
            {artwork.category && <span className="chip chip-active !cursor-default">{artwork.category}</span>}
            {artwork.tags && artwork.tags.split(',').map((t, i) => (
              <span key={i} className="chip !cursor-default">{t.trim()}</span>
            ))}
          </div>

          <p className="text-xs text-gray-400 flex items-center gap-1.5">
            <Calendar size={13} />
            Added {new Date(artwork.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>
    </div>
  );
}
