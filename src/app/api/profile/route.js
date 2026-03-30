export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';

export async function PUT(request) {
  try {
    const { error, session } = await requireAuth();
    if (error) return error;

    const body = await request.json();
    const { fullName, bio, image, country, artStyle, socialLinks } = body;

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(fullName && { fullName }),
        ...(bio !== undefined && { bio }),
        ...(image !== undefined && { image }),
      },
    });

    if (session.user.role === 'ARTIST') {
      await prisma.artistProfile.upsert({
        where: { userId: session.user.id },
        update: {
          ...(country !== undefined && { country }),
          ...(artStyle !== undefined && { artStyle }),
          ...(socialLinks !== undefined && { socialLinks }),
        },
        create: {
          userId: session.user.id,
          country, artStyle, socialLinks,
        },
      });
    }

    return NextResponse.json({ message: 'Profile updated.' });
  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const { error, session } = await requireAuth();
    if (error) return error;

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true, fullName: true, email: true, role: true, image: true, bio: true,
        artistProfile: true,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
