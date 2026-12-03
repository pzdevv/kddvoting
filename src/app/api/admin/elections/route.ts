import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

const electionSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  date: z.string().min(1, 'Date is required'),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const elections = await prisma.election.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: {
          floors: true,
          projects: true,
          ballots: true,
        },
      },
    },
  });

  return NextResponse.json(elections);
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = electionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error.format() }, { status: 400 });
    }

    const election = await prisma.election.create({
      data: {
        title: parsed.data.title.trim(),
        description: parsed.data.description?.trim() || null,
        date: parsed.data.date,
        status: 'OPEN',
      },
    });

    await createAuditLog('EVENT_CREATED', `Created event "${election.title}"`);
    return NextResponse.json(election);
  } catch (error) {
    console.error('Error creating event:', error);
    return NextResponse.json({ error: 'Failed to create event' }, { status: 500 });
  }
}
