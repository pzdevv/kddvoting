import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const electionId = searchParams.get('electionId');

  const election = await prisma.election.findFirst({
    where: electionId ? { id: electionId } : undefined,
    orderBy: { createdAt: 'desc' },
  });

  if (!election) {
    return NextResponse.json({ error: 'No event found' }, { status: 404 });
  }

  const totalBallots = await prisma.ballot.count({ where: { electionId: election.id } });

  const floors = await prisma.floor.findMany({
    where: { electionId: election.id },
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    include: {
      projects: {
        include: {
          _count: {
            select: { ballotSelections: true },
          },
        },
      },
    },
  });

  const floorResults = floors.map((floor) => {
    const totalFloorVotes = floor.projects.reduce(
      (sum, proj) => sum + proj._count.ballotSelections,
      0
    );

    const maxVotes = floor.projects.reduce(
      (max, proj) => Math.max(max, proj._count.ballotSelections),
      0
    );

    const projects = floor.projects
      .map((proj) => {
        const voteCount = proj._count.ballotSelections;
        const percentage =
          totalFloorVotes > 0 ? ((voteCount / totalFloorVotes) * 100).toFixed(1) : '0';
        return {
          id: proj.id,
          title: proj.title,
          teamName: proj.teamName,
          booth: proj.booth,
          symbol: proj.symbol,
          voteCount,
          percentage,
          isTop: maxVotes > 0 && voteCount === maxVotes,
        };
      })
      .sort((a, b) => b.voteCount - a.voteCount || a.title.localeCompare(b.title));

    return {
      floorId: floor.id,
      floorName: floor.name,
      floorDescription: floor.description,
      totalFloorVotes,
      projects,
    };
  });

  return NextResponse.json({
    election: {
      id: election.id,
      title: election.title,
      date: election.date,
      status: election.status,
    },
    stats: {
      totalBallots,
      totalFloors: floors.length,
      totalProjects: floors.reduce((sum, f) => sum + f.projects.length, 0),
    },
    floorResults,
  });
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const electionId = searchParams.get('electionId');
  if (!electionId) {
    return NextResponse.json({ error: 'Event ID is required' }, { status: 400 });
  }

  try {
    await prisma.$transaction([
      prisma.ballotSelection.deleteMany({ where: { ballot: { electionId } } }),
      prisma.ballot.deleteMany({ where: { electionId } }),
    ]);

    await createAuditLog('VOTES_RESET', `Cleared all visitor votes for event [${electionId}]`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error resetting votes:', error);
    return NextResponse.json({ error: 'Failed to clear votes' }, { status: 500 });
  }
}
