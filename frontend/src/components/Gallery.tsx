import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Screenshot } from '../content/types';
import { productImage } from '../content/products';

export function Gallery({ slug, name, items }: { slug: string; name: string; items: Screenshot[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const move = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') move(1);
      if (e.key === 'ArrowLeft') move(-1);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, close, move]);

  return (
    <>
      <div className="gallery">
        {items.map((s, i) => (
          <button key={s.file} type="button" className="g-item reveal" style={{ ['--d' as string]: `${(i % 3) * 0.06}s` }} onClick={() => setOpen(i)} aria-label={`Enlarge screenshot: ${s.caption}`}>
            <img src={productImage(slug, s.file, true)} alt={`${name} – ${s.caption}`} width={720} height={450} loading="lazy" decoding="async" />
            <span>{s.caption}</span>
          </button>
        ))}
      </div>
      {open !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${name} screenshot viewer`} onClick={close}>
          <button type="button" className="lb-btn lb-close" aria-label="Close" onClick={close}><X size={22} /></button>
          {items.length > 1 && (
            <>
              <button type="button" className="lb-btn lb-prev" aria-label="Previous screenshot" onClick={(e) => { e.stopPropagation(); move(-1); }}><ChevronLeft size={22} /></button>
              <button type="button" className="lb-btn lb-next" aria-label="Next screenshot" onClick={(e) => { e.stopPropagation(); move(1); }}><ChevronRight size={22} /></button>
            </>
          )}
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={productImage(slug, items[open].file)} alt={`${name} – ${items[open].caption}`} />
            <figcaption>{items[open].caption} · {open + 1} / {items.length}</figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
