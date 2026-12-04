import { useEffect, useRef, useState } from 'react';

const A4_WIDTH = 794;

/**
 * Scales a fixed 794px A4 resume template proportionally to fit narrow mobile/tablet
 * viewports (<= 768px) without distorting ATS/print layouts.
 */
export default function ScaledResumeFrame({ children, className = '', id }) {
  const outerRef = useRef(null);
  const innerRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [scaledHeight, setScaledHeight] = useState(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return undefined;

    const recalc = () => {
      const available = outer.clientWidth;
      if (!available) return;
      const nextScale = Math.min(1, available / A4_WIDTH);
      const naturalH = inner.scrollHeight || 1123;
      setScale(nextScale);
      setScaledHeight(Math.ceil(naturalH * nextScale));
    };

    recalc();

    const ro = new ResizeObserver(recalc);
    ro.observe(outer);
    ro.observe(inner);
    window.addEventListener('resize', recalc);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', recalc);
    };
  }, [children]);

  return (
    <div
      ref={outerRef}
      className={`relative w-full overflow-hidden bg-white ${className}`}
      style={scaledHeight ? { height: scaledHeight } : undefined}
    >
      <div
        ref={innerRef}
        id={id}
        className="bg-white origin-top-left"
        style={{
          width: A4_WIDTH,
          transform: scale < 1 ? `scale(${scale})` : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
}
