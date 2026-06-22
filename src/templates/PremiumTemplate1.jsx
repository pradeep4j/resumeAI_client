const PremiumTemplate1 = ({ data }) => {
  // Premium customization (optional): accent color + font. Defaults preserve the original look.
  const c = data.customization || {};
  const rootStyle = c.fontFamily ? { fontFamily: c.fontFamily } : undefined;
  const accentHeading = c.accentColor ? { color: c.accentColor, borderColor: c.accentColor } : undefined;
  const accentSurface = c.accentColor ? { background: c.accentColor } : undefined;

  return (
    <div className="bg-white flex min-h-full" style={rootStyle}>
      {/* Sidebar */}
      <div className="w-1/3 bg-gradient-to-b from-amber-900 to-orange-900 text-white p-8" style={accentSurface}>
        <div className="mb-8">
          <div className="w-32 h-32 bg-white/20 rounded-full mx-auto mb-4 flex items-center justify-center text-6xl font-bold overflow-hidden">
            {data.personalInfo.photo
              ? <img src={data.personalInfo.photo} crossOrigin="anonymous" alt="" className="w-full h-full object-cover" />
              : (data.personalInfo.fullName?.[0] || 'Y')}
          </div>
          <h1 className="text-3xl font-bold text-center">
            {data.personalInfo.fullName || 'Your Name'}
          </h1>
        </div>

        {/* Contact */}
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4 border-b-2 border-white/30 pb-2">CONTACT</h2>
          <div className="space-y-2 text-sm">
            {data.personalInfo.email && <p>📧 {data.personalInfo.email}</p>}
            {data.personalInfo.phone && <p>📱 {data.personalInfo.phone}</p>}
            {data.personalInfo.location && <p>📍 {data.personalInfo.location}</p>}
            {data.personalInfo.linkedin && <p>🔗 {data.personalInfo.linkedin}</p>}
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
                  <div className="h-2 bg-white/20 rounded-full">
                    <div className="h-2 bg-white rounded-full w-4/5"></div>
                  </div>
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
                {lang.language} - <span className="text-sm">{lang.proficiency}</span>
              </p>
            ))}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="w-2/3 p-12">
        {/* Professional Summary */}
        {data.personalInfo.summary && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-amber-900 mb-4 border-b-2 border-amber-900 pb-2" style={accentHeading}>
              EXECUTIVE SUMMARY
            </h2>
            <p className="text-gray-700 leading-relaxed">{data.personalInfo.summary}</p>
          </div>
        )}

        {/* Experience */}
        {data.experience && data.experience.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-amber-900 mb-4 border-b-2 border-amber-900 pb-2" style={accentHeading}>
              PROFESSIONAL EXPERIENCE
            </h2>
            {data.experience.map((exp, index) => (
              <div key={index} className="mb-6">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{exp.position}</h3>
                    <p className="text-amber-800 font-semibold">{exp.company} • {exp.location}</p>
                  </div>
                  <span className="text-gray-600 font-medium whitespace-nowrap ml-4">
                    {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                {exp.description && (
                  <p className="text-gray-600 leading-relaxed">{exp.description}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Education */}
        {data.education && data.education.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-amber-900 mb-4 border-b-2 border-amber-900 pb-2" style={accentHeading}>
              EDUCATION
            </h2>
            {data.education.map((edu, index) => (
              <div key={index} className="mb-4">
                <h3 className="text-lg font-bold text-gray-900">{edu.degree} in {edu.field}</h3>
                <p className="text-amber-800">{edu.institution} • {edu.endDate}</p>
                {edu.gpa && <p className="text-gray-600">GPA: {edu.gpa}</p>}
              </div>
            ))}
          </div>
        )}

        {/* Certifications */}
        {data.certifications && data.certifications.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-amber-900 mb-4 border-b-2 border-amber-900 pb-2" style={accentHeading}>
              CERTIFICATIONS
            </h2>
            {data.certifications.map((cert, index) => (
              <div key={index} className="mb-2">
                <span className="font-bold text-gray-900">{cert.name}</span>
                <span className="text-gray-600"> - {cert.issuer}, {cert.date}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PremiumTemplate1;
