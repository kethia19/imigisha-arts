export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';

export async function GET() {
  try {
    const { error, session } = await requireAuth(['ARTIST']);
    if (error) return error;

    const sales = await prisma.cartItem.findMany({
      where: {
        status: 'PURCHASED',
        artwork: { artistId: session.user.id },
      },
      include: {
        artwork: { select: { id: true, title: true, imageUrl: true, price: true, category: true } },
        user: { select: { fullName: true, email: true } },
      },
      orderBy: { addedAt: 'desc' },
    });

    const totalRevenue = sales.reduce((sum, s) => sum + Number(s.artwork.price), 0);

    return NextResponse.json({ sales, totalRevenue: totalRevenue.toFixed(2) });
  } catch (error) {
    console.error('Sales fetch error:', error);
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
