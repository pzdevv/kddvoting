import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createAuditLog } from '@/lib/audit';

const selectionSchema = z.object({
  floorId: z.string().min(1),
  projectId: z.string().min(1),
});

const submitVoteSchema = z.object({
  electionId: z.string().min(1),
  code: z.string().trim().min(1, 'Voter code is required'),
  selections: z.array(selectionSchema).min(1, 'Please select at least one project before submitting'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = submitVoteSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid vote payload' },
        { status: 400 }
      );
    }

    const { electionId, code, selections } = parsed.data;
    const normalizedCode = code.toUpperCase();

    const uniqueByFloor = new Map<string, string>();
    for (const sel of selections) {
      uniqueByFloor.set(sel.floorId, sel.projectId);
    }

    const normalizedSelections = Array.from(uniqueByFloor.entries()).map(([floorId, projectId]) => ({
      floorId,
      projectId,
    }));

    const result = await prisma.$transaction(async (tx) => {
      const election = await tx.election.findUnique({ where: { id: electionId } });
      if (!election || election.status !== 'OPEN') {
        throw new Error('ELECTION_NOT_OPEN');
      }

      const voter = await tx.voter.findUnique({
        where: { code: normalizedCode },
      });

      if (!voter || voter.electionId !== electionId) {
        throw new Error('INVALID_CODE');
      }

      const now = new Date();
      if (voter.expiresAt <= now) {
        throw new Error('CODE_EXPIRED');
      }

      const projectIds = normalizedSelections.map((s) => s.projectId);
      const validProjects = await tx.project.findMany({
        where: {
          id: { in: projectIds },
          electionId,
        },
        select: { id: true, floorId: true },
      });

      const projectFloorMap = new Map(validProjects.map((p) => [p.id, p.floorId]));
      for (const sel of normalizedSelections) {
        if (projectFloorMap.get(sel.projectId) !== sel.floorId) {
          throw new Error('INVALID_PROJECT');
        }
      }

      let ballot = await tx.ballot.findUnique({
        where: { voterId: voter.id },
        include: { selections: { select: { floorId: true } } },
      });

      if (!ballot) {
        ballot = await tx.ballot.create({
          data: {
            electionId,
            voterId: voter.id,
          },
          include: { selections: { select: { floorId: true } } },
        });
      } else {
        const votedFloorIds = new Set(ballot.selections.map((s) => s.floorId));
        for (const sel of normalizedSelections) {
          if (votedFloorIds.has(sel.floorId)) {
            throw new Error('ALREADY_VOTED_FLOOR');
          }
        }
      }

      await tx.ballotSelection.createMany({
        data: normalizedSelections.map((s) => ({
          ballotId: ballot.id,
          floorId: s.floorId,
          projectId: s.projectId,
        })),
      });

      await tx.voter.update({
        where: { id: voter.id },
        data: {
          hasVoted: true,
          votedAt: now,
        },
      });

      return { ballot, voter };
    });

    await createAuditLog(
      'VISITOR_VOTE_CAST',
      `Voter ${result.voter.code} (${result.voter.name}) cast vote across ${normalizedSelections.length} floor(s)`
    );

    return NextResponse.json({
      success: true,
      ballotId: result.ballot.id,
      message: 'Vote recorded.',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '';
    if (message === 'ELECTION_NOT_OPEN') {
      return NextResponse.json({ error: 'Voting is currently paused or closed.' }, { status: 403 });
    }
    if (message === 'INVALID_CODE') {
      return NextResponse.json({ error: 'Invalid voter code.' }, { status: 404 });
    }
    if (message === 'ALREADY_VOTED_FLOOR') {
      return NextResponse.json({ error: 'This code has already voted on this floor.' }, { status: 403 });
    }
    if (message === 'CODE_EXPIRED') {
      return NextResponse.json({ error: 'This code has expired.' }, { status: 403 });
    }
    if (message === 'INVALID_PROJECT') {
      return NextResponse.json({ error: 'One or more selected projects are no longer available.' }, { status: 400 });
    }
    console.error('Error recording voter vote:', error);
    return NextResponse.json({ error: 'Failed to record vote. Please try again.' }, { status: 500 });
  }
}
