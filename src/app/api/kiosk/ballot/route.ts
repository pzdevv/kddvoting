import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const floorId = searchParams.get('floorId')?.trim() || '';

    const activeElection = await prisma.election.findFirst({
      orderBy: { createdAt: 'desc' },
    });

    if (!activeElection) {
      return NextResponse.json(
        {
          code: 'NO_ELECTION',
          error: 'No voting event is currently configured on the server.',
        },
        { status: 404 }
      );
    }

    if (activeElection.status === 'PAUSED') {
      return NextResponse.json(
        {
          code: 'ELECTION_PAUSED',
          error: 'Visitor voting is temporarily paused. Please wait a moment.',
          election: {
            id: activeElection.id,
            title: activeElection.title,
            status: activeElection.status,
          },
        },
        { status: 403 }
      );
    }

    if (activeElection.status === 'CLOSED') {
      return NextResponse.json(
        {
          code: 'ELECTION_CLOSED',
          error: 'Voting has ended for this event. Thank you for visiting!',
          election: {
            id: activeElection.id,
            title: activeElection.title,
            status: activeElection.status,
          },
        },
        { status: 403 }
      );
    }

    if (activeElection.status !== 'OPEN') {
      return NextResponse.json(
        {
          code: 'ELECTION_NOT_OPEN',
          error: 'Voting is not open yet. Please check with the organizer.',
          election: {
            id: activeElection.id,
            title: activeElection.title,
            status: activeElection.status,
          },
        },
        { status: 403 }
      );
    }

    const floors = await prisma.floor.findMany({
      where: { electionId: activeElection.id },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      include: {
        projects: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    const votableFloors = floors.filter((f) => f.projects.length > 0);

    if (floorId) {
      const targetFloor = votableFloors.find((f) => f.id === floorId);
      if (!targetFloor) {
        return NextResponse.json(
          {
            code: 'FLOOR_NOT_FOUND',
            error: 'This floor kiosk has no active projects.',
            election: {
              id: activeElection.id,
              title: activeElection.title,
              status: activeElection.status,
            },
          },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        election: {
          id: activeElection.id,
          title: activeElection.title,
          description: activeElection.description,
          status: activeElection.status,
        },
        floor: targetFloor,
      });
    }

    return NextResponse.json({
      success: true,
      election: {
        id: activeElection.id,
        title: activeElection.title,
        description: activeElection.description,
        status: activeElection.status,
      },
      floors: votableFloors,
    });
  } catch (error) {
    console.error('Error loading kiosk ballot:', error);
    return NextResponse.json({ error: 'Server error loading projects' }, { status: 500 });
  }
}
