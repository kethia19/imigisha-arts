export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-helpers';

export async function POST(request) {
  try {
    const { error, session } = await requireAuth();
    if (error) return error;

    const { artworkId, reportedUserId, reason } = await request.json();

    if (!reason) {
      return NextResponse.json({ message: 'Reason is required.' }, { status: 400 });
    }

    await prisma.report.create({
      data: {
        reporterId: session.user.id,
        artworkId: artworkId || null,
        reportedUserId: reportedUserId || null,
        reason,
      },
    });

    return NextResponse.json({ message: 'Report submitted.' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
