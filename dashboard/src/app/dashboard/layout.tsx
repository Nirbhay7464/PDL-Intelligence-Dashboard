'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/src/components/Sidebar';
import TopNavbar from '@/src/components/Navbar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router          = useRouter();
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('pdl_token');
    if (!token) router.replace('/login');
  }, [router]);

  return (
    <div className="min-h-screen" style={{ background: '#f1f5f9' }}>

      {/* Topbar: fixed full-width, tricolor lives inside it */}
      <TopNavbar open={open} onToggle={() => setOpen(o => !o)} />

      {/* Body: sidebar + main, pushed down by topbar height (64px + 3px strip = 67px) */}
      <div className="flex" style={{ paddingTop: '67px' }}>

        {/* Sidebar: fixed, starts below topbar */}
        <Sidebar open={open} />

        {/* Main content: margin matches sidebar width */}
        <main
          className="flex-1 p-6 transition-all duration-300"
          style={{ marginLeft: open ? '240px' : '64px' }}
        >
          {children}
        </main>

      </div>
    </div>
  );
}