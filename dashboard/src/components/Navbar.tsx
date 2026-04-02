'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

interface Props {
  open: boolean;
  onToggle: () => void;
}

interface Notification {
  type: 'enquiry' | 'admission' | 'testimonial';
  label: string;
  count: number;
  href: string;
  color: string;
  icon: string;
}

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('pdl_token') : null;
}

export default function TopNavbar({ open, onToggle }: Props) {
  const router = useRouter();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [bellOpen, setBellOpen]         = useState(false);
  const [admin, setAdmin]               = useState<{ name: string; email: string } | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [totalCount, setTotalCount]     = useState(0);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const bellRef     = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('pdl_admin');
    if (stored) setAdmin(JSON.parse(stored));
  }, []);

  useEffect(() => {
    async function fetchCounts() {
      const token = getToken();
      if (!token) return;
      const h = { Authorization: `Bearer ${token}` };
      try {
        const [enqRes, admRes, testiRes] = await Promise.all([
          fetch(`${API_URL}/api/enquiries`,          { headers: h }).catch(() => null),
          fetch(`${API_URL}/api/admissions/admin`,   { headers: h }).catch(() => null),
          fetch(`${API_URL}/api/testimonials/admin`, { headers: h }).catch(() => null),
        ]);
        const enq   = enqRes?.ok   ? await enqRes.json()   : [];
        const adm   = admRes?.ok   ? await admRes.json()   : [];
        const testi = testiRes?.ok ? await testiRes.json() : [];

        const newEnq    = enq.filter((e: any)  =>  e.status === 'new').length;
        const newAdm    = adm.filter((a: any)  =>  a.status === 'new').length;
        const pendTesti = testi.filter((t: any) => !t.isVisible).length;

        const notifs: Notification[] = [];
        if (newEnq > 0)    notifs.push({ type: 'enquiry',     label: 'New Enquiries',   count: newEnq,    href: '/dashboard/enquiries',    color: '#e11d48', icon: '📥' });
        if (newAdm > 0)    notifs.push({ type: 'admission',   label: 'New Admissions',  count: newAdm,    href: '/dashboard/admissions',   color: '#1d4ed8', icon: '🎓' });
        if (pendTesti > 0) notifs.push({ type: 'testimonial', label: 'Pending Reviews', count: pendTesti, href: '/dashboard/testimonials', color: '#d97706', icon: '💬' });

        setNotifications(notifs);
        setTotalCount(newEnq + newAdm + pendTesti);
      } catch { /* silently fail */ }
    }
    fetchCounts();
    const interval = setInterval(fetchCounts, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setDropdownOpen(false);
      if (bellRef.current     && !bellRef.current.contains(e.target as Node))     setBellOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function handleLogout() {
    localStorage.removeItem('pdl_token');
    localStorage.removeItem('pdl_admin');
    router.push('/login');
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white" style={{ borderBottom: '1px solid #e2e8f0' }}>

      {/* Main bar */}
      <div className="flex items-center justify-between px-5" style={{ height: '64px' }}>

        {/* Left: hamburger + logo + name */}
        <div className="flex items-center gap-3">
          <button
            onClick={onToggle}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors flex-shrink-0"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="flex items-center gap-2.5">
            <Image src="/logo1.png" alt="PDL" width={38} height={35} className="rounded-lg object-cover flex-shrink-0" />
            <div>
              <p className="font-bold text-gray-800 text- leading-tight" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                PDL Scholar&apos;s
              </p>
              <p className="text-gray-400 text-xs" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                Academy
              </p>
            </div>
          </div>
        </div>

        {/* Right: bell + avatar */}
        <div className="flex items-center gap-3">

          {/* Bell */}
          <div className="relative" ref={bellRef}>
            <button
              onClick={() => { setBellOpen(o => !o); setDropdownOpen(false); }}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-gray-400 hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {totalCount > 0 && !bellOpen && (
                <span
                  className="absolute -top-0.5 -right-0.5 flex items-center justify-center font-bold text-white rounded-full"
                  style={{ background: '#e11d48', fontSize: '9px', minWidth: '16px', height: '16px', padding: '0 3px', fontFamily: 'DM Sans, sans-serif' }}
                >
                  {totalCount > 99 ? '99+' : totalCount}
                </span>
              )}
            </button>

            {bellOpen && (
              <div className="absolute right-0 top-12 w-72 bg-white rounded-2xl py-2 z-50"
                style={{ boxShadow: '0 8px 30px rgba(0,0,0,0.12)', border: '1px solid #f1f5f9' }}>
                <div className="px-4 py-2.5" style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <p className="font-bold text-gray-900 text-sm" style={{ fontFamily: 'DM Serif Display, serif' }}>Notifications</p>
                  {totalCount > 0 && (
                    <p className="text-xs text-gray-400 mt-0.5" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                      {totalCount} item{totalCount > 1 ? 's' : ''} need your attention
                    </p>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center">
                    <p className="text-2xl mb-2">✅</p>
                    <p className="text-sm text-gray-400" style={{ fontFamily: 'DM Sans, sans-serif' }}>All caught up!</p>
                  </div>
                ) : (
                  <div className="py-1">
                    {notifications.map((n) => (
                      <Link key={n.type} href={n.href} onClick={() => setBellOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                          style={{ background: `${n.color}15` }}>{n.icon}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800" style={{ fontFamily: 'DM Sans, sans-serif' }}>{n.label}</p>
                          <p className="text-xs text-gray-400" style={{ fontFamily: 'DM Sans, sans-serif' }}>{n.count} pending action</p>
                        </div>
                        <span className="flex-shrink-0 font-bold text-white text-xs px-2 py-0.5 rounded-full"
                          style={{ background: n.color, fontFamily: 'DM Sans, sans-serif' }}>{n.count}</span>
                      </Link>
                    ))}
                  </div>
                )}
                <div className="px-4 pt-2" style={{ borderTop: '1px solid #f1f5f9' }}>
                  <Link href="/dashboard" onClick={() => setBellOpen(false)}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                    style={{ fontFamily: 'DM Sans, sans-serif' }}>
                    Go to Dashboard →
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Avatar */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => { setDropdownOpen(o => !o); setBellOpen(false); }}
              className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-sm hover:opacity-90 transition-opacity"
              style={{ background: '#f97316' }}
            >
              {admin?.name?.[0]?.toUpperCase() ?? 'A'}
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 top-12 w-56 bg-white rounded-2xl py-2 z-50"
                style={{ boxShadow: '0 8px 30px rgba(0,0,0,0.12)', border: '1px solid #f1f5f9' }}>
                <div className="px-4 py-3" style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0"
                      style={{ background: '#f97316' }}>
                      {admin?.name?.[0]?.toUpperCase() ?? 'A'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-gray-900 text-sm truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{admin?.name ?? 'PDL Admin'}</p>
                      <p className="text-gray-400 text-xs truncate" style={{ fontFamily: 'DM Sans, sans-serif' }}>{admin?.email ?? ''}</p>
                    </div>
                  </div>
                </div>
                <div className="px-2 pt-1">
                  <button onClick={handleLogout}
                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-500 transition-all"
                    style={{ fontFamily: 'DM Sans, sans-serif' }}>
                    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* ── Tricolor strip — inside the header, guaranteed full width ── */}
      <div className="flex" style={{ height: '5px' }}>
        <div className="flex-1" style={{ background: '#f59e0b' }} />
        <div className="flex-1" style={{ background: '#1d4ed8' }} />
        <div className="flex-1" style={{ background: '#e11d48' }} />
      </div>

    </header>
  );
}