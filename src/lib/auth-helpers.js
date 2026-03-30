import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { NextResponse } from 'next/server';

export async function getSession() {
  return await getServerSession(authOptions);
}

export async function requireAuth(roles = []) {
  const session = await getSession();

  if (!session?.user) {
    return { error: NextResponse.json({ message: 'Unauthorized' }, { status: 401 }), session: null };
  }

  if (roles.length > 0 && !roles.includes(session.user.role)) {
    return { error: NextResponse.json({ message: 'Forbidden' }, { status: 403 }), session: null };
  }

  return { error: null, session };
}
