const PremiumTemplate3 = ({ data }) => {
  // Premium customization (optional): accent color + font. Defaults preserve the original look.
  const c = data.customization || {};
  const rootStyle = c.fontFamily ? { fontFamily: c.fontFamily } : undefined;
  const accentText = c.accentColor ? { color: c.accentColor } : undefined;
  const accentSurface = c.accentColor ? { background: c.accentColor } : undefined;

  return (
    <div className="bg-white p-12 font-sans" style={rootStyle}>
      {/* Creative Header */}
      <div className="relative mb-12">
        <div className="absolute top-0 left-0 w-40 h-40 bg-rose-200 rounded-full -z-10 opacity-50"></div>
        <div className="absolute top-10 right-20 w-32 h-32 bg-red-200 rounded-full -z-10 opacity-40"></div>

        <div className="relative z-10 pt-8">
          {data.personalInfo.photo && (
            <img src={data.personalInfo.photo} crossOrigin="anonymous" alt="" className="w-24 h-24 rounded-2xl object-cover mb-4 shadow-lg" />
          )}
          <h1 className="text-6xl font-black text-gray-900 mb-3 leading-tight">
            {data.personalInfo.fullName || 'Your Name'}
          </h1>
          <div className="h-1 w-32 bg-gradient-to-r from-rose-500 to-red-500 mb-4" style={accentSurface}></div>
          <div className="flex flex-wrap gap-4 text-gray-600">
            {data.personalInfo.email && <span>✉ {data.personalInfo.email}</span>}
            {data.personalInfo.phone && <span>☎ {data.personalInfo.phone}</span>}
            {data.personalInfo.website && <span>🌐 {data.personalInfo.website}</span>}
          </div>
        </div>
      </div>

      {/* About */}
      {data.personalInfo.summary && (
        <div className="mb-10 bg-gradient-to-r from-rose-50 to-red-50 p-8 rounded-3xl">
          <h2 className="text-3xl font-black text-rose-600 mb-4" style={accentText}>ABOUT ME</h2>
          <p className="text-gray-700 text-lg leading-relaxed">{data.personalInfo.summary}</p>
        </div>
      )}

      {/* Experience & Skills Grid */}
      <div className="grid grid-cols-3 gap-8 mb-10">
        {/* Experience */}
        <div className="col-span-2">
          {data.experience && data.experience.length > 0 && (
            <div>
              <h2 className="text-3xl font-black text-rose-600 mb-6" style={accentText}>EXPERIENCE</h2>
              {data.experience.map((exp, index) => (
                <div key={index} className="mb-6 relative pl-6 border-l-4 border-rose-400">
                  <div className="absolute -left-2 top-2 w-3 h-3 bg-rose-500 rounded-full"></div>
                  <h3 className="text-xl font-black text-gray-900">{exp.position}</h3>
                  <p className="text-rose-600 font-bold mb-1">{exp.company}</p>
                  <p className="text-sm text-gray-500 mb-2">
                    {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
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
              <h2 className="text-3xl font-black text-rose-600 mb-6" style={accentText}>SKILLS</h2>
              <div className="space-y-4">
                {data.skills.map((skill, index) => (
                  <div key={index} className="bg-gradient-to-br from-rose-100 to-red-100 p-4 rounded-2xl">
                    {skill.category && <p className="font-bold text-gray-900">{skill.category}</p>}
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
          <h2 className="text-3xl font-black text-rose-600 mb-6" style={accentText}>PORTFOLIO</h2>
          <div className="grid grid-cols-2 gap-6">
            {data.projects.map((project, index) => (
              <div key={index} className="bg-gradient-to-br from-rose-50 to-red-50 p-6 rounded-3xl border-2 border-rose-200">
                <h3 className="text-xl font-black text-gray-900 mb-2">{project.name}</h3>
                <p className="text-gray-600 mb-3">{project.description}</p>
                {project.technologies && project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech, i) => (
                      <span key={i} className="px-3 py-1 bg-white text-rose-600 rounded-full text-xs font-bold">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {data.education && data.education.length > 0 && (
        <div>
          <h2 className="text-3xl font-black text-rose-600 mb-6" style={accentText}>EDUCATION</h2>
          {data.education.map((edu, index) => (
            <div key={index} className="mb-4 bg-gradient-to-r from-rose-50 to-red-50 p-6 rounded-2xl">
              <h3 className="text-xl font-black text-gray-900">{edu.degree} in {edu.field}</h3>
              <p className="text-rose-600 font-bold">{edu.institution}</p>
              <p className="text-gray-600">{edu.endDate}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PremiumTemplate3;
