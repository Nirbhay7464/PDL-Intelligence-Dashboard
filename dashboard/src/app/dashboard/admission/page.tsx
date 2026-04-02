'use client';
import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

type Status = 'new' | 'contacted' | 'enrolled' | 'closed';

const statusStyle: Record<Status, { bg: string; color: string; border: string }> = {
  new:       { bg: '#fff1f2', color: '#e11d48', border: '#fecdd3' },
  contacted: { bg: '#fffbeb', color: '#d97706', border: '#fde68a' },
  enrolled:  { bg: '#ecfdf5', color: '#059669', border: '#a7f3d0' },
  closed:    { bg: '#f8fafc', color: '#64748b', border: '#e2e8f0' },
};

const STATUS_OPTIONS: Status[] = ['new', 'contacted', 'enrolled', 'closed'];

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('pdl_token') : null;
}

export default function AdmissionsPage() {
  const [rows, setRows]         = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState<Status | 'all'>('all');
  const [selected, setSelected] = useState<any | null>(null);
  const [notes, setNotes]       = useState('');
  const [saving, setSaving]     = useState(false);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/admissions/admin`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) setRows(await res.json());
    } finally { setLoading(false); }
  }

  async function handleStatusChange(id: number, status: Status) {
    await fetch(`${API_URL}/api/admissions/admin/${id}`, {
      method:  'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body:    JSON.stringify({ status }),
    });
    setRows(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    if (selected?.id === id) setSelected((p: any) => ({ ...p, status }));
  }

  async function handleSaveNotes() {
    if (!selected) return;
    setSaving(true);
    try {
      await fetch(`${API_URL}/api/admissions/admin/${selected.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body:    JSON.stringify({ notes }),
      });
      setRows(prev => prev.map(r => r.id === selected.id ? { ...r, notes } : r));
      setSelected((p: any) => ({ ...p, notes }));
    } finally { setSaving(false); }
  }

  const filtered = rows.filter(r => filter === 'all' || r.status === filter);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Admissions
          </h1>
          <p className="text-gray-400 text-sm mt-0.5" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Enroll Now form submissions · {rows.filter(r => r.status === 'new').length} new
          </p>
        </div>
        <div className="text-sm font-semibold px-4 py-2 rounded-xl bg-white text-gray-500"
          style={{ border: '1px solid #e2e8f0', fontFamily: 'DM Sans, sans-serif' }}>
          {rows.length} total
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {(['all', ...STATUS_OPTIONS] as const).map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all"
            style={{
              fontFamily: 'DM Sans, sans-serif',
              background: filter === s ? '#1d4ed8' : 'white',
              color:      filter === s ? 'white'   : '#64748b',
              border:     filter === s ? '1px solid #1d4ed8' : '1px solid #e2e8f0',
            }}>
            {s} {s !== 'all' && `(${rows.filter(r => r.status === s).length})`}
          </button>
        ))}
      </div>

      <div className="flex gap-5">
        {/* Table */}
        <div className="flex-1 bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #f1f5f9' }}>
          {loading ? (
            <div className="p-12 text-center text-gray-400 text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-gray-400 text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>No admissions yet.</div>
          ) : (
            <>
              <div className="grid gap-4 px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide"
                style={{ gridTemplateColumns: '1fr 1fr 1fr 110px 80px', background: '#fafafa', borderBottom: '1px solid #f1f5f9', fontFamily: 'DM Sans, sans-serif' }}>
                <span>Student</span><span>Parent</span><span>Programs</span><span>Status</span><span>Date</span>
              </div>
              <div className="divide-y divide-gray-50">
                {filtered.map((r: any) => {
                  const st = r.status as Status;
                  return (
                    <div key={r.id}
                      onClick={() => { setSelected(r); setNotes(r.notes ?? ''); }}
                      className="grid gap-4 px-5 py-3.5 cursor-pointer hover:bg-gray-50 transition-colors items-center"
                      style={{ gridTemplateColumns: '1fr 1fr 1fr 110px 80px', borderLeft: selected?.id === r.id ? '3px solid #1d4ed8' : '3px solid transparent' }}>
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-xs flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg,#1d4ed8,#e11d48)' }}>
                          {r.studentName?.[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{r.studentName}</p>
                          <p className="text-xs text-gray-400 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{r.grade ?? '—'}</p>
                        </div>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm text-gray-700 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{r.parentName}</p>
                        <p className="text-xs text-gray-400 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{r.phone}</p>
                      </div>
                      <p className="text-xs text-gray-500 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{r.programs}</p>
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full capitalize w-fit"
                        style={{ fontFamily: 'DM Sans, sans-serif', background: statusStyle[st].bg, color: statusStyle[st].color, border: `1px solid ${statusStyle[st].border}` }}>
                        {r.status}
                      </span>
                      <span className="text-xs text-gray-400" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                        {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="w-72 shrink-0 bg-white rounded-2xl p-5 flex flex-col gap-4 self-start sticky top-4"
            style={{ border: '1px solid #f1f5f9' }}>
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-sm" style={{ fontFamily: 'DM Serif Display, serif' }}>Detail</h3>
              <button onClick={() => setSelected(null)} className="text-gray-300 hover:text-gray-500 text-xl">×</button>
            </div>

            <div className="flex flex-col gap-2 p-3 rounded-xl text-xs" style={{ background: '#f8faff' }}>
              {[
                ['Student',  selected.studentName],
                ['Parent',   selected.parentName],
                ['Phone',    selected.phone],
                ['Grade',    selected.grade   ?? '—'],
                ['Email',    selected.email   ?? '—'],
                ['Programs', selected.programs],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="text-gray-400" style={{ fontFamily: 'DM Sans, sans-serif' }}>{label}</span>
                  <span className="text-gray-700 font-medium text-right" style={{ fontFamily: 'DM Sans, sans-serif' }}>{value}</span>
                </div>
              ))}
            </div>

            {selected.message && (
              <p className="text-xs text-gray-500 p-3 rounded-xl leading-relaxed"
                style={{ background: '#f1f5f9', fontFamily: 'DM Sans, sans-serif' }}>
                {selected.message}
              </p>
            )}

            {/* WhatsApp quick reply */}
            <a
              href={`https://wa.me/${selected.phone?.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello ${selected.parentName}, thank you for your interest in PDL Scholar's Academy! We received your admission enquiry for ${selected.studentName}. Our team will contact you shortly.`)}`}
              target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
              style={{ background: 'linear-gradient(135deg,#25d366,#128c7e)', fontFamily: 'DM Sans, sans-serif' }}>
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Reply on WhatsApp
            </a>

            {/* Status */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2" style={{ fontFamily: 'DM Sans, sans-serif' }}>Update Status</p>
              <div className="grid grid-cols-2 gap-1.5">
                {STATUS_OPTIONS.map(s => {
                  const st = statusStyle[s];
                  const active = selected.status === s;
                  return (
                    <button key={s} onClick={() => handleStatusChange(selected.id, s)}
                      className="py-1.5 rounded-lg text-xs font-semibold capitalize transition-all"
                      style={{ fontFamily: 'DM Sans, sans-serif', background: active ? st.bg : '#f8fafc', color: active ? st.color : '#94a3b8', border: active ? `1px solid ${st.border}` : '1px solid #e2e8f0' }}>
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2" style={{ fontFamily: 'DM Sans, sans-serif' }}>Notes</p>
              <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                placeholder="Internal notes…"
                className="w-full px-3 py-2 text-xs text-gray-700 rounded-xl outline-none resize-none"
                style={{ background: '#f8faff', border: '1.5px solid #e2e8f0', fontFamily: 'DM Sans, sans-serif' }}
                onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
              <button onClick={handleSaveNotes} disabled={saving}
                className="mt-2 w-full py-2 rounded-lg text-xs font-semibold text-white disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg,#1d4ed8,#1e40af)', fontFamily: 'DM Sans, sans-serif' }}>
                {saving ? 'Saving…' : 'Save Notes'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}