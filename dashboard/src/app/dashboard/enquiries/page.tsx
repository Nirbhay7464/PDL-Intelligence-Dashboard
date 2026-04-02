'use client';
import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

type Status = 'new' | 'contacted' | 'enrolled' | 'closed';

const STATUS_OPTIONS: Status[] = ['new', 'contacted', 'enrolled', 'closed'];

const statusStyle: Record<Status, { bg: string; color: string; border: string }> = {
  new:       { bg: '#fff1f2', color: '#e11d48', border: '#fecdd3' },
  contacted: { bg: '#fffbeb', color: '#d97706', border: '#fde68a' },
  enrolled:  { bg: '#ecfdf5', color: '#059669', border: '#a7f3d0' },
  closed:    { bg: '#f8fafc', color: '#64748b', border: '#e2e8f0' },
};

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('pdl_token') : null;
}

export default function EnquiriesPage() {
  const [enquiries, setEnquiries]     = useState<any[]>([]);
  const [loading, setLoading]         = useState(true);
  const [loadError, setLoadError]     = useState('');
  const [filter, setFilter]           = useState<Status | 'all'>('all');
  const [search, setSearch]           = useState('');
  const [selected, setSelected]       = useState<any | null>(null);
  const [notes, setNotes]             = useState('');
  const [saving, setSaving]           = useState(false);
  const [statusUpdating, setStatusUpdating] = useState<number | null>(null); // ✅ tracks which row is updating
  const [actionError, setActionError] = useState('');  // ✅ surfaces PATCH errors in the panel

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch(`${API_URL}/api/enquiries`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) setEnquiries(await res.json());
      else setLoadError(`${res.status} ${res.statusText}`);
    } catch {
      setLoadError('Cannot reach backend. Make sure the server is running on ' + API_URL);
    } finally {
      setLoading(false);
    }
  }

  // ✅ FIX: wrapped in try/catch — previously unhandled rejection crashed the page
  async function handleStatusChange(id: number, status: Status) {
    setStatusUpdating(id);
    setActionError('');
    try {
      const res = await fetch(`${API_URL}/api/enquiries/admin/${id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body:    JSON.stringify({ status }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setActionError(body?.error ?? `Update failed (${res.status})`);
        return;
      }
      // ✅ Use the returned enquiry from backend instead of patching state manually
      const { enquiry: updated } = await res.json();
      setEnquiries(prev => prev.map(e => e.id === id ? updated : e));
      if (selected?.id === id) setSelected(updated);
    } catch {
      setActionError('Cannot reach backend. Make sure the server is running.');
    } finally {
      setStatusUpdating(null);
    }
  }

  // ✅ FIX: wrapped in try/catch — same issue as handleStatusChange
  async function handleSaveNotes() {
    if (!selected) return;
    setSaving(true);
    setActionError('');
    try {
      const res = await fetch(`${API_URL}/api/enquiries/admin/${selected.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body:    JSON.stringify({ notes }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setActionError(body?.error ?? `Save failed (${res.status})`);
        return;
      }
      const { enquiry: updated } = await res.json();
      setEnquiries(prev => prev.map(e => e.id === selected.id ? updated : e));
      setSelected(updated);
    } catch {
      setActionError('Cannot reach backend. Make sure the server is running.');
    } finally {
      setSaving(false);
    }
  }

  const filtered = enquiries
    .filter(e => filter === 'all' || e.status === filter)
    .filter(e =>
      search === '' ||
      e.parentName?.toLowerCase().includes(search.toLowerCase()) ||
      e.studentName?.toLowerCase().includes(search.toLowerCase()) ||
      e.phone?.includes(search) ||
      e.program?.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div>
      {/* ── Page header ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Enquiries
          </h1>
          <p className="text-gray-400 text-sm mt-0.5" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Demo booking and contact form submissions
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="text-sm font-semibold px-4 py-2 rounded-xl bg-white text-gray-500"
            style={{ border: '1px solid #e2e8f0', fontFamily: 'DM Sans, sans-serif' }}>
            {enquiries.length} total
          </div>
          {enquiries.filter(e => e.status === 'new').length > 0 && (
            <div className="text-sm font-semibold px-4 py-2 rounded-xl"
              style={{ background: '#fff1f2', color: '#e11d48', border: '1px solid #fecdd3', fontFamily: 'DM Sans, sans-serif' }}>
              {enquiries.filter(e => e.status === 'new').length} new
            </div>
          )}
        </div>
      </div>

      {/* ── Load error banner ── */}
      {loadError && (
        <div className="mb-4 px-4 py-3 rounded-xl text-sm text-rose-700 flex items-center justify-between gap-3"
          style={{ background: '#fff1f2', border: '1px solid #fecdd3', fontFamily: 'DM Sans, sans-serif' }}>
          <span>⚠️ {loadError}</span>
          <button onClick={load} className="text-xs font-semibold text-rose-600 underline">Retry</button>
        </div>
      )}

      {/* ── Filter + Search row ── */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, phone, program…"
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm outline-none bg-white"
            style={{ border: '1px solid #e2e8f0', fontFamily: 'DM Sans, sans-serif' }}
          />
        </div>

        {/* Status filters */}
        <div className="flex gap-2 flex-wrap">
          {(['all', ...STATUS_OPTIONS] as const).map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all hover:scale-105"
              style={{
                fontFamily: 'DM Sans, sans-serif',
                background: filter === s ? '#1d4ed8' : 'white',
                color:      filter === s ? 'white'   : '#64748b',
                border:     filter === s ? '1px solid #1d4ed8' : '1px solid #e2e8f0',
              }}
            >
              {s === 'all' ? 'All' : s} {s !== 'all' && `(${enquiries.filter(e => e.status === s).length})`}
            </button>
          ))}
        </div>
      </div>

      {/* ── Main layout ── */}
      <div className="flex gap-5">

        {/* ── Table ── */}
        <div className="flex-1 bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #f1f5f9' }}>
          {loading ? (
            <div className="p-12 text-center text-gray-400 text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-3xl mb-3">💬</div>
              <p className="text-gray-500 font-medium text-sm mb-1" style={{ fontFamily: 'DM Sans, sans-serif' }}>No enquiries found</p>
              {(search || filter !== 'all') && (
                <button onClick={() => { setSearch(''); setFilter('all'); }}
                  className="text-xs text-blue-500 underline mt-1" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Table header */}
              <div className="grid gap-4 px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide"
                style={{ gridTemplateColumns: '1fr 1fr 120px 110px 80px', background: '#fafafa', borderBottom: '1px solid #f1f5f9', fontFamily: 'DM Sans, sans-serif' }}>
                <span>Parent</span>
                <span>Student · Program</span>
                <span>Phone</span>
                <span>Status</span>
                <span>Date</span>
              </div>

              {/* Rows */}
              <div className="divide-y divide-gray-50">
                {filtered.map((e: any) => {
                  const st         = e.status as Status;
                  const style      = statusStyle[st];
                  const isSelected = selected?.id === e.id;
                  const isUpdating = statusUpdating === e.id;

                  return (
                    <div
                      key={e.id}
                      onClick={() => { setSelected(e); setNotes(e.notes ?? ''); setActionError(''); }}
                      className="grid gap-4 px-5 py-3.5 cursor-pointer hover:bg-gray-50 transition-colors items-center"
                      style={{
                        gridTemplateColumns: '1fr 1fr 120px 110px 80px',
                        borderLeft: isSelected ? '3px solid #1d4ed8' : '3px solid transparent',
                        opacity: isUpdating ? 0.6 : 1,
                      }}
                    >
                      {/* Parent name + avatar */}
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white text-xs flex-shrink-0"
                          style={{ background: 'linear-gradient(135deg,#1d4ed8,#e11d48)' }}>
                          {e.parentName?.[0]?.toUpperCase()}
                        </div>
                        <span className="text-sm font-medium text-gray-800 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                          {e.parentName}
                        </span>
                      </div>

                      {/* Student + program */}
                      <div className="min-w-0">
                        <p className="text-sm text-gray-700 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{e.studentName}</p>
                        <p className="text-xs text-gray-400 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{e.program ?? '—'} · {e.grade ?? '—'}</p>
                      </div>

                      {/* Phone */}
                      <span className="text-sm text-gray-500 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{e.phone}</span>

                      {/* Status badge */}
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-full capitalize w-fit"
                        style={{ background: style.bg, color: style.color, border: `1px solid ${style.border}`, fontFamily: 'DM Sans, sans-serif' }}>
                        {isUpdating ? '…' : e.status}
                      </span>

                      {/* Date */}
                      <span className="text-xs text-gray-400" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                        {new Date(e.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* ── Detail panel ── */}
        {selected && (
          <div className="w-72 shrink-0 bg-white rounded-2xl flex flex-col gap-4 self-start sticky top-4"
            style={{ border: '1px solid #f1f5f9', padding: '20px' }}>

            {/* Panel header */}
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-base" style={{ fontFamily: 'DM Serif Display, serif' }}>
                Enquiry Detail
              </h3>
              <button
                onClick={() => { setSelected(null); setActionError(''); }}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 text-lg leading-none">
                ×
              </button>
            </div>

            {/* Avatar + name */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-white flex-shrink-0"
                style={{ background: 'linear-gradient(135deg,#1d4ed8,#e11d48)' }}>
                {selected.parentName?.[0]?.toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>{selected.parentName}</p>
                <p className="text-gray-400 text-xs" style={{ fontFamily: 'DM Sans, sans-serif' }}>{selected.phone}</p>
              </div>
            </div>

            {/* Details grid */}
            <div className="flex flex-col gap-2 p-3 rounded-xl" style={{ background: '#f8faff' }}>
              {[
                ['Student',   selected.studentName],
                ['Grade',     selected.grade    ?? '—'],
                ['Program',   selected.program  ?? '—'],
                ['Submitted', new Date(selected.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-2">
                  <span className="text-xs text-gray-400" style={{ fontFamily: 'DM Sans, sans-serif' }}>{label}</span>
                  <span className="text-xs font-medium text-gray-700 text-right" style={{ fontFamily: 'DM Sans, sans-serif' }}>{value}</span>
                </div>
              ))}
            </div>

            {/* Message */}
            {selected.message && (
              <div className="p-3 rounded-xl text-xs text-gray-500 leading-relaxed"
                style={{ background: '#f1f5f9', fontFamily: 'DM Sans, sans-serif' }}>
                {selected.message}
              </div>
            )}

            {/* ✅ Action error banner inside panel */}
            {actionError && (
              <div className="px-3 py-2 rounded-lg text-xs text-rose-700 flex items-center gap-2"
                style={{ background: '#fff1f2', border: '1px solid #fecdd3', fontFamily: 'DM Sans, sans-serif' }}>
                <span>⚠️</span>
                <span>{actionError}</span>
              </div>
            )}

            {/* Status buttons */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2"
                style={{ fontFamily: 'DM Sans, sans-serif' }}>
                Update Status
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {STATUS_OPTIONS.map(s => {
                  const st     = statusStyle[s];
                  const active = selected.status === s;
                  const busy   = statusUpdating === selected.id;
                  return (
                    <button
                      key={s}
                      onClick={() => !busy && handleStatusChange(selected.id, s)}
                      disabled={busy}
                      className="py-1.5 rounded-lg text-xs font-semibold capitalize transition-all disabled:opacity-50"
                      style={{
                        fontFamily: 'DM Sans, sans-serif',
                        background: active ? st.bg     : '#f8fafc',
                        color:      active ? st.color  : '#94a3b8',
                        border:     active ? `1px solid ${st.border}` : '1px solid #e2e8f0',
                        // ✅ Scale up active so it's clearly selected
                        fontWeight: active ? 700 : 600,
                      }}
                    >
                      {busy && active ? '…' : s}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2"
                style={{ fontFamily: 'DM Sans, sans-serif' }}>
                Internal Notes
              </p>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                placeholder="Add notes about this enquiry…"
                className="w-full px-3 py-2 text-xs text-gray-700 rounded-xl outline-none resize-none"
                style={{ background: '#f8faff', border: '1.5px solid #e2e8f0', fontFamily: 'DM Sans, sans-serif' }}
                onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                onBlur={e  => (e.target.style.borderColor = '#e2e8f0')}
              />
              <button
                onClick={handleSaveNotes}
                disabled={saving}
                className="mt-2 w-full py-2 rounded-lg text-xs font-semibold text-white transition-all disabled:opacity-60 hover:opacity-90"
                style={{ background: 'linear-gradient(135deg,#1d4ed8,#1e40af)', fontFamily: 'DM Sans, sans-serif' }}
              >
                {saving ? 'Saving…' : 'Save Notes'}
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}