import { formatDateRange, formatMonthYear, linkHref, displayUrl } from '../utils/format';

const PremiumTemplate3 = ({ data }) => {
  // Premium customization (optional): accent color + font. Defaults preserve the original look.
  const c = data.customization || {};
  const p = data.personalInfo || {};
  const rootStyle = c.fontFamily ? { fontFamily: c.fontFamily } : undefined;
  const accentText = c.accentColor ? { color: c.accentColor } : undefined;
  const accentSurface = c.accentColor ? { background: c.accentColor } : undefined;

  return (
    <div className="bg-white p-12 font-sans" style={rootStyle}>
      {/* Creative Header */}
      <div className="relative mb-12">
        <div className="absolute top-0 left-0 w-40 h-40 bg-[#fc6203]/20 rounded-full -z-10 opacity-60"></div>
        <div className="absolute top-10 right-20 w-32 h-32 bg-[#73462a]/20 rounded-full -z-10 opacity-50"></div>

        <div className="relative z-10 pt-8">
          {p.photo && (
            <img src={p.photo} alt="" className="w-24 h-24 rounded-2xl object-cover mb-4 shadow-lg" />
          )}
          <h1 className="text-6xl font-black text-gray-900 mb-3 leading-tight">
            {p.fullName || 'Your Name'}
          </h1>
          <div className="h-1 w-32 bg-gradient-to-r from-[#73462a] to-[#fc6203] mb-4" style={accentSurface}></div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-gray-600">
            {p.email && <a href={linkHref(p.email, 'email')} className="text-gray-600 hover:underline">✉ {p.email}</a>}
            {p.phone && <a href={linkHref(p.phone, 'phone')} className="text-gray-600 hover:underline">☎ {p.phone}</a>}
            {p.location && <span>📍 {p.location}</span>}
            {p.website && (
              <span>
                <span className="text-2xl font-black text-[#fc6203]">WEBSITE: </span>
                <a href={linkHref(p.website)} target="_blank" rel="noopener noreferrer" className="text-[#73462a] hover:underline">{displayUrl(p.website)}</a>
              </span>
            )}
            {p.linkedin && <a href={linkHref(p.linkedin)} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:underline">🔗 {displayUrl(p.linkedin)}</a>}
            {p.github && <a href={linkHref(p.github)} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:underline">💻 {displayUrl(p.github)}</a>}
          </div>
        </div>
      </div>

      {/* About */}
      {p.summary && (
        <div className="mb-10 bg-gradient-to-r from-[#fff5ee] to-[#f6e6da] border border-[#73462a]/15 p-8 rounded-3xl">
          <h2 className="text-2xl font-black text-[#fc6203] mb-4" style={accentText}>ABOUT ME</h2>
          <p className="text-gray-700 text-lg leading-relaxed">{p.summary}</p>
        </div>
      )}

      {/* Experience & Skills Grid */}
      <div className="grid grid-cols-3 gap-8 mb-10">
        {/* Experience */}
        <div className="col-span-2">
          {data.experience && data.experience.length > 0 && (
            <div>
              <h2 className="text-2xl font-black text-[#fc6203] mb-6" style={accentText}>EXPERIENCE</h2>
              {data.experience.map((exp, index) => (
                <div key={index} className="mb-6 relative pl-6 border-l-4 border-[#fc6203]/55">
                  <div className="absolute -left-2 top-2 w-3 h-3 bg-[#fc6203] rounded-full"></div>
                  <h3 className="text-xl font-black text-gray-900">{exp.position}</h3>
                  <p className="text-[#73462a] font-bold mb-1">
                    {exp.company}{exp.location ? ` • ${exp.location}` : ''}
                  </p>
                  <p className="text-sm text-gray-500 mb-2">
                    {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                  </p>
                  {exp.description && (
                    <p className="text-gray-600 leading-relaxed">{exp.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Skills Sidebar */}
        <div>
          {data.skills && data.skills.length > 0 && (
            <div>
              <h2 className="text-2xl font-black text-[#fc6203] mb-6" style={accentText}>SKILLS</h2>
              <div className="space-y-4">
                {data.skills.map((skill, index) => (
                  <div key={index} className="bg-gradient-to-br from-[#fc6203]/12 to-[#73462a]/12 border border-[#73462a]/20 p-4 rounded-2xl">
                    {skill.category && <p className="font-bold text-[#73462a]">{skill.category}</p>}
                    {(skill.items || []).filter(Boolean).length > 0 && (
                      <p className="text-sm text-gray-700 mt-1">
                        {(skill.items || []).filter(Boolean).join(', ')}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Projects Portfolio */}
      {data.projects && data.projects.length > 0 && (
        <div className="mb-10">
          <h2 className="text-2xl font-black text-[#fc6203] mb-6" style={accentText}>PORTFOLIO</h2>
          <div className="grid grid-cols-2 gap-6">
            {data.projects.map((project, index) => (
              <div key={index} className="bg-gradient-to-br from-[#fff5ee] to-[#f6e6da] p-6 rounded-3xl border-2 border-[#73462a]/20">
                <div className="flex justify-between items-start gap-3">
                  <h3 className="text-xl font-black text-gray-900 mb-2">{project.name}</h3>
                  {formatDateRange(project.startDate, project.endDate) && (
                    <span className="text-xs text-gray-500 whitespace-nowrap">{formatDateRange(project.startDate, project.endDate)}</span>
                  )}
                </div>
                <p className="text-gray-600 mb-3">{project.description}</p>
                {project.technologies && project.technologies.filter(Boolean).length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-2xl font-black text-[#fc6203]">TECHNOLOGIES:</span>
                    {project.technologies.filter(Boolean).map((tech, i) => (
                      <span key={i} className="px-3 py-1 bg-white text-[#73462a] border border-[#fc6203]/25 rounded-full text-xs font-bold">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
                {project.link && (
                  <div className="inline-block mt-3">
                    <span className="text-2xl font-black text-[#fc6203]">WEBSITE: </span>
                    <a href={linkHref(project.link)} target="_blank" rel="noopener noreferrer" className="text-[#73462a] text-sm font-bold hover:underline">{displayUrl(project.link)}</a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <div className="mb-10">
          <h2 className="text-2xl font-black text-[#fc6203] mb-6" style={accentText}>EDUCATION</h2>
          {data.education.map((edu, index) => (
            <div key={index} className="mb-4 bg-gradient-to-r from-[#fff5ee] to-[#f6e6da] border border-[#73462a]/15 p-6 rounded-2xl">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="text-xl font-black text-gray-900">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</h3>
                  <p className="text-[#73462a] font-bold">{edu.institution}{edu.location ? ` • ${edu.location}` : ''}</p>
                  {edu.gpa && <p className="text-gray-500 text-sm">GPA: {edu.gpa}</p>}
                </div>
                <span className="text-gray-600 whitespace-nowrap">{formatDateRange(edu.startDate, edu.endDate)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certifications */}
      {data.certifications && data.certifications.length > 0 && (
        <div className="mb-10">
          <h2 className="text-2xl font-black text-[#fc6203] mb-6" style={accentText}>CERTIFICATIONS</h2>
          <div className="grid grid-cols-2 gap-4">
            {data.certifications.map((cert, index) => (
              <div key={index} className="bg-gradient-to-br from-[#fff5ee] to-[#f6e6da] p-5 rounded-2xl border-2 border-[#73462a]/20">
                <p className="font-black text-gray-900">{cert.name}</p>
                {(cert.issuer || cert.date) && (
                  <p className="text-gray-600 text-sm">{[cert.issuer, formatMonthYear(cert.date)].filter(Boolean).join(', ')}</p>
                )}
                {cert.credentialId && <p className="text-gray-400 text-xs">ID: {cert.credentialId}</p>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Languages */}
      {data.languages && data.languages.length > 0 && (
        <div>
          <h2 className="text-2xl font-black text-[#fc6203] mb-6" style={accentText}>LANGUAGES</h2>
          <div className="flex flex-wrap gap-3">
            {data.languages.map((lang, index) => (
              <span key={index} className="px-4 py-2 bg-gradient-to-br from-[#fc6203]/15 to-[#73462a]/15 border border-[#73462a]/25 text-[#73462a] rounded-full font-bold">
                {lang.language}{lang.proficiency ? ` — ${lang.proficiency}` : ''}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PremiumTemplate3;
