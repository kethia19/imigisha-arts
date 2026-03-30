'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingCart } from 'lucide-react';

export default function ArtworkCard({ artwork, onFavourite, onAddToCart, isFavourited, showActions = true }) {
  const artist = artwork.artist;
  const artistName = artist?.fullName || 'Unknown Artist';

  return (
    <Link href={`/artwork/${artwork.id}`} className="group card card-hover block overflow-hidden">
      <div className="relative aspect-square overflow-hidden bg-sand-100">
        <Image
          src={artwork.imageUrl}
          alt={artwork.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 50vw, 25vw"
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-end p-3">
          {showActions && (
            <div className="flex gap-2" onClick={(e) => e.preventDefault()}>
              {onFavourite && (
                <button onClick={() => onFavourite(artwork.id)} className={`w-9 h-9 rounded-full bg-white flex items-center justify-center transition-transform hover:scale-110 ${isFavourited ? 'text-red-500' : 'text-gray-600'}`}>
                  <Heart size={16} fill={isFavourited ? 'currentColor' : 'none'} />
                </button>
              )}
              {onAddToCart && (
                <button onClick={() => onAddToCart(artwork.id)} className="w-9 h-9 rounded-full bg-white text-gray-600 flex items-center justify-center transition-all hover:scale-110 hover:bg-forest-700 hover:text-white">
                  <ShoppingCart size={16} />
                </button>
              )}
            </div>
          )}
        </div>
        {artwork.status === 'SOLD' && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">Sold</span>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-sm font-semibold text-gray-900 truncate mb-1 font-body">{artwork.title}</h3>
        <p className="text-xs text-gray-400 mb-2.5">{artistName}</p>
        <div className="flex items-center justify-between">
          {artwork.category && (
            <span className="text-[10px] font-medium text-forest-700 bg-forest-50 px-2.5 py-1 rounded-full">{artwork.category}</span>
          )}
          <span className="text-sm font-bold text-forest-700 ml-auto">${Number(artwork.price).toLocaleString()}</span>
        </div>
      </div>
    </Link>
  );
}
