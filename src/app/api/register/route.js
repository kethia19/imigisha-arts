export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { generateOTP, sendOTPEmail } from '@/lib/email';

export async function POST(request) {
  try {
    const body = await request.json();
    const { fullName, email, password, role = 'ARTIST' } = body;

    if (!fullName || !email || !password) {
      return NextResponse.json({ message: 'All fields are required.' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ message: 'Password must be at least 8 characters.' }, { status: 400 });
    }

    const validRoles = ['ARTIST', 'INVESTOR'];
    if (!validRoles.includes(role)) {
      return NextResponse.json({ message: 'Invalid role.' }, { status: 400 });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return NextResponse.json({ message: 'An account with this email already exists.' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        fullName,
        email: email.toLowerCase(),
        passwordHash,
        role,
        ...(role === 'ARTIST' && {
          artistProfile: { create: {} },
        }),
      },
    });

    // Generate and save OTP
    const otp = generateOTP();
    await prisma.otp.create({
      data: {
        userId: user.id,
        code: otp,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    // Send OTP email
    await sendOTPEmail(email, otp, fullName);

    return NextResponse.json(
      { message: 'Account created! Check your email for the verification code.', email: user.email },
      { status: 201 }
    );
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json({ message: 'Server error.' }, { status: 500 });
  }
}
