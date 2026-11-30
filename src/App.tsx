import { useEffect, useRef } from 'react';
import { mountLyricCode } from './engine/lyricCode';
import { PARALUMAN_SONG } from './songs/paraluman';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    return mountLyricCode(el, PARALUMAN_SONG);
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
}
