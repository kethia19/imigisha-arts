'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ShoppingCart, Package } from 'lucide-react';

export default function CartPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [cart, setCart] = useState({ items: [], total: '0.00' });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('cart');

  useEffect(() => { if (status === 'unauthenticated') router.push('/login'); }, [status, router]);

  const fetchCart = () => {
    Promise.all([
      fetch('/api/cart').then(r => r.json()),
      fetch('/api/cart?purchased=true').then(r => r.json()),
    ]).then(([cartData, ordersData]) => {
      setCart(cartData);
      setOrders(ordersData.items || []);
    }).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { if (session) fetchCart(); }, [session]);

  const removeItem = async (artworkId) => {
    await fetch(`/api/cart?artworkId=${artworkId}`, { method: 'DELETE' });
    fetchCart();
    toast.success('Removed.');
  };

  const checkout = async () => {
    const res = await fetch('/api/cart/checkout', { method: 'POST' });
    const data = await res.json();
    if (res.ok) { toast.success(`Checkout successful! Total: $${data.total}`); fetchCart(); }
    else toast.error(data.message);
  };

  if (status !== 'authenticated') return null;

  return (
    <div className="max-w-5xl mx-auto px-5 py-10">
      <h1 className="text-4xl mb-6 animate-fade-in">My Cart</h1>

      <div className="inline-flex bg-sand-100 p-1 rounded-lg mb-8 animate-fade-in">
        <button onClick={() => setTab('cart')} className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-all ${tab === 'cart' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>
          <ShoppingCart size={15} /> Cart {cart.items.length > 0 && <span className="bg-forest-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{cart.items.length}</span>}
        </button>
        <button onClick={() => setTab('orders')} className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-all ${tab === 'orders' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500'}`}>
          <Package size={15} /> My Orders {orders.length > 0 && <span className="bg-forest-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{orders.length}</span>}
        </button>
      </div>

      {loading ? (
        <div className="h-48 bg-sand-100 rounded-2xl animate-pulse" />
      ) : tab === 'orders' ? (
        orders.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <Package size={48} className="mx-auto mb-4 text-gray-200" />
            <h3 className="text-xl font-display mb-2">No purchases yet</h3>
            <p className="text-gray-400 text-sm mb-6">Your purchased artworks will appear here</p>
            <Link href="/explore" className="btn-primary">Browse Art</Link>
          </div>
        ) : (
          <div className="space-y-3 animate-fade-in">
            {orders.map(item => (
              <div key={item.id} className="card flex items-center gap-4 p-4">
                <Link href={`/artwork/${item.artworkId}`} className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-sand-100">
                  <img src={item.artwork.imageUrl} alt={item.artwork.title} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm font-body truncate">{item.artwork.title}</h3>
                  <p className="text-xs text-gray-400">{item.artwork.artist?.fullName}</p>
                  <span className="text-lg font-bold text-forest-700">${Number(item.artwork.price).toLocaleString()}</span>
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider bg-forest-50 text-forest-700 px-3 py-1 rounded-full flex-shrink-0">Purchased</span>
              </div>
            ))}
          </div>
        )
      ) : cart.items.length === 0 ? (
        <div className="text-center py-20 animate-fade-in">
          <ShoppingCart size={48} className="mx-auto mb-4 text-gray-200" />
          <h3 className="text-xl font-display mb-2">Cart is empty</h3>
          <p className="text-gray-400 text-sm mb-6">Add artworks you'd like to purchase</p>
          <Link href="/explore" className="btn-primary">Browse Art</Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-[1fr_340px] gap-8 items-start">
          <div className="space-y-3">
            {cart.items.map(item => (
              <div key={item.id} className="card flex items-center gap-4 p-4 animate-fade-in">
                <Link href={`/artwork/${item.artworkId}`} className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-sand-100">
                  <img src={item.artwork.imageUrl} alt={item.artwork.title} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm font-body truncate">{item.artwork.title}</h3>
                  <p className="text-xs text-gray-400">{item.artwork.artist?.fullName}</p>
                  <span className="text-lg font-bold text-forest-700">${Number(item.artwork.price).toLocaleString()}</span>
                </div>
                <button onClick={() => removeItem(item.artworkId)} className="text-xs font-medium text-red-500 hover:underline flex-shrink-0">Remove</button>
              </div>
            ))}
          </div>

          <div className="card p-6 sticky top-24">
            <h3 className="font-display text-lg mb-4">Order Summary</h3>
            <div className="flex justify-between text-sm text-gray-500 mb-2">
              <span>Items ({cart.items.length})</span>
              <span>${cart.total}</span>
            </div>
            <hr className="border-sand-100 my-3" />
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span>${cart.total}</span>
            </div>
            <button onClick={checkout} className="btn-primary w-full mt-5">Proceed to Checkout</button>
          </div>
        </div>
      )}
    </div>
  );
}
