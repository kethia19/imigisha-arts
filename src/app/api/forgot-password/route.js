export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { generateOTP, sendPasswordResetEmail } from '@/lib/email';

export async function POST(request) {
  try {
    const { email } = await request.json();
    if (!email) return NextResponse.json({ message: 'Email is required.' }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    // Always return success to avoid revealing whether an account exists
    if (!user) return NextResponse.json({ message: 'If that email exists, a reset code has been sent.' });

    const otp = generateOTP();
    await prisma.otp.create({
      data: {
        userId: user.id,
        code: otp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    await sendPasswordResetEmail(email, otp, user.fullName);

    return NextResponse.json({ message: 'If that email exists, a reset code has been sent.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
