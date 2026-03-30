export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

export async function POST(request) {
  try {
    const { email, otp, password } = await request.json();
    if (!email || !otp || !password) return NextResponse.json({ message: 'All fields are required.' }, { status: 400 });
    if (password.length < 8) return NextResponse.json({ message: 'Password must be at least 8 characters.' }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) return NextResponse.json({ message: 'Invalid or expired code.' }, { status: 400 });

    const validOtp = await prisma.otp.findFirst({
      where: {
        userId: user.id,
        code: otp,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!validOtp) return NextResponse.json({ message: 'Invalid or expired code.' }, { status: 400 });

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.$transaction([
      prisma.otp.update({ where: { id: validOtp.id }, data: { isUsed: true } }),
      prisma.user.update({ where: { id: user.id }, data: { passwordHash } }),
    ]);

    return NextResponse.json({ message: 'Password reset successfully.' });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
