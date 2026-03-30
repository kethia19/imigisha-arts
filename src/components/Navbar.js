'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X, User, LogOut, LayoutDashboard, Heart, ShoppingCart, Shield } from 'lucide-react';
import BrandMark from '@/components/BrandMark';

export default function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const user = session?.user;

  const isActive = (path) => pathname === path;

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/explore', label: 'Explore' },
    { href: '/artists', label: 'Artists' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-sand-50/90 backdrop-blur-xl border-b border-sand-200/60">
      <div className="page-container h-[68px] flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <BrandMark size={28} className="text-forest-700" />
          <span className="font-display text-[22px] text-gray-900">Imigisha Arts</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${isActive(l.href) ? 'text-forest-700 bg-forest-50' : 'text-gray-500 hover:text-forest-700 hover:bg-forest-50/50'}`}>
              {l.label}
            </Link>
          ))}

          {user ? (
            <>
              {user.role === 'ARTIST' && (
                <Link href="/dashboard" className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${isActive('/dashboard') ? 'text-forest-700 bg-forest-50' : 'text-gray-500 hover:text-forest-700'}`}>
                  Dashboard
                </Link>
              )}
              {user.role === 'INVESTOR' && (
                <>
                  <Link href="/favourites" className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${isActive('/favourites') ? 'text-forest-700 bg-forest-50' : 'text-gray-500 hover:text-forest-700'}`}>
                    <Heart size={16} className="inline mr-1" />Favourites
                  </Link>
                  <Link href="/cart" className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${isActive('/cart') ? 'text-forest-700 bg-forest-50' : 'text-gray-500 hover:text-forest-700'}`}>
                    <ShoppingCart size={16} className="inline mr-1" />Cart
                  </Link>
                </>
              )}
              {user.role === 'ADMIN' && (
                <Link href="/admin" className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${isActive('/admin') ? 'text-forest-700 bg-forest-50' : 'text-gray-500 hover:text-forest-700'}`}>
                  <Shield size={16} className="inline mr-1" />Admin
                </Link>
              )}

              {/* User menu */}
              <div className="relative ml-3">
                <button onClick={() => setDropOpen(!dropOpen)} className="w-9 h-9 rounded-full bg-forest-700 text-white flex items-center justify-center text-sm font-semibold transition-all hover:ring-2 hover:ring-forest-300">
                  {user.image ? <img src={user.image} alt="" className="w-full h-full rounded-full object-cover" /> : user.name?.charAt(0)}
                </button>
                {dropOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setDropOpen(false)} />
                    <div className="absolute right-0 top-12 w-56 bg-white border border-sand-200 rounded-xl shadow-xl p-2 z-50 animate-scale-in">
                      <div className="px-3 py-2 border-b border-sand-100 mb-1">
                        <p className="text-sm font-semibold truncate">{user.name}</p>
                        <p className="text-xs text-gray-400 capitalize">{user.role?.toLowerCase()}</p>
                      </div>
                      <Link href="/profile" onClick={() => setDropOpen(false)} className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-600 rounded-lg hover:bg-sand-50 transition-all">
                        <User size={15} /> Profile
                      </Link>
                      {user.role === 'ARTIST' && (
                        <Link href="/dashboard" onClick={() => setDropOpen(false)} className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-600 rounded-lg hover:bg-sand-50 transition-all">
                          <LayoutDashboard size={15} /> Dashboard
                        </Link>
                      )}
                      <button onClick={() => { signOut({ callbackUrl: '/' }); setDropOpen(false); }} className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 rounded-lg hover:bg-red-50 transition-all">
                        <LogOut size={15} /> Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 ml-3">
              <Link href="/login" className="btn-ghost">Sign In</Link>
              <Link href="/register" className="btn-primary !py-2.5 !px-5 !text-xs">Join Free</Link>
            </div>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-b border-sand-200 p-4 space-y-1 animate-fade-in">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block px-4 py-2.5 text-sm font-medium rounded-lg hover:bg-sand-50">{l.label}</Link>
          ))}
          {user ? (
            <>
              {user.role === 'ARTIST' && <Link href="/dashboard" onClick={() => setOpen(false)} className="block px-4 py-2.5 text-sm rounded-lg hover:bg-sand-50">Dashboard</Link>}
              {user.role === 'INVESTOR' && <Link href="/favourites" onClick={() => setOpen(false)} className="block px-4 py-2.5 text-sm rounded-lg hover:bg-sand-50">Favourites</Link>}
              {user.role === 'ADMIN' && <Link href="/admin" onClick={() => setOpen(false)} className="block px-4 py-2.5 text-sm rounded-lg hover:bg-sand-50">Admin</Link>}
              <Link href="/profile" onClick={() => setOpen(false)} className="block px-4 py-2.5 text-sm rounded-lg hover:bg-sand-50">Profile</Link>
              <button onClick={() => { signOut({ callbackUrl: '/' }); setOpen(false); }} className="w-full text-left px-4 py-2.5 text-sm text-red-600 rounded-lg hover:bg-red-50">Sign Out</button>
            </>
          ) : (
            <div className="pt-2 space-y-2">
              <Link href="/login" onClick={() => setOpen(false)} className="block text-center btn-secondary w-full">Sign In</Link>
              <Link href="/register" onClick={() => setOpen(false)} className="block text-center btn-primary w-full">Join Free</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
