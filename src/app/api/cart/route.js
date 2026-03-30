export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';

export async function GET(request) {
  try {
    const { error, session } = await requireAuth();
    if (error) return error;

    const items = await prisma.cartItem.findMany({
      where: { userId: session.user.id, status: 'ACTIVE' },
      include: {
        artwork: {
          include: { artist: { select: { fullName: true } } },
        },
      },
      orderBy: { addedAt: 'desc' },
    });

    const total = items.reduce((sum, item) => sum + item.artwork.price * item.quantity, 0);

    const { searchParams } = new URL(request.url);
    const purchased = searchParams.get('purchased') === 'true';

    if (purchased) {
      const orders = await prisma.cartItem.findMany({
        where: { userId: session.user.id, status: 'PURCHASED' },
        include: {
          artwork: {
            include: { artist: { select: { fullName: true } } },
          },
        },
        orderBy: { addedAt: 'desc' },
      });
      return NextResponse.json({ items: orders });
    }

    return NextResponse.json({ items, total: total.toFixed(2) });
  } catch (error) {
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { error, session } = await requireAuth();
    if (error) return error;

    const { artworkId } = await request.json();

    const artwork = await prisma.artwork.findUnique({ where: { id: artworkId } });
    if (!artwork || artwork.status !== 'AVAILABLE') {
      return NextResponse.json({ message: 'Artwork not available.' }, { status: 404 });
    }

    const existing = await prisma.cartItem.findFirst({
      where: { userId: session.user.id, artworkId, status: 'ACTIVE' },
    });

    if (existing) {
      return NextResponse.json({ message: 'Already in cart.' }, { status: 409 });
    }

    await prisma.cartItem.create({
      data: { userId: session.user.id, artworkId },
    });

    return NextResponse.json({ message: 'Added to cart!' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { error, session } = await requireAuth();
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const artworkId = searchParams.get('artworkId');

    if (artworkId) {
      await prisma.cartItem.deleteMany({
        where: { userId: session.user.id, artworkId, status: 'ACTIVE' },
      });
    } else {
      // Clear all
      await prisma.cartItem.deleteMany({
        where: { userId: session.user.id, status: 'ACTIVE' },
      });
    }

    return NextResponse.json({ message: 'Removed.' });
  } catch (error) {
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
