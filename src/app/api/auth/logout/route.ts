import { NextResponse } from 'next/server';
import { removeAdminSessionCookie, getAdminSession } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

export async function POST() {
  try {
    const session = await getAdminSession();
    if (session) {
      await createAuditLog('LOGOUT', `Admin user "${session.username}" logged out`);
    }
    await removeAdminSessionCookie();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
