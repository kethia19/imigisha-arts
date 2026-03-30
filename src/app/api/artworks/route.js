export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';
import cloudinary from '@/lib/cloudinary';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status') || 'AVAILABLE';
    const sort = searchParams.get('sort') || 'newest';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const artistId = searchParams.get('artistId') || '';

    const where = {
      status,
      ...(category && { category }),
      ...(artistId && { artistId }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
          { tags: { contains: search, mode: 'insensitive' } },
          { artist: { fullName: { contains: search, mode: 'insensitive' } } },
        ],
      }),
    };

    const orderBy = {
      newest: { createdAt: 'desc' },
      oldest: { createdAt: 'asc' },
      price_asc: { price: 'asc' },
      price_desc: { price: 'desc' },
    }[sort] || { createdAt: 'desc' };

    const [artworks, total] = await Promise.all([
      prisma.artwork.findMany({
        where,
        include: {
          artist: {
            select: { id: true, fullName: true, image: true, artistProfile: { select: { country: true, artStyle: true } } },
          },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.artwork.count({ where }),
    ]);

    return NextResponse.json({
      artworks,
      pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('Get artworks error:', error);
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { error, session } = await requireAuth(['ARTIST']);
    if (error) return error;

    const body = await request.json();
    const { title, description, imageUrl, imagePublicId, price, category, tags } = body;

    if (!title || !imageUrl) {
      return NextResponse.json({ message: 'Title and image are required.' }, { status: 400 });
    }

    const artwork = await prisma.artwork.create({
      data: {
        artistId: session.user.id,
        title,
        description: description || null,
        imageUrl,
        imagePublicId: imagePublicId || null,
        price: parseFloat(price) || 0,
        category: category || null,
        tags: tags || null,
      },
      include: {
        artist: { select: { fullName: true, image: true } },
      },
    });

    return NextResponse.json({ message: 'Artwork uploaded!', artwork }, { status: 201 });
  } catch (error) {
    console.error('Create artwork error:', error);
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
