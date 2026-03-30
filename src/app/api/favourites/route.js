export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';

export async function GET(request) {
  try {
    const { error, session } = await requireAuth();
    if (error) return error;

    const favourites = await prisma.favourite.findMany({
      where: { userId: session.user.id },
      include: {
        artwork: {
          include: {
            artist: { select: { fullName: true, image: true } },
          },
        },
      },
      orderBy: { savedAt: 'desc' },
    });

    return NextResponse.json(favourites);
  } catch (error) {
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { error, session } = await requireAuth();
    if (error) return error;

    const { artworkId } = await request.json();
    if (!artworkId) {
      return NextResponse.json({ message: 'Artwork ID required.' }, { status: 400 });
    }

    const existing = await prisma.favourite.findUnique({
      where: { userId_artworkId: { userId: session.user.id, artworkId } },
    });

    if (existing) {
      // Toggle - remove if exists
      await prisma.favourite.delete({ where: { id: existing.id } });
      return NextResponse.json({ message: 'Removed from favourites.', favourited: false });
    }

    await prisma.favourite.create({
      data: { userId: session.user.id, artworkId },
    });

    return NextResponse.json({ message: 'Added to favourites!', favourited: true }, { status: 201 });
  } catch (error) {
    console.error('Favourite error:', error);
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
