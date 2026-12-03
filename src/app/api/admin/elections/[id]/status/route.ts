import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

const statusSchema = z.object({
  status: z.enum(['DRAFT', 'OPEN', 'PAUSED', 'CLOSED']),
});

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = statusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid status requested' }, { status: 400 });
    }

    const newStatus = parsed.data.status;
    const existing = await prisma.election.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Event not found' }, { status: 404 });

    const updated = await prisma.election.update({
      where: { id },
      data: { status: newStatus },
    });

    await createAuditLog('EVENT_STATUS_CHANGED', `Event "${updated.title}" status changed from ${existing.status} to ${newStatus}`);
    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error switching status:', error);
    return NextResponse.json({ error: 'Failed to update event status' }, { status: 500 });
  }
}
