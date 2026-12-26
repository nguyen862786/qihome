'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ROLE_DASHBOARD_ROUTES } from '@/types/database.types';

export default function DashboardPortal() {
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem('qihome_user_profile');
    if (!stored) {
      router.push('/login');
      return;
    }

    try {
      const user = JSON.parse(stored);
      const target = ROLE_DASHBOARD_ROUTES[user.role] || '/';
      router.push(target);
    } catch {
      router.push('/login');
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center text-slate-400 text-xs">
      <div className="flex flex-col items-center space-y-4">
        <span className="animate-spin rounded-full h-6 w-6 border-2 border-amber-500 border-t-transparent" />
        <p className="tracking-wide">Đang định tuyến Cổng Dashboard Hệ sinh thái OPPEIN...</p>
      </div>
    </div>
  );
}
