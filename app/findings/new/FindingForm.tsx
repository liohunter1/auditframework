'use client';
import { useState } from 'react';
import { severity, severityClass, SLA_DAYS } from '@/lib/severity';

interface Props {
  action: (formData: FormData) => Promise<void> | void;
  engagements: { id: string; code: string }[];
  evidence: { id: string; evId: string; title: string }[];
  authorities: { authId: string; title: string; citation: string }[];
}

export default function FindingForm({ action, engagements, evidence, authorities }: Props) {
  const [L, setL] = useState(3);
  const [I, setI] = useState(3);
  const [sens, setSens] = useState(false);
  const { sev, score } = severity(L, I, sens);

  return (
    <form action={action} className="card p-5 space-y-4">
      <div className="grid md:grid-cols-3 gap-3">
        <div>
          <label className="label">Engagement</label>
          <select name="engagementId" className="input" required>
            {engagements.map((e) => <option key={e.id} value={e.id}>{e.code}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Ref (e.g. F-NAV-001)</label>
          <input name="ref" className="input" required />
        </div>
        <div>
          <label className="label">Module</label>
          <select name="module" className="input" defaultValue="03">
            {['01','02','03','04','05','06','07','08','09'].map((m) => <option key={m}>{m}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="label">Title</label>
        <input name="title" className="input" required />
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <Text label="Condition (what we found)" name="condition" />
        <div>
          <label className="label">Criteria (authoritative reference)</label>
          <textarea name="criteria" className="input min-h-[80px]" placeholder="Cite DPA s.X / SASRA / ISO control..." />
          <details className="mt-1 text-xs text-slate-500">
            <summary className="cursor-pointer">Authority library ({authorities.length})</summary>
            <ul className="mt-2 max-h-40 overflow-auto border rounded p-2">
              {authorities.map((a) => <li key={a.authId}><span className="font-mono">{a.authId}</span> — {a.title} <em className="text-slate-400">({a.citation})</em></li>)}
            </ul>
          </details>
        </div>
        <Text label="Cause (why it occurred)" name="cause" />
        <Text label="Consequence (impact if exploited)" name="consequence" />
      </div>

      <Text label="Recommendation (specific, actionable)" name="recommendation" />

      <div className="grid md:grid-cols-4 gap-3 items-end">
        <div>
          <label className="label">Likelihood (1–5)</label>
          <select className="input" value={L} onChange={(e) => setL(Number(e.target.value))} name="likelihood">
            {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Impact (1–5)</label>
          <select className="input" value={I} onChange={(e) => setI(Number(e.target.value))} name="impact">
            {[1,2,3,4,5].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <label className="text-sm flex items-center gap-2 mt-6">
          <input type="checkbox" name="sensitiveOverlay" checked={sens} onChange={(e) => setSens(e.target.checked)} />
          Sensitive personal data overlay (+1 impact)
        </label>
        <div>
          <label className="label">CVSS (optional)</label>
          <input name="cvss" className="input" placeholder="e.g. 7.5" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className={`pill ${severityClass(sev)}`}>Computed: {sev} ({score})</span>
        <span className="text-xs text-slate-600">SLA target: {SLA_DAYS[sev]} days</span>
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <label className="label">Owner</label>
          <input name="owner" className="input" placeholder="IT Manager / DPO / Head of Risk" required />
        </div>
        <Text label="Retest method" name="retestMethod" />
      </div>

      <div>
        <label className="label">Linked evidence</label>
        <div className="border rounded p-2 max-h-48 overflow-auto text-sm space-y-1">
          {evidence.map((e) => (
            <label key={e.id} className="flex items-center gap-2">
              <input type="checkbox" name="evidenceIds" value={e.id} />
              <span className="font-mono">{e.evId}</span> — {e.title}
            </label>
          ))}
          {evidence.length === 0 && <p className="text-slate-500 text-xs">No evidence yet — capture in Evidence vault first.</p>}
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button className="btn btn-primary">Create finding</button>
      </div>
    </form>
  );
}

function Text({ label, name }: { label: string; name: string }) {
  return (
    <div>
      <label className="label">{label}</label>
      <textarea name={name} className="input min-h-[80px]" />
    </div>
  );
}
