'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

// OPPEIN International Airport Showroom, Guangzhou Baiyun.
// https://www.oppeinhome.com/OPPEIN-international-airport-showroom-from-china-to-the-world
const scenes = [
  ['hero-kitchens.webp', 'Tủ bếp OPPEIN'],
  ['baiyun-kitchen.jpg', 'Không gian trưng bày tại sân bay Bạch Vân'],
  ['baiyun-bedroom.jpg', 'Phòng ngủ tại showroom OPPEIN Quảng Châu'],
  ['cat-wardrobe-1.webp', 'Hệ tủ áo OPPEIN'],
];

export default function HeroSection({ affiliate }) {
  const [current, select] = useState(0);

  return (
    <header className="relative isolate flex min-h-[min(82svh,850px)] items-end overflow-hidden bg-stone-900 text-white">
      <Image src={'/images/oppein/' + scenes[current][0]} alt={scenes[current][1]}
        fill unoptimized preload={current === 0} className="-z-20 object-cover" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/40 to-transparent sm:bg-linear-to-r sm:from-black/85 sm:via-black/45 sm:to-black/5" />
      <div className="mx-auto w-full max-w-7xl px-5 pb-8 pt-28 sm:px-6 lg:px-8 lg:pb-14">
        <p className="mb-5 text-xs font-semibold tracking-[.2em] text-[#f5d7a1]">QIHOME &nbsp; / &nbsp; OPPEIN</p>
        <h1 className="max-w-3xl text-balance text-4xl font-semibold leading-[1.15] tracking-tight sm:text-6xl lg:text-7xl">
          Nội thất may đo cho từng không gian
        </h1>
        <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-100 sm:text-lg">
          Từ bản vẽ 3D đến lắp đặt, gia chủ, kiến trúc sư và showroom cùng theo dõi dự toán và tiến độ từng đơn hàng OPPEIN.
        </p>
        {affiliate && <p className="mt-3 text-sm">Tư vấn phụ trách · {affiliate.name}</p>}
        <div className="mt-7 flex flex-wrap gap-3 text-sm font-semibold">
          <Link href="/ai-studio" className="rounded-lg bg-[#ebc78c] px-5 py-3.5 text-stone-950 transition hover:bg-[#f5d7a1]">Thiết kế với AI Studio</Link>
          <Link href="#showroom-vietnam" className="rounded-lg border border-white/60 bg-black/25 px-5 py-3.5 hover:bg-black/50">Xem video OPPEIN</Link>
        </div>
        <div className="mt-7 flex items-center gap-2">
          {scenes.map(([src, label], i) => (
            <button key={src} type="button" aria-label={label} aria-pressed={current === i}
              onClick={() => select(i)} className="group flex h-11 w-12 items-center">
              <span className={current === i ? 'h-1 w-full bg-[#ebc78c]' : 'h-0.5 w-full bg-white/55 group-hover:bg-white'} />
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
