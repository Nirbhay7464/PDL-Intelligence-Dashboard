'use client';
import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('pdl_token') : null;
}

const TAGS = ['Competition', 'Workshop', 'Exam', 'Cultural', 'Seminar'] as const;

const TAG_STYLE: Record<string, { bg: string; color: string; border: string; dot: string }> = {
  Competition: { bg: '#fff1f2', color: '#e11d48', border: '#fecdd3', dot: '#e11d48' },
  Workshop:    { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe', dot: '#1d4ed8' },
  Exam:        { bg: '#fdf4ff', color: '#7c3aed', border: '#e9d5ff', dot: '#7c3aed' },
  Cultural:    { bg: '#fff7ed', color: '#c2410c', border: '#fed7aa', dot: '#c2410c' },
  Seminar:     { bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0', dot: '#15803d' },
};

const EMPTY = {
  title: '', desc: '', tag: 'Workshop' as const,
  icon: '📅', eventDate: '', isVisible: true, sortOrder: 0,
};

export default function EventsPage() {
  const [rows, setRows]           = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [loadError, setLoadError] = useState('');
  const [modal, setModal]         = useState(false);
  const [form, setForm]           = useState<any>(EMPTY);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [filterTag, setFilterTag] = useState<string>('all');

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch(`${API_URL}/api/events/admin`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) setRows(await res.json());
      else setLoadError(`${res.status} ${res.statusText}`);
    } catch {
      setLoadError('Cannot reach backend. Make sure the server is running on ' + API_URL);
    } finally {
      setLoading(false);
    }
  }

  function set(key: string, val: any) { setForm((p: any) => ({ ...p, [key]: val })); }
  function openAdd()          { setForm({ ...EMPTY }); setError(''); setModal(true); }
  function openEdit(row: any) { setForm({ ...row });   setError(''); setModal(true); }

  async function handleSave() {
    if (!form.title || !form.desc || !form.eventDate) {
      setError('Title, description and date are required.');
      return;
    }
    setSaving(true); setError('');
    try {
      const isEdit = !!form.id;
      const url    = isEdit
        ? `${API_URL}/api/events/admin/${form.id}`
        : `${API_URL}/api/events/admin`;
      const res = await fetch(url, {
        method:  isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body:    JSON.stringify(form),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body?.error ?? `Save failed (${res.status})`);
        return;
      }
      const saved = await res.json();
      setRows(p => isEdit ? p.map(r => r.id === form.id ? saved : r) : [...p, saved]);
      setModal(false);
    } catch {
      setError('Cannot reach backend. Make sure the server is running.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    await fetch(`${API_URL}/api/events/admin/${id}`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${getToken()}` },
    });
    setRows(p => p.filter(r => r.id !== id));
    setConfirmId(null);
  }

  async function handleToggle(row: any) {
    const res = await fetch(`${API_URL}/api/events/admin/${row.id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body:    JSON.stringify({ ...row, isVisible: !row.isVisible }),
    });
    if (res.ok) {
      const updated = await res.json();
      setRows(p => p.map(r => r.id === row.id ? updated : r));
    }
  }

  const filtered = filterTag === 'all' ? rows : rows.filter(r => r.tag === filterTag);

  const inputCls   = "w-full px-4 py-2.5 rounded-xl text-sm text-gray-800 outline-none transition-all bg-slate-50";
  const inputStyle = { border: '1.5px solid #e2e8f0', fontFamily: 'DM Sans, sans-serif' };
  const labelCls   = "block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5";

  return (
    <div>
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Events
          </h1>
          <p className="text-gray-400 text-sm mt-0.5" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Manage competitions, workshops and activities shown on the website
          </p>
        </div>
        <button onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all active:scale-95 hover:scale-105"
          style={{ background: 'linear-gradient(135deg,#be123c,#e11d48)', boxShadow: '0 4px 14px rgba(225,29,72,0.25)', fontFamily: 'DM Sans, sans-serif' }}>
          + Add Event
        </button>
      </div>

      {/* ── Stats pills ── */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{ background: '#eff6ff', border: '1px solid #dbeafe', fontFamily: 'DM Sans, sans-serif' }}>
          <span className="text-lg">📅</span>
          <span className="text-xs font-semibold text-blue-700">{rows.length} Event{rows.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', fontFamily: 'DM Sans, sans-serif' }}>
          <span className="text-xs font-semibold text-emerald-700">
            {rows.filter(r => r.isVisible).length} Visible
          </span>
        </div>
        {/* Per-tag mini counts */}
        {TAGS.map(tag => {
          const count = rows.filter(r => r.tag === tag).length;
          if (!count) return null;
          const ts = TAG_STYLE[tag];
          return (
            <div key={tag} className="flex items-center gap-1.5 px-3 py-2 rounded-xl"
              style={{ background: ts.bg, border: `1px solid ${ts.border}`, fontFamily: 'DM Sans, sans-serif' }}>
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: ts.dot }} />
              <span className="text-xs font-semibold" style={{ color: ts.color }}>{tag} · {count}</span>
            </div>
          );
        })}
      </div>

      {/* ── Tag filter ── */}
      {rows.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-5">
          {(['all', ...TAGS] as const).map(tag => (
            <button key={tag} onClick={() => setFilterTag(tag)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 hover:scale-105"
              style={{
                fontFamily: 'DM Sans, sans-serif',
                background: filterTag === tag ? '#1d4ed8' : 'white',
                color:      filterTag === tag ? 'white'   : '#64748b',
                border:     filterTag === tag ? '1px solid #1d4ed8' : '1px solid #e2e8f0',
              }}>
              {tag === 'all' ? 'All Events' : tag}
            </button>
          ))}
        </div>
      )}

      {/* ── Load error banner ── */}
      {loadError && (
        <div className="mb-4 px-4 py-3 rounded-xl text-sm text-rose-700 flex items-center justify-between gap-3"
          style={{ background: '#fff1f2', border: '1px solid #fecdd3', fontFamily: 'DM Sans, sans-serif' }}>
          <span>⚠️ {loadError}</span>
          <button onClick={load} className="text-xs font-semibold text-rose-600 underline">Retry</button>
        </div>
      )}

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #f1f5f9' }}>
        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Loading…
          </div>
        ) : rows.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">📅</div>
            <p className="text-gray-500 font-medium text-sm mb-1" style={{ fontFamily: 'DM Sans, sans-serif' }}>No events yet</p>
            <p className="text-gray-400 text-xs mb-4" style={{ fontFamily: 'DM Sans, sans-serif' }}>Add your first event to showcase on the website.</p>
            <button onClick={openAdd}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white"
              style={{ background: 'linear-gradient(135deg,#be123c,#e11d48)', fontFamily: 'DM Sans, sans-serif' }}>
              + Add Event
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-gray-400 text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            No {filterTag} events found.
            <button onClick={() => setFilterTag('all')} className="ml-2 text-blue-500 underline text-xs">Clear filter</button>
          </div>
        ) : (
          <>
            {/* Table header */}
            <div className="grid gap-4 px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide"
              style={{ gridTemplateColumns: '40px 40px 1fr 110px 110px 90px 130px', background: '#fafafa', borderBottom: '1px solid #f1f5f9', fontFamily: 'DM Sans, sans-serif' }}>
              <span>#</span>
              <span></span>
              <span>Title</span>
              <span>Tag</span>
              <span>Date</span>
              <span>Visible</span>
              <span className="text-right">Actions</span>
            </div>

            {/* Rows */}
            <div className="divide-y divide-gray-50">
              {filtered.map((row, i) => {
                const ts = TAG_STYLE[row.tag] ?? TAG_STYLE['Workshop'];
                return (
                  <div key={row.id}
                    className="grid gap-4 px-5 py-4 items-center hover:bg-gray-50 transition-colors"
                    style={{ gridTemplateColumns: '40px 40px 1fr 110px 110px 90px 130px' }}>

                    <span className="text-xs text-gray-400" style={{ fontFamily: 'DM Sans, sans-serif' }}>{i + 1}</span>

                    {/* Icon in a little pill */}
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                      style={{ background: ts.bg, border: `1px solid ${ts.border}` }}>
                      {row.icon}
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{row.title}</p>
                      <p className="text-xs text-gray-400 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{row.desc}</p>
                    </div>

                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full w-fit flex items-center gap-1.5"
                      style={{ fontFamily: 'DM Sans, sans-serif', background: ts.bg, color: ts.color, border: `1px solid ${ts.border}` }}>
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: ts.dot }} />
                      {row.tag}
                    </span>

                    <span className="text-xs text-gray-500" style={{ fontFamily: 'DM Sans, sans-serif' }}>{row.eventDate}</span>

                    <button onClick={() => handleToggle(row)}
                      className="text-xs font-semibold px-2.5 py-1 rounded-full transition-all w-fit"
                      style={{
                        fontFamily: 'DM Sans, sans-serif',
                        background: row.isVisible ? '#ecfdf5' : '#f8fafc',
                        color:      row.isVisible ? '#059669' : '#94a3b8',
                        border:     row.isVisible ? '1px solid #a7f3d0' : '1px solid #e2e8f0',
                      }}>
                      {row.isVisible ? 'Visible' : 'Hidden'}
                    </button>

                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(row)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition-all"
                        style={{ fontFamily: 'DM Sans, sans-serif' }}>
                        Edit
                      </button>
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
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* ── Modal ── */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl w-full max-w-lg flex flex-col shadow-2xl"
            style={{ border: '1px solid #f1f5f9', maxHeight: '90vh' }}>

            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #f1f5f9' }}>
              {/* Live preview of icon + tag colour */}
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: TAG_STYLE[form.tag]?.bg ?? '#eff6ff', border: `1px solid ${TAG_STYLE[form.tag]?.border ?? '#bfdbfe'}` }}>
                  {form.icon || '📅'}
                </div>
                <h2 className="font-bold text-gray-900 text-base" style={{ fontFamily: 'DM Serif Display, serif' }}>
                  {form.id ? 'Edit Event' : 'Add Event'}
                </h2>
              </div>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 text-xl">
                ×
              </button>
            </div>

            {/* Modal body */}
            <div className="px-6 py-5 overflow-y-auto flex flex-col gap-4">

              <div>
                <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Title</label>
                <input value={form.title} onChange={e => set('title', e.target.value)}
                  placeholder="e.g. Annual Abacus Speed Contest"
                  className={inputCls} style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                  onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Tag</label>
                  <select value={form.tag} onChange={e => set('tag', e.target.value)}
                    className={inputCls} style={{ ...inputStyle, appearance: 'none' as any }}>
                    {TAGS.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Icon (emoji)</label>
                  <input value={form.icon} onChange={e => set('icon', e.target.value)}
                    placeholder="🧮" className={inputCls} style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                    onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
                </div>
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Sort Order</label>
                  {/* ✅ NaN guard */}
                  <input type="number" value={form.sortOrder}
                    onChange={e => set('sortOrder', parseInt(e.target.value) || 0)}
                    className={inputCls} style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                    onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
                </div>
              </div>

              <div>
                <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Event Date</label>
                <input value={form.eventDate} onChange={e => set('eventDate', e.target.value)}
                  placeholder="e.g. Jan 15, 2025"
                  className={inputCls} style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                  onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
              </div>

              <div>
                <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Description</label>
                <textarea value={form.desc} onChange={e => set('desc', e.target.value)}
                  rows={4} placeholder="Details about the event…"
                  className={inputCls + ' resize-none'} style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                  onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl"
                style={{ background: '#f8faff', border: '1px solid #e2e8f0' }}>
                <span className="text-sm font-medium text-gray-700" style={{ fontFamily: 'DM Sans, sans-serif' }}>Show on website</span>
                <button onClick={() => set('isVisible', !form.isVisible)}
                  className="relative w-11 h-6 rounded-full transition-all duration-200"
                  style={{ background: form.isVisible ? '#1d4ed8' : '#e2e8f0' }}>
                  <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200"
                    style={{ left: form.isVisible ? '22px' : '2px' }} />
                </button>
              </div>

              {error && (
                <p className="text-xs text-rose-600 bg-rose-50 px-3 py-2 rounded-lg border border-rose-100"
                  style={{ fontFamily: 'DM Sans, sans-serif' }}>
                  {error}
                </p>
              )}
            </div>

            {/* Modal footer */}
            <div className="flex gap-3 px-6 py-4" style={{ borderTop: '1px solid #f1f5f9' }}>
              <button onClick={() => setModal(false)}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-gray-500 bg-gray-100 hover:bg-gray-200 transition-all"
                style={{ fontFamily: 'DM Sans, sans-serif' }}>
                Cancel
              </button>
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