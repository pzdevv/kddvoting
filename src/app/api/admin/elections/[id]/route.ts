import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

const updateSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  date: z.string().min(1),
});

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  try {
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: 'Invalid data' }, { status: 400 });

    const existing = await prisma.election.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Event not found' }, { status: 404 });

    const updated = await prisma.election.update({
      where: { id },
      data: {
        title: parsed.data.title.trim(),
        description: parsed.data.description?.trim() || null,
        date: parsed.data.date,
      },
    });

    await createAuditLog('EVENT_UPDATED', `Updated event "${updated.title}"`);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update event' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  try {
    const existing = await prisma.election.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Event not found' }, { status: 404 });

    await prisma.$transaction([
      prisma.ballotSelection.deleteMany({ where: { ballot: { electionId: id } } }),
      prisma.ballot.deleteMany({ where: { electionId: id } }),
      prisma.project.deleteMany({ where: { electionId: id } }),
      prisma.floor.deleteMany({ where: { electionId: id } }),
      prisma.election.delete({ where: { id } }),
    ]);

    await createAuditLog('EVENT_DELETED', `Deleted event "${existing.title}"`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete event error:', error);
    return NextResponse.json({ error: 'Failed to delete event' }, { status: 500 });
  }
}
