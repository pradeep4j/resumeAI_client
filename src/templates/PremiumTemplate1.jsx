import { formatDateRange, formatMonthYear, linkHref, displayUrl } from '../utils/format';

const PremiumTemplate1 = ({ data }) => {
  // Premium customization (optional): accent color + font. Defaults preserve the original look.
  const c = data.customization || {};
  const p = data.personalInfo || {};
  const rootStyle = c.fontFamily ? { fontFamily: c.fontFamily } : undefined;
  const accentHeading = c.accentColor ? { color: c.accentColor, borderColor: c.accentColor } : undefined;
  const accentSurface = c.accentColor ? { background: c.accentColor } : undefined;

  return (
    <div className="bg-white flex min-h-full" style={rootStyle}>
      {/* Sidebar */}
      <div className="w-1/3 bg-gradient-to-b from-[#73462a] via-[#4a2b19] to-[#26160c] text-white p-8" style={accentSurface}>
        <div className="mb-8">
          <div className="w-32 h-32 bg-gradient-to-br from-[#fc6203]/35 to-white/15 ring-2 ring-[#fc6203]/45 rounded-full mx-auto mb-4 flex items-center justify-center text-6xl font-bold overflow-hidden">
            {p.photo
              ? <img src={p.photo} alt="" className="w-full h-full object-cover" />
              : (p.fullName?.[0] || 'Y')}
          </div>
          <h1 className="text-3xl font-bold text-center">
            {p.fullName || 'Your Name'}
          </h1>
        </div>

        {/* Contact */}
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4 border-b-2 border-white/30 pb-2">CONTACT</h2>
          <div className="space-y-2 text-sm break-words">
            {p.email && <p>📧 <a href={linkHref(p.email, 'email')} className="text-white hover:underline">{p.email}</a></p>}
            {p.phone && <p>📱 <a href={linkHref(p.phone, 'phone')} className="text-white hover:underline">{p.phone}</a></p>}
            {p.location && <p>📍 {p.location}</p>}
            {p.website && (
              <p>
                <span className="text-xl font-bold text-white">WEBSITE: </span>
                <a href={linkHref(p.website)} target="_blank" rel="noopener noreferrer" className="text-orange-200 hover:underline">{displayUrl(p.website)}</a>
              </p>
            )}
            {p.linkedin && <p>🔗 <a href={linkHref(p.linkedin)} target="_blank" rel="noopener noreferrer" className="text-white hover:underline">{displayUrl(p.linkedin)}</a></p>}
            {p.github && <p>💻 <a href={linkHref(p.github)} target="_blank" rel="noopener noreferrer" className="text-white hover:underline">{displayUrl(p.github)}</a></p>}
          </div>
        </div>

        {/* Skills */}
        {data.skills && data.skills.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold mb-4 border-b-2 border-white/30 pb-2">EXPERTISE</h2>
            <div className="space-y-3">
              {data.skills.map((skill, index) => (
                <div key={index}>
                  {skill.category && <p className="font-semibold mb-1">{skill.category}</p>}
                  {(skill.items || []).filter(Boolean).length > 0 && (
                    <p className="text-sm text-white/80 mb-1">
                      {(skill.items || []).filter(Boolean).join(', ')}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Languages */}
        {data.languages && data.languages.length > 0 && (
          <div>
            <h2 className="text-xl font-bold mb-4 border-b-2 border-white/30 pb-2">LANGUAGES</h2>
            {data.languages.map((lang, index) => (
              <p key={index} className="mb-2">
                {lang.language}{lang.proficiency ? <span className="text-sm"> - {lang.proficiency}</span> : ''}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="w-2/3 p-12">
        {/* Professional Summary */}
        {p.summary && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-[#73462a] mb-4 border-b-2 border-[#fc6203] pb-2" style={accentHeading}>
              EXECUTIVE SUMMARY
            </h2>
            <p className="text-gray-700 leading-relaxed">{p.summary}</p>
          </div>
        )}

        {/* Experience */}
        {data.experience && data.experience.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-[#73462a] mb-4 border-b-2 border-[#fc6203] pb-2" style={accentHeading}>
              PROFESSIONAL EXPERIENCE
            </h2>
            {data.experience.map((exp, index) => (
              <div key={index} className="mb-6">
                <div className="flex justify-between items-start mb-2 gap-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{exp.position}</h3>
                    <p className="text-[#fc6203] font-semibold">
                      {exp.company}{exp.location ? ` • ${exp.location}` : ''}
                    </p>
                  </div>
                  <span className="text-gray-600 font-medium whitespace-nowrap ml-4">
                    {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                  </span>
                </div>
                {exp.description && (
                  <p className="text-gray-600 leading-relaxed">{exp.description}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Projects */}
        {data.projects && data.projects.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-[#73462a] mb-4 border-b-2 border-[#fc6203] pb-2" style={accentHeading}>
              PROJECTS
            </h2>
            {data.projects.map((project, index) => (
              <div key={index} className="mb-4">
                <div className="flex justify-between items-start gap-4">
                  <h3 className="text-lg font-bold text-gray-900">{project.name}</h3>
                  {formatDateRange(project.startDate, project.endDate) && (
                    <span className="text-gray-600 text-sm whitespace-nowrap">{formatDateRange(project.startDate, project.endDate)}</span>
                  )}
                </div>
                {project.description && <p className="text-gray-600">{project.description}</p>}
                {project.technologies && project.technologies.filter(Boolean).length > 0 && (
                  <p className="text-[#73462a] text-sm"><span className="text-xl font-bold text-[#fc6203]">TECHNOLOGIES: </span>{project.technologies.filter(Boolean).join(', ')}</p>
                )}
                {project.link && (
                  <p className="text-[#73462a] text-sm">
                    <span className="text-xl font-bold text-[#fc6203]">WEBSITE: </span>
                    <a href={linkHref(project.link)} target="_blank" rel="noopener noreferrer" className="text-[#73462a] hover:underline">{displayUrl(project.link)}</a>
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {data.education && data.education.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-[#73462a] mb-4 border-b-2 border-[#fc6203] pb-2" style={accentHeading}>
              EDUCATION
            </h2>
            {data.education.map((edu, index) => (
              <div key={index} className="mb-4">
                <h3 className="text-lg font-bold text-gray-900">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</h3>
                <p className="text-[#fc6203] font-medium">
                  {edu.institution}{edu.location ? ` • ${edu.location}` : ''}
                  {formatDateRange(edu.startDate, edu.endDate) ? ` • ${formatDateRange(edu.startDate, edu.endDate)}` : ''}
                </p>
                {edu.gpa && <p className="text-gray-600">GPA: {edu.gpa}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Certifications */}
        {data.certifications && data.certifications.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-[#73462a] mb-4 border-b-2 border-[#fc6203] pb-2" style={accentHeading}>
              CERTIFICATIONS
            </h2>
            {data.certifications.map((cert, index) => (
              <div key={index} className="mb-2">
                <span className="font-bold text-gray-900">{cert.name}</span>
                {(cert.issuer || cert.date) && (
                  <span className="text-gray-600"> — {[cert.issuer, formatMonthYear(cert.date)].filter(Boolean).join(', ')}</span>
                )}
                {cert.credentialId && <span className="text-gray-500 text-sm"> (ID: {cert.credentialId})</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PremiumTemplate1;
