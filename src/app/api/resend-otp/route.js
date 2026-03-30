export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { generateOTP, sendOTPEmail } from '@/lib/email';

export async function POST(request) {
  try {
    const { email } = await request.json();

    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user) {
      return NextResponse.json({ message: 'User not found.' }, { status: 404 });
    }

    const otp = generateOTP();
    await prisma.otp.create({
      data: {
        userId: user.id,
        code: otp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    await sendOTPEmail(email, otp, user.fullName);

    return NextResponse.json({ message: 'New verification code sent.' });
  } catch (error) {
    console.error('Resend OTP error:', error);
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
