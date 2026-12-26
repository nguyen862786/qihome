'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

const mainLinks = [
  ['Sản phẩm', '#catalog'],
  ['Dịch vụ', '#he-sinh-thai'],
  ['AI Studio', '/ai-studio'],
  ['Tra cứu đơn', '/dashboard/client'],
];
const partnerLinks = [
  ['Showroom Việt Nam', '#showroom-vietnam'],
  ['OPPEIN', '#oppein-partner'],
  ['Kiến trúc sư', '/dashboard/architect'],
  ['Cổng đại lý', '/dashboard/showroom'],
];

function Dropdown({ label, children, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const dismiss = e => {
      if (!ref.current?.contains(e.target)) ref.current.open = false;
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('focusin', dismiss);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('focusin', dismiss);
    };
  }, []);

  return (
    <details ref={ref} name="store-navigation" className={'group relative ' + className}
      onKeyDown={e => {
        if (e.key === 'Escape') {
          ref.current.open = false;
          ref.current.querySelector('summary').focus();
        }
      }}>
      <summary className="flex h-11 cursor-pointer list-none items-center gap-2 hover:text-amber-800">
        {label}
        <svg aria-hidden="true" width="12" height="8" viewBox="0 0 12 8" className="group-open:rotate-180">
          <path d="m1 1 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </summary>
      <div onClick={e => { if (e.target.closest('a, button')) ref.current.open = false; }}
        className="absolute right-0 top-full grid max-h-[75svh] w-56 overflow-y-auto rounded-xl border border-stone-200 bg-white p-2 text-sm shadow-lg [&_a]:rounded-lg [&_a]:px-3 [&_a]:py-3 [&_a:hover]:bg-stone-100">
        {children}
      </div>
    </details>
  );
}

export default function StoreNavigation({ profile, dashboardHref, onLogout }) {
  const name = profile?.name || profile?.full_name || 'Tài khoản';
  const account = profile ? (
    <>
      <span className="truncate border-b border-stone-100 px-3 py-2 text-xs text-stone-500" title={name}>{name}</span>
      <Link href={dashboardHref}>Quản trị</Link>
      <button className="rounded-lg px-3 py-3 text-left text-red-700 hover:bg-red-50" onClick={onLogout}>Đăng xuất</button>
    </>
  ) : <Link href="/login">Đăng nhập</Link>;

  const links = entries => entries.map(([label, href]) => (
    <Link key={href} href={href} className="hover:text-amber-800">{label}</Link>
  ));

  return (
    <nav aria-label="Điều hướng chính" className="sticky top-0 z-30 border-b border-stone-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 whitespace-nowrap px-4 text-sm font-semibold sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-base font-bold tracking-tight">
          <span className="rounded-lg border border-[#ebdcb9] bg-[#faf8f5] px-2 py-1 text-lg text-[#996e36]">Qi</span>
          <span>QiHome.vn <span className="text-[#996e36]">× OPPEIN</span></span>
        </Link>
        <div className="hidden items-center gap-6 lg:flex xl:gap-9">
          {links(mainLinks)}
          <Dropdown label="Đối tác">{links(partnerLinks)}</Dropdown>
        </div>
        <div className="hidden lg:block">
          {profile ? <Dropdown label="Tài khoản">{account}</Dropdown> :
            <Link href="/login" className="rounded-lg bg-[#14151b] px-4 py-2.5 text-white">Đăng nhập</Link>}
        </div>
        <Dropdown label="Menu" className="lg:hidden">
          {links(mainLinks)}
          {links(partnerLinks)}
          {account}
        </Dropdown>
      </div>
    </nav>
  );
}
