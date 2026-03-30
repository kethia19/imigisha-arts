export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request) {
  try {
    const { email, otp } = await request.json();

    if (!email || !otp) {
      return NextResponse.json({ message: 'Email and OTP are required.' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      return NextResponse.json({ message: 'User not found.' }, { status: 404 });
    }

    const validOtp = await prisma.otp.findFirst({
      where: {
        userId: user.id,
        code: otp,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!validOtp) {
      return NextResponse.json({ message: 'Invalid or expired code.' }, { status: 400 });
    }

    // Mark OTP as used and verify user
    await prisma.$transaction([
      prisma.otp.update({ where: { id: validOtp.id }, data: { isUsed: true } }),
      prisma.user.update({ where: { id: user.id }, data: { isVerified: true } }),
    ]);

    return NextResponse.json({ message: 'Email verified successfully! You can now sign in.' });
  } catch (error) {
    console.error('Verify OTP error:', error);
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
