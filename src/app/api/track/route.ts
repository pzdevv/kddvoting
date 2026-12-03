import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const trackSchema = z.object({
  eventType: z.string().min(1),
  description: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = trackSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid micro tracking payload' }, { status: 400 });
    }

    const { eventType, description } = parsed.data;

    // Get client IP address if available
    const forwardedFor = req.headers.get('x-forwarded-for');
    const ipAddress = forwardedFor ? forwardedFor.split(',')[0].trim() : '127.0.0.1';

    await prisma.auditLog.create({
      data: {
        eventType: eventType.toUpperCase(),
        description: description.trim(),
        ipAddress,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error recording micro tracking event:', error);
    return NextResponse.json({ error: 'Failed to record tracking event' }, { status: 500 });
  }
}
