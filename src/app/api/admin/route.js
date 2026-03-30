export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';

export async function GET(request) {
  try {
    const { error } = await requireAuth(['ADMIN']);
    if (error) return error;

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action') || 'stats';

    if (action === 'stats') {
      const [totalUsers, totalArtists, totalInvestors, totalArtworks, soldArtworks, pendingReports] =
        await Promise.all([
          prisma.user.count(),
          prisma.user.count({ where: { role: 'ARTIST' } }),
          prisma.user.count({ where: { role: 'INVESTOR' } }),
          prisma.artwork.count(),
          prisma.artwork.count({ where: { status: 'SOLD' } }),
          prisma.report.count({ where: { status: 'PENDING' } }),
        ]);

      return NextResponse.json({ totalUsers, totalArtists, totalInvestors, totalArtworks, soldArtworks, pendingReports });
    }

    if (action === 'users') {
      const search = searchParams.get('search') || '';
      const role = searchParams.get('role') || '';

      const where = {
        ...(role && { role }),
        ...(search && {
          OR: [
            { fullName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }),
      };

      const users = await prisma.user.findMany({
        where,
        select: { id: true, fullName: true, email: true, role: true, isVerified: true, createdAt: true, image: true },
        orderBy: { createdAt: 'desc' },
        take: 100,
      });

      return NextResponse.json({ users });
    }

    if (action === 'reports') {
      const reports = await prisma.report.findMany({
        include: {
          reporter: { select: { fullName: true, email: true } },
          artwork: { select: { title: true, imageUrl: true } },
          reportedUser: { select: { fullName: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      return NextResponse.json({ reports });
    }

    return NextResponse.json({ message: 'Invalid action.' }, { status: 400 });
  } catch (error) {
    console.error('Admin error:', error);
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { error } = await requireAuth(['ADMIN']);
    if (error) return error;

    const { action, id, data } = await request.json();

    if (action === 'suspend') {
      await prisma.user.update({
        where: { id },
        data: { isVerified: data.isVerified },
      });
      return NextResponse.json({ message: data.isVerified ? 'User activated.' : 'User suspended.' });
    }

    if (action === 'deleteUser') {
      const user = await prisma.user.findUnique({ where: { id } });
      if (user?.role === 'ADMIN') {
        return NextResponse.json({ message: 'Cannot delete admin.' }, { status: 403 });
      }
      await prisma.user.delete({ where: { id } });
      return NextResponse.json({ message: 'User removed.' });
    }

    if (action === 'resolveReport') {
      const session = await requireAuth(['ADMIN']);
      await prisma.report.update({
        where: { id },
        data: { status: 'RESOLVED', resolvedById: session.session.user.id },
      });
      return NextResponse.json({ message: 'Report resolved.' });
    }

    return NextResponse.json({ message: 'Invalid action.' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
