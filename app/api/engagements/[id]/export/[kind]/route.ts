import { NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth';
import { logTrail } from '@/lib/trail';
import { fullEngagementJson, findingsCsv, evidenceCsv, risksCsv, remediationCsv } from '@/lib/export';
import { renderHtmlReport } from '@/lib/report';

export const dynamic = 'force-dynamic';

export async function GET(req: Request, { params }: { params: { id: string; kind: string } }) {
  let user;
  try { user = await requireUser(); } catch { return NextResponse.json({ error: 'unauth' }, { status: 401 }); }

  const kind = params.kind;
  const engagementId = params.id;

  await logTrail({ userId: user.id, actorEmail: user.email, action: 'EXPORT', entityType: 'Engagement', entityId: engagementId, engagementId, details: { kind } });

  if (kind === 'json') {
    const data = await fullEngagementJson(engagementId);
    return new NextResponse(JSON.stringify(data, null, 2), { headers: { 'content-type': 'application/json', 'content-disposition': `attachment; filename="${engagementId}.json"` } });
  }
  if (kind === 'findings.csv') return text(await findingsCsv(engagementId), `${engagementId}-findings.csv`);
  if (kind === 'evidence.csv') return text(await evidenceCsv(engagementId), `${engagementId}-evidence.csv`);
  if (kind === 'risks.csv') return text(await risksCsv(engagementId), `${engagementId}-risks.csv`);
  if (kind === 'remediation.csv') return text(await remediationCsv(engagementId), `${engagementId}-remediation.csv`);
  if (kind === 'report.html') {
    const url = new URL(req.url);
    const type = (url.searchParams.get('type') as any) || 'Executive';
    const html = await renderHtmlReport(engagementId, type);
    return new NextResponse(html, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  }
  return NextResponse.json({ error: 'unknown kind' }, { status: 400 });
}

function text(body: string, filename: string) {
  return new NextResponse(body, { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="${filename}"` } });
}
