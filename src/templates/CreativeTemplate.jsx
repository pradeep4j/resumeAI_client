import { formatDateRange, formatMonthYear, linkHref, displayUrl } from '../utils/format';

const CreativeTemplate = ({ data }) => {
  const p = data.personalInfo || {};
  return (
    <div className="bg-gradient-to-br from-[#fff7f2] to-[#f8ebe2] p-12 font-sans">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#73462a] via-[#a84a18] to-[#fc6203] text-white p-8 rounded-3xl mb-6 shadow-xl flex items-center gap-6">
        {p.photo && (
          <img src={p.photo} alt="" className="w-24 h-24 rounded-full object-cover ring-4 ring-white/40 shrink-0" />
        )}
        <div>
          <h1 className="text-5xl font-bold mb-3">
            {p.fullName || 'Your Name'}
          </h1>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {p.email && <a href={linkHref(p.email, 'email')} className="text-white hover:underline">✉ {p.email}</a>}
            {p.phone && <a href={linkHref(p.phone, 'phone')} className="text-white hover:underline">📱 {p.phone}</a>}
            {p.location && <span>📍 {p.location}</span>}
            {p.website && (
              <span>
                <span className="text-xl font-bold text-white">WEBSITE: </span>
                <a href={linkHref(p.website)} target="_blank" rel="noopener noreferrer" className="text-orange-100 hover:underline">{displayUrl(p.website)}</a>
              </span>
            )}
            {p.linkedin && <a href={linkHref(p.linkedin)} target="_blank" rel="noopener noreferrer" className="text-white hover:underline">🔗 {displayUrl(p.linkedin)}</a>}
            {p.github && <a href={linkHref(p.github)} target="_blank" rel="noopener noreferrer" className="text-white hover:underline">💻 {displayUrl(p.github)}</a>}
          </div>
        </div>
      </div>

      {/* Summary */}
      {p.summary && (
        <div className="mb-6 bg-white p-6 rounded-2xl shadow-lg border border-[#fc6203]/10">
          <h2 className="text-xl font-bold text-[#fc6203] mb-3 flex items-center gap-2">
            <span className="text-2xl">✨</span> About Me
          </h2>
          <p className="text-gray-700 leading-relaxed">{p.summary}</p>
        </div>
      )}

      {/* Experience */}
      {data.experience && data.experience.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#fc6203] mb-4 flex items-center gap-2">
            <span className="text-2xl">💼</span> Experience
          </h2>
          {data.experience.map((exp, index) => (
            <div key={index} className="mb-4 bg-white p-6 rounded-2xl shadow-lg border border-[#73462a]/10">
              <div className="flex justify-between items-start mb-2 gap-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{exp.position}</h3>
                  <p className="text-[#73462a] font-semibold">
                    {exp.company}{exp.location ? ` • ${exp.location}` : ''}
                  </p>
                </div>
                <span className="px-4 py-1 bg-gradient-to-r from-[#fc6203]/15 to-[#73462a]/15 text-[#73462a] rounded-full text-sm font-medium whitespace-nowrap">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </span>
              </div>
              {exp.description && (
                <p className="text-gray-600 mt-3">{exp.description}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {data.skills && data.skills.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#fc6203] mb-4 flex items-center gap-2">
            <span className="text-2xl">🎯</span> Skills
          </h2>
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-[#73462a]/10 space-y-3">
            {data.skills.map((skill, index) => (
              <div key={index}>
                {skill.category && (
                  <p className="font-bold text-[#73462a] mb-2">{skill.category}</p>
                )}
                <div className="flex flex-wrap gap-3">
                  {(skill.items || []).filter(Boolean).map((item, i) => (
                    <span
                      key={i}
                      className="px-4 py-2 bg-gradient-to-r from-[#73462a] to-[#fc6203] text-white rounded-full font-medium shadow-lg"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#fc6203] mb-4 flex items-center gap-2">
            <span className="text-2xl">🎓</span> Education
          </h2>
          {data.education.map((edu, index) => (
            <div key={index} className="mb-3 bg-white p-6 rounded-2xl shadow-lg border border-[#73462a]/10">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</h3>
                  <p className="text-[#73462a] font-medium">{edu.institution}{edu.location ? ` • ${edu.location}` : ''}</p>
                  {edu.gpa && <p className="text-gray-500 text-sm">GPA: {edu.gpa}</p>}
                </div>
                <span className="text-sm text-gray-600 whitespace-nowrap">{formatDateRange(edu.startDate, edu.endDate)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Projects */}
      {data.projects && data.projects.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#fc6203] mb-4 flex items-center gap-2">
            <span className="text-2xl">🚀</span> Projects
          </h2>
          {data.projects.map((project, index) => (
            <div key={index} className="mb-3 bg-white p-6 rounded-2xl shadow-lg border border-[#73462a]/10">
              <div className="flex justify-between items-start gap-4">
                <h3 className="text-lg font-bold text-gray-900">{project.name}</h3>
                {formatDateRange(project.startDate, project.endDate) && (
                  <span className="text-sm text-gray-500 whitespace-nowrap">{formatDateRange(project.startDate, project.endDate)}</span>
                )}
              </div>
              {project.description && <p className="text-gray-600 mt-2">{project.description}</p>}
              {project.technologies && project.technologies.filter(Boolean).length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <span className="text-xl font-bold text-[#fc6203]">TECHNOLOGIES:</span>
                  {project.technologies.filter(Boolean).map((tech, i) => (
                    <span key={i} className="px-3 py-1 bg-[#fc6203]/10 text-[#73462a] rounded-full text-sm font-medium">
                      {tech}
                    </span>
                  ))}
                </div>
              )}
              {project.link && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xl font-bold text-[#fc6203]">WEBSITE:</span>
                  <a href={linkHref(project.link)} target="_blank" rel="noopener noreferrer" className="text-[#73462a] text-sm font-medium hover:underline">{displayUrl(project.link)}</a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Certifications */}
      {data.certifications && data.certifications.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#fc6203] mb-4 flex items-center gap-2">
            <span className="text-3xl">🏆</span> Certifications
          </h2>
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-[#73462a]/10 space-y-2">
            {data.certifications.map((cert, index) => (
              <div key={index}>
                <span className="font-bold text-gray-900">{cert.name}</span>
                {(cert.issuer || cert.date) && (
                  <span className="text-gray-600"> — {[cert.issuer, formatMonthYear(cert.date)].filter(Boolean).join(', ')}</span>
                )}
                {cert.credentialId && <span className="text-gray-400 text-sm"> (ID: {cert.credentialId})</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Languages */}
      {data.languages && data.languages.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#fc6203] mb-4 flex items-center gap-2">
            <span className="text-3xl">🌍</span> Languages
          </h2>
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-[#73462a]/10 flex flex-wrap gap-3">
            {data.languages.map((lang, index) => (
              <span key={index} className="px-4 py-2 bg-gradient-to-r from-[#fc6203]/12 to-[#73462a]/12 text-[#73462a] rounded-full font-medium">
                {lang.language}{lang.proficiency ? ` — ${lang.proficiency}` : ''}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CreativeTemplate;
