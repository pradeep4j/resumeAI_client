import { formatDateRange, formatMonthYear, linkHref, displayUrl } from '../utils/format';

const PremiumTemplate4 = ({ data }) => {
  // Premium customization (optional): accent color + font. Defaults preserve the original look.
  const c = data.customization || {};
  const p = data.personalInfo || {};
  const rootStyle = c.fontFamily ? { fontFamily: c.fontFamily } : undefined;
  const accentText = c.accentColor ? { color: c.accentColor } : undefined;
  const accentBorder = c.accentColor ? { borderColor: c.accentColor } : undefined;
  const sectionH = 'text-base font-bold text-[#73462a] mb-4 uppercase tracking-wide';

  return (
    <div className="bg-white p-12 font-serif" style={rootStyle}>
      {/* Academic Header */}
      <div className="text-center border-b-4 border-double border-[#73462a] pb-8 mb-8" style={accentBorder}>
        {p.photo && (
          <img src={p.photo} alt="" className="w-28 h-28 rounded-full object-cover mx-auto mb-4 ring-2 ring-[#fc6203]/30" />
        )}
        <h1 className="text-5xl font-bold text-[#73462a] mb-4" style={accentText}>
          {p.fullName || 'Your Name'}
        </h1>
        <div className="flex justify-center flex-wrap gap-x-4 gap-y-1 text-sm text-gray-700">
          {p.email && <a href={linkHref(p.email, 'email')} className="text-gray-700 hover:underline">{p.email}</a>}
          {p.phone && <a href={linkHref(p.phone, 'phone')} className="text-gray-700 hover:underline">{p.phone}</a>}
          {p.location && <span>{p.location}</span>}
          {p.website && (
            <span>
              <span className="text-base font-bold text-[#73462a]">WEBSITE: </span>
              <a href={linkHref(p.website)} target="_blank" rel="noopener noreferrer" className="text-gray-900 hover:underline">{displayUrl(p.website)}</a>
            </span>
          )}
          {p.linkedin && <a href={linkHref(p.linkedin)} target="_blank" rel="noopener noreferrer" className="text-gray-700 hover:underline">{displayUrl(p.linkedin)}</a>}
          {p.github && <a href={linkHref(p.github)} target="_blank" rel="noopener noreferrer" className="text-gray-700 hover:underline">{displayUrl(p.github)}</a>}
        </div>
      </div>

      {/* Research Interests / Summary */}
      {p.summary && (
        <div className="mb-8">
          <h2 className={sectionH} style={accentText}>Research Interests</h2>
          <p className="text-gray-700 leading-relaxed text-justify">{p.summary}</p>
        </div>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <div className="mb-8">
          <h2 className={sectionH} style={accentText}>Education</h2>
          {data.education.map((edu, index) => (
            <div key={index} className="mb-4 pl-6 border-l-4 border-[#fc6203]/45">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {edu.degree}{edu.field ? ` in ${edu.field}` : ''}
                  </h3>
                  <p className="text-[#fc6203] italic">{edu.institution}{edu.location ? `, ${edu.location}` : ''}</p>
                  {edu.gpa && <p className="text-gray-600">GPA: {edu.gpa}</p>}
                </div>
                <span className="text-gray-600 whitespace-nowrap">{formatDateRange(edu.startDate, edu.endDate)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Academic Experience */}
      {data.experience && data.experience.length > 0 && (
        <div className="mb-8">
          <h2 className={sectionH} style={accentText}>Academic Experience</h2>
          {data.experience.map((exp, index) => (
            <div key={index} className="mb-5 pl-6 border-l-4 border-[#fc6203]/45">
              <div className="mb-2">
                <h3 className="text-lg font-bold text-gray-900">{exp.position}</h3>
                <p className="text-[#fc6203] italic">{exp.company}{exp.location ? `, ${exp.location}` : ''}</p>
                <p className="text-sm text-gray-600">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </p>
              </div>
              {exp.description && (
                <p className="text-gray-700 leading-relaxed text-justify">{exp.description}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Publications / Projects */}
      {data.projects && data.projects.length > 0 && (
        <div className="mb-8">
          <h2 className={sectionH} style={accentText}>Publications &amp; Research</h2>
          {data.projects.map((project, index) => (
            <div key={index} className="mb-4 pl-6 border-l-4 border-[#fc6203]/45">
              <p className="text-gray-700">
                <span className="font-bold">{project.name}.</span>{' '}
                {project.description}
                {formatDateRange(project.startDate, project.endDate) ? ` (${formatDateRange(project.startDate, project.endDate)})` : ''}
                {project.link && (
                  <span>
                    {' '}
                    <span className="text-base font-bold not-italic text-[#73462a]">WEBSITE: </span>
                    <a href={linkHref(project.link)} target="_blank" rel="noopener noreferrer" className="text-gray-900 not-italic hover:underline">{displayUrl(project.link)}</a>
                  </span>
                )}
              </p>
              {project.technologies && project.technologies.filter(Boolean).length > 0 && (
                <p className="text-sm text-gray-600 italic"><span className="text-base font-bold not-italic text-[#73462a]">TECHNOLOGIES: </span>{project.technologies.filter(Boolean).join(', ')}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Certifications / Awards */}
      {data.certifications && data.certifications.length > 0 && (
        <div className="mb-8">
          <h2 className={sectionH} style={accentText}>Certifications &amp; Awards</h2>
          {data.certifications.map((cert, index) => (
            <div key={index} className="mb-3 pl-6 border-l-4 border-[#fc6203]/45">
              <p className="text-gray-700">
                <span className="font-bold">{cert.name}</span>
                {(cert.issuer || cert.date) && ` — ${[cert.issuer, formatMonthYear(cert.date)].filter(Boolean).join(', ')}`}
              </p>
              {cert.credentialId && (
                <p className="text-sm text-gray-600">Credential ID: {cert.credentialId}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Skills / Expertise */}
      {data.skills && data.skills.length > 0 && (
        <div className="mb-8">
          <h2 className={sectionH} style={accentText}>Areas of Expertise</h2>
          <div className="pl-6 border-l-4 border-[#fc6203]/45 space-y-1">
            {data.skills.map((skill, index) => (
              <div key={index} className="text-gray-700">
                {skill.category && <span className="font-semibold">{skill.category}: </span>}
                {(skill.items || []).filter(Boolean).join(', ')}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Languages */}
      {data.languages && data.languages.length > 0 && (
        <div>
          <h2 className={sectionH} style={accentText}>Languages</h2>
          <div className="pl-6 border-l-4 border-[#fc6203]/45">
            {data.languages.map((lang, index) => (
              <p key={index} className="text-gray-700 mb-1">
                <span className="font-semibold">{lang.language}</span>{lang.proficiency ? ` - ${lang.proficiency}` : ''}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PremiumTemplate4;
