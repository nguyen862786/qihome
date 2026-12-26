'use client';

import Image from 'next/image';
import { useState } from 'react';

const videos = [
  {
    id: '7zbRL3kgLpU',
    title: 'Đầu tư chuyển đổi số và công nghệ',
    author: 'OPPEIN Việt Nam',
    poster: 'https://i.ytimg.com/vi/7zbRL3kgLpU/maxresdefault.jpg',
  },
  {
    id: 'UBa4XAxPEHo',
    title: 'Bên trong nhà máy OPPEIN',
    author: 'OPPEIN Việt Nam',
    poster: '/images/oppein/production-vietnam.jpg',
  },
  {
    id: '7006BJQS29A',
    title: 'Tham quan Royal City, Hà Nội',
    author: 'nhaTO Official',
    poster: '/images/oppein/royal-city-nhato.jpg',
  },
];

export default function OppeinShowroom() {
  const [playing, setPlaying] = useState(null);

  return (
    <section id="showroom-vietnam" aria-labelledby="showroom-heading"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 sm:px-6 lg:px-8">
      <h2 id="showroom-heading" className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
        Chuyển đổi số tại OPPEIN
      </h2>
      <p className="mt-3 text-stone-600">
        Tại QiHome, dữ liệu từ bản thiết kế 3D được dùng để lập dự toán và theo dõi đơn hàng đến khi lắp đặt.
      </p>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-[2.15fr_1fr] lg:gap-8">
        {videos.map(({ id, title, author, poster }, index) => (
          <article key={id} className={index === 0 ? 'sm:col-span-2 lg:col-span-1 lg:row-span-2' : ''}>
            <div className="relative aspect-video overflow-hidden rounded-2xl bg-stone-900">
              {playing === id ? (
                <iframe className="absolute inset-0 size-full" title={title}
                  src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
              ) : (
                <button type="button" onClick={() => setPlaying(id)} aria-label={'Phát video ' + title}
                  className="group absolute inset-0 grid place-items-center focus-visible:outline-offset-[-4px]">
                  <Image fill unoptimized src={poster} alt="" className="object-cover" />
                  <span className={`absolute bottom-3 left-3 size-12 ${index === 0 ? "sm:bottom-6 sm:left-6 sm:size-16" : ""} grid place-items-center rounded-full bg-white text-stone-900 transition group-hover:bg-[#ebc78c]`}>
                    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="M7 4v16l13-8z" fill="currentColor" /></svg>
                  </span>
                </button>
              )}
            </div>
            <h3 className={`mt-3 font-semibold text-stone-900 ${index === 0 ? "text-xl sm:text-2xl" : ""}`}>{title}</h3>
            <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-stone-600">
              <span>{author}</span>
              <a href={'https://www.youtube.com/watch?v=' + id} target="_blank" rel="noopener noreferrer"
                aria-label={title + ' trên YouTube'} className="underline underline-offset-4 hover:text-amber-900">Xem trên YouTube ↗</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
