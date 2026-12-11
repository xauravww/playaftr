import type { CSSProperties } from 'react';

export function pickerPosition(trigger: HTMLButtonElement, { fixedWidth, height = 264 }: { fixedWidth?: number; height?: number } = {}): CSSProperties {
  const rect = trigger.getBoundingClientRect();
  const viewport = window.visualViewport;
  const viewportTop = viewport?.offsetTop ?? 0;
  const viewportBottom = viewportTop + (viewport?.height ?? window.innerHeight);
  const above = rect.top - viewportTop - 12;
  const below = viewportBottom - rect.bottom - 12;
  const opensUp = below < height && above > below;
  const padding = fixedWidth ? 4 : 8;
  const width = Math.min(window.innerWidth - padding * 2, fixedWidth ?? Math.max(rect.width, 176));

  return {
    position: 'fixed',
    ...(opensUp ? { bottom: window.innerHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
    left: Math.max(padding, Math.min(rect.left, window.innerWidth - width - padding)),
    width,
    maxHeight: Math.max(44, Math.min(height, opensUp ? above : below)),
    zIndex: 9999,
  };
}
