import { formatDateRange, formatMonthYear, linkHref, displayUrl } from '../utils/format';

const ModernTemplate = ({ data }) => {
  const p = data.personalInfo || {};
  return (
    <div className="bg-white p-12 font-sans">
      {/* Header */}
      <div className="border-b-4 border-[#fc6203] pb-6 mb-6 flex items-center gap-6">
        {p.photo && (
          <img src={p.photo} alt="" className="w-24 h-24 rounded-full object-cover shrink-0 ring-2 ring-[#fc6203]/30" />
        )}
        <div>
          <h1 className="text-4xl font-bold text-[#2b1a10] mb-2">
            {p.fullName || 'Your Name'}
          </h1>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
            {p.email && <a href={linkHref(p.email, 'email')} className="text-gray-600 hover:underline">{p.email}</a>}
            {p.phone && <a href={linkHref(p.phone, 'phone')} className="text-gray-600 hover:underline">{p.phone}</a>}
            {p.location && <span>{p.location}</span>}
            {p.website && (
              <span>
                <span className="text-lg font-bold text-[#fc6203]">WEBSITE: </span>
                <a href={linkHref(p.website)} target="_blank" rel="noopener noreferrer" className="text-[#73462a] hover:underline">{displayUrl(p.website)}</a>
              </span>
            )}
            {p.linkedin && <a href={linkHref(p.linkedin)} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:underline">{displayUrl(p.linkedin)}</a>}
            {p.github && <a href={linkHref(p.github)} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:underline">{displayUrl(p.github)}</a>}
          </div>
        </div>
      </div>

      {/* Summary */}
      {p.summary && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#fc6203] mb-3">PROFESSIONAL SUMMARY</h2>
          <p className="text-gray-700 leading-relaxed">{p.summary}</p>
        </div>
      )}

      {/* Experience */}
      {data.experience && data.experience.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#fc6203] mb-3">EXPERIENCE</h2>
          {data.experience.map((exp, index) => (
            <div key={index} className="mb-4">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="font-bold text-gray-900">{exp.position}</h3>
                  <p className="text-gray-700">
                    {exp.company}{exp.location ? ` • ${exp.location}` : ''}
                  </p>
                </div>
                <span className="text-sm text-gray-600 whitespace-nowrap">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </span>
              </div>
              {exp.description && (
                <p className="text-gray-600 mt-2 text-sm">{exp.description}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#fc6203] mb-3">EDUCATION</h2>
          {data.education.map((edu, index) => (
            <div key={index} className="mb-3">
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h3 className="font-bold text-gray-900">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</h3>
                  <p className="text-gray-700">
                    {edu.institution}{edu.location ? ` • ${edu.location}` : ''}
                  </p>
                  {edu.gpa && <p className="text-gray-600 text-sm">GPA: {edu.gpa}</p>}
                </div>
                <span className="text-sm text-gray-600 whitespace-nowrap">
                  {formatDateRange(edu.startDate, edu.endDate)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {data.skills && data.skills.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#fc6203] mb-3">SKILLS</h2>
          <div className="space-y-2">
            {data.skills.map((skill, index) => (
              <div key={index} className="flex flex-wrap items-center gap-2">
                {skill.category && (
                  <span className="font-semibold text-gray-900 text-sm">{skill.category}:</span>
                )}
                {(skill.items || []).filter(Boolean).map((item, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-gradient-to-r from-[#fc6203]/12 to-[#73462a]/12 text-[#73462a] border border-[#fc6203]/25 rounded-full text-sm font-medium"
                  >
                    {item}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {data.projects && data.projects.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#fc6203] mb-3">PROJECTS</h2>
          {data.projects.map((project, index) => (
            <div key={index} className="mb-3">
              <div className="flex justify-between items-start gap-4">
                <h3 className="font-bold text-gray-900">{project.name}</h3>
                {formatDateRange(project.startDate, project.endDate) && (
                  <span className="text-sm text-gray-600 whitespace-nowrap">
                    {formatDateRange(project.startDate, project.endDate)}
                  </span>
                )}
              </div>
              {project.description && <p className="text-gray-600 text-sm">{project.description}</p>}
              {project.technologies && project.technologies.filter(Boolean).length > 0 && (
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-lg font-bold text-[#fc6203]">TECHNOLOGIES:</span>
                  {project.technologies.filter(Boolean).map((tech, i) => (
                    <span key={i} className="px-2 py-0.5 bg-[#fc6203]/10 text-[#9a3412] rounded text-xs font-medium">{tech}</span>
                  ))}
                </div>
              )}
              {project.link && (
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-lg font-bold text-[#fc6203]">WEBSITE:</span>
                  <a href={linkHref(project.link)} target="_blank" rel="noopener noreferrer" className="text-[#73462a] text-sm hover:underline">{displayUrl(project.link)}</a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Certifications */}
      {data.certifications && data.certifications.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#fc6203] mb-3">CERTIFICATIONS</h2>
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

      {/* Languages */}
      {data.languages && data.languages.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#fc6203] mb-3">LANGUAGES</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-700">
            {data.languages.map((lang, index) => (
              <span key={index}>
                <span className="font-semibold">{lang.language}</span>{lang.proficiency ? ` — ${lang.proficiency}` : ''}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Achievements */}
      {data.achievements && data.achievements.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#fc6203] mb-3">ACHIEVEMENTS</h2>
          {data.achievements.map((ach, index) => (
            <div key={index} className="mb-2">
              <div className="flex justify-between items-start">
                <span className="font-bold text-gray-900">{ach.title}</span>
                {ach.date && <span className="text-sm text-gray-600">{formatMonthYear(ach.date)}</span>}
              </div>
              {ach.detail && <p className="text-gray-700 text-sm mt-1">{ach.detail}</p>}
              {ach.metric && <span className="inline-block mt-1 px-2 py-0.5 bg-gradient-to-r from-[#fc6203]/15 to-[#73462a]/15 text-[#73462a] rounded text-xs font-semibold">{ach.metric}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ModernTemplate;
