'use client';
import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('pdl_token') : null;
}

const EMPTY = { name: '', role: '', quote: '', initial: '', rating: 5, isVisible: true, sortOrder: 0 };
type Tab = 'all' | 'visible' | 'pending';

export default function TestimonialsPage() {
  const [rows, setRows]           = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [tab, setTab]             = useState<Tab>('all');
  const [modal, setModal]         = useState(false);
  const [form, setForm]           = useState<any>(EMPTY);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');
  const [confirmId, setConfirmId] = useState<number | null>(null);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/testimonials/admin`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) setRows(await res.json());
    } finally { setLoading(false); }
  }

  function set(key: string, val: any) { setForm((p: any) => ({ ...p, [key]: val })); }
  function openAdd()          { setForm(EMPTY); setError(''); setModal(true); }
  function openEdit(row: any) { setForm(row);   setError(''); setModal(true); }

  async function handleSave() {
    if (!form.name || !form.quote || !form.role) {
      setError('Name, role and quote are required.');
      return;
    }
    setSaving(true); setError('');
    try {
      const isEdit = !!form.id;
      const url    = isEdit
        ? `${API_URL}/api/testimonials/admin/${form.id}`
        : `${API_URL}/api/testimonials/admin`;
      const res = await fetch(url, {
        method:  isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body:    JSON.stringify(form),
      });
      if (!res.ok) { setError('Failed to save.'); return; }
      const saved = await res.json();
      setRows(p => isEdit ? p.map(r => r.id === form.id ? saved : r) : [saved, ...p]);
      setModal(false);
    } finally { setSaving(false); }
  }

  async function handleDelete(id: number) {
    await fetch(`${API_URL}/api/testimonials/admin/${id}`, {
      method:  'DELETE',
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    setRows(p => p.filter(r => r.id !== id));
    setConfirmId(null);
  }

  async function handleToggleVisible(row: any) {
    const res = await fetch(`${API_URL}/api/testimonials/admin/${row.id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body:    JSON.stringify({ ...row, isVisible: !row.isVisible }),
    });
    if (res.ok) {
      const updated = await res.json();
      setRows(p => p.map(r => r.id === row.id ? updated : r));
    }
  }

  async function handleApprove(row: any) {
    const res = await fetch(`${API_URL}/api/testimonials/admin/${row.id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body:    JSON.stringify({ ...row, isVisible: true }),
    });
    if (res.ok) {
      const updated = await res.json();
      setRows(p => p.map(r => r.id === row.id ? updated : r));
    }
  }

  const pending   = rows.filter(r => !r.isVisible);
  const visible   = rows.filter(r =>  r.isVisible);
  const displayed = tab === 'all' ? rows : tab === 'visible' ? visible : pending;

  const inputCls   = "w-full px-4 py-2.5 rounded-xl text-sm text-gray-800 outline-none transition-all bg-slate-50";
  const inputStyle = { border: '1.5px solid #e2e8f0', fontFamily: 'DM Sans, sans-serif' };
  const labelCls   = "block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5";

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Testimonials
          </h1>
          <p className="text-gray-400 text-sm mt-0.5" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Manage reviews · {pending.length} pending approval
          </p>
        </div>
        <button onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all active:scale-95"
          style={{ background: 'linear-gradient(135deg,#be123c,#e11d48)', boxShadow: '0 4px 14px rgba(225,29,72,0.25)', fontFamily: 'DM Sans, sans-serif' }}>
          + Add Testimonial
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-5">
        {([
          { key: 'all',     label: 'All',              count: rows.length    },
          { key: 'visible', label: 'Visible',          count: visible.length },
          { key: 'pending', label: 'Pending Approval', count: pending.length },
        ] as const).map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className="px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5"
            style={{
              fontFamily: 'DM Sans, sans-serif',
              background: tab === t.key
                ? '#1d4ed8'
                : (t.key === 'pending' && pending.length > 0 ? '#fff1f2' : 'white'),
              color: tab === t.key
                ? 'white'
                : (t.key === 'pending' && pending.length > 0 ? '#e11d48' : '#64748b'),
              border: tab === t.key
                ? '1px solid #1d4ed8'
                : (t.key === 'pending' && pending.length > 0 ? '1px solid #fecdd3' : '1px solid #e2e8f0'),
            }}>
            {t.label}
            {t.count > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px]"
                style={{ background: tab === t.key ? 'rgba(255,255,255,0.25)' : '#f1f5f9', color: tab === t.key ? 'white' : '#64748b' }}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Pending banner */}
      {tab === 'pending' && pending.length > 0 && (
        <div className="flex items-center gap-3 mb-4 px-4 py-3 rounded-xl"
          style={{ background: '#fff7ed', border: '1px solid #fde68a' }}>
          <svg className="w-4 h-4 flex-shrink-0" style={{ color: '#d97706' }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm text-amber-700" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            {pending.length} review{pending.length > 1 ? 's' : ''} submitted by visitors — approve to show on website or delete to remove.
          </p>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #f1f5f9' }}>
        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>Loading…</div>
        ) : displayed.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            {tab === 'pending' ? 'No pending reviews.' : 'No testimonials yet.'}
          </div>
        ) : (
          <>
            <div className="grid gap-4 px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide"
              style={{
                gridTemplateColumns: tab === 'pending' ? '40px 1fr 1fr 80px 150px' : '40px 1fr 1fr 80px 90px 120px',
                background: '#fafafa', borderBottom: '1px solid #f1f5f9', fontFamily: 'DM Sans, sans-serif',
              }}>
              <span>#</span>
              <span>Person</span>
              <span>Quote</span>
              <span>Rating</span>
              {tab !== 'pending' && <span>Visible</span>}
              <span className="text-right">Actions</span>
            </div>

            <div className="divide-y divide-gray-50">
              {displayed.map((row: any, i: number) => (
                <div key={row.id}
                  className="grid gap-4 px-5 py-4 items-center hover:bg-gray-50 transition-colors"
                  style={{ gridTemplateColumns: tab === 'pending' ? '40px 1fr 1fr 80px 150px' : '40px 1fr 1fr 80px 90px 120px' }}>

                  <span className="text-xs text-gray-400 font-medium" style={{ fontFamily: 'DM Sans, sans-serif' }}>{i + 1}</span>

                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg,#1d4ed8,#e11d48)' }}>
                      {row.initial || row.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{row.name}</p>
                      <p className="text-xs text-gray-400 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{row.role}</p>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                    &quot;{row.quote}&quot;
                  </p>

                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, j) => (
                      <svg key={j} className="w-3 h-3" style={{ color: j < row.rating ? '#f59e0b' : '#e2e8f0' }} fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>

                  {tab !== 'pending' && (
                    <button onClick={() => handleToggleVisible(row)}
                      className="text-xs font-semibold px-2.5 py-1 rounded-full transition-all w-fit"
                      style={{
                        fontFamily: 'DM Sans, sans-serif',
                        background: row.isVisible ? '#ecfdf5' : '#f8fafc',
                        color:      row.isVisible ? '#059669' : '#94a3b8',
                        border:     row.isVisible ? '1px solid #a7f3d0' : '1px solid #e2e8f0',
                      }}>
                      {row.isVisible ? 'Visible' : 'Hidden'}
                    </button>
                  )}

                  <div className="flex items-center justify-end gap-2">
                    {tab === 'pending' && (
                      <button onClick={() => handleApprove(row)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all"
                        style={{ background: 'linear-gradient(135deg,#059669,#10b981)', fontFamily: 'DM Sans, sans-serif' }}>
                        ✓ Approve
                      </button>
                    )}
                    {tab !== 'pending' && (
                      <button onClick={() => openEdit(row)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition-all"
                        style={{ fontFamily: 'DM Sans, sans-serif' }}>
                        Edit
                      </button>
                    )}
                    {confirmId === row.id ? (
                      <div className="flex gap-1">
                        <button onClick={() => handleDelete(row.id)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-rose-500"
                          style={{ fontFamily: 'DM Sans, sans-serif' }}>Yes</button>
                        <button onClick={() => setConfirmId(null)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-500 bg-gray-100"
                          style={{ fontFamily: 'DM Sans, sans-serif' }}>No</button>
                      </div>
                    ) : (
                      <button onClick={() => setConfirmId(row.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-all"
                        style={{ fontFamily: 'DM Sans, sans-serif' }}>
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl w-full max-w-lg flex flex-col shadow-2xl"
            style={{ border: '1px solid #f1f5f9', maxHeight: '90vh' }}>
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #f1f5f9' }}>
              <h2 className="font-bold text-gray-900 text-base" style={{ fontFamily: 'DM Serif Display, serif' }}>
                {form.id ? 'Edit Testimonial' : 'Add Testimonial'}
              </h2>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 text-xl">×</button>
            </div>

            <div className="px-6 py-5 overflow-y-auto flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Full Name</label>
                  <input value={form.name} onChange={e => set('name', e.target.value)}
                    placeholder="e.g. Priya Deshmukh" className={inputCls} style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                    onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
                </div>
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Initial</label>
                  <input value={form.initial} onChange={e => set('initial', e.target.value)}
                    placeholder="e.g. P" maxLength={2} className={inputCls} style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                    onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
                </div>
              </div>

              <div>
                <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Role / Description</label>
                <input value={form.role} onChange={e => set('role', e.target.value)}
                  placeholder="e.g. Parent — Abacus & Vedic Maths" className={inputCls} style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                  onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
              </div>

              <div>
                <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Quote / Review</label>
                <textarea value={form.quote} onChange={e => set('quote', e.target.value)}
                  rows={4} placeholder="The testimonial text…"
                  className={inputCls + ' resize-none'} style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                  onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Rating (1–5)</label>
                  <input type="number" min={1} max={5} value={form.rating}
                    onChange={e => set('rating', parseInt(e.target.value))}
                    className={inputCls} style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                    onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
                </div>
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Sort Order</label>
                  <input type="number" value={form.sortOrder}
                    onChange={e => set('sortOrder', parseInt(e.target.value))}
                    className={inputCls} style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                    onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl"
                style={{ background: '#f8faff', border: '1px solid #e2e8f0' }}>
                <span className="text-sm font-medium text-gray-700" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                  Show on website
                </span>
                <button onClick={() => set('isVisible', !form.isVisible)}
                  className="relative w-11 h-6 rounded-full transition-all duration-200"
                  style={{ background: form.isVisible ? '#1d4ed8' : '#e2e8f0' }}>
                  <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200"
                    style={{ left: form.isVisible ? '22px' : '2px' }} />
                </button>
              </div>

              {error && (
                <p className="text-xs text-rose-600 bg-rose-50 px-3 py-2 rounded-lg border border-rose-100"
                  style={{ fontFamily: 'DM Sans, sans-serif' }}>{error}</p>
              )}
            </div>

            <div className="flex gap-3 px-6 py-4" style={{ borderTop: '1px solid #f1f5f9' }}>
              <button onClick={() => setModal(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-all"
                style={{ fontFamily: 'DM Sans, sans-serif' }}>Cancel</button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg,#be123c,#e11d48)', fontFamily: 'DM Sans, sans-serif' }}>
                {saving ? 'Saving…' : form.id ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}