export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';

export async function POST(request) {
  try {
    const { error, session } = await requireAuth();
    if (error) return error;

    const items = await prisma.cartItem.findMany({
      where: { userId: session.user.id, status: 'ACTIVE' },
      include: { artwork: true },
    });

    if (items.length === 0) {
      return NextResponse.json({ message: 'Cart is empty.' }, { status: 400 });
    }

    const total = items.reduce((sum, item) => sum + item.artwork.price * item.quantity, 0);
    const artworkIds = items.map((i) => i.artworkId);

    await prisma.$transaction([
      prisma.cartItem.updateMany({
        where: { userId: session.user.id, status: 'ACTIVE' },
        data: { status: 'PURCHASED' },
      }),
      prisma.artwork.updateMany({
        where: { id: { in: artworkIds } },
        data: { status: 'SOLD' },
      }),
    ]);

    return NextResponse.json({
      message: 'Checkout successful!',
      total: total.toFixed(2),
      itemCount: items.length,
    });
  } catch (error) {
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
