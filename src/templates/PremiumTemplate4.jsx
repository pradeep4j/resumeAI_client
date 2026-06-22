const PremiumTemplate4 = ({ data }) => {
  // Premium customization (optional): accent color + font. Defaults preserve the original look.
  const c = data.customization || {};
  const rootStyle = c.fontFamily ? { fontFamily: c.fontFamily } : undefined;
  const accentText = c.accentColor ? { color: c.accentColor } : undefined;
  const accentBorder = c.accentColor ? { borderColor: c.accentColor } : undefined;

  return (
    <div className="bg-white p-12 font-serif" style={rootStyle}>
      {/* Academic Header */}
      <div className="text-center border-b-4 border-double border-indigo-800 pb-8 mb-8" style={accentBorder}>
        {data.personalInfo.photo && (
          <img src={data.personalInfo.photo} crossOrigin="anonymous" alt="" className="w-28 h-28 rounded-full object-cover mx-auto mb-4" />
        )}
        <h1 className="text-5xl font-bold text-indigo-900 mb-4" style={accentText}>
          {data.personalInfo.fullName || 'Your Name'}
        </h1>
        <div className="flex justify-center flex-wrap gap-4 text-sm text-gray-700">
          {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
          {data.personalInfo.phone && <span>• {data.personalInfo.phone}</span>}
          {data.personalInfo.location && <span>• {data.personalInfo.location}</span>}
        </div>
      </div>

      {/* Research Interests / Summary */}
      {data.personalInfo.summary && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-indigo-900 mb-4 uppercase tracking-wide" style={accentText}>
            Research Interests
          </h2>
          <p className="text-gray-700 leading-relaxed text-justify">
            {data.personalInfo.summary}
          </p>
        </div>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-indigo-900 mb-4 uppercase tracking-wide" style={accentText}>
            Education
          </h2>
          {data.education.map((edu, index) => (
            <div key={index} className="mb-4 pl-6 border-l-4 border-indigo-300">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {edu.degree} in {edu.field}
                  </h3>
                  <p className="text-indigo-700 italic">{edu.institution}</p>
                  {edu.gpa && <p className="text-gray-600">GPA: {edu.gpa}</p>}
                </div>
                <span className="text-gray-600">{edu.endDate}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Academic Experience */}
      {data.experience && data.experience.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-indigo-900 mb-4 uppercase tracking-wide" style={accentText}>
            Academic Experience
          </h2>
          {data.experience.map((exp, index) => (
            <div key={index} className="mb-5 pl-6 border-l-4 border-indigo-300">
              <div className="mb-2">
                <h3 className="text-lg font-bold text-gray-900">{exp.position}</h3>
                <p className="text-indigo-700 italic">{exp.company}, {exp.location}</p>
                <p className="text-sm text-gray-600">
                  {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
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
          <h2 className="text-2xl font-bold text-indigo-900 mb-4 uppercase tracking-wide" style={accentText}>
            Publications & Research
          </h2>
          {data.projects.map((project, index) => (
            <div key={index} className="mb-4 pl-6 border-l-4 border-indigo-300">
              <p className="text-gray-700">
                <span className="font-bold">{project.name}.</span>{' '}
                {project.description}
                {project.link && (
                  <span className="italic text-indigo-600"> Available at: {project.link}</span>
                )}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Certifications / Awards */}
      {data.certifications && data.certifications.length > 0 && (
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-indigo-900 mb-4 uppercase tracking-wide" style={accentText}>
            Certifications & Awards
          </h2>
          {data.certifications.map((cert, index) => (
            <div key={index} className="mb-3 pl-6 border-l-4 border-indigo-300">
              <p className="text-gray-700">
                <span className="font-bold">{cert.name}</span> - {cert.issuer}, {cert.date}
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
          <h2 className="text-2xl font-bold text-indigo-900 mb-4 uppercase tracking-wide" style={accentText}>
            Areas of Expertise
          </h2>
          <div className="pl-6 border-l-4 border-indigo-300 space-y-1">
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
          <h2 className="text-2xl font-bold text-indigo-900 mb-4 uppercase tracking-wide" style={accentText}>
            Languages
          </h2>
          <div className="pl-6 border-l-4 border-indigo-300">
            {data.languages.map((lang, index) => (
              <p key={index} className="text-gray-700 mb-1">
                <span className="font-semibold">{lang.language}</span> - {lang.proficiency}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PremiumTemplate4;
