import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { comparePassword, signAdminSession, setAdminSessionCookie } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input fields', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const { username, password } = parsed.data;

    const admin = await prisma.admin.findUnique({
      where: { username: username.trim() },
    });

    if (!admin) {
      await createAuditLog('LOGIN_FAILED', `Failed admin login attempt for username: "${username}"`);
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    const isValidPassword = await comparePassword(password, admin.passwordHash);

    if (!isValidPassword) {
      await createAuditLog('LOGIN_FAILED', `Failed admin login attempt (invalid password) for user: "${username}"`);
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 401 });
    }

    const sessionToken = await signAdminSession({
      adminId: admin.id,
      username: admin.username,
    });

    await setAdminSessionCookie(sessionToken);
    await createAuditLog('LOGIN_SUCCESS', `Admin user "${admin.username}" logged in successfully`);

    return NextResponse.json({
      success: true,
      user: { id: admin.id, username: admin.username },
    });
  } catch (error) {
    console.error('Error logging in admin:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
