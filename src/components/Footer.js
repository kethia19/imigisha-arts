import Link from 'next/link';
import BrandMark from '@/components/BrandMark';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-sand-300 mt-20">
      <div className="page-container pt-16 pb-8">
        <div className="flex flex-col md:flex-row justify-between gap-12 mb-12">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <BrandMark size={26} className="text-forest-300" />
              <span className="font-display text-xl text-white">Imigisha Arts</span>
            </div>
            <p className="text-sm text-gray-500 max-w-xs">Empowering African Women Artists — discover, connect, and invest in extraordinary creativity.</p>
          </div>
          <div className="flex gap-16">
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[1.5px] text-gray-500 mb-4 font-body">Platform</h4>
              <div className="space-y-2.5">
                <Link href="/explore" className="block text-sm text-sand-300 hover:text-white transition-colors">Explore Art</Link>
                <Link href="/artists" className="block text-sm text-sand-300 hover:text-white transition-colors">Artists</Link>
                <Link href="/register" className="block text-sm text-sand-300 hover:text-white transition-colors">Join as Artist</Link>
              </div>
            </div>
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[1.5px] text-gray-500 mb-4 font-body">Support</h4>
              <div className="space-y-2.5">
                <a href="mailto:hello@imigisha.rw" className="block text-sm text-sand-300 hover:text-white transition-colors">Contact</a>
                <Link href="/" className="block text-sm text-sand-300 hover:text-white transition-colors">Privacy</Link>
                <Link href="/" className="block text-sm text-sand-300 hover:text-white transition-colors">Terms</Link>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 pt-6">
          <p className="text-xs text-gray-600">© {new Date().getFullYear()} Imigisha Arts. Built with ♥ in Rwanda.</p>
        </div>
      </div>
    </footer>
  );
}
