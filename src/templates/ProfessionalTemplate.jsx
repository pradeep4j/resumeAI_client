import { formatDateRange, formatMonthYear, linkHref, displayUrl } from '../utils/format';

const ProfessionalTemplate = ({ data }) => {
  const p = data.personalInfo || {};
  const sectionH = 'text-base font-bold text-[#73462a] uppercase tracking-wider mb-3 border-b border-[#fc6203]/35 pb-1';
  return (
    <div className="bg-white p-12 font-serif">
      {/* Header */}
      <div className="text-center border-b-2 border-[#73462a] pb-6 mb-6">
        {p.photo && (
          <img src={p.photo} alt="" className="w-24 h-24 rounded-full object-cover mx-auto mb-3 ring-2 ring-[#73462a]/25" />
        )}
        <h1 className="text-5xl font-bold text-gray-900 mb-3">
          {p.fullName || 'Your Name'}
        </h1>
        <div className="flex justify-center flex-wrap gap-x-3 gap-y-1 text-sm text-gray-700">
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

      {/* Summary */}
      {p.summary && (
        <div className="mb-6">
          <h2 className={sectionH}>Professional Summary</h2>
          <p className="text-gray-700 leading-relaxed text-justify">{p.summary}</p>
        </div>
      )}

      {/* Experience */}
      {data.experience && data.experience.length > 0 && (
        <div className="mb-6">
          <h2 className={sectionH}>Professional Experience</h2>
          {data.experience.map((exp, index) => (
            <div key={index} className="mb-4">
              <div className="flex justify-between items-baseline mb-1 gap-4">
                <h3 className="font-bold text-gray-900 text-lg">{exp.position}</h3>
                <span className="text-sm text-gray-600 italic whitespace-nowrap">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </span>
              </div>
              <p className="text-gray-700 italic mb-2">
                {exp.company}{exp.location ? ` • ${exp.location}` : ''}
              </p>
              {exp.description && (
                <p className="text-gray-600 leading-relaxed">{exp.description}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <div className="mb-6">
          <h2 className={sectionH}>Education</h2>
          {data.education.map((edu, index) => (
            <div key={index} className="mb-3">
              <div className="flex justify-between items-baseline gap-4">
                <div>
                  <h3 className="font-bold text-gray-900">{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</h3>
                  <p className="text-gray-700 italic">
                    {edu.institution}{edu.location ? ` • ${edu.location}` : ''}
                  </p>
                  {edu.gpa && <p className="text-gray-600 text-sm">GPA: {edu.gpa}</p>}
                </div>
                <span className="text-sm text-gray-600 whitespace-nowrap">{formatDateRange(edu.startDate, edu.endDate)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {data.skills && data.skills.length > 0 && (
        <div className="mb-6">
          <h2 className={sectionH}>Core Competencies</h2>
          <div className="space-y-2">
            {data.skills.map((skill, index) => (
              <div key={index} className="text-gray-700">
                {skill.category && <span className="font-bold">{skill.category}: </span>}
                {(skill.items || []).filter(Boolean).join(', ')}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Projects */}
      {data.projects && data.projects.length > 0 && (
        <div className="mb-6">
          <h2 className={sectionH}>Projects</h2>
          {data.projects.map((project, index) => (
            <div key={index} className="mb-3">
              <div className="flex justify-between items-baseline gap-4">
                <h3 className="font-bold text-gray-900">{project.name}</h3>
                {formatDateRange(project.startDate, project.endDate) && (
                  <span className="text-sm text-gray-600 italic whitespace-nowrap">{formatDateRange(project.startDate, project.endDate)}</span>
                )}
              </div>
              {project.description && <p className="text-gray-600 leading-relaxed">{project.description}</p>}
              {project.technologies && project.technologies.filter(Boolean).length > 0 && (
                <p className="text-gray-600 text-sm italic"><span className="text-base font-bold not-italic text-[#73462a]">TECHNOLOGIES: </span>{project.technologies.filter(Boolean).join(', ')}</p>
              )}
              {project.link && (
                <p className="text-gray-700 text-sm">
                  <span className="text-base font-bold text-[#73462a]">WEBSITE: </span>
                  <a href={linkHref(project.link)} target="_blank" rel="noopener noreferrer" className="text-gray-900 hover:underline">{displayUrl(project.link)}</a>
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Certifications */}
      {data.certifications && data.certifications.length > 0 && (
        <div className="mb-6">
          <h2 className={sectionH}>Certifications</h2>
          {data.certifications.map((cert, index) => (
            <div key={index} className="mb-2">
              <span className="font-semibold text-gray-900">{cert.name}</span>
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
          <h2 className={sectionH}>Languages</h2>
          <div className="text-gray-700">
            {data.languages.map((lang, index) => (
              <span key={index}>
                {index > 0 && ' • '}
                <span className="font-semibold">{lang.language}</span>{lang.proficiency ? ` (${lang.proficiency})` : ''}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfessionalTemplate;
