// Shared template rendering + a uniform A4 thumbnail used by the Templates and Pricing pages.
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

const PAGE_W = 794;                              // A4 width @ 96dpi
const A4 = 297 / 210;
const PAGE_H = Math.round(PAGE_W * A4);          // ~1123

// A full A4 page render scaled uniformly into a fixed-width card — crisp & identical for every
// template. `width` controls the thumbnail size.
export const TemplateThumb = ({ templateId, data, width = 300 }) => {
  const scale = width / PAGE_W;
  const height = Math.round(width * A4);
  return (
    <div className="relative overflow-hidden bg-white" style={{ width, height }}>
      <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.04]">
        <div style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
          {renderTemplate(templateId, data)}
        </div>
      </div>
    </div>
  );
};
