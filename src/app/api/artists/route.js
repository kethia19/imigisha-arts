export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');

    const where = {
      role: 'ARTIST',
      isVerified: true,
      ...(search && {
        OR: [
          { fullName: { contains: search, mode: 'insensitive' } },
          { artistProfile: { artStyle: { contains: search, mode: 'insensitive' } } },
          { artistProfile: { country: { contains: search, mode: 'insensitive' } } },
        ],
      }),
    };

    const [artists, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true, fullName: true, image: true, bio: true,
          artistProfile: { select: { country: true, artStyle: true, isFeatured: true } },
          _count: { select: { artworks: { where: { status: 'AVAILABLE' } } } },
        },
        orderBy: [{ artistProfile: { isFeatured: 'desc' } }, { createdAt: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return NextResponse.json({
      artists,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Artists error:', error);
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
