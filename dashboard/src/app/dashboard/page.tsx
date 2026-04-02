'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

function getToken() {
  return typeof window !== 'undefined' ? localStorage.getItem('pdl_token') : null;
}

// function getGreeting() {
//   const h = new Date().getHours();
//   if (h < 12) return 'Good morning';
//   if (h < 17) return 'Good afternoon';
//   return 'Good evening';
// }

function getAdminName(): string {
  if (typeof window === 'undefined') return 'Admin';
  try {
    const token = localStorage.getItem('pdl_token');
    if (!token) return 'Admin';
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload?.name ?? payload?.email?.split('@')[0] ?? 'Admin';
  } catch { return 'Admin'; }
}

export default function DashboardPage() {
  const [counts, setCounts] = useState({
    enquiries: 0, newEnquiries: 0, admissions: 0, newAdmissions: 0,
    testimonials: 0, toppers: 0, achievements: 0, events: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [adminName, setAdminName] = useState('Admin');

  useEffect(() => {
    setAdminName(getAdminName());
    load();
  }, []);

  async function load() {
    setLoading(true);
    setLoadError(false);
    const headers = { Authorization: `Bearer ${getToken()}` };
    try {
      const [enqRes, admRes, testiRes, toppRes, achRes, evtRes] = await Promise.all([
        fetch(`${API_URL}/api/enquiries`,               { headers }),
        fetch(`${API_URL}/api/admissions/admin`,        { headers }),
        fetch(`${API_URL}/api/testimonials/admin`,      { headers }),
        fetch(`${API_URL}/api/results/admin/toppers`,   { headers }),
        fetch(`${API_URL}/api/results/admin/achievements`, { headers }),
        fetch(`${API_URL}/api/events/admin`,            { headers }),
      ]);

      const [enq, adm, testi, topp, ach, evt] = await Promise.all([
        enqRes.ok   ? enqRes.json()   : [],
        admRes.ok   ? admRes.json()   : [],
        testiRes.ok ? testiRes.json() : [],
        toppRes.ok  ? toppRes.json()  : [],
        achRes.ok   ? achRes.json()   : [],
        evtRes.ok   ? evtRes.json()   : [],
      ]);

      setCounts({
        enquiries:    enq.length,
        newEnquiries: enq.filter((e: any) => e.status === 'new').length,
        admissions:    adm.length,
        newAdmissions: adm.filter((a: any) => a.status === 'new').length,
        testimonials:  testi.length,
        toppers:       topp.length,
        achievements:  ach.length,
        events:        evt.length,
      });
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }

  // ── Stat card definitions ────────────────────────────────────────────────────
  const primaryCards = [
    {
      label:   'Enquiries',
      value:   counts.enquiries,
      badge:   counts.newEnquiries > 0 ? `${counts.newEnquiries} new` : null,
      badgeBg: '#fee2e2', badgeColor: '#e11d48',
      href:    '/dashboard/enquiries',
      iconBg:  'linear-gradient(135deg,#1e3a8a,#1d4ed8)',
      icon: (
        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      ),
    },
    {
      label:   'Admissions',
      value:   counts.admissions,
      badge:   counts.newAdmissions > 0 ? `${counts.newAdmissions} new` : null,
      badgeBg: '#fee2e2', badgeColor: '#e11d48',
      href:    '/dashboard/admissions',
      iconBg:  'linear-gradient(135deg,#be123c,#e11d48)',
      icon: (
        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      ),
    },
    {
      label:   'Testimonials',
      value:   counts.testimonials,
      badge:   null,
      href:    '/dashboard/testimonials',
      iconBg:  'linear-gradient(135deg,#6d28d9,#7c3aed)',
      icon: (
        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
      ),
    },
    {
      label:   'Toppers',
      value:   counts.toppers,
      badge:   null,
      href:    '/dashboard/results',
      iconBg:  'linear-gradient(135deg,#b45309,#d97706)',
      icon: (
        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
        </svg>
      ),
    },
    {
      label:   'Achievements',
      value:   counts.achievements,
      badge:   null,
      href:    '/dashboard/achievements',
      iconBg:  'linear-gradient(135deg,#047857,#059669)',
      icon: (
        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
      ),
    },
    {
      label:   'Events',
      value:   counts.events,
      badge:   null,
      href:    '/dashboard/events',
      iconBg:  'linear-gradient(135deg,#c2410c,#ea580c)',
      icon: (
        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
  ];

  // ── Quick action links ───────────────────────────────────────────────────────
  const quickActions = [
    { label: 'Add Topper',      href: '/dashboard/results',      icon: '🎓' },
    { label: 'Add Achievement', href: '/dashboard/achievements',  icon: '🏆' },
    { label: 'Add Event',       href: '/dashboard/events',        icon: '📅' },
    { label: 'Add Testimonial', href: '/dashboard/testimonials',  icon: '⭐' },
    { label: 'View Enquiries',  href: '/dashboard/enquiries',     icon: '💬' },
    { label: 'View Admissions', href: '/dashboard/admissions',    icon: '📋' },
  ];

  const totalAttention = counts.newEnquiries + counts.newAdmissions;

  return (
    <div className="flex flex-col gap-8">

      {/* ── Premium Greeting Panel ── */}
{/* Replace your existing gradient banner with this block */}

<div className="bg-white rounded-2xl relative overflow-hidden"
  style={{ border: '0.5px solid #e2e8f0' }}>

  {/* Left accent bar — brand gradient */}
  <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
    style={{ background: 'linear-gradient(180deg, #1d4ed8 0%, #e11d48 100%)' }} />

    
</div>

      {/* ── Load error ── */}
      {loadError && (
        <div className="px-4 py-3 rounded-xl text-sm text-rose-700 flex items-center justify-between gap-3"
          style={{ background: '#fff1f2', border: '1px solid #fecdd3', fontFamily: 'DM Sans, sans-serif' }}>
          <span>⚠️ Could not load dashboard data. Backend may be unreachable.</span>
          <button onClick={load} className="text-xs font-semibold text-rose-600 underline">Retry</button>
        </div>
      )}

      {/* ── Stat cards ── */}
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3"
          style={{ fontFamily: 'DM Sans, sans-serif' }}>
          Overview
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-3 gap-4">
          {primaryCards.map(card => (
            <Link key={card.label} href={card.href}
              className="group bg-white rounded-2xl p-5 flex flex-col gap-4 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
              style={{ border: '1px solid #f1f5f9' }}>

              <div className="flex items-start justify-between">
                {/* Gradient icon circle */}
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: card.iconBg }}>
                  {card.icon}
                </div>
                {/* "new" badge if applicable */}
                {card.badge && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse"
                    style={{ background: card.badgeBg, color: card.badgeColor, fontFamily: 'DM Sans, sans-serif' }}>
                    {card.badge}
                  </span>
                )}
              </div>

              <div>
                <p className="text-3xl font-bold text-gray-800 leading-none mb-1"
                  style={{ fontFamily: 'DM Sans, sans-serif' }}>
                  {loading ? (
                    <span className="inline-block w-10 h-7 rounded-lg bg-gray-100 animate-pulse" />
                  ) : card.value}
                </p>
                <p className="text-xs text-gray-400 font-medium" style={{ fontFamily: 'DM Sans, sans-serif' }}>
                  {card.label}
                </p>
              </div>

              {/* Hover arrow */}
              <p className="text-[10px] text-gray-300 group-hover:text-blue-500 font-semibold transition-colors -mt-1"
                style={{ fontFamily: 'DM Sans, sans-serif' }}>
                View all →
              </p>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Quick actions ── */}
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3"
          style={{ fontFamily: 'DM Sans, sans-serif' }}>
          Quick Actions
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {quickActions.map(action => (
            <Link key={action.label} href={action.href}
              className="flex items-center gap-3 px-4 py-3.5 bg-white rounded-2xl hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
              style={{ border: '1px solid #f1f5f9', fontFamily: 'DM Sans, sans-serif' }}>
              <span className="text-xl flex-shrink-0">{action.icon}</span>
              <span className="text-sm font-semibold text-gray-700">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Footer note ── */}
      <p className="text-center text-xs text-gray-300 pb-2" style={{ fontFamily: 'DM Sans, sans-serif' }}>
        PDL Scholar's Academy · Dashboard v2
      </p>

    </div>
  );
}