'use client';
import { useEffect, useState } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('pdl_token') : null;
}

const EMPTY_ACH = { year: '', title: '', desc: '', badge: '', isVisible: true, sortOrder: 0 };

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading]           = useState(true);
  const [loadError, setLoadError]       = useState('');
  const [modal, setModal]               = useState(false);
  const [form, setForm]                 = useState<any>(EMPTY_ACH);
  const [saving, setSaving]             = useState(false);
  const [error, setError]               = useState('');
  const [confirmId, setConfirmId]       = useState<number | null>(null);

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch(`${API_URL}/api/results/admin/achievements`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) setAchievements(await res.json());
      else setLoadError(`${res.status} ${res.statusText}`);
    } catch {
      setLoadError('Cannot reach backend. Make sure the server is running on ' + API_URL);
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setForm({ ...EMPTY_ACH });
    setError('');
    setModal(true);
  }

  function openEdit(row: any) {
    setForm({ ...row });
    setError('');
    setModal(true);
  }

  function set(key: string, val: any) { setForm((p: any) => ({ ...p, [key]: val })); }

  async function handleSave() {
    setSaving(true); setError('');
    const isEdit = !!form.id;
    const url    = isEdit
      ? `${API_URL}/api/results/admin/achievements/${form.id}`
      : `${API_URL}/api/results/admin/achievements`;
    try {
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
      setAchievements(p => isEdit ? p.map(r => r.id === form.id ? saved : r) : [saved, ...p]);
      setModal(false);
    } catch {
      setError('Cannot reach backend. Make sure the server is running.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    await fetch(`${API_URL}/api/results/admin/achievements/${id}`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${getToken()}` },
    });
    setAchievements(p => p.filter(r => r.id !== id));
    setConfirmId(null);
  }

  async function handleToggle(row: any) {
    const res = await fetch(`${API_URL}/api/results/admin/achievements/${row.id}`, {
      method:  'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body:    JSON.stringify({ ...row, isVisible: !row.isVisible }),
    });
    if (res.ok) {
      const updated = await res.json();
      setAchievements(p => p.map(r => r.id === row.id ? updated : r));
    }
  }

  const inputCls   = "w-full px-4 py-2.5 rounded-xl text-sm text-gray-800 outline-none transition-all bg-slate-50";
  const inputStyle = { border: '1.5px solid #e2e8f0', fontFamily: 'DM Sans, sans-serif' };
  const labelCls   = "block text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5";

  return (
    <div>
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Achievements
          </h1>
          <p className="text-gray-400 text-sm mt-0.5" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Manage honors and recognition shown on the website
          </p>
        </div>
        <button onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all active:scale-95"
          style={{ background: 'linear-gradient(135deg,#be123c,#e11d48)', boxShadow: '0 4px 14px rgba(225,29,72,0.25)', fontFamily: 'DM Sans, sans-serif' }}>
          + Add Achievement
        </button>
      </div>

      {/* ── Stats pill ── */}
      <div className="flex gap-3 mb-5">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{ background: '#eff6ff', border: '1px solid #dbeafe', fontFamily: 'DM Sans, sans-serif' }}>
          <span className="text-lg">🏆</span>
          <span className="text-xs font-semibold text-blue-700">{achievements.length} Achievement{achievements.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', fontFamily: 'DM Sans, sans-serif' }}>
          <span className="text-xs font-semibold text-emerald-700">
            {achievements.filter(a => a.isVisible).length} Visible
          </span>
        </div>
      </div>

      {/* ── Load error ── */}
      {loadError && (
        <div className="mb-4 px-4 py-3 rounded-xl text-sm text-rose-700 flex items-center justify-between gap-3"
          style={{ background: '#fff1f2', border: '1px solid #fecdd3', fontFamily: 'DM Sans, sans-serif' }}>
          <span>⚠️ {loadError}</span>
          <button onClick={loadAll} className="text-xs font-semibold text-rose-600 underline">Retry</button>
        </div>
      )}

      {/* ── Table ── */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #f1f5f9' }}>
        {loading ? (
          <div className="p-12 text-center text-gray-400 text-sm">Loading…</div>
        ) : achievements.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">🏆</div>
            <p className="text-gray-500 font-medium text-sm mb-1" style={{ fontFamily: 'DM Sans, sans-serif' }}>No achievements yet</p>
            <p className="text-gray-400 text-xs mb-4" style={{ fontFamily: 'DM Sans, sans-serif' }}>Add your first achievement to showcase on the website.</p>
            <button onClick={openAdd}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white"
              style={{ background: 'linear-gradient(135deg,#be123c,#e11d48)', fontFamily: 'DM Sans, sans-serif' }}>
              + Add Achievement
            </button>
          </div>
        ) : (
          <>
            {/* Table header */}
            <div className="grid gap-4 px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide"
              style={{ gridTemplateColumns: '40px 60px 1fr 1fr 90px 130px', background: '#fafafa', borderBottom: '1px solid #f1f5f9', fontFamily: 'DM Sans, sans-serif' }}>
              <span>#</span>
              <span>Year</span>
              <span>Title</span>
              <span>Badge</span>
              <span>Visible</span>
              <span className="text-right">Actions</span>
            </div>

            {/* Rows */}
            <div className="divide-y divide-gray-50">
              {achievements.map((row, i) => (
                <div key={row.id}
                  className="grid gap-4 px-5 py-4 items-center hover:bg-gray-50 transition-colors"
                  style={{ gridTemplateColumns: '40px 60px 1fr 1fr 90px 130px' }}>

                  <span className="text-xs text-gray-400">{i + 1}</span>

                  <span className="text-xs font-bold px-2 py-1 rounded-full w-fit"
                    style={{ background: '#eff6ff', color: '#1d4ed8', fontFamily: 'DM Sans, sans-serif' }}>
                    {row.year}
                  </span>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{row.title}</p>
                    <p className="text-xs text-gray-400 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{row.desc}</p>
                  </div>

                  <span className="text-xs text-gray-600 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{row.badge}</span>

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
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition-all">
                      Edit
                    </button>
                    {confirmId === row.id ? (
                      <div className="flex gap-1">
                        <button onClick={() => handleDelete(row.id)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-rose-500">Yes</button>
                        <button onClick={() => setConfirmId(null)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-gray-500 bg-gray-100">No</button>
                      </div>
                    ) : (
                      <button onClick={() => setConfirmId(row.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-all">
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

      {/* ── Modal ── */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}>
          <div className="bg-white rounded-2xl w-full max-w-lg flex flex-col shadow-2xl"
            style={{ border: '1px solid #f1f5f9', maxHeight: '90vh' }}>

            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4" style={{ borderBottom: '1px solid #f1f5f9' }}>
              <h2 className="font-bold text-gray-900 text-base" style={{ fontFamily: 'DM Serif Display, serif' }}>
                {form.id ? 'Edit' : 'Add'} Achievement
              </h2>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 text-xl">
                ×
              </button>
            </div>

            {/* Modal body */}
            <div className="px-6 py-5 overflow-y-auto flex flex-col gap-4">

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Year</label>
                  <input value={form.year} onChange={e => set('year', e.target.value)}
                    placeholder="e.g. 2023" className={inputCls} style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                    onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
                </div>
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Badge</label>
                  <input value={form.badge} onChange={e => set('badge', e.target.value)}
                    placeholder="e.g. 🏆 1st Place" className={inputCls} style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                    onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
                </div>
              </div>

              <div>
                <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Title</label>
                <input value={form.title} onChange={e => set('title', e.target.value)}
                  placeholder="e.g. State-Level Abacus Champions" className={inputCls} style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                  onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
              </div>

              <div>
                <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Description</label>
                <textarea value={form.desc} onChange={e => set('desc', e.target.value)}
                  rows={3} placeholder="Full description of the achievement…"
                  className={inputCls + ' resize-none'} style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                  onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Sort Order</label>
                  <input type="number" value={form.sortOrder}
                    onChange={e => set('sortOrder', parseInt(e.target.value) || 0)}
                    className={inputCls} style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                    onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl self-end"
                  style={{ background: '#f8faff', border: '1px solid #e2e8f0' }}>
                  <span className="text-sm font-medium text-gray-700" style={{ fontFamily: 'DM Sans, sans-serif' }}>Visible</span>
                  <button onClick={() => set('isVisible', !form.isVisible)}
                    className="relative w-11 h-6 rounded-full transition-all duration-200"
                    style={{ background: form.isVisible ? '#1d4ed8' : '#e2e8f0' }}>
                    <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-200"
                      style={{ left: form.isVisible ? '22px' : '2px' }} />
                  </button>
                </div>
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