// Severity engine — 5x5 with sensitive-data overlay
export type Sev = 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';

export function severity(likelihood: number, impact: number, sensitive = false): { score: number; sev: Sev } {
  const i = Math.min(5, Math.max(1, sensitive ? impact + 1 : impact));
  const l = Math.min(5, Math.max(1, likelihood));
  const score = l * i;
  let sev: Sev;
  if (score >= 17) sev = 'Critical';
  else if (score >= 10) sev = 'High';
  else if (score >= 5) sev = 'Medium';
  else if (score >= 2) sev = 'Low';
  else sev = 'Info';
  return { score, sev };
}

export const SLA_DAYS: Record<Sev, number> = {
  Critical: 7, High: 30, Medium: 90, Low: 180, Info: 365,
};

export function severityClass(sev: Sev): string {
  switch (sev) {
    case 'Critical': return 'bg-sev-critical text-white';
    case 'High': return 'bg-sev-high text-white';
    case 'Medium': return 'bg-sev-medium text-white';
    case 'Low': return 'bg-sev-low text-white';
    default: return 'bg-sev-info text-white';
  }
}
