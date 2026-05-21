import crypto from 'node:crypto';

export function sha256(buf: Buffer | string): string {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

export function nextEvId(module: string, count: number): string {
  return `EV-${module}-${String(count + 1).padStart(3, '0')}`;
}
