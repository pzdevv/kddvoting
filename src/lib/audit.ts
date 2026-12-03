import { prisma } from './prisma';

export async function createAuditLog(
  eventType: string,
  description: string,
  ipAddress?: string
) {
  try {
    await prisma.auditLog.create({
      data: {
        eventType,
        description,
        ipAddress: ipAddress || '127.0.0.1',
      },
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
}
