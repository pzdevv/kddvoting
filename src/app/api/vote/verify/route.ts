import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getVoterTypeLabel } from '@/lib/voter-code';

const verifySchema = z.object({
  code: z.string().trim().min(1, 'Code is required'),
  floorId: z.string().trim().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Code is required' },
        { status: 400 }
      );
    }

    const normalizedCode = parsed.data.code.toUpperCase();
    const floorId = parsed.data.floorId;

    const voter = await prisma.voter.findUnique({
      where: { code: normalizedCode },
      include: {
        election: {
          select: { id: true, status: true, title: true },
        },
        ballot: {
          include: {
            selections: {
              select: { floorId: true },
            },
          },
        },
      },
    });

    if (!voter) {
      return NextResponse.json({ error: 'Invalid voter code.' }, { status: 404 });
    }

    if (voter.expiresAt <= new Date()) {
      return NextResponse.json({ error: 'This code has expired.' }, { status: 403 });
    }

    if (voter.election.status !== 'OPEN') {
      return NextResponse.json({ error: 'Voting is not currently open.' }, { status: 403 });
    }

    if (floorId) {
      const alreadyVotedThisFloor = voter.ballot?.selections.some((s) => s.floorId === floorId);
      if (alreadyVotedThisFloor) {
        return NextResponse.json(
          { error: 'This code has already voted on this floor.' },
          { status: 403 }
        );
      }
    } else if (voter.hasVoted) {
      return NextResponse.json(
        { error: 'This code has already been used to vote.' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      voter: {
        id: voter.id,
        name: voter.name,
        type: voter.type,
        typeLabel: getVoterTypeLabel(voter.type),
        code: voter.code,
        expiresAt: voter.expiresAt,
      },
    });
  } catch (error) {
    console.error('Error verifying voter code:', error);
    return NextResponse.json({ error: 'Failed to verify code' }, { status: 500 });
  }
}
