import { formatDateRange, formatMonthYear, linkHref, displayUrl } from '../utils/format';

const PremiumTemplate2 = ({ data }) => {
  // Premium customization (optional): accent color + font. Defaults preserve the original look.
  const c = data.customization || {};
  const p = data.personalInfo || {};
  const rootStyle = c.fontFamily ? { fontFamily: c.fontFamily } : undefined;
  const accentText = c.accentColor ? { color: c.accentColor } : undefined;
  const accentBorder = c.accentColor ? { borderColor: c.accentColor } : undefined;

  return (
    <div className="bg-gray-900 text-white p-12 font-mono" style={rootStyle}>
      {/* Header */}
      <div className="border-l-4 border-green-500 pl-6 mb-8 flex items-center gap-5" style={accentBorder}>
        {p.photo && (
          <img src={p.photo} alt="" className="w-20 h-20 rounded object-cover ring-2 ring-green-500/40 shrink-0" />
        )}
        <div>
        <h1 className="text-5xl font-bold mb-2 text-green-400" style={accentText}>
          {p.fullName || 'Your Name'}
        </h1>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-400">
          {p.email && <a href={linkHref(p.email, 'email')} className="text-gray-400 hover:text-green-400">&gt; {p.email}</a>}
          {p.phone && <a href={linkHref(p.phone, 'phone')} className="text-gray-400 hover:text-green-400">| {p.phone}</a>}
          {p.location && <span>| {p.location}</span>}
          {p.website && (
            <span>| <span className="text-lg font-bold text-cyan-400">WEBSITE: </span><a href={linkHref(p.website)} target="_blank" rel="noopener noreferrer" className="text-black hover:underline">{displayUrl(p.website)}</a></span>
          )}
          {p.linkedin && <a href={linkHref(p.linkedin)} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-green-400">| {displayUrl(p.linkedin)}</a>}
          {p.github && <a href={linkHref(p.github)} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-green-400">| {displayUrl(p.github)}</a>}
        </div>
        </div>
      </div>

      {/* Summary */}
      {p.summary && (
        <div className="mb-8 bg-gray-800 p-6 rounded-lg border-l-4 border-cyan-500">
          <h2 className="text-lg font-bold text-cyan-400 mb-3" style={accentText}>
            $ cat about.txt
          </h2>
          <p className="text-gray-300 leading-relaxed font-sans">{p.summary}</p>
        </div>
      )}

      {/* Skills */}
      {data.skills && data.skills.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-cyan-400 mb-4 flex items-center gap-2" style={accentText}>
            $ ls skills/
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {data.skills.map((skill, index) => (
              <div key={index} className="bg-gray-800 p-3 rounded border-l-2 border-green-500">
                <span className="text-green-400">&gt;_</span>{' '}
                {skill.category && <span className="text-yellow-400">{skill.category}: </span>}
                <span className="font-sans">{(skill.items || []).filter(Boolean).join(', ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Experience */}
      {data.experience && data.experience.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-cyan-400 mb-4" style={accentText}>
            $ cat experience.log
          </h2>
          {data.experience.map((exp, index) => (
            <div key={index} className="mb-6 bg-gray-800 p-6 rounded-lg border-l-4 border-yellow-500">
              <div className="flex justify-between items-start mb-2 gap-4">
                <div>
                  <h3 className="text-lg font-bold text-yellow-400">{exp.position}</h3>
                  <p className="text-green-400">{exp.company}{exp.location ? ` @ ${exp.location}` : ''}</p>
                </div>
                <span className="text-gray-400 text-sm whitespace-nowrap">
                  [{formatDateRange(exp.startDate, exp.endDate, exp.current)}]
                </span>
              </div>
              {exp.description && (
                <p className="text-gray-300 mt-3 font-sans">{exp.description}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Projects */}
      {data.projects && data.projects.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-cyan-400 mb-4" style={accentText}>
            $ git log --projects
          </h2>
          {data.projects.map((project, index) => (
            <div key={index} className="mb-4 bg-gray-800 p-6 rounded-lg border-l-4 border-purple-500">
              <div className="flex justify-between items-start gap-4">
                <h3 className="text-lg font-bold text-purple-400">{project.name}</h3>
                {formatDateRange(project.startDate, project.endDate) && (
                  <span className="text-gray-400 text-sm whitespace-nowrap">[{formatDateRange(project.startDate, project.endDate)}]</span>
                )}
              </div>
              <p className="text-gray-300 mt-2 font-sans">{project.description}</p>
              {project.technologies && project.technologies.filter(Boolean).length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className="text-lg font-bold text-cyan-400">TECHNOLOGIES:</span>
                  {project.technologies.filter(Boolean).map((tech, i) => (
                    <span key={i} className="px-3 py-1 bg-gray-700 text-green-400 rounded text-sm">
                      {tech}
                    </span>
                  ))}
                </div>
              )}
              {project.link && (
                <p className="mt-2 text-sm">
                  <span className="text-lg font-bold text-cyan-400">WEBSITE: </span>
                  <a href={linkHref(project.link)} target="_blank" rel="noopener noreferrer" className="text-black hover:underline">{displayUrl(project.link)}</a>
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-cyan-400 mb-4" style={accentText}>
            $ cat education.md
          </h2>
          {data.education.map((edu, index) => (
            <div key={index} className="mb-3 bg-gray-800 p-4 rounded border-l-2 border-blue-500">
              <h3 className="font-bold text-blue-400">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</h3>
              <p className="text-gray-300">
                {edu.institution}
                {edu.location ? ` • ${edu.location}` : ''}
                {formatDateRange(edu.startDate, edu.endDate) ? ` • ${formatDateRange(edu.startDate, edu.endDate)}` : ''}
              </p>
              {edu.gpa && <p className="text-gray-400 text-sm">GPA: {edu.gpa}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Certifications */}
      {data.certifications && data.certifications.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-cyan-400 mb-4" style={accentText}>
            $ cat certifications.md
          </h2>
          {data.certifications.map((cert, index) => (
            <div key={index} className="mb-3 bg-gray-800 p-4 rounded border-l-2 border-green-500 font-sans">
              <span className="font-bold text-green-400">{cert.name}</span>
              {(cert.issuer || cert.date) && (
                <span className="text-gray-300"> — {[cert.issuer, formatMonthYear(cert.date)].filter(Boolean).join(', ')}</span>
              )}
              {cert.credentialId && <span className="text-gray-500 text-sm"> (ID: {cert.credentialId})</span>}
            </div>
          ))}
        </div>
      )}

      {/* Languages */}
      {data.languages && data.languages.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-cyan-400 mb-4" style={accentText}>
            $ locale -a
          </h2>
          <div className="flex flex-wrap gap-2">
            {data.languages.map((lang, index) => (
              <span key={index} className="px-3 py-1 bg-gray-800 text-green-400 rounded text-sm font-sans">
                {lang.language}{lang.proficiency ? ` — ${lang.proficiency}` : ''}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 pt-6 border-t border-gray-700 text-center text-gray-500 text-sm">
        <p>$ exit 0 # Resume generated successfully</p>
      </div>
    </div>
  );
};

export default PremiumTemplate2;
