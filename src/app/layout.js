import './globals.css';
import { Toaster } from 'react-hot-toast';
import Providers from '@/components/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'Imigisha Arts — Empowering African Women Artists',
  description: 'Discover, connect, and invest in extraordinary art from talented African women artists.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { background: '#2a2a2a', color: '#fff', borderRadius: '12px', padding: '12px 20px', fontSize: '14px', fontFamily: 'Plus Jakarta Sans, sans-serif' },
            }}
          />
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
