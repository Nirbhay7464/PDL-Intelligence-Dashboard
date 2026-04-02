'use client';
import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('pdl_token') : null;
}

const PROGRAMS = [
  'Abacus', 'Vedic Maths', 'Spoken English', 'Coding',
  'Robotics', 'Phonics', 'Handwriting', 'IAS Junior',
  'Academic Tuition', 'Olympiad Prep',
];

const AVATAR_COLORS = ['1d4ed8', 'be123c', '1e3a8a', 'e11d48', '7c3aed', '059669', '0891b2', 'd97706'];

const EMPTY_TOPPER = {
  name: '', score: '', board: '', program: '', rank: '',
  year: new Date().getFullYear(),
  imageUrl: '', isVisible: true, sortOrder: 0,
};

export default function ResultsPage() {
  const [toppers, setToppers]           = useState<any[]>([]);
  const [loading, setLoading]           = useState(true);
  const [loadError, setLoadError]       = useState('');
  const [modal, setModal]               = useState(false);
  const [form, setForm]                 = useState<any>(EMPTY_TOPPER);
  const [saving, setSaving]             = useState(false);
  const [error, setError]               = useState('');
  const [confirmId, setConfirmId]       = useState<number | null>(null);
  const [uploading, setUploading]       = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const fileInputRef                    = useRef<HTMLInputElement>(null);

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    setLoading(true);
    setLoadError('');
    try {
      const res = await fetch(`${API_URL}/api/results/admin/toppers`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) setToppers(await res.json());
      else setLoadError(`${res.status} ${res.statusText}`);
    } catch {
      setLoadError('Cannot reach backend. Make sure the server is running on ' + API_URL);
    } finally {
      setLoading(false);
    }
  }

  function openAdd() {
    setForm({ ...EMPTY_TOPPER });
    setImagePreview('');
    setError('');
    setModal(true);
  }

  function openEdit(row: any) {
    setForm({ ...row });
    setImagePreview(row.imageUrl ? `${API_URL}${row.imageUrl}` : '');
    setError('');
    setModal(true);
  }

  function set(key: string, val: any) { setForm((p: any) => ({ ...p, [key]: val })); }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = ev => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await fetch(`${API_URL}/api/results/admin/toppers/upload-image`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getToken()}` },
        body: fd,
      });
      if (res.ok) {
        const { imageUrl } = await res.json();
        set('imageUrl', imageUrl);
      } else {
        setError('Image upload failed. Please try again.');
      }
    } catch {
      setError('Cannot reach backend for image upload.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    setSaving(true); setError('');
    const isEdit  = !!form.id;
    const payload = { ...form };
    if (payload.score && !payload.score.toString().includes('%')) {
      payload.score = `${payload.score}%`;
    }
    const url    = isEdit
      ? `${API_URL}/api/results/admin/toppers/${form.id}`
      : `${API_URL}/api/results/admin/toppers`;
    const method = isEdit ? 'PUT' : 'POST';
    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body?.error ?? `Save failed (${res.status})`);
        return;
      }
      const saved = await res.json();
      setToppers(p => isEdit ? p.map(r => r.id === form.id ? saved : r) : [saved, ...p]);
      setModal(false);
    } catch {
      setError('Cannot reach backend. Make sure the server is running.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    await fetch(`${API_URL}/api/results/admin/toppers/${id}`, {
      method: 'DELETE', headers: { Authorization: `Bearer ${getToken()}` },
    });
    setToppers(p => p.filter(r => r.id !== id));
    setConfirmId(null);
  }

  async function handleToggle(row: any) {
    const res = await fetch(`${API_URL}/api/results/admin/toppers/${row.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
      body: JSON.stringify({ ...row, isVisible: !row.isVisible }),
    });
    if (res.ok) {
      const updated = await res.json();
      setToppers(p => p.map(r => r.id === row.id ? updated : r));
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
            Results
          </h1>
          <p className="text-gray-400 text-sm mt-0.5" style={{ fontFamily: 'DM Sans, sans-serif' }}>
            Manage star toppers shown on the website
          </p>
        </div>
        <button onClick={openAdd}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all active:scale-95"
          style={{ background: 'linear-gradient(135deg,#be123c,#e11d48)', boxShadow: '0 4px 14px rgba(225,29,72,0.25)', fontFamily: 'DM Sans, sans-serif' }}>
          + Add Topper
        </button>
      </div>

      {/* ── Stats pill ── */}
      <div className="flex gap-3 mb-5">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{ background: '#eff6ff', border: '1px solid #dbeafe', fontFamily: 'DM Sans, sans-serif' }}>
          <span className="text-lg">🎓</span>
          <span className="text-xs font-semibold text-blue-700">{toppers.length} Topper{toppers.length !== 1 ? 's' : ''}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl"
          style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', fontFamily: 'DM Sans, sans-serif' }}>
          <span className="text-xs font-semibold text-emerald-700">
            {toppers.filter(t => t.isVisible).length} Visible
          </span>
        </div>
      </div>

      {/* ── Load error banner ── */}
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
        ) : toppers.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-4xl mb-3">🎓</div>
            <p className="text-gray-500 font-medium text-sm mb-1" style={{ fontFamily: 'DM Sans, sans-serif' }}>No toppers yet</p>
            <p className="text-gray-400 text-xs mb-4" style={{ fontFamily: 'DM Sans, sans-serif' }}>Add your first star topper to showcase on the website.</p>
            <button onClick={openAdd}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white"
              style={{ background: 'linear-gradient(135deg,#be123c,#e11d48)', fontFamily: 'DM Sans, sans-serif' }}>
              + Add Topper
            </button>
          </div>
        ) : (
          <>
            {/* Table header */}
            <div className="grid gap-4 px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide"
              style={{ gridTemplateColumns: '40px 1fr 80px 1fr 80px 90px 130px', background: '#fafafa', borderBottom: '1px solid #f1f5f9', fontFamily: 'DM Sans, sans-serif' }}>
              <span>#</span>
              <span>Name</span>
              <span>Score</span>
              <span>Board</span>
              <span>Year</span>
              <span>Visible</span>
              <span className="text-right">Actions</span>
            </div>

            {/* Rows */}
            <div className="divide-y divide-gray-50">
              {toppers.map((row, i) => (
                <div key={row.id}
                  className="grid gap-4 px-5 py-4 items-center hover:bg-gray-50 transition-colors"
                  style={{ gridTemplateColumns: '40px 1fr 80px 1fr 80px 90px 130px' }}>

                  <span className="text-xs text-gray-400">{i + 1}</span>

                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
                      {row.imageUrl ? (
                        <Image src={`${API_URL}${row.imageUrl}`} alt={row.name} fill className="object-cover" unoptimized />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-bold text-white text-xs"
                          style={{ background: `#${AVATAR_COLORS[i % AVATAR_COLORS.length]}` }}>
                          {row.name?.[0] ?? '?'}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{row.name}</p>
                      <p className="text-xs text-gray-400 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{row.program}</p>
                    </div>
                  </div>

                  <span className="text-sm font-bold" style={{
                    fontFamily: 'DM Sans, sans-serif',
                    background: 'linear-gradient(135deg,#1d4ed8,#e11d48)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                  }}>{row.score}</span>

                  <p className="text-xs text-gray-500 truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{row.board}</p>

                  <span className="text-xs text-gray-400">{row.year}</span>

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
                {form.id ? 'Edit' : 'Add'} Topper
              </h2>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 text-xl">
                ×
              </button>
            </div>

            {/* Modal body */}
            <div className="px-6 py-5 overflow-y-auto flex flex-col gap-4">

              {/* Photo Upload */}
              <div>
                <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Student Photo</label>
                <div className="flex items-center gap-4">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0"
                    style={{ border: '2px solid #e2e8f0' }}>
                    {imagePreview ? (
                      <Image src={imagePreview} alt="Preview" fill className="object-cover" unoptimized />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-2xl"
                        style={{ background: '#f8fafc' }}>
                        👤
                      </div>
                    )}
                    {uploading && (
                      <div className="absolute inset-0 flex items-center justify-center"
                        style={{ background: 'rgba(255,255,255,0.8)' }}>
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp"
                      className="hidden" onChange={handleImageUpload} />
                    <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
                      className="w-full px-4 py-2.5 rounded-xl text-sm font-medium text-blue-600 transition-all disabled:opacity-50"
                      style={{ border: '1.5px dashed #93c5fd', background: '#eff6ff', fontFamily: 'DM Sans, sans-serif' }}>
                      {uploading ? 'Uploading…' : imagePreview ? 'Change Photo' : '+ Upload Photo'}
                    </button>
                    <p className="text-[10px] text-gray-400 mt-1.5" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                      JPG, PNG or WebP · Max 2MB · Will show as round avatar
                    </p>
                    {imagePreview && (
                      <button onClick={() => { setImagePreview(''); set('imageUrl', ''); }}
                        className="text-[10px] text-rose-400 hover:text-rose-600 mt-1"
                        style={{ fontFamily: 'DM Sans, sans-serif' }}>
                        Remove photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Student Name</label>
                  <input value={form.name} onChange={e => set('name', e.target.value)}
                    placeholder="e.g. Aryan Deshmukh" className={inputCls} style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                    onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
                </div>
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Score</label>
                  <div className="relative flex items-center">
                    <input
                      value={form.score}
                      onChange={e => {
                        let val = e.target.value.replace(/[^0-9.]/g, '');
                        const parts = val.split('.');
                        if (parts.length > 2) val = parts[0] + '.' + parts.slice(1).join('');
                        if (parts[1] && parts[1].length > 2) val = parts[0] + '.' + parts[1].substring(0, 2);
                        if (val !== '' && parseFloat(val) > 100) val = '100';
                        set('score', val);
                      }}
                      placeholder="98.40"
                      className={`${inputCls} pr-8`}
                      style={inputStyle}
                      onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                      onBlur={e  => (e.target.style.borderColor = '#e2e8f0')}
                    />
                    <span className="absolute right-4 text-gray-400 font-bold pointer-events-none">%</span>
                  </div>
                </div>
              </div>

              <div>
                <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Board / Competition</label>
                <input value={form.board} onChange={e => set('board', e.target.value)}
                  placeholder="e.g. CBSE · Class 10" className={inputCls} style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                  onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Program</label>
                  <select value={form.program} onChange={e => set('program', e.target.value)}
                    className={inputCls} style={{ ...inputStyle, appearance: 'none' as any }}>
                    <option value="">Select…</option>
                    {PROGRAMS.map(p => <option key={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Year</label>
                  <input type="number" value={form.year}
                    onChange={e => set('year', parseInt(e.target.value) || new Date().getFullYear())}
                    className={inputCls} style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                    onBlur={e  => (e.target.style.borderColor = '#e2e8f0')} />
                </div>
              </div>

              <div>
                <label className={labelCls} style={{ fontFamily: 'DM Sans, sans-serif' }}>Rank Label</label>
                <input value={form.rank} onChange={e => set('rank', e.target.value)}
                  placeholder="e.g. 🥇 School Topper" className={inputCls} style={inputStyle}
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
              <button onClick={handleSave} disabled={saving || uploading}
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