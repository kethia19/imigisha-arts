export const dynamic = 'force-dynamic';
import Link from 'next/link';
import prisma from '@/lib/prisma';
import ArtworkCard from '@/components/ArtworkCard';
import { Palette, Box, Camera, Scissors, Layers, Monitor, Sparkles } from 'lucide-react';

async function getFeaturedArtworks() {
  try {
    return await prisma.artwork.findMany({
      where: { status: 'AVAILABLE' },
      include: { artist: { select: { fullName: true, image: true } } },
      orderBy: { createdAt: 'desc' },
      take: 8,
    });
  } catch { return []; }
}

export default async function Home() {
  const artworks = await getFeaturedArtworks();

  const categories = [
    { name: 'Painting', icon: Palette },
    { name: 'Sculpture', icon: Box },
    { name: 'Photography', icon: Camera },
    { name: 'Textile', icon: Scissors },
    { name: 'Mixed Media', icon: Layers },
    { name: 'Digital Art', icon: Monitor },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        <div className="absolute top-[-100px] right-[-100px] w-[600px] h-[600px] rounded-full bg-forest-700/[0.04]" />
        <div className="absolute bottom-[-60px] left-[-60px] w-[300px] h-[300px] rounded-full bg-amber/[0.04]" />
        <div className="page-container py-20 flex items-center gap-16 w-full">
          <div className="flex-1 max-w-xl relative z-10">
            <span className="inline-flex items-center gap-2 bg-forest-50 text-forest-700 text-xs font-semibold px-4 py-2 rounded-full mb-6 animate-fade-in">
              <Sparkles size={13} /> Empowering African Women Artists
            </span>
            <h1 className="text-5xl md:text-7xl leading-[1.05] mb-5 animate-slide-up text-balance">
              Travel With<br /><em className="text-forest-700">Passion</em>
            </h1>
            <p className="text-base text-gray-500 leading-relaxed mb-8 max-w-md animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Discover remarkable artwork from talented women across Africa. Connect with artists, invest in creativity, and be part of the story.
            </p>
            <div className="flex gap-3 flex-wrap animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link href="/explore" className="btn-primary !px-8 !py-4 !text-base">Explore Artworks</Link>
              <Link href="/register" className="btn-secondary !px-8 !py-4 !text-base">Join as Artist</Link>
            </div>
          </div>
          <div className="flex-1 max-w-md relative h-[420px] hidden lg:block animate-slide-up" style={{ animationDelay: '0.15s' }}>
            <div className="absolute top-0 left-0 w-48 h-64 rounded-2xl shadow-xl bg-gradient-to-br from-sand-400 to-forest-300 -rotate-6 hover:rotate-0 transition-transform duration-500" />
            <div className="absolute top-10 right-5 w-44 h-60 rounded-2xl shadow-xl bg-gradient-to-br from-amber to-red-400 rotate-3 hover:rotate-0 transition-transform duration-500" />
            <div className="absolute bottom-5 left-12 w-52 h-40 rounded-2xl shadow-xl bg-gradient-to-br from-forest-700 to-forest-500 -rotate-2 hover:rotate-0 transition-transform duration-500" />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20">
        <div className="page-container">
          <div className="mb-10">
            <span className="section-label">Browse by</span>
            <h2 className="text-4xl mt-2">Categories</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {categories.map((cat, i) => (
              <Link key={cat.name} href={`/explore?category=${cat.name}`} className="card card-hover p-6 text-center animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
                <cat.icon size={28} className="mx-auto mb-3 text-forest-700" />
                <span className="text-sm font-semibold text-gray-800 font-body">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="py-24 bg-white">
        <div className="page-container">
          <div className="grid md:grid-cols-2 gap-16 items-center mb-20">
            <div>
              <span className="section-label">Who We Are</span>
              <h2 className="text-4xl md:text-5xl mt-3 mb-6 leading-tight">
                A Home for African<br /><em className="text-forest-700">Women Artists</em>
              </h2>
              <p className="text-gray-500 leading-relaxed mb-5">
                Imigisha Arts was born from a simple belief — that the creative voices of African women deserve a dedicated stage. From painters in Lagos to textile artists in Nairobi and photographers in Kigali, our platform brings their work to a global audience.
              </p>
              <p className="text-gray-500 leading-relaxed">
                We connect talented artists directly with investors and collectors who are passionate about authentic African creativity. Every artwork sold is a livelihood supported, a story shared, and a culture celebrated.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'For Artists', desc: 'Upload your work, set your price, and reach collectors worldwide — all in one place.' },
                { label: 'For Investors', desc: 'Discover and invest in authentic African art with confidence and direct artist connections.' },
                { label: 'Our Mission', desc: 'To make African women\'s creativity visible, valued, and financially sustainable.' },
                { label: 'Our Community', desc: 'A growing network spanning 15+ countries, united by a love of African artistry.' },
              ].map((item) => (
                <div key={item.label} className="card p-6">
                  <h4 className="font-semibold text-sm text-forest-700 mb-2">{item.label}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="py-20">
        <div className="page-container">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="section-label">Fresh from the studio</span>
              <h2 className="text-4xl mt-2">Trending Artworks</h2>
            </div>
            <Link href="/explore" className="text-sm font-semibold text-forest-700 hover:underline">View All →</Link>
          </div>
          {artworks.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {artworks.map((a) => (
                <ArtworkCard key={a.id} artwork={a} showActions={false} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <Palette size={48} className="mx-auto mb-4 text-gray-300" />
              <h3 className="text-xl mb-2">Coming Soon</h3>
              <p className="text-gray-400 text-sm">Artworks will appear here once artists start uploading.</p>
            </div>
          )}
        </div>
      </section>

      {/* Testimonial */}
      <section className="bg-sand-100 py-20">
        <div className="page-container">
          <div className="flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1">
              <span className="font-display text-7xl text-amber leading-none block mb-2">"</span>
              <p className="font-display text-2xl md:text-3xl leading-snug text-gray-900 mb-6">
                Seamless experience! The platform makes finding and discovering African art so easy. Definitely my go-to for art investments.
              </p>
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-gray-900 text-white flex items-center justify-center text-sm font-semibold">AM</div>
                <div>
                  <strong className="text-sm block">Alex Mitchell</strong>
                  <span className="text-xs text-gray-400">Art Collector, Amsterdam</span>
                </div>
              </div>
            </div>
            <div className="flex-1 max-w-sm hidden md:block opacity-50">
              <svg viewBox="0 0 400 280" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="30" y="60" width="60" height="220" stroke="#2d5016" strokeWidth="1.2" rx="2"/>
                <rect x="110" y="20" width="50" height="260" stroke="#2d5016" strokeWidth="1.2" rx="2"/>
                <rect x="180" y="50" width="70" height="230" stroke="#d4831a" strokeWidth="1.2" rx="2"/>
                <rect x="270" y="30" width="55" height="250" stroke="#2d5016" strokeWidth="1.2" rx="2"/>
                <rect x="340" y="70" width="45" height="210" stroke="#2d5016" strokeWidth="1.2" rx="2"/>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="page-container">
          <div className="bg-forest-700 rounded-3xl p-12 md:p-16 text-center">
            <h2 className="text-3xl md:text-4xl text-white mb-4">Your Masterpiece is Calling</h2>
            <p className="text-forest-300 max-w-md mx-auto mb-8 text-base leading-relaxed">Join thousands of African women artists building their creative future.</p>
            <div className="flex gap-3 justify-center flex-wrap">
              <Link href="/register" className="btn-primary !bg-white !text-forest-700 hover:!bg-sand-50">Get Started Free</Link>
              <Link href="/explore" className="btn-secondary !bg-transparent !border-white/50 !text-white hover:!bg-white/15 hover:!border-white">Browse Art</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
