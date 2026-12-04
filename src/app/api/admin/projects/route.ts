import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/auth';
import { createAuditLog } from '@/lib/audit';

const projectSchema = z.object({
  title: z.string().min(1, 'Project title is required'),
  teamName: z.string().optional().nullable(),
  booth: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  symbol: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  floorId: z.string().min(1, 'Floor is required'),
  electionId: z.string().min(1, 'Event ID is required'),
});

export async function GET(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const electionId = searchParams.get('electionId');
  const floorId = searchParams.get('floorId');

  const projects = await prisma.project.findMany({
    where: {
      ...(electionId ? { electionId } : {}),
      ...(floorId ? { floorId } : {}),
    },
    include: {
      floor: true,
      _count: {
        select: { ballotSelections: true },
      },
    },
    orderBy: [{ floor: { order: 'asc' } }, { title: 'asc' }],
  });

  return NextResponse.json(projects);
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = projectSchema.safeParse(body);
    if (!parsed.success) {
      const issue = parsed.error.issues[0]?.message || 'Invalid project data';
      return NextResponse.json({ error: issue }, { status: 400 });
    }

    const floor = await prisma.floor.findUnique({ where: { id: parsed.data.floorId } });
    if (!floor || floor.electionId !== parsed.data.electionId) {
      return NextResponse.json({ error: 'Selected floor does not belong to this event' }, { status: 400 });
    }

    const project = await prisma.project.create({
      data: {
        title: parsed.data.title.trim(),
        teamName: parsed.data.teamName?.trim() || null,
        booth: parsed.data.booth?.trim() || null,
        description: parsed.data.description?.trim() || null,
        symbol: parsed.data.symbol?.trim() || 'laptop',
        imageUrl: parsed.data.imageUrl?.trim() || null,
        floorId: parsed.data.floorId,
        electionId: parsed.data.electionId,
      },
    });

    await createAuditLog('PROJECT_CREATED', `Added project "${project.title}" to floor "${floor.name}"`);
    return NextResponse.json(project);
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await req.json();
    const { id, ...data } = body;
    if (!id) return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });

    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

    const parsed = projectSchema.safeParse({
      ...data,
      electionId: data.electionId || existing.electionId,
    });

    if (!parsed.success) {
      const issue = parsed.error.issues[0]?.message || 'Invalid project data';
      return NextResponse.json({ error: issue }, { status: 400 });
    }

    const project = await prisma.project.update({
      where: { id },
      data: {
        title: parsed.data.title.trim(),
        teamName: parsed.data.teamName?.trim() || null,
        booth: parsed.data.booth?.trim() || null,
        description: parsed.data.description?.trim() || null,
        symbol: parsed.data.symbol?.trim() || 'laptop',
        imageUrl: parsed.data.imageUrl?.trim() || null,
        floorId: parsed.data.floorId,
      },
    });

    await createAuditLog('PROJECT_UPDATED', `Updated project "${project.title}"`);
    return NextResponse.json(project);
  } catch (error) {
    console.error('Error updating project:', error);
    return NextResponse.json({ error: 'Failed to update project' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });

  try {
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Project not found' }, { status: 404 });

    await prisma.project.delete({ where: { id } });
    await createAuditLog('PROJECT_DELETED', `Deleted project "${existing.title}"`);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting project:', error);
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 });
  }
}
