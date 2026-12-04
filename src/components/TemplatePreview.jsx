// Shared template rendering + a fluid, auto-scaling A4 thumbnail for Dashboard, Templates & Pricing.
import { useEffect, useRef, useState } from 'react';
import ModernTemplate from '../templates/ModernTemplate';
import ProfessionalTemplate from '../templates/ProfessionalTemplate';
import CreativeTemplate from '../templates/CreativeTemplate';
import PremiumTemplate1 from '../templates/PremiumTemplate1';
import PremiumTemplate2 from '../templates/PremiumTemplate2';
import PremiumTemplate3 from '../templates/PremiumTemplate3';
import PremiumTemplate4 from '../templates/PremiumTemplate4';

export const renderTemplate = (templateId, data) => {
  const props = { data };
  switch (templateId) {
    case 'modern': return <ModernTemplate {...props} />;
    case 'professional': return <ProfessionalTemplate {...props} />;
    case 'creative': return <CreativeTemplate {...props} />;
    case 'premium-1': return <PremiumTemplate1 {...props} />;
    case 'premium-2': return <PremiumTemplate2 {...props} />;
    case 'premium-3': return <PremiumTemplate3 {...props} />;
    case 'premium-4': return <PremiumTemplate4 {...props} />;
    default: return <ModernTemplate {...props} />;
  }
};

const PAGE_W = 794; // A4 width @ 96dpi
const A4 = 297 / 210;
const PAGE_H = Math.round(PAGE_W * A4); // ~1123

/**
 * Fluid A4 page thumbnail: adapts smoothly to its container width on mobile <= 768px
 * and desktop grids, or respects an explicit fixed pixel `width` when provided.
 */
export const TemplateThumb = ({ templateId, data, width, className = '' }) => {
  const containerRef = useRef(null);
  const [measuredW, setMeasuredW] = useState(width || 300);

  useEffect(() => {
    if (width) {
      setMeasuredW(width);
      return undefined;
    }
    const el = containerRef.current;
    if (!el) return undefined;
    const update = () => {
      if (el.clientWidth > 0) setMeasuredW(el.clientWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  const scale = measuredW / PAGE_W;

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden bg-white ${width ? '' : 'w-full'} ${className}`}
      style={width ? { width, height: Math.round(width * A4) } : { aspectRatio: '210 / 297' }}
    >
      <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.03]">
        <div
          style={{
            width: PAGE_W,
            height: PAGE_H,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {renderTemplate(templateId, data)}
        </div>
      </div>
    </div>
  );
};
