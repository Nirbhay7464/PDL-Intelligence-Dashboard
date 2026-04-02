'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [showPass, setShowPass]   = useState(false);
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res  = await fetch(`${API_URL}/api/auth/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? 'Login failed'); return; }
      localStorage.setItem('pdl_token', data.token);
      localStorage.setItem('pdl_admin', JSON.stringify(data.admin));
      router.push('/dashboard');
    } catch {
      setError('Cannot connect to server. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: '#fef9f0' }}
    >
      {/* ── Decorative blobs ── */}
      {/* Pink blob — top left */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: '-40px', left: '-20px',
          width: '420px', height: '300px',
          background: '#f5c4b8',
          borderRadius: '0 0 60% 0',
          opacity: 0.55,
          transform: 'rotate(-8deg)',
        }}
      />
      {/* Blue blob — bottom right */}
      <div
        className="absolute pointer-events-none"
        style={{
          bottom: '40px', right: '60px',
          width: '180px', height: '220px',
          background: '#b8cff5',
          borderRadius: '50%',
          opacity: 0.45,
        }}
      />
      {/* Yellow blob — bottom left */}
      <div
        className="absolute pointer-events-none"
        style={{
          bottom: '-30px', left: '80px',
          width: '200px', height: '180px',
          background: '#f5e4a0',
          borderRadius: '50%',
          opacity: 0.55,
        }}
      />
      {/* Small pink blob — top right */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: '30px', right: '-30px',
          width: '160px', height: '160px',
          background: '#f5c4b8',
          borderRadius: '50%',
          opacity: 0.35,
        }}
      />

      {/* ── Login card ── */}
      <div
        className="relative z-10 w-full mx-4"
        style={{ maxWidth: '860px' }}
      >
        <div
          className="bg-white rounded-2xl overflow-hidden"
          style={{ boxShadow: '0 8px 40px rgba(0,0,0,0.10)' }}
        >
          {/* Card body — split layout */}
          <div className="flex flex-col md:flex-row">

            {/* LEFT — branding */}
            <div className="flex flex-col justify-center px-10 py-12 md:w-2/5">
              <div className="mb-6">
                <Image
                  src="/logo.png"
                  alt="PDL Logo"
                  width={75}
                  height={70}
                  className="rounded-xl object-cover"
                />
              </div>
              <h1
                className="text-2xl font-bold text-gray-800 mb-2"
                style={{ fontFamily: 'DM Sans, sans-serif' }}
              >
                Sign in to Dashboard
              </h1>
              <p className="text-gray-400 text-sm" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                Use your Login Credentials
              </p>
            </div>

            {/* RIGHT — form */}
            <div className="flex flex-col justify-center px-10 py-12 md:flex-1 md:border-l border-gray-100">
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">

                {/* Username / Email */}
                <div>
                  <label
                    className="block text-sm font-semibold text-gray-600 mb-1.5"
                    style={{ fontFamily: 'DM Sans, sans-serif' }}
                  >
                    Username
                  </label>
                  <input
                    type="text"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="Enter Username"
                    required
                    className="w-full px-4 py-3 rounded-lg text-sm text-gray-800 outline-none transition-all"
                    style={{
                      fontFamily: 'DM Sans, sans-serif',
                      border: '1.5px solid #e2e8f0',
                      background: '#ffffff',
                    }}
                    onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                    onBlur={e  => (e.target.style.borderColor = '#e2e8f0')}
                  />
                </div>

                {/* Password */}
                <div>
                  <label
                    className="block text-sm font-semibold text-gray-600 mb-1.5"
                    style={{ fontFamily: 'DM Sans, sans-serif' }}
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      placeholder="Enter Password"
                      required
                      className="w-full px-4 py-3 rounded-lg text-sm text-gray-800 outline-none transition-all pr-12"
                      style={{
                        fontFamily: 'DM Sans, sans-serif',
                        border: '1.5px solid #e2e8f0',
                        background: '#ffffff',
                      }}
                      onFocus={e => (e.target.style.borderColor = '#1d4ed8')}
                      onBlur={e  => (e.target.style.borderColor = '#e2e8f0')}
                    />
                    {/* Eye toggle */}
                    <button
                      type="button"
                      onClick={() => setShowPass(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPass ? (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        </svg>
                      ) : (
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="px-4 py-3 rounded-lg text-sm text-rose-700 bg-rose-50 border border-rose-200"
                    style={{ fontFamily: 'DM Sans, sans-serif' }}>
                    {error}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-lg text-sm font-semibold transition-all active:scale-95 disabled:opacity-60 mt-1"
                  style={{
                    fontFamily: 'DM Sans, sans-serif',
                    background: '#dbeafe',
                    color: '#1e40af',
                  }}
                >
                  {loading ? 'Signing in…' : 'Login'}
                </button>
              </form>
            </div>
          </div>

          {/* ── Bottom 3-color bar ── */}
          <div className="flex h-1.5">
            <div className="flex-1" style={{ background: '#f59e0b' }} />
            <div className="flex-1" style={{ background: '#1d4ed8' }} />
            <div className="flex-1" style={{ background: '#e11d48' }} />
          </div>
        </div>
      </div>
    </div>
  );
}