import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { getVoterTypeLabel } from '@/lib/voter-code';
import { createAuditLog } from '@/lib/audit';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q')?.trim() || '';
    const status = searchParams.get('status') || 'all';
    const type = searchParams.get('type') || 'all';

    const now = new Date();

    const allVoters = await prisma.voter.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        election: { select: { id: true, title: true } },
      },
    });

    const summary = {
      total: allVoters.length,
      voted: allVoters.filter((v) => v.hasVoted).length,
      notVoted: allVoters.filter((v) => !v.hasVoted && v.expiresAt > now).length,
      expired: allVoters.filter((v) => !v.hasVoted && v.expiresAt <= now).length,
    };

    const filtered = allVoters.filter((v) => {
      if (type !== 'all' && v.type !== type) return false;

      if (status === 'voted' && !v.hasVoted) return false;
      if (status === 'not_voted' && (v.hasVoted || v.expiresAt <= now)) return false;
      if (status === 'expired' && (v.hasVoted || v.expiresAt > now)) return false;

      if (q) {
        const lowerQ = q.toLowerCase();
        const matchesCode = v.code.toLowerCase().includes(lowerQ);
        const matchesName = v.name.toLowerCase().includes(lowerQ);
        const matchesPhone = v.phone.toLowerCase().includes(lowerQ);
        if (!matchesCode && !matchesName && !matchesPhone) return false;
      }

      return true;
    });

    return NextResponse.json({
      summary,
      voters: filtered.map((v) => ({
        id: v.id,
        name: v.name,
        phone: v.phone,
        type: v.type,
        typeLabel: getVoterTypeLabel(v.type),
        code: v.code,
        hasVoted: v.hasVoted,
        votedAt: v.votedAt,
        expiresAt: v.expiresAt,
        isExpired: !v.hasVoted && v.expiresAt <= now,
        createdAt: v.createdAt,
        electionTitle: v.election.title,
      })),
    });
  } catch (error) {
    console.error('Error fetching admin voters:', error);
    return NextResponse.json({ error: 'Failed to load voters' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { id, action } = body as { id?: string; action?: string };

    if (!id || action !== 'expire') {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const voter = await prisma.voter.update({
      where: { id },
      data: { expiresAt: new Date() },
    });

    await createAuditLog(
      'VOTER_CODE_EXPIRED',
      `Admin "${session.username}" expired voter code ${voter.code} (${voter.name})`
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error expiring voter code:', error);
    return NextResponse.json({ error: 'Failed to expire code' }, { status: 500 });
  }
}
