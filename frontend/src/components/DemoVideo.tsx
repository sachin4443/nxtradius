import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Video, CalendarCheck } from 'lucide-react';
import type { Product } from '../content/types';
import { productImage } from '../content/products';

/**
 * Plays the product's showcase video (loaded only after the visitor clicks play).
 * Products without a recording show a prepared slot – drop demo.mp4/demo.webm into
 * /public/media/<slug>/ and set `video` in products.ts to enable it.
 */
export function DemoVideo({ p }: { p: Product }) {
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  if (!p.video) {
    return (
      <div className="video-slot">
        <div style={{ maxWidth: 460 }}>
          <span className="icon-soft mb-3"><Video size={22} /></span>
          <h3 className="h5">Live walkthrough on request</h3>
          <p className="text-muted-2 mb-3">
            The recorded demo of {p.shortName} is being prepared. Book a live session and we will show you the working application with your own scenarios.
          </p>
          <Link to={`/contact?product=${p.slug}&type=Request%20a%20Demo`} className="btn btn-primary btn-sm"><CalendarCheck size={15} /> Book a live demo</Link>
        </div>
      </div>
    );
  }

  const base = `/media/${p.slug}/${p.video.file}`;
  return (
    <div className="video-shell">
      {playing ? (
        <video ref={ref} controls autoPlay playsInline preload="metadata" poster={productImage(p.slug, p.video.poster)} aria-label={`${p.shortName} product showcase video`}>
          <source src={`${base}.webm`} type="video/webm" />
          <source src={`${base}.mp4`} type="video/mp4" />
          Your browser does not support HTML5 video.
        </video>
      ) : (
        <>
          <img src={`${base}-poster.webp`} alt={`${p.shortName} demo video preview`} loading="lazy" width={1280} height={720} />
          <button type="button" className="play" onClick={() => setPlaying(true)} aria-label={`Play ${p.shortName} demo video (${p.video.duration})`}>
            <span className="circle"><Play size={30} fill="currentColor" /></span>
            <span className="fw-bold">Watch the {p.video.duration} product showcase</span>
          </button>
        </>
      )}
    </div>
  );
}
