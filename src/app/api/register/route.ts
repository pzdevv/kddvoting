import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createAuditLog } from '@/lib/audit';
import { generateBaseVoterCode, getVoterTypeLabel, VOTER_TYPES } from '@/lib/voter-code';

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  phone: z.string().trim().min(2, 'Phone number is required').max(30),
  type: z.enum(['STUDENT', 'PARENTS_GUARDIANS', 'TEACHER_STAFF', 'VISITORS']),
});

const CODE_EXPIRY_HOURS = 24;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q')?.trim() || '';

    const activeElection = await prisma.election.findFirst({
      orderBy: { createdAt: 'desc' },
    });

    if (!activeElection) {
      return NextResponse.json({ voters: [] });
    }

    const voters = await prisma.voter.findMany({
      where: {
        electionId: activeElection.id,
        ...(q
          ? {
              OR: [
                { code: { contains: q.toUpperCase(), mode: 'insensitive' } },
                { name: { contains: q, mode: 'insensitive' } },
                { phone: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 30,
      select: {
        id: true,
        name: true,
        phone: true,
        type: true,
        code: true,
        hasVoted: true,
        votedAt: true,
        expiresAt: true,
        createdAt: true,
      },
    });

    return NextResponse.json({
      voters: voters.map((v) => ({
        ...v,
        typeLabel: getVoterTypeLabel(v.type),
      })),
    });
  } catch (error) {
    console.error('Error fetching registered voters:', error);
    return NextResponse.json({ error: 'Failed to load registrations' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid registration fields' },
        { status: 400 }
      );
    }

    const { name, phone, type } = parsed.data;

    let baseCode: string;
    try {
      baseCode = generateBaseVoterCode(type, name, phone);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid name or phone number';
      return NextResponse.json({ error: msg }, { status: 400 });
    }

    const activeElection = await prisma.election.findFirst({
      orderBy: { createdAt: 'desc' },
    });

    if (!activeElection) {
      return NextResponse.json({ error: 'No active voting event found' }, { status: 404 });
    }

    let finalCode = baseCode;
    let suffix = 2;
    while (await prisma.voter.findUnique({ where: { code: finalCode } })) {
      finalCode = `${baseCode}${suffix}`;
      suffix += 1;
    }

    const expiresAt = new Date(Date.now() + CODE_EXPIRY_HOURS * 60 * 60 * 1000);

    const voter = await prisma.voter.create({
      data: {
        name,
        phone,
        type,
        code: finalCode,
        expiresAt,
        electionId: activeElection.id,
      },
    });

    await createAuditLog(
      'VOTER_REGISTERED',
      `Registered ${getVoterTypeLabel(type)} "${name}" with code ${voter.code}`
    );

    return NextResponse.json({
      success: true,
      voter: {
        id: voter.id,
        name: voter.name,
        phone: voter.phone,
        type: voter.type,
        typeLabel: getVoterTypeLabel(voter.type),
        code: voter.code,
        hasVoted: voter.hasVoted,
        expiresAt: voter.expiresAt,
        createdAt: voter.createdAt,
      },
      types: VOTER_TYPES,
    });
  } catch (error) {
    console.error('Error registering voter:', error);
    return NextResponse.json({ error: 'Failed to register voter' }, { status: 500 });
  }
}
