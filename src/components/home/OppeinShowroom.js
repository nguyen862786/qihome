'use client';

import Image from 'next/image';
import { useState } from 'react';

const photos = [
  ['sala-materials.webp', 'Thư viện vật liệu và bàn tư vấn tại OPPEIN Sala'],
  ['sala-interiors.webp', 'Các khu trưng bày bếp, phòng khách và tủ áo tại Sala'],
  ['sala-entrance.webp', 'Mặt tiền showroom OPPEIN Sala trong ngày khai trương'],
];

const videos = [
  {
    id: '7006BJQS29A',
    title: 'Tham quan Royal City, Hà Nội',
    author: 'nhaTO Official',
    poster: 'royal-city-nhato.jpg',
  },
  {
    id: 'UBa4XAxPEHo',
    title: 'Bên trong nhà máy OPPEIN',
    author: 'OPPEIN Việt Nam',
    poster: 'production-vietnam.jpg',
  },
];

export default function OppeinShowroom() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(null);
  const [file, alt] = photos[index];

  return (
    <section id="showroom-vietnam" aria-labelledby="showroom-heading"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 sm:px-6 lg:px-8">
      <h2 id="showroom-heading" className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
        Khám phá OPPEIN tại Việt Nam
      </h2>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.85fr_1fr]">
        <div className="min-w-0">
          <div className="relative aspect-[3/2] overflow-hidden rounded-2xl bg-stone-200">
            <Image unoptimized fill src={'/images/oppein/' + file} alt={alt} className="object-contain" />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">Showroom Sala, TP.HCM</h3>
              <a className="text-sm text-stone-600 underline underline-offset-4 hover:text-amber-900"
                href="https://www.oppeinhome.com/oppein-vietnam-ho-chi-minh-city-showroom-opening"
                target="_blank" rel="noopener noreferrer">28 Nguyễn Cơ Thạch · Ảnh OPPEIN ↗</a>
            </div>
            <div role="group" aria-label="Chọn ảnh showroom Sala" className="flex gap-2">
              {photos.map(([src, label], i) => (
                <button key={src} type="button" aria-label={label} aria-pressed={index === i}
                  onClick={() => setIndex(i)}
                  className="relative h-12 w-16 overflow-hidden rounded-lg opacity-70 hover:opacity-100 aria-pressed:opacity-100 aria-pressed:ring-2 aria-pressed:ring-amber-800 aria-pressed:ring-offset-2">
                  <Image fill alt="" src={'/images/oppein/' + src} sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid content-start gap-6 sm:grid-cols-2 lg:grid-cols-1">
          {videos.map(({ id, title, author, poster }) => (
            <article key={id}>
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-stone-900">
                {playing === id ? (
                  <iframe className="absolute inset-0 size-full" title={title}
                    src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0`}
                    allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                    referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
                ) : (
                  <button type="button" onClick={() => setPlaying(id)} aria-label={'Phát video ' + title}
                    className="group absolute inset-0 grid place-items-center focus-visible:outline-offset-[-4px]">
                    <Image fill unoptimized src={'/images/oppein/' + poster} alt="" className="object-cover" />
                    <span className="absolute bottom-3 left-3 grid size-12 place-items-center rounded-full bg-white text-stone-900 transition group-hover:bg-[#ebc78c]">
                      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="M7 4v16l13-8z" fill="currentColor" /></svg>
                    </span>
                  </button>
                )}
              </div>
              <h3 className="mt-3 font-semibold text-stone-900">{title}</h3>
              <div className="mt-1 flex flex-wrap justify-between gap-2 text-xs text-stone-600">
                <span>{author}</span>
                <a href={'https://www.youtube.com/watch?v=' + id} target="_blank" rel="noopener noreferrer"
                  aria-label={title + ' trên YouTube'} className="underline underline-offset-4 hover:text-amber-900">Xem trên YouTube ↗</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
