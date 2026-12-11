'use client';

import React, { useEffect, useRef } from 'react';

interface InfiniteScrollTriggerProps {
  hasMore: boolean;
  onLoadMore: () => void;
  label?: string;
}

export function InfiniteScrollTrigger({
  hasMore,
  onLoadMore,
  label = 'Loading more...',
}: InfiniteScrollTriggerProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hasMore) return;
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: '200px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, onLoadMore]);

  if (!hasMore) return null;

  return (
    <div ref={sentinelRef} className="py-6 flex items-center justify-center">
      <span className="font-mono-code text-xs font-bold uppercase text-[#09090B]/60">
        {label}
      </span>
    </div>
  );
}
