import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

const floorSchema = z.object({
  name: z.string().min(1, 'Floor name is required'),
  description: z.string().optional().nullable(),
  order: z.number().int().default(0),
  electionId: z.string().min(1, 'Event ID is required'),
});

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const electionId = searchParams.get('electionId');

  const floors = await prisma.floor.findMany({
    where: electionId ? { electionId } : undefined,
    include: {
      projects: {
        orderBy: { createdAt: 'asc' },
        include: {
          _count: {
            select: { ballotSelections: true },
          },
        },
      },
      _count: {
        select: { projects: true },
      },
    },
    orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
  });

  return NextResponse.json(floors);
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = floorSchema.safeParse({
      ...body,
      order: body.order !== undefined ? Number(body.order) : 0,
    });

    if (!parsed.success) {
      const issue = parsed.error.issues[0]?.message || 'Invalid floor input';
      return NextResponse.json({ error: issue }, { status: 400 });
    }

    const floor = await prisma.floor.create({
      data: {
        name: parsed.data.name.trim(),
        description: parsed.data.description?.trim() || null,
        order: parsed.data.order,
        electionId: parsed.data.electionId,
      },
    });

    await createAuditLog('FLOOR_CREATED', `Created floor "${floor.name}"`);
    return NextResponse.json(floor);
  } catch (error) {
    console.error('Error creating floor:', error);
    return NextResponse.json({ error: 'Failed to create floor' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const { id, name, description, order } = body;
    if (!id) return NextResponse.json({ error: 'Floor ID is required' }, { status: 400 });

    const existing = await prisma.floor.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Floor not found' }, { status: 404 });

    const floor = await prisma.floor.update({
      where: { id },
      data: {
        name: name ? name.trim() : existing.name,
        description: description !== undefined ? (description?.trim() || null) : existing.description,
        order: order !== undefined ? Number(order) : existing.order,
      },
    });

    await createAuditLog('FLOOR_UPDATED', `Updated floor "${floor.name}"`);
    return NextResponse.json(floor);
  } catch (error) {
    console.error('Error updating floor:', error);
    return NextResponse.json({ error: 'Failed to update floor' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Floor ID is required' }, { status: 400 });

  try {
    const existing = await prisma.floor.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Floor not found' }, { status: 404 });

    await prisma.floor.delete({ where: { id } });
    await createAuditLog('FLOOR_DELETED', `Deleted floor "${existing.name}"`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting floor:', error);
    return NextResponse.json({ error: 'Failed to delete floor' }, { status: 500 });
  }
}
