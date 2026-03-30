export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request, { params }) {
  try {
    const artist = await prisma.user.findFirst({
      where: { id: params.id, role: 'ARTIST' },
      select: {
        id: true, fullName: true, image: true, bio: true, createdAt: true,
        artistProfile: true,
        artworks: {
          where: { status: 'AVAILABLE' },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!artist) {
      return NextResponse.json({ message: 'Artist not found.' }, { status: 404 });
    }

    return NextResponse.json(artist);
  } catch (error) {
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
