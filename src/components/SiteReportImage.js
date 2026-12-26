'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';

// Keep only the object path in the report. Storage checks the current user's session.
export default function SiteReportImage({ source, alt }) {
  const [failed, setFailed] = useState(null);
  const [attachment, setAttachment] = useState(null);
  const bucket = process.env.NEXT_PUBLIC_SITE_REPORTS_BUCKET;
  const key = source?.startsWith('storage://') ? source.slice('storage://'.length) : null;
  useEffect(() => {
    if (!key || !bucket) return;
    let active = true;
    let url;
    supabase.storage.from(bucket).download(key).then(({ data }) => {
      if (!active) return;
      if (data?.type.startsWith('image/')) url = URL.createObjectURL(data);
      setAttachment({ key, url });
    });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [bucket, key]);

  if (key && bucket && attachment?.key !== key) return <p role="status">Đang tải ảnh…</p>;
  const src = key ? attachment?.url : source;
  if (!src || failed === src || !/^(https:\/\/|blob:|\/images\/)/.test(src)) {
    return <p role="status" className="p-4 text-sm">Chưa có ảnh báo cáo khả dụng.</p>;
  }
  return <Image unoptimized fill src={src} alt={alt} onError={() => setFailed(src)} className="object-contain" />;
}
