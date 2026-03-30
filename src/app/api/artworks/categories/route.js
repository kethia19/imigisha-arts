export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const artworks = await prisma.artwork.findMany({
      where: { status: 'AVAILABLE', category: { not: null } },
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    });

    return NextResponse.json(artworks.map((a) => a.category).filter(Boolean));
  } catch (error) {
    return NextResponse.json([], { status: 500 });
  }
}
