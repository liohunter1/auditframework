import { prisma } from './prisma';
import { clientIp } from './auth';

export type TrailInput = {
  userId?: string | null;
  actorEmail?: string | null;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'ADVANCE' | 'APPROVE' | 'EXPORT' | 'LOGIN' | 'LOGOUT';
  entityType: string;
  entityId?: string | null;
  clientId?: string | null;
  engagementId?: string | null;
  details?: Record<string, unknown> | null;
};

export async function logTrail(t: TrailInput) {
  try {
    await prisma.auditTrail.create({
      data: {
        userId: t.userId ?? null,
        actorEmail: t.actorEmail ?? null,
        action: t.action,
        entityType: t.entityType,
        entityId: t.entityId ?? null,
        clientId: t.clientId ?? null,
        engagementId: t.engagementId ?? null,
        details: t.details ? JSON.stringify(t.details) : null,
        ipAddress: clientIp(),
      },
    });
  } catch {
    // never let audit-trail failure break the main flow
  }
}
