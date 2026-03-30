export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, getSession } from '@/lib/auth-helpers';
import cloudinary from '@/lib/cloudinary';

export async function GET(request, { params }) {
  try {
    const artwork = await prisma.artwork.findUnique({
      where: { id: params.id },
      include: {
        artist: {
          select: {
            id: true, fullName: true, image: true, bio: true,
            artistProfile: { select: { country: true, artStyle: true, socialLinks: true } },
          },
        },
      },
    });

    if (!artwork) {
      return NextResponse.json({ message: 'Artwork not found.' }, { status: 404 });
    }

    return NextResponse.json(artwork);
  } catch (error) {
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { error, session } = await requireAuth(['ARTIST']);
    if (error) return error;

    const artwork = await prisma.artwork.findUnique({ where: { id: params.id } });
    if (!artwork || artwork.artistId !== session.user.id) {
      return NextResponse.json({ message: 'Not found or unauthorized.' }, { status: 404 });
    }

    const body = await request.json();
    const updated = await prisma.artwork.update({
      where: { id: params.id },
      data: {
        ...(body.title && { title: body.title }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.price !== undefined && { price: parseFloat(body.price) }),
        ...(body.category !== undefined && { category: body.category }),
        ...(body.tags !== undefined && { tags: body.tags }),
        ...(body.status && { status: body.status }),
      },
    });

    return NextResponse.json({ message: 'Updated.', artwork: updated });
  } catch (error) {
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized.' }, { status: 401 });
    }

    const artwork = await prisma.artwork.findUnique({ where: { id: params.id } });
    if (!artwork) {
      return NextResponse.json({ message: 'Not found.' }, { status: 404 });
    }

    if (artwork.artistId !== session.user.id && session.user.role !== 'ADMIN') {
      return NextResponse.json({ message: 'Forbidden.' }, { status: 403 });
    }

    // Delete from Cloudinary
    if (artwork.imagePublicId) {
      try { await cloudinary.uploader.destroy(artwork.imagePublicId); } catch (e) {}
    }

    await prisma.artwork.delete({ where: { id: params.id } });

    return NextResponse.json({ message: 'Deleted.' });
  } catch (error) {
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
